"""
Shared rate limiter instance.

Defined here (not in main.py) to avoid circular imports:
  main.py → app.api.chat → main.py  ← circular!

Instead:
  main.py   → app.limiter (registers state)
  chat.py   → app.limiter (uses decorator)
"""

from slowapi import Limiter
from fastapi import Request

def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "127.0.0.1"

limiter = Limiter(key_func=get_client_ip, default_limits=["60/minute"])
