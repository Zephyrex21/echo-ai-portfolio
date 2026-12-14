import pytest
import httpx
import main
import speech
from fastapi.testclient import TestClient

client = TestClient(main.app)


@pytest.fixture(autouse=True)
def isolated_speech_client(monkeypatch):
    # The provider is mocked. Avoid initializing host-specific proxy transports.
    for name in ("ALL_PROXY", "HTTPS_PROXY", "HTTP_PROXY"):
        monkeypatch.delenv(name, raising=False)
        monkeypatch.delenv(name.lower(), raising=False)


def test_voice_provider(monkeypatch):
    monkeypatch.setattr(speech, "used", speech.deque())
    monkeypatch.delenv("SARVAM_API_KEY", raising=False)
    assert client.get("/health").json()["speechProvider"] is None
    assert client.post("/api/speech", json={"text": "hello"}).status_code == 503
    monkeypatch.setenv("SARVAM_API_KEY", "fixture")
    health = client.get("/health")
    assert health.json()["speechProvider"] == "online" and "fixture" not in health.text
    calls = []

    async def fake(self, url, headers, json):
        assert url == "https://api.sarvam.ai/text-to-speech/stream"
        assert headers["api-subscription-key"] == "fixture"
        assert json["speaker"] == "ishita_enhi_companion"
        assert json["model"] == "bulbul:v4-flash"
        assert json["output_audio_codec"] == "mp3"
        calls.append((json["text"], json["language_code"]))
        return httpx.Response(200, content=b"audio", headers={"content-type": "audio/mpeg"},
                              request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx.AsyncClient, "post", fake)
    for language, text in [("en-IN", "Hello"), ("hi-IN", "नमस्ते")]:
        response = client.post("/api/speech", json={"text": text, "language": language})
        assert response.content == b"audio"
        assert response.headers["cache-control"] == "no-store"
        assert calls[-1] == (text, language)
    for body in [{"text": "a"*2601}, {"text": "x", "language": "es-ES"},
                 {"text": "x", "speaker": "other"}]:
        assert client.post("/api/speech", json=body).status_code == 422
    speech.used.append((speech.time.monotonic(), 4000))
    assert client.post("/api/speech", json={"text": "hi"}).status_code == 429
    assert len(calls) == 2


def test_voice_failure(monkeypatch):
    monkeypatch.setenv("SARVAM_API_KEY", "fixture")
    monkeypatch.setattr(speech, "used", speech.deque())

    async def reject(*args, **kwargs):
        raise httpx.ReadTimeout("fixture")

    monkeypatch.setattr(httpx.AsyncClient, "post", reject)
    response = client.post("/api/speech", json={"text": "Hello"})
    assert response.status_code == 503 and "fixture" not in response.text
