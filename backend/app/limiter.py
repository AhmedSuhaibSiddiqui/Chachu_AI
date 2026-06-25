"""
Shared rate limiter instance.

Defined here (not in main.py) to avoid circular imports:
  main.py → app.api.chat → main.py  ← circular!

Instead:
  main.py   → app.limiter (registers state)
  chat.py   → app.limiter (uses decorator)
"""

from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])
