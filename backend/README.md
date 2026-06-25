# Chachu AI - Backend

This is the Python/FastAPI backend for the Chachu AI project. It handles the deterministic rule engine, YouTube API proxying, and PostgreSQL database storage.

## 🚀 Setup Instructions

1. **Virtual Environment:**
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```

2. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Environment Variables:**
   Copy `.env.example` to `.env` and fill in your details:
   ```env
   YOUTUBE_API_KEY=...
   OLLAMA_BASE_URL=...
   OLLAMA_MODEL=...
   # Make sure to add your YouTube API Key if you are enabling the music/video features!
   ```

4. **Database Migration (Alembic):**
   ```bash
   alembic upgrade head
   ```

5. **Start the Server:**
   ```bash
   uvicorn app.main:app --reload
   ```

## 🗄️ Database Schema

```mermaid
erDiagram
    SESSIONS ||--o{ MESSAGES : has
    SESSIONS {
        UUID id PK
        TEXT nickname
        TEXT tone
        TIMESTAMPTZ created_at
    }
    MESSAGES {
        UUID id PK
        UUID session_id FK
        TEXT sender
        TEXT text
        TEXT reaction
        TEXT domain
        TIMESTAMPTZ created_at
    }
    YOUTUBE_CACHE {
        TEXT mood PK
        JSONB tracks
        TIMESTAMPTZ cached_at
    }
```

## 🔐 Security & Formatting Checks
This project uses `ruff` for fast linting/formatting and `bandit` for security analysis. 

- Format code: `ruff check --fix . && ruff format .`
- Check security: `bandit -r .`
