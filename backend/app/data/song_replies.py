"""
Song search reply templates — used instead of Ollama for music requests.
Ollama is bypassed entirely for song/mood queries to avoid verbose responses.
"""

import random

# Named song search — user said "play X" or "song named X"
_NAMED_TEMPLATES = [
    "Searching for **{name}** — one moment.",
    "On it — pulling up **{name}** for you.",
    "Got it. Finding **{name}** right now.",
    "Looking up **{name}**.",
    "**{name}** — searching YouTube now.",
    "Sure, fetching **{name}** for you.",
]

# Mood-based search — user asked for music by mood
_MOOD_TEMPLATES = [
    "Curating a **{mood}** track for you.",
    "Finding something **{mood}** — give me a second.",
    "On it — searching for a **{mood}** vibe.",
    "Sure, looking for a **{mood}** track right now.",
    "Pulling up a **{mood}** pick for you.",
]

# Generic music request — no specific song or mood detected
_GENERIC_TEMPLATES = [
    "Searching for a track for you.",
    "On it — fetching some music.",
    "Finding something good for you.",
    "Let me pull up a track.",
]


def get_song_reply(song_name: str | None, mood: str) -> str:
    """
    Return a short, professional one-liner for a music request.
    Never calls Ollama — instant response with zero latency.
    """
    if song_name:
        return random.choice(_NAMED_TEMPLATES).format(name=song_name)
    if mood and mood != "default":
        return random.choice(_MOOD_TEMPLATES).format(mood=mood)
    return random.choice(_GENERIC_TEMPLATES)
