import asyncio
import os
import sys

# Ensure we can import app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import Base, engine


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Database tables created successfully.")


if __name__ == "__main__":
    asyncio.run(init_db())
