import logging
import os
import time

import httpx

from app.data.mood_songs import MOOD_SEARCH_TERMS

log = logging.getLogger("app.spotify")
_token_cache: dict = {"token": None, "expires_at": 0.0}


async def _get_access_token(client_id: str, client_secret: str) -> str:
    now = time.time()
    if _token_cache["token"] and now < _token_cache["expires_at"] - 60:
        log.debug("Spotify token cache hit")
        return _token_cache["token"]  # type: ignore[return-value]
    log.info("Fetching new Spotify access token...")
    async with httpx.AsyncClient() as client:
        res = await client.post(
            "https://accounts.spotify.com/api/token",
            data={"grant_type": "client_credentials"},
            auth=(client_id, client_secret),
        )
        res.raise_for_status()
        data = res.json()
        _token_cache["token"] = data["access_token"]
        _token_cache["expires_at"] = now + data["expires_in"]
        log.info("Spotify token acquired ✅ (expires in %ds)", data["expires_in"])
        return _token_cache["token"]  # type: ignore[return-value]


async def search_tracks(
    mood: str,
    client_id: str,
    client_secret: str,
    limit: int = 3,
    song_name: str | None = None,
) -> list[dict]:
    """
    Search Spotify for tracks.
    If `song_name` is provided, search for that specific song first.
    Falls back to mood-based search terms.
    """
    try:
        token = await _get_access_token(client_id, client_secret)

        # Build search queries: specific song first, then mood fallbacks
        if song_name:
            log.info("Spotify search — named song: '%s'", song_name)
            queries = [song_name] + MOOD_SEARCH_TERMS.get(
                mood, MOOD_SEARCH_TERMS["default"]
            )
        else:
            log.info("Spotify search — mood: '%s'", mood)
            queries = MOOD_SEARCH_TERMS.get(mood, MOOD_SEARCH_TERMS["default"])

        async with httpx.AsyncClient() as client:
            for query in queries:
                log.debug("  querying: '%s'", query)
                res = await client.get(
                    "https://api.spotify.com/v1/search",
                    params={"q": query, "type": "track", "limit": limit},
                    headers={"Authorization": f"Bearer {token}"},
                )
                if res.status_code == 200:
                    items = res.json().get("tracks", {}).get("items", [])
                    tracks = [
                        {
                            "spotify_id": t["id"],
                            "name": t["name"],
                            "artist": t["artists"][0]["name"],
                        }
                        for t in items
                        if t.get("id")
                    ]
                    if tracks:
                        log.info(
                            "Spotify found %d track(s) for '%s' ✅", len(tracks), query
                        )
                        return tracks
                else:
                    log.warning(
                        "Spotify %d for query='%s' body=%s",
                        res.status_code,
                        query,
                        res.text[:200],
                    )

        log.warning(
            "Spotify returned no tracks for mood='%s' song_name='%s'", mood, song_name
        )
        return []
    except Exception as e:
        log.error("Spotify search_tracks error: %s", e)
        return []


def get_credentials() -> tuple[str, str]:
    """Read Spotify credentials from environment."""
    client_id = os.environ.get("SPOTIFY_CLIENT_ID", "")
    client_secret = os.environ.get("SPOTIFY_CLIENT_SECRET", "")
    return client_id, client_secret
