# pyrefly: ignore [missing-import]
from sqlalchemy import delete, select

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import models


async def get_session_by_id(db: AsyncSession, session_id: str) -> models.Session | None:
    result = await db.execute(
        select(models.Session).where(models.Session.id == session_id)
    )
    return result.scalar_one_or_none()


async def get_or_create_session(
    db: AsyncSession, session_id: str, user_id: str | None = None
) -> models.Session:
    result = await db.execute(
        select(models.Session).where(models.Session.id == session_id)
    )
    sess = result.scalar_one_or_none()
    if not sess:
        sess = models.Session(id=session_id, user_id=user_id)
        db.add(sess)
        await db.commit()
        await db.refresh(sess)
    elif user_id and not sess.user_id:
        # Link anonymous session to logged in user account
        sess.user_id = user_id
        await db.commit()
        await db.refresh(sess)
    return sess


async def update_session(
    db: AsyncSession,
    session_id: str,
    tone: str | None,
    nickname: str | None,
    title: str | None = None,
) -> models.Session:
    sess = await get_or_create_session(db, session_id)
    if tone is not None:
        sess.tone = tone
    if nickname is not None:
        sess.nickname = nickname
    if title is not None:
        sess.title = title
    await db.commit()
    await db.refresh(sess)
    return sess


async def save_message(
    db: AsyncSession,
    session_id: str,
    sender: str,
    text: str,
    reaction: str | None,
    domain: str | None,
    tracks: list[dict] | None = None,
    msg_id: str | None = None,
) -> models.Message:
    msg_args = {
        "session_id": session_id,
        "sender": sender,
        "text": text,
        "reaction": reaction,
        "domain": domain,
        "tracks": tracks,
    }
    if msg_id:
        msg_args["id"] = msg_id

    msg = models.Message(**msg_args)
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return msg


async def get_messages(db: AsyncSession, session_id: str) -> list[models.Message]:
    result = await db.execute(
        select(models.Message)
        .where(models.Message.session_id == session_id)
        .order_by(models.Message.created_at)
    )
    return list(result.scalars().all())


async def get_spotify_cache(db: AsyncSession, mood: str) -> list | None:
    result = await db.execute(
        select(models.SpotifyCache).where(models.SpotifyCache.mood == mood)
    )
    row = result.scalar_one_or_none()
    return row.tracks if row else None


async def set_spotify_cache(db: AsyncSession, mood: str, tracks: list) -> None:
    result = await db.execute(
        select(models.SpotifyCache).where(models.SpotifyCache.mood == mood)
    )
    row = result.scalar_one_or_none()
    if row:
        row.tracks = tracks
    else:
        db.add(models.SpotifyCache(mood=mood, tracks=tracks))
    await db.commit()


async def truncate_messages(db: AsyncSession, session_id: str, message_id: str) -> bool:
    result = await db.execute(
        select(models.Message).where(
            models.Message.id == message_id, models.Message.session_id == session_id
        )
    )
    target_msg = result.scalar_one_or_none()

    if not target_msg:
        return False

    await db.execute(
        delete(models.Message).where(
            models.Message.session_id == session_id,
            models.Message.created_at >= target_msg.created_at,
        )
    )
    await db.commit()
    return True


async def get_user_by_id(db: AsyncSession, user_id: str) -> models.User | None:
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    return result.scalar_one_or_none()


async def get_user_by_username(db: AsyncSession, username: str) -> models.User | None:
    result = await db.execute(
        select(models.User).where(models.User.username == username)
    )
    return result.scalar_one_or_none()


async def get_user_by_email(db: AsyncSession, email: str) -> models.User | None:
    result = await db.execute(select(models.User).where(models.User.email == email))
    return result.scalar_one_or_none()


async def create_user(
    db: AsyncSession, username: str, email: str, hashed_pw: str
) -> models.User:
    user = models.User(username=username, email=email, hashed_password=hashed_pw)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def get_user_sessions(db: AsyncSession, user_id: str) -> list[models.Session]:
    result = await db.execute(
        select(models.Session)
        .where(models.Session.user_id == user_id)
        .order_by(models.Session.created_at.desc())
    )
    return list(result.scalars().all())


async def get_global_dosti_stats(db: AsyncSession, session_ids: list[str]) -> dict:
    if not session_ids:
        return {"score": 0, "level": 1, "title": "Stranger", "nextLevelScore": 100, "prevLevelScore": 0, "percentage": 0}

    # Fetch all user messages in these sessions
    result = await db.execute(
        select(models.Message.text).where(
            models.Message.session_id.in_(session_ids),
            models.Message.sender == "user"
        )
    )
    texts = result.scalars().all()
    
    total_messages = len(texts)
    coding_count = 0
    cooking_count = 0
    song_count = 0
    
    import re
    coding_re = re.compile(r"code|function|debug|python|javascript|react|typescript|html|css|bug|programming", re.IGNORECASE)
    cooking_re = re.compile(r"cook|recipe|biryani|roti|food|egg|chicken|meat|paneer|curry|masala", re.IGNORECASE)
    song_re = re.compile(r"song|gaana|music|playlist|youtube|spotify|track", re.IGNORECASE)
    
    for text in texts:
        if coding_re.search(text): coding_count += 1
        if cooking_re.search(text): cooking_count += 1
        if song_re.search(text): song_count += 1

    score = (total_messages * 10) + (coding_count * 15) + (cooking_count * 15) + (song_count * 10)

    level = 1
    title = 'Stranger'
    prev = 0
    nxt = 200

    if score >= 100000:
        level, title, prev, nxt = 10, "Chachu's Favorite", 100000, 100000
    elif score >= 50000:
        level, title, prev, nxt = 9, 'Rizz Master', 50000, 100000
    elif score >= 25000:
        level, title, prev, nxt = 8, 'Soulmate', 25000, 50000
    elif score >= 10000:
        level, title, prev, nxt = 7, 'Ride or Die', 10000, 25000
    elif score >= 5000:
        level, title, prev, nxt = 6, 'Bestie', 5000, 10000
    elif score >= 2500:
        level, title, prev, nxt = 5, 'Buddy', 2500, 5000
    elif score >= 1000:
        level, title, prev, nxt = 4, 'Close Friend', 1000, 2500
    elif score >= 500:
        level, title, prev, nxt = 3, 'Friend', 500, 1000
    elif score >= 200:
        level, title, prev, nxt = 2, 'Acquaintance', 200, 500

    rng = nxt - prev
    pct = 100 if rng == 0 else min(100, max(0, int(((score - prev) / rng) * 100)))

    return {
        "score": score,
        "level": level,
        "title": title,
        "nextLevelScore": nxt,
        "prevLevelScore": prev,
        "percentage": pct
    }
