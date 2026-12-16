import { measureVoice, releaseVoice } from "./level";
import { Choice } from "./Choice";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Volume2, Square, Bot } from "lucide-react";

const names: Record<string, string[]> = {
  "en-IN": [
    "neerja",
    "heera",
    "veena",
    "raveena",
    "kajal",
    "aditi",
    "isha",
    "priya",
    "aashi",
    "ananya",
    "kavya",
    "female",
  ],
  "hi-IN": ["swara", "kalpana", "lekha", "aditi", "female"],

};

function read(key: string) {
  try {
    return localStorage.getItem("echo.speech." + key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem("echo.speech." + key, value);
  } catch {
    /* session only */
  }
}
let rate = Number(read("rate"));
if (!rate || rate < 0.75 || rate > 1.15) rate = 0.94;
let preferred = read("voice") || "";
const engine = window.speechSynthesis;
function available(locale: string) {
  return (engine?.getVoices() || []).filter(
    (v) => v.lang.replace("_", "-").toLowerCase() === locale.toLowerCase(),
  );
}
export function selected(locale: string) {
  const list = available(locale);
  if (locale === "en-IN" && preferred) {
    const chosen = list.find((v) => v.voiceURI === preferred);
    if (chosen) return chosen;
  }
  for (const name of names[locale] || []) {
    const found = list.find((v) => v.name.toLowerCase().includes(name));
    if (found) return found;
  }
}
export const missing = (locale: string) =>
  locale === "en-IN"
    ? "No recognised female Indian English voice. Open Voice settings in Studio to preview available Indian voices or install an English (India) voice on your device."
    : "No matching female voice for this language. Choose English or install a matching device voice.";

let stopActive: (() => void) | undefined;
export function silence() {
  stopActive?.();
  resetButton?.();
}

let resetButton: (() => void) | undefined;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function notify() {
  listeners.forEach((fn) => fn());
}
let cloud = false;
let opted = read("sarvam-v1") !== "no";
export function configureVoice(ready: boolean) {
  cloud = ready;
  notify();
}
export function neural(language: string) {
  return (language === "en-IN" || language === "hi-IN") && cloud && opted;
}

// Only these public samples can enter the in-memory replay cache.
const examples = new Map([
  ["en-IN", "Welcome to Echo. Let's explore Saurabh’s projects."],
  ["hi-IN", "नमस्ते! मैं इको हूँ। चलिए, सौरभ के प्रोजेक्ट्स के बारे में जानते हैं।"],
]);
export const introduction =
  "Hi, I’m Echo, Saurabh Raj Shekhar’s portfolio guide. I can walk you through his work in data analysis, intelligent search, and secure file sharing. Ask me how a project works, or share a job description and I’ll help you find relevant examples. Let’s explore.";
const samples = new Map<string, Blob>();
function streamAudio(
  text: string,
  language: string,
  done: () => void,
  failed: (e: string) => void,
) {
  let settle: (() => void) | undefined;
  const controller = new AbortController(),
    audio = new Audio();
  let url = "",
    stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    controller.abort();
    audio.pause();
    releaseVoice(audio);
    audio.removeAttribute?.("src");
    audio.onended = null;
    audio.onerror = null;
    settle?.();
    if (url) URL.revokeObjectURL(url);
    stopActive = undefined;
  }
  stopActive = stop;
  async function play() {
    try {
      for (const chunk of text.match(/[\s\S]{1,2400}(?:\s|$)|\S+/g) || []) {
        const preview =
          examples.get(language) === chunk || introduction === chunk;
        const cacheKey = language + ":" + chunk;
        let blob = preview ? samples.get(cacheKey) : undefined;
        if (!blob) {
          const response = await fetch("/api/speech", {
            method: "POST",
            body: JSON.stringify({ text: chunk, language }),
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
          });
          if (!response.ok) {
            if (response.status === 429 && !stopped) {
              stop();
              failed(
                "Voice limit reached. Choose Device in Studio to use a device voice.",
              );
              return;
            }
            throw Error();
          }
          blob = await response.blob();
          if (!blob.size || !blob.type.startsWith("audio/")) throw Error();
          if (preview && !stopped) samples.set(cacheKey, blob);
        }
        if (stopped) return;
        url = URL.createObjectURL(blob);
        audio.src = url;
        void measureVoice(audio, blob, url);
        audio.playbackRate = rate;
        await new Promise<void>((resolve, reject) => {
          settle = resolve;
          audio.onended = () => resolve();
          audio.onerror = reject;
          audio.play().catch(reject);
        });
        if (stopped) return;
        URL.revokeObjectURL(url);
        url = "";
      }
      stop();
      done();
    } catch {
      if (!stopped) {
        stop();
        failed("Online playback unavailable. Choose Device in Studio.");
      }
    }
  }
  void play();
  return stop;
}

