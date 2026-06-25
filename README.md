# Chachu AI

Chachu AI is a generalized, rule-based personal assistant chatbot built around the "Chachu" persona—a friendly, desi, Roman Urdu/English-speaking helper. It provides domain-specific tips, mood-matched YouTube video recommendations, and reacts with dynamic sound effects. 

> **Note:** This project is intentionally built *without* relying on LLMs (like OpenAI or Gemini) to demonstrate a complex, responsive deterministic engine.

## 🏗️ Overall Architecture

![Architecture Flowchart](screenshots/architecture_flowchart.png)

## 🔄 User Flow

```mermaid
sequenceDiagram
    actor User
    participant App as Frontend UI
    participant Backend as FastAPI Server
    participant YouTube as YouTube API
    participant DB as PostgreSQL
    
    User->>App: Sends Message (e.g. "Play a sad song")
    App->>Backend: POST /api/chat {session_id, message}
    Backend->>Backend: Determine Intent & Mood
    Backend->>YouTube: Search videos for "sad" mood
    YouTube-->>Backend: Return Video IDs
    Backend->>DB: Save Message & Reaction
    Backend-->>App: Return Reply + Video IDs + Reaction
    App->>App: Play matched SFX
    App-->>User: Display Reply & YouTube Embed
```

<div align="center">
  <img src="screenshots/logo.png" alt="Chachu AI Logo" width="200" />
</div>

## 📸 Screenshots

- **Main Interface:**
  ![Main Interface](screenshots/empty_state.png)
- **Chat Response:**
  ![Chat Response](screenshots/response_gen2.png)
- **YouTube Embed Integration:**
  ![YouTube Embeds](screenshots/play_song3(compact_player).png)
- **Web App Generation:**
  ![Web App Generation](screenshots/web_gen2.png)
- **Skill Outputs (Recipe):**
  ![Skill Outputs](screenshots/recipe_book.png)

## 🚀 Setup & Installation

This is a mono-repo containing both the `frontend` and `backend`.

1. **Frontend Setup**: Navigate to `frontend/` and read the [Frontend README](frontend/README.md) for Vite/React instructions.
2. **Backend Setup**: Navigate to `backend/` and read the [Backend README](backend/README.md) for FastAPI and PostgreSQL instructions.

## 📜 License
(Add your license here)
