import { Choice } from "./Choice";
import { useRef, useState, useEffect } from "react";
import { Mic, MicOff, Volume2, Square } from "lucide-react";
type Recognizer = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
};
const platform = window as Window & {
  SpeechRecognition?: new () => Recognizer;
  webkitSpeechRecognition?: new () => Recognizer;
};
const Recognition =
  platform.SpeechRecognition || platform.webkitSpeechRecognition;
export function Voice({
  language,
  change,
  append,
  listening,
  setListening,
}: {
  language: string;
  change: (lang: string) => void;
  append: (text: string) => void;
  listening: boolean;
  setListening: (value: boolean) => void;
}) {
  const current = useRef<Recognizer | null>(null);
  const [error, show] = useState("");
  useEffect(
    () => () => {
      const old = current.current;
      current.current = null;
      old?.abort();
      setListening(false);
    },
    [setListening],
  );
  function capture() {
    if (!Recognition) return;
    if (current.current) {
      current.current.abort();
      return;
    }
    show("");
    const recognizer = new Recognition();
    current.current = recognizer;
    recognizer.lang = language;
    recognizer.onresult = (e) => {
      if (current.current === recognizer) append(e.results[0][0].transcript);
    };
    recognizer.onerror = (e) => {
      if (e.error !== "aborted")
        show(
          "Voice input unavailable. Check microphone access or type your question.",
        );
    };
    recognizer.onend = () => {
      current.current = null;
      setListening(false);
    };
    try {
      recognizer.start();
      setListening(true);
    } catch {
      recognizer.onend();
      show("Unable to start voice input.");
    }
  }
  return (
    <div className="voice">
      <Choice
        label="Voice language"
        value={language}
        disabled={listening}
        onChange={change}
        options={["en-IN", "hi-IN"]}
        names={{ "en-IN": "English", "hi-IN": "हिन्दी" }}
        short={language === "hi-IN" ? "हिं" : "EN"}
      />
      {Recognition && (
        <button
          aria-label={listening ? "Stop listening" : "Dictate question"}
          title="Dictate using browser speech recognition"
          onClick={capture}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      )}
      {error && (
        <small role="alert" onClick={() => show("")}>
          {error}
        </small>
      )}
    </div>
  );
}
export function ReadAloud({
  text,
  language,
  playing,
  toggle,
}: {
  text: string;
  language: string;
  playing: boolean;
  toggle: (v: boolean) => void;
}) {
  if (!window.speechSynthesis) return null;
  function speak() {
    speechSynthesis.cancel();
    if (playing) {
      toggle(false);
      return;
    }
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = language;
    speech.onend = speech.onerror = () => toggle(false);
    toggle(true);
    speechSynthesis.speak(speech);
  }
  return (
    <button onClick={speak}>
      {playing ? <Square size={14} /> : <Volume2 size={14} />}
      {playing ? "Stop voice" : "Read aloud"}
    </button>
  );
}