export function narrate(
  text: string,
  language: string,
  done: () => void,
  failed: (why: string) => void,
  voice = selected(language),
) {
  silence();

  const plain = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*#_`]/g, "")
    .replace(/\bCGPA\b/g, "C G P A")
    .replace(/\bNSUT\b/g, "N S U T")
    .replace(/\b(DSA|SQL|CSV|API|AI|ML|LLM)\b/g, (word) =>
      word.split("").join(" "),
    )
    .replace(/→/g, ", ")
    .trim();
  if (neural(language)) return streamAudio(plain, language, done, failed);
  if (!engine || !voice) {
    failed(missing(language));
    return () => {};
  }
  const parts = plain.match(/.{1,190}(?:[.!?](?=\s|$)|\s|$)|\S+/g) || [];
  let active = true;
  function stop() {
    if (!active) return;
    active = false;
    stopActive = undefined;
    engine.cancel();
  }
  stopActive = stop;
  function next() {
    if (!active) return;
    const part = parts.shift();
    if (!part) {
      active = false;
      stopActive = undefined;
      done();
      return;
    }
    const u = new SpeechSynthesisUtterance(part);
    u.lang = language;
    u.voice = voice!;
    u.rate = rate;
    u.pitch = 1;
    u.onend = next;
    u.onerror = () => {
      if (active) {
        stop();
        failed("Voice playback failed. Your text is still available.");
      }
    };
    try {
      engine.speak(u);
    } catch {
      stop();
      failed("Playback unavailable on this device.");
    }
  }
  next();
  return stop;
}

// A different playback control may take over before the answer ends.
export function narrateAnswer(
  text: string,
  language: string,
  done: () => void,
  failed: (why: string) => void,
) {
  function finish() {
    if (resetButton === finish) resetButton = undefined;
    done();
  }
  const stop = narrate(text, language, finish, (reason) => {
    finish();
    failed(reason);
  });
  if (stopActive === stop) resetButton = finish;
  return () => {
    if (resetButton === finish) resetButton = undefined;
    stop();
  };
}

export function Listen({
  bot = false,
  text,
  label,
  language = "en-IN",
  disabled = false,
  changed,
}: {
  text: string;
  bot?: boolean;
  label: string;
  language?: string;
  disabled?: boolean;
  changed?: (v: boolean) => void;
}) {
  const usesOnlineVoice = useSyncExternalStore(subscribe, () =>
    neural(language),
  );
  const [playing, set] = useState(false),
    [error, warn] = useState("");
  useEffect(() => {
    if (!playing) return;
    const finish = () => {
      if (resetButton === finish) resetButton = undefined;
      set(false);
      changed?.(false);
    };
    changed?.(true);
    const stop = narrate(text, language, finish, (reason) => {
      warn(reason);
      finish();
    });
    resetButton = finish;
    return () => {
      if (resetButton === finish) resetButton = undefined;
      stop();
      changed?.(false);
    };
  }, [playing, text, language, changed]);
  useEffect(() => {
    if (disabled) set(false);
  }, [disabled]);
  if (!bot && !engine && !usesOnlineVoice) return null;
  return (
    <>
      <button
        className={bot ? "botTrigger" : undefined}
        aria-label={
          bot ? (playing ? "Stop ECHO introduction" : label) : undefined
        }
        aria-describedby={bot ? "botHint" : undefined}
        aria-pressed={bot ? playing : undefined}
        title={
          !bot && usesOnlineVoice
            ? "Play with ECHO Voice · Uses an external speech service"
            : undefined
        }
        disabled={disabled}
        onClick={() => {
          warn("");
          set(!playing);
        }}
      >
        {bot ? (
          playing ? (
            <Square size={18} fill="currentColor" />
          ) : (
            <Bot size={26} strokeWidth={1.8} />
          )
        ) : (
          <>
            {playing ? <Square size={14} /> : <Volume2 size={15} />}
            {playing ? "Stop voice" : label}
          </>
        )}
      </button>
      {error && <small role="status">{error}</small>}
    </>
  );
}

