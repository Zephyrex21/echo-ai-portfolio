import httpx
import main
import speech
from fastapi.testclient import TestClient

client = TestClient(main.app)


def test_voice_provider(monkeypatch):
    for name in ("ALL_PROXY","all_proxy","HTTP_PROXY","HTTPS_PROXY","http_proxy","https_proxy"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.delenv("AZURE_SPEECH_KEY", raising=False)
    assert client.post("/api/speech", json={"text":"hello"}).status_code == 503
    monkeypatch.setenv("AZURE_SPEECH_KEY","fixture")
    monkeypatch.setenv("AZURE_SPEECH_REGION","centralindia")
    async def fake(self,url,headers,content):
        assert b"en-IN-NeerjaNeural" in content and b"&lt;hello&gt;" in content
        return httpx.Response(200, content=b"audio",headers={"content-type":"audio/mpeg"},request=httpx.Request("POST",url))
    monkeypatch.setattr(httpx.AsyncClient,"post",fake)
    assert client.post("/api/speech",json={"text":"<hello>"}).content == b"audio"
    assert client.post("/api/speech",json={"text":"a"*2601}).status_code==422
