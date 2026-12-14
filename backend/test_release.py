import asyncio
import json

import development
import httpx
import main
import pytest


@pytest.mark.parametrize(
    "query,expected",
    [
        ("Query a spreadsheet", "ai-data-analyst-agent"),
        ("Shortest paths", "routelab-network-routing-simulator"),
        ("Heart signals", "pulselab-rough-fuzzy-ecg"),
        ("encrypted file sharing", "cryptex-file-sharing"),
        ("Prompt compression", "context-engineering-toolkit"),
    ],
)
def test_explorer(query, expected):
    assert main.library(main.Search(query=query))[0]["id"] == expected


def test_source_boundaries():
    assert len(main.sections.items) == 24
    for key, (row, _, _) in main.sections.items.items():
        lo, hi = map(int, row["lines"].split("-"))
        assert 0 < lo <= hi
        assert main.citation(key).endswith(f"#L{lo}-L{hi}")
        assert row["blob"] == main.sources[key].blob
    assert main.sections.search("qzxyzqw") == []


def test_answer_checks_and_aggregates():
    checks = main.quality.checks(
        main.cards, main.grounded_response, main.interview_match
    )
    assert len(checks) == 9 and all(c["passed"] for c in checks)
    hours = json.loads(main.activity().body)["hours"]
    assert len(hours) == 6
    assert all(set(h) == {"hour", "requests"} for h in hours)


def test_health_never_inherits_another_commits_result(monkeypatch):
    sha = "a" * 40

    def respond(request):
        if "commits" in request.url.path:
            return httpx.Response(
                200,
                json=[
                    {
                        "sha": sha,
                        "commit": {
                            "message": "Title\nbody",
                            "committer": {"date": "2026-12-14"},
                            "verification": {"verified": False},
                        },
                    }
                ],
            )
        return httpx.Response(
            200,
            json={
                "workflow_runs": [
                    {"head_sha": "b" * 40, "id": 55, "conclusion": "success"}
                ]
            },
        )

    client = httpx.AsyncClient
    monkeypatch.setattr(development, "cached", None)
    monkeypatch.setattr(development, "retry_at", 0)
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda **kw: client(
            transport=httpx.MockTransport(respond), trust_env=False, **kw
        ),
    )
    data = asyncio.run(development.read())
    assert data["status"] == "No matching run" and data["run"] is None
    assert data["commits"][0]["title"] == "Title"
    monkeypatch.setattr(development, "retry_at", 0)
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda **kw: client(
            transport=httpx.MockTransport(lambda r: httpx.Response(503)),
            trust_env=False,
            **kw,
        ),
    )
    old = asyncio.run(development.read())
    assert old["stale"] and old["commits"] == data["commits"]


def test_snapshot_on_cold_github_outage(monkeypatch):
    monkeypatch.setattr(development, "cached", None)
    monkeypatch.setattr(development, "retry_at", 0)

    def unavailable(**kwargs):
        raise httpx.ConnectTimeout("offline")

    monkeypatch.setattr(httpx, "AsyncClient", unavailable)
    data = asyncio.run(development.read())
    assert data["snapshot"] and data["stale"] and data["commits"]
    assert data["commits"][0]["sha"] == "525c4869f9ced89519a9b4770004148966ad36d9"
    assert data["run"] == 49258067465 and data["status"] == "success"
