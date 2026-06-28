import re

from app.data.keywords import DOMAIN_KEYWORDS, SONG_TRIGGERS

_PRIORITY_ORDER = ["search", "cooking", "coding", "video", "design", "study"]

# Patterns to extract a named song from user message
_SONG_NAME_PATTERNS = [
    re.compile(r"(?:named?|called?|\"([^\"]+)\"|'([^']+)'|:\s*)(.+)", re.IGNORECASE),
    re.compile(
        r"(?:play|bajao|suno|suggest|recommend)\s+(?:song\s+)?(.+)", re.IGNORECASE
    ),
]

# Extended song trigger keywords
_SONG_TRIGGER_WORDS = SONG_TRIGGERS | {
    "play",
    "bajao",
    "suno",
    "recommend",
    "suggest",
    "chalao",
}


def detect_domain(text: str) -> str:
    lower = text.lower()
    for domain in _PRIORITY_ORDER:
        pattern = r"\b(?:" + "|".join(map(re.escape, DOMAIN_KEYWORDS[domain])) + r")\b"
        if re.search(pattern, lower):
            return domain
    return "general"


def is_song_request(text: str) -> bool:
    lower = text.lower()
    pattern = r"\b(?:" + "|".join(map(re.escape, _SONG_TRIGGER_WORDS)) + r")\b"
    return bool(re.search(pattern, lower))


def extract_song_name(text: str) -> str | None:
    """
    Try to extract a specific song/artist name from the user message.
    e.g. "play a song named Naray Baran" → "Naray Baran"
         "bajao Rahat Fateh Ali Khan" → "Rahat Fateh Ali Khan"
    """
    lower = text.lower()

    # Pattern: "named X", "called X"
    m = re.search(r"(?:named?|called?)\s+(.+)", lower)
    if m:
        name = m.group(1).strip()
        # Remove trailing filler words
        name = re.sub(r"\s+(please|plz|yaar|bhai|se)$", "", name).strip()
        if name:
            return text[m.start(1) : m.start(1) + len(name)]  # preserve original case

    # Pattern: quoted string "song name" or 'song name'
    m = re.search(r'["\']([^"\']+)["\']', text)
    if m:
        return m.group(1).strip()

    # Pattern: "play X" / "bajao X" / "suno X" where X is NOT a generic word
    m = re.search(r"(?:play|bajao|suno|chalao)\s+(?:a\s+)?(?:song\s+)?(.+)", lower)
    if m:
        candidate = m.group(1).strip()
        # Ignore if it's just a generic filler
        generic = {"song", "gaana", "gana", "music", "koi", "ek", "me", "mujhe"}
        words = candidate.split()
        meaningful = [w for w in words if w not in generic]
        if meaningful and len(" ".join(meaningful)) > 2:
            # Return with original case
            start = text.lower().find(candidate)
            if start != -1:
                return text[start : start + len(candidate)].strip()

    return None

def is_web_search_request(text: str) -> bool:
    lower = text.lower()
    search_keywords = [
        "search for", "look up", "google", "what is the latest", 
        "current news", "weather in", "how is the weather", "current time",
        "latest version of"
    ]
    for kw in search_keywords:
        if kw in lower:
            return True
    
    # Also trigger on questions that are highly likely to need search
    if re.search(r"who is .* currently", lower) or re.search(r"what is .* right now", lower):
        return True
        
    return False
