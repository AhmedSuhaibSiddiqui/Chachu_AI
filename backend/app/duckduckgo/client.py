import asyncio
import logging
from duckduckgo_search import DDGS

log = logging.getLogger("app.duckduckgo")

async def search_web(query: str, max_results: int = 3) -> list[dict]:
    """
    Search DuckDuckGo for the query and return a list of results.
    Each result has 'title', 'body', and 'href'.
    """
    def _do_search():
        try:
            log.debug(f"Querying DuckDuckGo: '{query}'")
            with DDGS() as ddgs:
                results = list(ddgs.text(query, max_results=max_results))
                return results
        except Exception as e:
            log.error(f"DuckDuckGo search failed: {e}")
            return []

    # Run blocking DDGS in a thread
    return await asyncio.to_thread(_do_search)
