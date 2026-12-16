import { neural, narrate, narrateAnswer, silence, selected, missing } from "./Speech";
import { Choice } from "./Choice";
import { useRef, useState, useEffect } from "react";
import { Mic, MicOff, Volume2, Square } from "lucide-react";
type Recognizer = {
  interimResults?: boolean;
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: {
    results: ({ transcript: string }[] & { isFinal?: boolean })[];
  }) => void;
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
  function stopCapture() {
    const old = current.current;
    if (!old) return;
    current.current = null;
    setListening(false);
    old.abort();
  }
  useEffect(() => {
    function pause() {
      if (document.hidden) stopCapture();
    }
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      stopCapture();
    };
  }, [setListening]);
  function capture() {
    if (!Recognition) return;
    if (current.current) return stopCapture();
    show("");
    const recognizer = new Recognition();
    current.current = recognizer;
    recognizer.lang = language;
    recognizer.onresult = (e) => {
      if (current.current === recognizer) append(e.results[0][0].transcript);
    };
    recognizer.onerror = (e) => {
      if (current.current === recognizer && e.error !== "aborted")
        show(
          "Voice input unavailable. Check microphone access or type your question.",
        );
    };
    recognizer.onend = () => {
      if (current.current !== recognizer) return;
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
  const [error, warn] = useState("");
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => {
    stop.current();
    toggle(false);
  }, [text, language, toggle]);
  if (!window.speechSynthesis && !neural(language)) return null;
  function speak() {
    stop.current();
    warn("");
    if (playing) {
      toggle(false);
      return;
    }
    toggle(true);
    stop.current = narrateAnswer(
      text,
      language,
      () => toggle(false),
      (reason) => {
        toggle(false);
        warn(reason);
      },
    );
  }
  return (
    <>
      <button onClick={speak}>
        {playing ? <Square size={14} /> : <Volume2 size={14} />}
        {playing ? "Stop voice" : "Read aloud"}
      </button>
      {!playing && neural(language) && <small>Online narration</small>}
      {error && <small role="status">{error}</small>}
    </>
  );
}

import { Headphones, X } from "lucide-react";
import { Orb } from "./Orb";
import { audioLevel } from "./level";

