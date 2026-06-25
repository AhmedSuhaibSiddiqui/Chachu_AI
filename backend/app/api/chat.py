import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import crud
from app.db.database import get_db
from app.engine.response_engine import build_reply
from app.limiter import limiter
from app.schemas import ChatRequest, ChatResponse, MessageOut, SongResult, YoutubeVideo
from app.utils.security import decode_access_token
from app.youtube.client import get_api_key, search_videos

log = logging.getLogger("app.chat")
router = APIRouter()
security_optional = HTTPBearer(auto_error=False)


@router.post("/chat", response_model=ChatResponse)
@limiter.limit("20/minute")
async def chat(
    request: Request,
    body: ChatRequest,
    db: AsyncSession = Depends(get_db),
    creds: HTTPAuthorizationCredentials | None = Depends(security_optional),
):
    user_id = None
    if creds and creds.credentials:
        payload = decode_access_token(creds.credentials)
        if payload:
            user_id = payload.get("sub")

    sess = await crud.get_or_create_session(db, body.session_id, user_id)
    history = await crud.get_messages(db, body.session_id)

    # Save the user's message immediately before processing
    await crud.save_message(
        db, body.session_id, "user", body.message, None, None, msg_id=body.message_id
    )

    name_to_use = sess.nickname
    if not name_to_use and sess.user_id:
        user = await crud.get_user_by_id(db, sess.user_id)
        if user:
            name_to_use = (
                user.preferences.get("display_name")
                if user.preferences and user.preferences.get("display_name")
                else user.username
            )

    result = await build_reply(
        body.message,
        sess.tone,
        name_to_use or "",
        history=history,
        preferences=body.preferences,
        image_data=body.image_data,
        file_data=body.file_data,
        file_name=body.file_name,
    )

    if await request.is_disconnected():
        # User aborted the request on the frontend, do not save bot message
        return ChatResponse(
            reply=result["reply"],
            reaction=result["reaction"],
            domain=result["domain"],
            song=None,
            new_preferences=None,
        )

    song_result = None
    if result["is_song"]:
        mood: str = result["mood"] or "default"
        song_name: str | None = result.get("song_name")

        # Skip cache for named song searches
        videos = []
        if not song_name:
            cached = await crud.get_spotify_cache(db, mood)
            if cached:
                videos = [YoutubeVideo(**v) for v in cached]

        if not videos:
            api_key = get_api_key()
            if api_key:
                raw = await search_videos(
                    mood, api_key, max_results=5, song_name=song_name
                )
                if raw:
                    videos = [YoutubeVideo(**v) for v in raw]
                    # Cache only generic mood results
                    if not song_name:
                        await crud.set_spotify_cache(
                            db, mood, [v.model_dump() for v in videos]
                        )
            else:
                log.warning("YOUTUBE_API_KEY is missing — music search disabled")

        if videos:
            song_result = SongResult(mood=mood, tracks=videos)

    tracks_dump = [v.model_dump() for v in song_result.tracks] if song_result else None
    await crud.save_message(
        db,
        body.session_id,
        "bot",
        result["reply"],
        result["reaction"],
        result["domain"],
        tracks=tracks_dump,
    )

    return ChatResponse(
        reply=result["reply"],
        reaction=result["reaction"],
        domain=result["domain"],
        song=song_result,
        new_preferences=result.get("new_preferences"),
    )


@router.get("/messages/{session_id}", response_model=list[MessageOut])
async def get_messages(session_id: str, db: AsyncSession = Depends(get_db)):
    msgs = await crud.get_messages(db, session_id)
    return [
        MessageOut(
            id=m.id,
            sender=m.sender,
            text=m.text,
            timestamp=m.created_at.timestamp() * 1000 if m.created_at else 0,
            reaction=m.reaction,
            domain=m.domain,
            tracks=[YoutubeVideo(**t) for t in m.tracks] if m.tracks else None,
        )
        for m in msgs
    ]


@router.delete("/messages/{session_id}/truncate/{message_id}")
async def truncate_history(
    session_id: str, message_id: str, db: AsyncSession = Depends(get_db)
):
    success = await crud.truncate_messages(db, session_id, message_id)
    if not success:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"status": "success"}
