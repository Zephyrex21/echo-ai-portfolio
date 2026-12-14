"""Optional, bounded server-side synthesis with one fixed voice."""
import asyncio
from html import escape
import os
import re
import time
from collections import deque

import httpx
from fastapi import HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field

used = deque()
slots = asyncio.Semaphore(2)


class Narration(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    text: str = Field(min_length=1, max_length=2600)


def region():
    location = os.getenv("AZURE_SPEECH_REGION", "").strip().lower()
    if re.fullmatch("[a-z0-9]{3,30}", location) and os.getenv("AZURE_SPEECH_KEY"):
        return location
    return ""


async def synthesize(item: Narration):
    location = region()
    if not location:
        raise HTTPException(503, "Use a device voice")
    now = time.monotonic()
    while used and used[0][0] < now - 3600:
        used.popleft()
    # Process-local ceiling, in addition to normal request throttling.
    if sum(size for _, size in used) + len(item.text) > 12000:
        raise HTTPException(429, "Speech allowance reached")
    used.append((now, len(item.text)))
    xml = ('<speak version="1.0" xml:lang="en-IN">'
           '<voice name="en-IN-NeerjaNeural">' + escape(item.text) + '</voice></speak>')
    try:
        async with asyncio.timeout(14), slots, httpx.AsyncClient(timeout=12) as client:
            result = await client.post(
                f"https://{location}.tts.speech.microsoft.com/cognitiveservices/v1",
                headers={
                    "Ocp-Apim-Subscription-Key": os.environ["AZURE_SPEECH_KEY"],
                    "Content-Type": "application/ssml+xml",
                    "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
                    "User-Agent": "ECHO-portfolio",
                },
                content=xml.encode(),
            )
            result.raise_for_status()
            if result.content and result.headers.get("content-type","").startswith("audio/"):
                return Response(result.content, media_type="audio/mpeg")
    except (TimeoutError, httpx.HTTPError):
        pass
    raise HTTPException(503, "Speech unavailable")