export function VoiceSettings() {
  const enabled = useSyncExternalStore(subscribe, () => neural("en-IN"));
  function chooseSource(value: boolean) {
    if (value === enabled) return;
    silence();
    say("");
    opted = value;
    save("sarvam-v1", value ? "yes" : "no");
    notify();
  }
  const [list, update] = useState(() => available("en-IN"));
  const [choice, pick] = useState(""),
    [speed, adjust] = useState(rate),
    [status, say] = useState("");
  useEffect(() => {
    const refresh = () => update(available("en-IN"));
    engine?.addEventListener("voiceschanged", refresh);
    refresh();
    return () => {
      engine?.removeEventListener("voiceschanged", refresh);
      silence();
    };
  }, []);
  const current = selected("en-IN");
  const sample = list.find((v) => v.voiceURI === choice) || current || list[0];
  return (
    <section className="voicePrefs" aria-label="Voice settings">
      <div className="voiceSource">
        <div>
          <strong>
            <Volume2 size={18} />
            Voice settings
          </strong>
          <small>
            {enabled
              ? "Indian English & Hindi · Online"
              : cloud
                ? "Device voice · Browser playback"
                : "Device voice · Online playback unavailable"}
          </small>
        </div>
        <div className="sourceSwitch" role="group" aria-label="Playback source">
          <button
            disabled={!cloud}
            aria-pressed={enabled}
            onClick={() => chooseSource(true)}
          >
            ECHO Voice
          </button>
          <button aria-pressed={!enabled} onClick={() => chooseSource(false)}>
            Device
          </button>
        </div>
      </div>
      {enabled ? (
        <>
          <div className="chips">
            <Listen label="Preview English" text={examples.get("en-IN")!} />
            <Listen
              label="Preview Hindi"
              language="hi-IN"
              text={examples.get("hi-IN")!}
            />
          </div>
          <small>
            Online playback sends text to an external speech service. Choose
            Device to use your browser’s voices.
          </small>
        </>
      ) : (
        <>
          <p>{current ? current.name : missing("en-IN")}</p>
          {sample && (
            <>
              <Choice
                label="Indian English voices"
                value={sample.voiceURI}
                options={list.map((v) => v.voiceURI)}
                names={Object.fromEntries(
                  list.map((v) => [v.voiceURI, v.name]),
                )}
                onChange={(id) => {
                  silence();
                  pick(id);
                  say("");
                }}
              />
              <small>
                Preview before choosing. Some devices omit gender labels.
                Browser speech services may process text remotely.
              </small>
              <div className="chips">
                <button
                  onClick={() => {
                    say("Playing sample…");
                    narrate(
                      "Hello, I’m Echo. Let’s explore Saurabh’s work in applied AI and data science.",
                      "en-IN",
                      () => say("Sample complete"),
                      say,
                      sample,
                    );
                  }}
                >
                  Preview voice
                </button>
                <button
                  onClick={() => {
                    silence();
                    preferred = sample.voiceURI;
                    save("voice", preferred);
                    update(available("en-IN"));
                    say("Voice selected");
                  }}
                >
                  Use this voice
                </button>
                <button
                  onClick={() => {
                    silence();
                    preferred = "";
                    save("voice", "");
                    pick("");
                    update(available("en-IN"));
                    say("Automatic selection restored");
                  }}
                >
                  Auto
                </button>
              </div>
            </>
          )}
        </>
      )}
      <label className="voiceSpeed">
        Speed · {speed.toFixed(2)}×
        <input
          aria-label="Playback speed"
          type="range"
          min=".75"
          max="1.15"
          step=".01"
          value={speed}
          onChange={(e) => {
            rate = Number(e.target.value);
            save("rate", String(rate));
            adjust(rate);
          }}
        />
      </label>
      {status && <small role="status">{status}</small>}
    </section>
  );
}
