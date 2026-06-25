import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import crud
from app.db.database import get_db

router = APIRouter()


@router.post("/session")
async def create_session(db: AsyncSession = Depends(get_db)):
    new_id = str(uuid.uuid4())
    await crud.get_or_create_session(db, new_id)
    return {"session_id": new_id}
