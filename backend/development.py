"""Bounded public ECHO repository snapshot. Never send visitor data to GitHub."""

import asyncio
import json
from pathlib import Path
import re
import time

import httpx

ROOT = "https://api.github.com/repos/Zephyrex21/echo-ai-portfolio"
snapshot = json.loads(
    Path(__file__).with_name("release_snapshot.json").read_text(encoding="utf-8")
)
cached = None
retry_at = 0
lock = asyncio.Lock()


async def read():
    global cached, retry_at
    async with lock:
        if time.monotonic() < retry_at:
            return cached
        try:
            async with asyncio.timeout(9), httpx.AsyncClient(timeout=8) as session:
                history, checks = await asyncio.gather(
                    session.get(ROOT + "/commits?sha=main&per_page=6"),
                    session.get(
                        ROOT
                        + "/actions/workflows/verify.yml/runs?branch=main&per_page=6"
                    ),
                )
                history.raise_for_status()

                commits = [
                    {
                        "sha": c["sha"],
                        "title": c["commit"]["message"].splitlines()[0][:150],
                        "at": c["commit"]["committer"]["date"],
                        "signed": c["commit"]["verification"]["verified"] is True,
                    }
                    for c in history.json()
                    if re.fullmatch("[a-f0-9]{40}", c["sha"])
                ]
                head = commits[0]["sha"]
                run = next(
                    (
                        r
                        for r in (
                            checks.json()["workflow_runs"] if checks.is_success else []
                        )
                        if r["head_sha"] == head
                    ),
                    None,
                )
                cached = {
                    "commits": commits,
                    "checked": int(time.time()),
                    "stale": False,
                    "run": int(run["id"]) if run else None,
                    "status": (run["conclusion"] or run["status"])
                    if run
                    else (
                        "No matching run" if checks.is_success else "Checks unavailable"
                    ),
                }
                retry_at = time.monotonic() + 300
        except (
            ImportError,
            TimeoutError,
            httpx.HTTPError,
            LookupError,
            ValueError,
            TypeError,
            AttributeError,
        ):
            retry_at = time.monotonic() + 60
            cached = {**(cached or snapshot), "stale": True}
        return cached
