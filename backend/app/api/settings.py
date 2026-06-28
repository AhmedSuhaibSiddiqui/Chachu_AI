from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import crud
from app.db.database import get_db
from app.schemas import SettingsResponse, SettingsUpdate
from app.api.chat import verify_session_ownership

router = APIRouter()
security_optional = HTTPBearer(auto_error=False)


@router.get("/settings/{session_id}", response_model=SettingsResponse)
async def get_settings(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    creds: HTTPAuthorizationCredentials | None = Depends(security_optional),
):
    token = creds.credentials if creds else None
    sess = await verify_session_ownership(db, session_id, token)
    return SettingsResponse(tone=sess.tone, nickname=sess.nickname, title=sess.title)


@router.put("/settings/{session_id}", response_model=SettingsResponse)
async def update_settings(
    session_id: str,
    body: SettingsUpdate,
    db: AsyncSession = Depends(get_db),
    creds: HTTPAuthorizationCredentials | None = Depends(security_optional),
):
    token = creds.credentials if creds else None
    await verify_session_ownership(db, session_id, token)
    sess = await crud.update_session(
        db, session_id, body.tone, body.nickname, body.title
    )
    return SettingsResponse(tone=sess.tone, nickname=sess.nickname, title=sess.title)