export function Talk({
  language,
  send,
  cancel,
  disabled,
}: {
  language: string;
  send: (text: string) => Promise<string | undefined>;
  cancel: () => void;
  disabled: boolean;
}) {
  const [status, show] = useState("Ready");
  const [transcript, record] = useState<string[]>([]);
  const [caption, display] = useState("");
  const [questionText, questionCaption] = useState(""),
    [wide, expand] = useState(true);
  const [handsFree, auto] = useState(false);
  const interrupt = useRef(() => {});
  const meter = useRef<HTMLDivElement>(null);

  const popup = useRef<HTMLDialogElement>(null);
  const end = useRef<() => void>(() => {});
  const latest = useRef(send);
  latest.current = send;
  const running = useRef(false);
  useEffect(() => {
    function pause() {
      if (document.hidden && running.current) end.current();
    }
    document.addEventListener("visibilitychange", pause);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      end.current();
    };
  }, []);
  async function start() {
    if (!Recognition || running.current) return;
    if (!neural(language) && !selected(language)) {
      show(missing(language));
      return;
    }
    running.current = true;
    let closed = false,
      pending = false,
      frame = 0,
      timer = 0;
    let canInterrupt = false,
      hotSince = 0,
      speakingSince = 0,
      turn = 0;
    let capture: MediaStream | undefined,
      ctx: AudioContext | undefined,
      listener: Recognizer | undefined;
    function finish(message = "Paused") {
      if (closed) return;
      closed = true;
      running.current = false;
      if (pending) cancel();
      listener?.abort();
      silence();
      capture?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      audioLevel.current = 0;
      show(message);
    }
    end.current = finish;
    display("");
    questionCaption("");
    show("Starting microphone…");
    try {
      ctx = new AudioContext();
      await ctx.resume();
      if (closed) return;
      capture = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true },
      });
      if (closed) {
        capture.getTracks().forEach((t) => t.stop());
        return;
      }
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(capture).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      function tick() {
        analyser.getByteTimeDomainData(samples);
        const rms = Math.sqrt(
          samples.reduce((n, s) => n + (s - 128) ** 2, 0) / samples.length,
        );
        audioLevel.current =
          0.7 * audioLevel.current + 0.3 * Math.min(1, rms / 16);
        if (meter.current)
          meter.current.style.setProperty(
            "--voice",
            String(Math.min(1, audioLevel.current * 5)),
          );
        if (
          handsFree &&
          canInterrupt &&
          performance.now() - speakingSince > 550
        ) {
          if (rms > 16) {
            hotSince ||= performance.now();
            if (performance.now() - hotSince > 240) interrupt.current();
          } else hotSince = 0;
        }
        if (!closed) frame = requestAnimationFrame(tick);
      }
      tick();
      function listen() {
        if (closed || !Recognition) return;
        if (document.hidden) return finish();
        canInterrupt = false;
        hotSince = 0;
        const id = ++turn;
        interrupt.current = () => {};
        try {
          const rec = new Recognition();
          listener = rec;
          rec.lang = language;
          rec.interimResults = true;
          let received = false;
          rec.onend = () => {
            if (!received && id === turn && !closed)
              finish("No speech detected. Start again when ready.");
          };
          rec.onerror = () => {
            if (!received && id === turn && !closed)
              finish("Speech input stopped. Check permissions or use text.");
          };
          rec.onresult = async (e) => {
            if (received || closed || id !== turn) return;
            const question = e.results[0][0].transcript.trim().slice(0, 1800);
            if (e.results[0].isFinal === false) {
              display(question);
              return;
            }
            if (!question) return finish();
            received = true;
            rec.abort();
            record((t) => [...t.slice(-19), "You · " + question]);
            questionCaption(question);
            display(question);
            show("Thinking");
            pending = true;
            interrupt.current = () => {
              if (closed || !pending || id !== turn) return;
              cancel();
              show("Stopping…");
              interrupt.current = () => {};
              pending = false;
            };
            const text = await latest.current(question);
            const interrupted = !pending;
            pending = false;
            if (closed || id !== turn) return;
            if (interrupted) {
              listen();
              return;
            }
            if (!text) return finish("Answer interrupted. Try again.");
            record((t) => [...t.slice(-19), "ECHO · " + text]);
            display(text);
            show("Speaking");
            canInterrupt = true;
            speakingSince = performance.now();
            interrupt.current = () => {
              if (!closed && canInterrupt && id === turn) {
                canInterrupt = false;
                silence();
                clearTimeout(timer);
                listen();
              }
            };
            narrate(
              text,
              language,
              () => {
                if (!closed && id === turn) {
                  canInterrupt = false;
                  show("Resuming…");
                  timer = window.setTimeout(listen, 220);
                }
              },
              finish,
            );
          };
          rec.start();
          show("Listening");
        } catch {
          finish("Could not start speech recognition.");
        }
      }
      listen();
    } catch {
      finish("Microphone unavailable. Check browser permissions.");
    }
  }
  if (
    !Recognition ||
    (!window.speechSynthesis && !neural(language)) ||
    !navigator.mediaDevices?.getUserMedia
  )
    return null;
  return (
    <>
      <button
        disabled={disabled}
        className="talkButton"
        title="Voice conversation"
        aria-label="Voice conversation"
        onClick={() => popup.current?.showModal()}
      >
        <Headphones size={18} />
      </button>
      <dialog
        ref={popup}
        className={"sheet talk" + (wide ? " immersive" : "")}
        onClose={() => {
          record([]);
          questionCaption("");
          display("");
          end.current();
        }}
        aria-label="Voice conversation"
      >
        <div className="bar">
          <h3>Voice conversation</h3>
          <button onClick={() => expand(!wide)}>
            {wide ? "Compact" : "Full screen"}
          </button>
          <button
            aria-label="Close voice"
            onClick={() => popup.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {neural(language) && (
          <small>
            Online playback sends the answer text to an external voice service.
          </small>
        )}
        <Orb state={status.toLowerCase()} />
        <strong role="status">{status}</strong>
        <div ref={meter} className="signal" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <i
              key={i}
              style={{ height: 8 + 30 * Math.abs(Math.sin(i * 1.45)) }}
            />
          ))}
        </div>
        {questionText && caption !== questionText && (
          <small>You · {questionText}</small>
        )}
        {!running.current && (
          <label className="barge">
            <input
              type="checkbox"
              checked={handsFree}
              onChange={(e) => auto(e.target.checked)}
            />{" "}
            Interrupt by speaking · Use headphones. Loud sounds can also trigger
            listening.
          </label>
        )}
        {(status === "Speaking" || status === "Thinking") && (
          <button className="cutIn" onClick={() => interrupt.current()}>
            Interrupt and listen
          </button>
        )}
        {!!transcript.length && (
          <details className="voiceLog">
            <summary>Session transcript · Last 20 messages</summary>
            {transcript.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            <button onClick={() => record([])}>Clear transcript</button>
          </details>
        )}
        <p>
          {caption ||
            "Spoken questions are sent automatically until paused. Browser speech services may process audio remotely. ECHO uses the microphone level locally to animate the orb."}
        </p>
        <button
          className="primary"
          onClick={() => (running.current ? end.current() : start())}
        >
          {running.current ? "Pause voice" : "Start voice"}
        </button>
      </dialog>
    </>
  );
}
