import logging

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import crud
from app.db.database import get_db
from app.schemas import AuthResponse, UserLogin, UserResponse, UserSignup
from app.utils.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)

log = logging.getLogger("app.auth")
router = APIRouter()
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload missing subject claim",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = await crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User associated with token not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


@router.post("/auth/signup", response_model=AuthResponse)
async def signup(
    body: UserSignup, session_id: str | None = None, db: AsyncSession = Depends(get_db)
):
    # Validate email/username duplicates
    existing_user = await crud.get_user_by_email(db, body.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )

    existing_username = await crud.get_user_by_username(db, body.username)
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken"
        )

    # Hash and save
    hashed = hash_password(body.password)
    new_user = await crud.create_user(db, body.username, body.email, hashed)

    # Link session if provided
    if session_id:
        sess = await crud.get_session_by_id(db, session_id)
        if sess and sess.user_id is not None and sess.user_id != new_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This session belongs to another user."
            )
        await crud.get_or_create_session(db, session_id, new_user.id)
        log.info(
            f"Associated active session {session_id} with new user {new_user.username}"
        )

    # Generate token
    token = create_access_token({"sub": new_user.id, "username": new_user.username})
    return AuthResponse(access_token=token, user=UserResponse.model_validate(new_user))


@router.post("/auth/login", response_model=AuthResponse)
async def login(
    body: UserLogin, session_id: str | None = None, db: AsyncSession = Depends(get_db)
):
    # User can log in via username or email
    user = None
    if "@" in body.username_or_email:
        user = await crud.get_user_by_email(db, body.username_or_email)

    if not user:
        user = await crud.get_user_by_username(db, body.username_or_email)

    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Link session if provided
    if session_id:
        sess = await crud.get_session_by_id(db, session_id)
        if sess and sess.user_id is not None and sess.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This session belongs to another user."
            )
        await crud.get_or_create_session(db, session_id, user.id)
        log.info(
            f"Associated active session {session_id} with logged-in user {user.username}"
        )

    # Generate token
    token = create_access_token({"sub": user.id, "username": user.username})
    return AuthResponse(access_token=token, user=UserResponse.model_validate(user))


@router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    return current_user


@router.put("/auth/me/preferences", response_model=UserResponse)
async def update_preferences(
    body: dict,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Merge existing preferences with new body
    existing = current_user.preferences or {}
    updated = {**existing, **body}

    current_user.preferences = updated
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.get("/auth/sessions")
async def list_sessions(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    sessions = await crud.get_user_sessions(db, current_user.id)
    return [
        {
            "id": s.id,
            "tone": s.tone,
            "nickname": s.nickname,
            "title": s.title,
            "created_at": s.created_at.timestamp() * 1000 if s.created_at else 0,
        }
        for s in sessions
    ]
