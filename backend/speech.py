"""Opt-in Indian English and Hindi narration. Only the API server knows the key."""
import asyncio
import os
import time
from collections import deque
from typing import Literal

import httpx
from fastapi import HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field

used = deque()
slots = asyncio.Semaphore(2)


class Narration(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    text: str = Field(min_length=1, max_length=2600)
    language: Literal["en-IN", "hi-IN"] = "en-IN"


def configured():
    return bool(os.getenv("SARVAM_API_KEY", "").strip())


async def synthesize(item: Narration):
    if not configured():
        raise HTTPException(503, "Use a device voice")
    now = time.monotonic()
    while used and used[0][0] < now - 86400:
        used.popleft()
    # Limit public traffic without retaining transcripts. Resets on restart.
    if sum(size for _, size in used) + len(item.text) > 4000:
        raise HTTPException(429, "Speech allowance reached")
    used.append((now, len(item.text)))
    try:
        async with asyncio.timeout(24), slots, httpx.AsyncClient(timeout=20) as client:
            result = await client.post(
                "https://api.sarvam.ai/text-to-speech/stream",
                headers={"api-subscription-key": os.environ["SARVAM_API_KEY"].strip()},
                json={
                    "text": item.text,
                    "language_code": item.language,
                    "model": "bulbul:v4-flash",
                    "speaker": "ishita_enhi_companion",
                    "output_audio_codec": "mp3",
                },
            )
            result.raise_for_status()
            if result.content and result.headers.get("content-type", "").startswith("audio/mpeg"):
                return Response(result.content, media_type="audio/mpeg",
                                headers={"Cache-Control": "no-store"})
    except (TimeoutError, httpx.HTTPError):
        pass
    raise HTTPException(503, "Speech unavailable")
