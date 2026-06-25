"""
Mood & emotion detection engine.

Detects mood from text using keyword matching + negation guard.
Priority order matters: specific emotional states before generic ones.
"""

from app.data.keywords import MOOD_KEYWORDS

# Negation words — if these appear before a keyword, invert the signal
_NEGATIONS = {
    "not",
    "no",
    "never",
    "don't",
    "doesn't",
    "didn't",
    "can't",
    "won't",
    "nahi",
    "na",
    "nope",
}

# Struggle/giving-up signals — trigger motivation boost even without explicit keyword
_STRUGGLE_SIGNALS = {
    "i quit",
    "giving up",
    "give up",
    "can't do this",
    "i can't",
    "it's too hard",
    "too difficult",
    "impossible",
    "what's the point",
    "no point",
    "i'm done",
    "i'll never",
    "i will never",
    "not good enough",
    "i suck",
    "i'm terrible",
    "kya fayda",
    "nahi hoga",
    "nahi kar sakta",
    "nahi kar sakti",
    "chhor deta",
    "chhor deti",
    "thak gaya",
    "thak gayi",
    "haar gaya",
    "haar gayi",
}

# Mood priority order — more specific/urgent moods checked first
_PRIORITY: list[str] = [
    "stressed",
    "angry",
    "sad",
    "tired",
    "confused",
    "motivational",
    "excited",
    "happy",
    "romantic",
    "nostalgic",
    "party",
    "chill",
]


def _has_negation(words: list[str], keyword_index: int) -> bool:
    """Check if a negation word appears in the 3 words before the keyword."""
    start = max(0, keyword_index - 3)
    preceding = set(words[start:keyword_index])
    return bool(preceding & _NEGATIONS)


def detect_mood(text: str) -> str:
    """
    Detect user mood from message text.

    Returns one of the MOOD_KEYWORDS keys, 'struggling' for give-up signals,
    or 'default' if nothing is detected.
    """
    lower = text.lower()
    words = lower.split()

    # Check for give-up / struggle signals first (triggers motivation boost)
    for signal in _STRUGGLE_SIGNALS:
        if signal in lower:
            return "struggling"

    # Priority-ordered mood detection with basic negation guard
    for mood in _PRIORITY:
        keywords = MOOD_KEYWORDS.get(mood, set())
        for kw in keywords:
            if kw in lower:
                # Find position of keyword in word list for negation check
                kw_words = kw.split()
                try:
                    idx = next(
                        i
                        for i in range(len(words))
                        if words[i : i + len(kw_words)] == kw_words
                    )
                    if not _has_negation(words, idx):
                        return mood
                except StopIteration:
                    continue

    return "default"
