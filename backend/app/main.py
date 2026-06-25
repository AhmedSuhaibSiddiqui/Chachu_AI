from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

# pyrefly: ignore [missing-import]
import sentry_sdk

sentry_dsn = os.environ.get("SENTRY_DSN")
if sentry_dsn:
    sentry_sdk.init(
        dsn=sentry_dsn,
        traces_sample_rate=1.0,
        profiles_sample_rate=1.0,
    )


from app.api import auth, chat, session, settings
from app.db import models  # noqa: F401
from app.db.database import Base, engine
from app.limiter import limiter

APP_NAME = os.environ.get("AI_ASSISTANT_NAME", "Chachu AI")
APP_VERSION = "1.0.0"

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  →  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("app")


# ── Startup / shutdown ────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(_: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # pyrefly: ignore [missing-import]
        from sqlalchemy import text

        try:
            await conn.execute(text("ALTER TABLE sessions ADD COLUMN title TEXT"))
        except Exception as e:
            log.info("Sessions table title column check: %s", e)

    yt_key = os.environ.get("YOUTUBE_API_KEY", "")
    ollama = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
    model = os.environ.get("OLLAMA_MODEL", "llama3.2")
    name = os.environ.get("AI_ASSISTANT_NAME", "Chachu")

    pad = 46
    print()
    print(f"  ╔{'═' * pad}╗")
    print(f"  ║  {name + ' AI':^{pad - 2}}║")
    print(f"  ║  v{APP_VERSION:<{pad - 3}}║")
    print(f"  ╠{'═' * pad}╣")
    print(f"  ║  Model   : {model:<{pad - 11}}║")
    print(f"  ║  Ollama  : {ollama:<{pad - 11}}║")

    if yt_key:
        masked = yt_key[:6] + "***" + yt_key[-4:]
        print(f"  ║  YouTube : {masked:<{pad - 11}}║")
        log.info("YouTube API key loaded — music features ACTIVE")
    else:
        print(f"  ║  YouTube : ✗ key not set{' ' * (pad - 26)}║")
        log.warning("YOUTUBE_API_KEY missing — music embeds disabled")

    print(f"  ╚{'═' * pad}╝")
    print()

    yield

    log.info("%s shutting down cleanly.", name)


# ── CORS ──────────────────────────────────────────────────────────────────────
def _get_allowed_origins() -> list[str]:
    """
    Build CORS origin list from environment.
    Always allows localhost for development.
    Add ALLOWED_ORIGIN=https://your-domain.com in .env for production.
    """
    origins = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]
    extra = os.environ.get("ALLOWED_ORIGIN", "").strip()
    if extra:
        origins.append(extra)
    return origins


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title=f"{APP_NAME} AI",
    version=APP_VERSION,
    description="A local, open-source AI assistant powered by Ollama.",
    lifespan=lifespan,
    docs_url="/docs"
    if os.environ.get("ENABLE_DOCS", "true").lower() == "true"
    else None,
    redoc_url=None,
)

# Attach rate limiter
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler,  # returns 429 with Retry-After header
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(session.router, prefix="/api/v1")
app.include_router(settings.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
async def health():
    """Basic liveness check. Returns service status and feature flags."""
    return {
        "status": "ok",
        "version": APP_VERSION,
        "assistant_name": os.environ.get("AI_ASSISTANT_NAME", "Chachu"),
        "youtube_configured": bool(os.environ.get("YOUTUBE_API_KEY")),
        "ollama_model": os.environ.get("OLLAMA_MODEL", "llama3.2"),
    }
