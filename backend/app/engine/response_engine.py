"""
Response engine — orchestrates detection → LLM → reply pipeline.
"""

import random
import re
from datetime import date

from hijridate import Gregorian

from app.data.domain_tips import DOMAIN_TIPS_EN
from app.data.song_replies import get_song_reply
from app.engine.domain_detector import detect_domain, extract_song_name, is_song_request, is_web_search_request
from app.engine.mood_detector import detect_mood
from app.engine.reaction_detector import detect_reaction
from app.gemini.client import get_reply as gemini_reply
from app.utils.document_parser import parse_document
import asyncio
from duckduckgo_search import DDGS

# Generic English fallbacks — used only if Ollama is unreachable
_FALLBACK_REPLIES: list[str] = [
    "I didn't quite catch that. Could you rephrase?",
    "That's outside my current knowledge — could you give me more context?",
    "I want to help but need a bit more detail. What exactly are you looking for?",
]

# Patterns to pull a song name from the AI's reply text
# e.g. "Good 4 U" by Olivia Rodrigo  /  play "Levitating"  /  song: Blinding Lights
# Preserved for future use: e.g. if the AI proactively recommends a song during a
# non-music conversation, we can extract it and auto-trigger the player.
_REPLY_SONG_PATTERNS = [
    re.compile(r'"([^"]{2,60})"'),  # "Song Name"
    re.compile(r"'([^']{2,60})'"),  # 'Song Name'
    re.compile(
        r"(?:song|track|number)\s+(?:called|named|titled)\s+(.+?)(?:\s+by\s+|\.|,|$)",
        re.I,
    ),
    re.compile(r"(?:play|suggest|recommend)\s+(.+?)\s+by\s+", re.I),
    re.compile(r"([A-Z][^\.\!\?]{2,50})\s+by\s+[A-Z]", re.M),  # Title by Artist
]


def _extract_song_from_reply(reply: str) -> str | None:
    """Try to extract a song/artist search query from the AI's reply."""
    for pattern in _REPLY_SONG_PATTERNS:
        m = pattern.search(reply)
        if m:
            candidate = m.group(1).strip().strip("\"'")
            # Skip if it looks like a sentence fragment (more than 8 words)
            if 1 <= len(candidate.split()) <= 8:
                return candidate
    return None


def _rule_based_reply(domain: str) -> str:
    """Return a domain tip or generic fallback. Used only when Ollama is down."""
    if domain != "general" and domain in DOMAIN_TIPS_EN:
        return random.choice(DOMAIN_TIPS_EN[domain])
    return random.choice(_FALLBACK_REPLIES)


def is_sacred_month() -> tuple[bool, str]:
    try:
        hijri_date = Gregorian.fromdate(date.today()).to_hijri()
        if hijri_date.month == 1:
            return True, "Muharram"
        if hijri_date.month == 9:
            return True, "Ramadan"
        # Optional: Dhul Hijjah (12) or others if strictly requested, but user specified Muharram and Ramadan.
    except Exception:
        pass
    return False, ""


async def build_reply(
    text: str,
    tone: str,  # kept for API compatibility; not used by LLM anymore
    nickname: str = "",
    history: list | None = None,
    preferences: dict | None = None,
    image_data: str | None = None,
    file_data: str | None = None,
    file_name: str | None = None,
) -> dict:
    domain = detect_domain(text)
    mood = detect_mood(text)
    is_song = is_song_request(text)
    is_fallback = domain == "general" and not is_song
    song_name = extract_song_name(text) if is_song else None

    if file_data and file_name:
        doc_text = parse_document(file_data, file_name)
        if doc_text:
            text = f"{text}\n\n<DOCUMENT_CONTEXT>\nFilename: {file_name}\n\n{doc_text}\n</DOCUMENT_CONTEXT>"

    if is_song:
        sacred, month_name = is_sacred_month()
        is_islamic_request = any(
            word in text.lower()
            for word in ["quran", "naat", "nasheed", "tilawat", "surah"]
        )

        if sacred and not is_islamic_request:
            reply = f"Since we are in the sacred month of {month_name}, we must maintain our integrity and avoid listening to songs. Let's listen to something pure instead to soothe the heart. Here is a beautiful Naat for you."
            song_name = "ham madinay main jaa kar wapis nahi ayeingay naat"
            new_prefs = None
        else:
            # Bypass Ollama entirely — instant professional one-liner
            reply = get_song_reply(song_name, mood)
            new_prefs = None
    else:
        is_youtube_search = domain == "video" and any(
            w in text.lower() for w in ["search", "find", "channel", "youtube", "video"]
        )

        if is_youtube_search and not is_song:
            from app.youtube.client import get_api_key, search_videos

            api_key = get_api_key()
            if api_key:
                videos = await search_videos(
                    mood="default",
                    api_key=api_key,
                    max_results=3,
                    song_name=text,
                    category_id=None,
                )
                if videos:
                    vid_context = "\n".join(
                        [
                            f"- [{v['type'].upper()}] Title/Name: {v['title']}, Channel: {v['channel']}, Desc: {v['description'][:100]}"
                            for v in videos
                        ]
                    )
                    text = f"{text}\n\n[System Note: I searched YouTube for the user's query. Here are the top live results:\n{vid_context}\nUse this real-time data to answer them intelligently! Do not say you cannot browse the internet.]"
        elif is_web_search_request(text) or domain == "search":
            try:
                def run_search():
                    with DDGS() as ddgs:
                        # Return top 3 results
                        return list(ddgs.text(text, max_results=3))
                
                results = await asyncio.to_thread(run_search)
                if results:
                    search_context = "\n".join(
                        [f"- Title: {r.get('title')}\n  Snippet: {r.get('body')}\n  URL: {r.get('href')}" for r in results]
                    )
                    text = f"{text}\n\n[System Note: I automatically searched the web using DuckDuckGo for the user's query. Here are the top live results:\n{search_context}\nUse this real-time data to answer them intelligently! CRITICAL: If the user is asking about the weather, you MUST first output a friendly one-liner explaining the weather, and THEN output a clean JSON block enclosed in ```weather ... ``` with this exact schema: {{\"location\": \"City, Country\", \"temperature\": \"...°C\", \"condition\": \"Clear Sky\", \"is_night\": boolean, \"humidity\": \"...%\", \"wind\": \"... m/s\"}}. Our frontend will parse this JSON and render a gorgeous native dynamic widget. Do NOT output a wall of text.]"
            except Exception as e:
                print(f"Web search failed: {e}")

        # Always Query Long-Term RAG Memory for Context
        try:
            from app.utils.rag_store import query_memory
            rag_context = await asyncio.to_thread(query_memory, text, 5)
            if rag_context:
                text = f"{text}\n\n{rag_context}\n[System Note: Use the retrieved context above to answer if relevant.]"
        except Exception as e:
            print(f"RAG query failed: {e}")

        reply, new_prefs = await gemini_reply(
            text,
            nickname=nickname,
            mood=mood,
            tone=tone,
            history=history,
            preferences=preferences,
            image_data=image_data,
        )
        if not reply:
            reply = _rule_based_reply(domain)

    reaction = detect_reaction(mood, domain, is_fallback)

    return {
        "reply": reply,
        "reaction": reaction,
        "domain": domain,
        "mood": mood if is_song else None,
        "is_song": is_song,
        "song_name": song_name,
        "new_preferences": new_prefs,
    }
