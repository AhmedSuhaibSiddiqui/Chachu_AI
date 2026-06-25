"""
Maps detected mood + domain to a UI reaction type.
The reaction is used by the frontend to play sound effects / show animations.
"""


def detect_reaction(mood: str, domain: str, is_general_fallback: bool) -> str:
    # Struggle / motivation priority
    if mood == "struggling":
        return "hype"
    if mood in ("sad", "tired"):
        return "comfort"
    if mood in ("stressed", "confused", "angry"):
        return "comfort"
    if mood == "motivational":
        return "hype"
    if mood in ("excited", "party", "happy"):
        return "hype"
    # Domain-specific motivation
    if domain in ("coding", "study", "finance"):
        return "hype"
    if is_general_fallback:
        return "neutral"
    return "neutral"
