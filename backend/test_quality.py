"""Regression set for grounding and identity boundaries, independent of a provider key."""

import json
import httpx
import pytest
import main
from fastapi.testclient import TestClient

client = TestClient(main.app)


@pytest.mark.parametrize(
    "question,expected",
    main.read("evaluation"),
)
def test_rank_one(question, expected):
    results = main.lookup(question)
    assert (results[0].id if results else None) == expected
    assert all(main.refs([r]) for r in results)


def test_generated_stream(monkeypatch):
    monkeypatch.setattr(main, "key", "fixture")
    result = json.dumps(
        {"passages": [{"id": "candidate", "text": "Saurabh studies at NSUT."}]}
    )
    body = (
        "".join(
            "data: " + json.dumps({"choices": [{"delta": {"content": part}}]}) + "\n\n"
            for part in (result[:18], result[18:])
        )
        + "data: [DONE]\n\n"
    )
    real = httpx.AsyncClient
    transport = httpx.MockTransport(lambda request: httpx.Response(200, text=body))
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kw: real(transport=transport, **kw)
    )
    rows = [
        json.loads(line)
        for line in client.post(
            "/api/chat", json={"question": "What does his profile say about him?"}
        ).text.splitlines()
    ]
    assert (
        "".join(r["data"] for r in rows if r["type"] == "text")
        == "Saurabh studies at NSUT."
    )
    assert rows[-2]["data"] == main.refs([main.cards["candidate"]])


def test_limits_and_cache():
    main.hits.clear()
    assert client.post("/api/chat", content=b"x" * 65537).status_code == 413
    for _ in range(30):
        assert (
            client.post("/api/job-match", json={"description": "Python"}).status_code
            == 200
        )
    assert (
        client.post("/api/job-match", json={"description": "Python"}).status_code == 429
    )
    main.hits.clear()
    assert client.get("/api/profile").headers["cache-control"] == "no-store"


def test_answer_trace(monkeypatch):
    monkeypatch.setattr(main, "key", None)
    events = [
        json.loads(row)
        for row in client.post(
            "/api/chat", json={"question": "Can it query a spreadsheet?"}
        ).text.splitlines()
    ]
    trace = events[-1]["data"]
    assert trace["records"][0]["selected"] and trace["records"][0]["cosine"] > 0
    assert trace["sources"] == len(events[-2]["data"])
    assert "spreadsheet" not in str(trace)


def test_evaluation():
    result = client.get("/api/evaluation").json()
    assert len(result["rows"]) >= 29
    assert all(
        r["actual"] == r["expected"] and bool(r["actual"]) == r["linked"]
        for r in result["rows"]
    )
    assert result["p95"] >= result["median"]


@pytest.mark.parametrize(
    "role", ["Technical", "Systems", "Recruiter", "Behavioural", "System design", "HR"]
)
def test_round_schema(role):
    payload = main.Practice(
        project="agentic-rag-assistant", role=role, question="Why?", answer="Test retrieval"
    )
    assert payload.role == role


def test_practice(monkeypatch):
    monkeypatch.setattr(main, "key", None)
    data = dict(
        project="agentic-rag-assistant",
        answer="Test retrieval",
        role="Technical",
        question="Why?",
    )
    assert client.post("/api/interview", json=data).status_code == 503
    assert (
        client.post("/api/interview", json={**data, "answer": " " * 2}).status_code
        == 422
    )
    assert (
        client.post("/api/interview", json={**data, "project": "unlisted"}).status_code
        == 422
    )


@pytest.mark.parametrize(
    "q,language,expected",
    [
        ("उनकी पढ़ाई", "auto", "सौरभ"),
        ("¿Cuál es su promedio?", "auto", "7.36"),
        ("DSA", "hi", "450+"),
        ("¿Cuál es su teléfono?", "auto", "No encontré"),
        ("Show projects", "es", "Extracto en inglés"),
    ],
)
def test_local_languages(monkeypatch, q, language, expected):
    monkeypatch.setattr(main, "key", None)
    response = client.post("/api/chat", json=dict(question=q, language=language))
    assert expected in "".join(
        e["data"]
        for e in map(json.loads, response.text.splitlines())
        if e["type"] == "text"
    )


def test_operational_metrics(monkeypatch):
    monkeypatch.setattr(main, "key", None)
    client.post("/api/chat", json={"question": "private-marker CGPA"})
    result = client.get("/api/activity")
    assert "private-marker" not in result.text
    assert result.json()["responses"]
    assert "benchmarkHits" in result.json()
