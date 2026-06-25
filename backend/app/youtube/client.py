import logging
import os

import httpx

from app.data.mood_songs import MOOD_SEARCH_TERMS

log = logging.getLogger("app.youtube")


async def search_videos(
    mood: str,
    api_key: str,
    max_results: int = 3,
    song_name: str | None = None,
    category_id: str | None = "10",
) -> list[dict]:
    """
    Search YouTube for music videos or general videos.
    If song_name is provided, searches that directly first.
    Falls back to mood-based search terms.
    """
    if song_name:
        queries = [song_name] + MOOD_SEARCH_TERMS.get(
            mood, MOOD_SEARCH_TERMS["default"]
        )
    else:
        queries = MOOD_SEARCH_TERMS.get(mood, MOOD_SEARCH_TERMS["default"])

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            for query in queries:
                log.debug("  querying YouTube: '%s'", query)
                params = {
                    "part": "snippet",
                    "q": query,
                    "type": "video" if category_id else "video,channel",
                    "maxResults": max_results,
                    "key": api_key,
                    "safeSearch": "none",
                }
                if category_id:
                    params["videoCategoryId"] = category_id
                else:
                    # When category_id is None, it means a general/channel search.
                    pass

                res = await client.get(
                    "https://www.googleapis.com/youtube/v3/search",
                    params=params,
                )

                if res.status_code != 200:
                    log.warning(
                        "YouTube API %d for query='%s' body=%s",
                        res.status_code,
                        query,
                        res.text[:300],
                    )
                    continue

                items = res.json().get("items", [])
                videos = []
                for item in items:
                    id_obj = item.get("id", {})
                    vid_id = id_obj.get("videoId")
                    channel_id = id_obj.get("channelId")
                    if vid_id or channel_id:
                        videos.append(
                            {
                                "id": vid_id or channel_id,
                                "video_id": vid_id or channel_id,
                                "type": "video" if vid_id else "channel",
                                "title": item["snippet"]["title"],
                                "channel": item["snippet"]["channelTitle"],
                                "description": item["snippet"].get("description", ""),
                                "thumbnail": item["snippet"]["thumbnails"]
                                .get("medium", {})
                                .get("url", ""),
                            }
                        )

                if videos:
                    log.info(
                        "YouTube found %d video(s) for '%s' \u2705", len(videos), query
                    )
                    return videos

        log.warning(
            "YouTube returned no videos for mood='%s' song_name='%s'", mood, song_name
        )
        return []

    except Exception as e:
        log.error("YouTube search_videos error: %s", e)
        return []


def get_api_key() -> str:
    return os.environ.get("YOUTUBE_API_KEY", "")
