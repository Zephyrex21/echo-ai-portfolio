import { RoleDesk } from "./RoleDesk";
import { ComposerHints, Footnotes } from "./ConversationTools";
import { useExperience, tilt } from "./Experience";
import { publicText } from "./publicText";
import { readPrefs, Preferences } from "./Preferences";
import { shared } from "./Presentation";
import { Description } from "./Description";
import "./v3.css";
import { Heading, Templates, Lines, requirementLines, Matches, type Drill } from "./Workspace";
import { configureVoice, silence } from "./Speech";
import { Tour } from "./Tour";
import { flushSync } from "react-dom";
import { Views, CardArt, Steps, Tray } from "./Five";
import {
  LayoutGrid,
  List,
  GalleryHorizontalEnd,
  Pause,
  Play,
} from "lucide-react";
import { Visual } from "./Visual";
import { Focus, rank } from "./Focus";
import { ProjectLinks } from "./Preview";
import { Headline, ProjectIcon } from "./Identity";
import { snapshot, cached, forgetSnapshot } from "./offline";
import { EchoBot } from "./EchoBot";
import type { Profile } from "./Recruiter";
import { Tailor } from "./Tailor";
import { Library, useChats } from "./Library";
import { Choice } from "./Choice";
import { Voice, ReadAloud, Talk } from "./Voice";

import { Report, type Requirement as Row } from "./Report";
import { Comparison, ProjectDetails, type Project as Card } from "./Project";
import { lazy, Suspense, useMemo } from "react";
const Studio = lazy(() => import("./Studio").then((m) => ({ default: m.Studio })));
const Recruiter = lazy(() => import("./Recruiter").then((m) => ({ default: m.Recruiter })));
const Discover = lazy(() => import("./Discover"));
const Lab = lazy(() => import("./Lab"));
const Answer = lazy(() => import("./Answer"));
import { Palette } from "./Palette";
import "@fontsource-variable/inter";
import { Orb } from "./Orb";
import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  ArrowUp,
  ArrowUpRight,
  Sun,
  Moon,
  MessageSquare,
  Layers,
  BriefcaseBusiness,
  Square,
  Copy,
  Check,
  Trash2,
  Search,
  UserRound,
  CodeXml,
  GitCompare,
  ArrowDown,
  ContactRound,
  FileText,
} from "lucide-react";
import "./style.css";
import "./polish.css";
import "./conversation.css";
import "./motion.css";
import "./identity.css";
import "./lab.css";
import "./dawn.css";
import "./workspace.css";
import "./refine.css";
import "./five.css";
import "./six.css";

type Link = { label: string; url: string };
export type Turn = {
  bookmarked?: boolean;
  role: "assistant" | "user";
  content: string;
  links?: Link[];
  error?: string;
  fallback?: string;
};
const api = import.meta.env.VITE_API_URL || "";
let origin = api;
const tabs = [
  "Ask ECHO",
  "Projects",
  "Job Intelligence",
  "Studio",
  "Recruiter",
];
const suggestions = [
  [UserRound, "Candidate overview", "Give me a candidate overview"],
  [CodeXml, "Featured projects", "Show the flagship projects"],
  [
    GitCompare,
    "Compare projects",
    "Compare AI Data Analyst Agent and Agentic RAG Assistant",
  ],
] as const;

function Sources({ links }: { links: Link[] }) {
  return (
    <div className="links">
      {Array.from(new Map(links.map((l) => [l.url, l])).values()).map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
          <FileText size={14} />
          {l.label}
          <ArrowUpRight size={13} />
        </a>
      ))}
    </div>
  );
}
async function get(path: string, body?: unknown, signal?: AbortSignal) {
  if (typeof AbortSignal.timeout === "function") {
    if (!signal) signal = AbortSignal.timeout(40000);
    else if (typeof AbortSignal.any === "function")
      signal = AbortSignal.any([signal, AbortSignal.timeout(60000)]);
  }
  const res = await fetch(
    origin + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal,
        }
      : { signal, cache: "no-store" },
  );
  if (res.status === 429) throw Error("Please wait a minute before trying again.");
  if (res.status === 413) throw Error("Request too large. Shorten the input and try again.");
  if (res.status === 422)
    throw Error(
      path === "/api/job-match"
        ? "Check the input length and use up to 60 requirements."
        : "Check the length and format of your input.",
    );
  if (!res.ok) throw Error("ECHO is unavailable. Check the API and review settings.");
  return res;
}
function App() {
  const [prefs, updatePrefs] = useState(readPrefs);
  const [dark, theme] = useState(() => {
      try {
        return localStorage.getItem("echo-theme") === "dark";
      } catch {
        return false;
      }
    }),
    [tab, page] = useState(shared.ids.length ? 4 : 0),
    [mode, setMode] = useState(prefs?.mode || "Recruiter");
  const [online, network] = useState(navigator.onLine);
  const [published, publish] = useState(false);
  useEffect(() => {
    const sync = () => network(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  const [profile, setProfile] = useState<Profile>();
  const [profileError, showProfileError] = useState(false);
  const [attempt, retry] = useState(0);
  const [cards, setCards] = useState<Card[]>([]),
    [status, setStatus] = useState("Connecting"),
    [ready, setReady] = useState(false);
  useEffect(() => {
    if (online && published && profile && cards.length)
      snapshot(cards, profile);
  }, [online, published, profile, cards]);
  useEffect(() => {
    if (!ready || profile || !online) return;
    const controller = new AbortController();
    showProfileError(false);
    get("/api/profile", undefined, controller.signal)
      .then((r) => r.json())
      .then((p) => {
        if (!controller.signal.aborted)
          setProfile({ ...p, facts: p.facts || [] });
      })
      .catch(() => {
        if (!controller.signal.aborted) showProfileError(true);
      });
    return () => controller.abort();
  }, [ready, profile, tab, online]);
  const [messages, set] = useState<Turn[]>([]),
    [input, type] = useState(""),
    [busy, loading] = useState(false),
    [copied, copy] = useState<{ turn: Turn; ok: boolean } | null>(null);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => copy(null), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  const [filter, search] = useState(""),
    [pair, pick] = useState<string[]>([]);
  const [jd, edit] = useState(""),
    [report, show] = useState<Row[]>([]),
    [jobState, notice] = useState("");
  const [drill, prepare] = useState<Drill>();
  useEffect(() => {
    if (tab !== 3) prepare(undefined);
  }, [tab]);
  const [language, changeLanguage] = useState(prefs?.language || "en-IN");
  const [retryError, setRetryError] = useState("");
  const count = new Set(requirementLines(jd)).size;
  const [listening, setListening] = useState(false);
  const [speaking, toggleSpeech] = useState(false);
  useEffect(() => {
    if (speaking) {
      silence();
      toggleSpeech(false);
    }
  }, [tab, messages.length, busy]);
  const experience = useExperience(tab, page);
  const [finished, finish] = useState(false);
  useEffect(() => {
    if (busy || !messages.length) return;
    finish(true);
    const timer = setTimeout(() => finish(false), 950);
    return () => {
      clearTimeout(timer);
      finish(false);
    };
  }, [busy, messages.length]);
  const [thinking, think] = useState(false);
  useEffect(() => {
    if (!busy) {
      think(false);
      return;
    }
    const timer = setTimeout(() => think(true), 850);
    return () => clearTimeout(timer);
  }, [busy]);
  const energy = !online
    ? "offline"
    : listening
      ? "listening"
      : speaking
        ? "speaking"
        : busy
          ? messages.at(-1)?.content
            ? "responding"
            : thinking
              ? "thinking"
              : "searching"
          : finished
            ? "complete"
            : input
              ? "typing"
              : "idle";
  const chats = useChats();
  useEffect(() => {
    if (!busy && messages.length) chats.record(messages);
  }, [messages, busy, chats.saved !== null]);
  const [historyOpen, toggleHistory] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const [away, setAway] = useState(false);
  const thread = useRef<HTMLElement>(null);
  function latest() {
    stick.current = true;
    setAway(false);
    const pane = thread.current;
    if (pane) pane.scrollTop = pane.scrollHeight;
  }
  function exportChat() {
    const file = new Blob(
      [
        messages
          .map((m) =>
            [
              m.role === "user" ? "## Question" : "## ECHO",
              m.content,
              m.error,
              ...(m.links || []).map((l) => l.label + " " + l.url),
            ]
              .filter(Boolean)
              .join("\n\n"),
          )
          .join("\n\n"),
      ],
      { type: "text/plain" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = "echo-conversation.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const controller = useRef<AbortController | null>(null);
  const [catalogError, catalogFailed] = useState(false);
  useEffect(() => {
    setReady(false);
    publish(false);
    setCards([]);
    setProfile(undefined);
    if (!online) {
      setStatus("Offline");
      const stored = cached();
      if (stored) {
        setCards(stored.cards);
        setProfile(stored.profile);
      }
      return;
    }
    let active = true;
    let timer: number;
    let connection = new AbortController();
    const start = Date.now();
    catalogFailed(false);
    setStatus("Connecting");
    const warming = setTimeout(() => setStatus("Starting ECHO…"), 3500);
    let connected = false;
    async function connect(round: number) {
      connection = new AbortController();
      const deadline = setTimeout(
        () => connection.abort(),
        Math.min(16000, Math.max(1000, 90000 - (Date.now() - start))),
      );
      const catalogOnly = connected;
      try {
        if (!catalogOnly) {
          const health = await (
            await get("/health", undefined, connection.signal)
          ).json();
          if (!active) return;
          if (health.review === true || health.ready === false) forgetSnapshot();
          if (
            !health.ready ||
            typeof health.engine !== "string" ||
            !health.engine
          )
            throw Error();
          connected = true;
          publish(health.review === false);
          clearTimeout(warming);
          configureVoice(health.neuralVoice === true);
          setStatus(health.engine === "Local" ? "Local search" : "ECHO online");
          setReady(true);
        }
        const projects = await (
          await get("/api/projects", undefined, connection.signal)
        ).json();
        if (!Array.isArray(projects) || !projects.length) throw Error();
        if (active) setCards(projects);
      } catch {
        if (!active) return;
        if (Date.now() - start >= 88000) {
          clearTimeout(warming);
          if (connected) catalogFailed(true);
          else setStatus("Connection failed");
          return;
        }
        if (!connected) {
          origin = origin ? "" : api;
          setStatus("Reconnecting…");
        }
        timer = window.setTimeout(
          () => connect(round + 1),
          Math.min(5000, 800 * 2 ** round),
        );
      } finally {
        clearTimeout(deadline);
      }
    }
    void connect(0);
    return () => {
      active = false;
      connection.abort();
      clearTimeout(warming);
      clearTimeout(timer);
    };
  }, [attempt, online]);
  useEffect(() => {
    if (!stick.current || !messages.length || tab !== 0) return;
    const pane = thread.current;
    const answer = pane?.lastElementChild;
    if (
      pane &&
      answer &&
      answer.clientHeight > pane.clientHeight &&
      messages.at(-1)?.links
    ) {
      stick.current = false;
      pane.scrollTop +=
        answer.getBoundingClientRect().top - pane.getBoundingClientRect().top;
      setAway(pane.scrollHeight - pane.scrollTop - pane.clientHeight > 40);
    } else latest();
  }, [messages, tab]);
  const remembered = cards.find((c) => c.id === prefs?.project);
  async function send(question: string, view = mode, prior = messages) {
    if (!question.trim() || busy || controller.current || !ready) return;
    const regenerating = prior !== messages;
    setRetryError("");
    const ctrl = new AbortController();
    controller.current = ctrl;
    latest();
    toggleHistory(false);
    // Keep only complete exchanges. A stopped request must not steer a follow-up.
    const history: Turn[] = [];
    for (let i = prior.length - 2; i >= 0 && history.length < 8; i -= 2) {
      const pair = prior.slice(i, i + 2);
      if (pair.some((turn) => turn.error || !turn.content.trim())) continue;
      history.unshift(...pair.map(({ role, content }) => ({
        role,
        content: Array.from(content).slice(0, 4000).join(""),
      })));
    }
    if (
      !history.length &&
      remembered &&
      /^(?:how does it|what (?:is|are) its|tell me more\b|go deeper\b|what about the stack|how does that work)/i.test(
        question.trim(),
      ) &&
      !cards.some((c) => question.toLowerCase().includes(c.name.toLowerCase()))
    )
      history.push({ role: "user", content: remembered.name });
    const turns: Turn[] = [
      ...prior,
      { role: "user", content: question.trim() },
    ];
    const reply: Turn = { role: "assistant", content: "" };
    function update() {
      if (controller.current === ctrl) set([...turns, { ...reply }]);
    }
    loading(true);
    if (question === input && !regenerating) type("");
    page(0);
    update();
    try {
      const payload = {
        question: question.trim(),
        language: language === "hi-IN" ? "hi" : "en",
        history,
        mode: view === "Project Expert" ? "Technical" : view === "General" ? "Recruiter" : view,
      };
      // The API counts UTF-8 bytes, including JSON escapes and metadata.
      const encoder = new TextEncoder();
      while (history.length && encoder.encode(JSON.stringify(payload)).length > 65536)
        history.splice(0, 2);
      const r = await get("/api/chat", payload, ctrl.signal);
      const reader = r.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "",
        complete = false;
      while (!complete) {
        const { value, done } = await reader.read();
        if (done) throw Error("Response interrupted.");
        buf += value;
        const lines = buf.split("\n");
        buf = lines.pop()!;
        for (const line of lines) {
          const e = JSON.parse(line);
          if (ctrl.signal.aborted) throw new Error("Stopped");
          if (e.type === "text" && typeof e.data === "string")
            reply.content += e.data;
          else if (e.type === "fallback") reply.fallback = e.data;
          else if (e.type === "sources" && Array.isArray(e.data))
            reply.links = e.data;
          else if (e.type === "done" && reply.links && reply.content) {
            complete = true;
          } else
            throw Error(e.type === "error" ? e.data : "Unexpected response.");
        }
        update();
      }
      if (controller.current === ctrl && !ctrl.signal.aborted)
        return reply.content;
    } catch (e) {
      reply.error = ctrl.signal.aborted
        ? "Stopped · incomplete"
        : e instanceof SyntaxError
          ? "Invalid response."
          : (e as Error).message;
      if (controller.current === ctrl && regenerating && !messages.at(-1)?.error) {
        // Keep the last complete response and its sources on a failed retry.
        set(messages);
        setRetryError(ctrl.signal.aborted
          ? "Regeneration stopped. Previous answer retained."
          : "Previous answer retained. " + reply.error);
      } else update();
    } finally {
      if (controller.current === ctrl) {
        controller.current = null;
        loading(false);
      }
    }
  }
  async function analyze() {
    notice("Reading requirements…");
    try {
      show(await (await get("/api/job-match", { description: jd })).json());
      notice("");
    } catch (e) {
      notice((e as Error).message);
    }
  }
  const active = !!messages.length;
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = nav.current!,
      current = bar.querySelector<HTMLElement>("[aria-current]")!;
    function slide() {
      bar.style.setProperty("--offset", current.offsetLeft + "px");
      bar.style.setProperty("--width", current.offsetWidth + "px");
    }
    slide();
    const resize = new ResizeObserver(slide);
    resize.observe(bar);
    resize.observe(current);
    window.addEventListener("resize", slide);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", slide);
    };
  }, [tab]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);
  const chatting = active && tab === 0;
  useEffect(() => {
    if (!chatting || !thread.current) return;
    const resize = new ResizeObserver(() => {
      if (stick.current) latest();
    });
    resize.observe(thread.current);
    const view = window.visualViewport;
    function fit() {
      if (view && view.scale === 1)
        document.documentElement.style.setProperty(
          "--visible-height",
          view.height + "px",
        );
    }
    fit();
    view?.addEventListener("resize", fit);
    return () => {
      resize.disconnect();
      view?.removeEventListener("resize", fit);
      document.documentElement.style.removeProperty("--visible-height");
    };
  }, [chatting]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || e.isComposing) return;
      if (e.altKey && /^[1-5]$/.test(e.key)) {
        e.preventDefault();
        page(Number(e.key) - 1);
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const [focus, choose] = useState(
    shared.ids.length ? shared.focus : prefs?.focus || "General",
  );
  const [pins, pin] = useState<string[]>(shared.ids),
    [notes, note] = useState("");
  function switchTheme(e?: React.MouseEvent) {
    const x = e?.clientX || innerWidth / 2,
      y = e?.clientY || innerHeight / 2;
    try {
      localStorage.setItem("echo-theme", dark ? "light" : "dark");
    } catch {}
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      theme(!dark);
      return;
    }
    const v = document.startViewTransition(() => flushSync(() => theme(!dark)));
    v.ready
      .then(() =>
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 490,
            easing: "ease-out",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => {});
  }
  const [layout, display] = useState("Grid");
  const [paused, pauseArt] = useState(false);
  const [view, openView] = useState("Catalog");
  const [category, selectCategory] = useState("All");
  function group(c: Card) {
    if (
      /ai-|rag-|vision|heat-|context-|kaira|pulselab|mind-forge|chatsite|fuzzy/.test(
        c.id,
      )
    )
      return "AI & data";
    if (/visualizer|simulator|cfg-|csp-|cadence/.test(c.id)) return "Systems";
    return "Web & tools";
  }
  const [skillFilter, skillPick] = useState("");
  const ranked = useMemo(() => rank(cards, focus), [cards, focus]);
  const query = filter.trim().toLowerCase();
  const filtered = useMemo(() => ranked
    .filter((c) => !skillFilter || c.skills.includes(skillFilter))
    .filter(
      (c) =>
        category === "All" ||
        (category === "Featured" ? c.featured : group(c) === category),
    )
    .filter((c) =>
      [c.name, c.value, ...c.skills]
        .join(" ")
        .toLowerCase()
        .includes(query),
    ), [ranked, skillFilter, category, query]);
  const aura = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const pointer = useRef<React.PointerEvent | null>(null);
  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pointer.current = null;
  }, [tab, experience.lite]);
  function move(e: React.PointerEvent) {
    if (experience.lite || e.pointerType !== "mouse") return;
    pointer.current = e;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const event = pointer.current;
      pointer.current = null;
      if (!event || !aura.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tilt(event);
      aura.current.style.translate = event.clientX - 175 + "px " + (event.clientY - 175) + "px";
    });
  }
  return (
    <div
      data-room={tab}
      data-energy={energy}
      onPointerMove={move}
      className={
        "app" +
        (dark ? " night" : "") +
        (chatting ? " chatting" : tab === 0 ? " landing" : "")
      }
    >
      {!online && (
        <div className="retry" role="status">
          {cards.length
            ? "Offline · Saved portfolio available. Chat requires internet."
            : "Offline · Connect to load projects."}
        </div>
      )}
      {status === "Connection failed" && (
        <div className="retry" role="alert">
          ECHO could not reach the API.
          <button onClick={() => retry((n) => n + 1)}>Try again</button>
        </div>
      )}
      {online &&
        (tab === 1 || tab === 3) &&
        !cards.length &&
        status !== "Connection failed" && (
          <div role="status" className="retry">
            {catalogError ? (
              <>
                Projects unavailable.{" "}
                <button onClick={() => retry((n) => n + 1)}>
                  Retry projects
                </button>
              </>
            ) : (
              <span className="loading6">Loading projects…</span>
            )}
          </div>
        )}
      <div className="ambientLight" aria-hidden="true" />
      <div ref={aura} className="aura" aria-hidden="true" />
      <button
        className="skipWorkspace"
        onClick={() => {
          const content = document.querySelector("main");
          if (content) {
            content.tabIndex = -1;
            content.focus();
          }
        }}
      >
        Skip to workspace
      </button>
      <header>
        <button className="brand" onClick={() => page(0)}>
          <b>
            <AudioLines />
          </b>
          ECHO
        </button>
        <nav aria-label="Workspace" ref={nav}>
          <span className="rail" aria-hidden="true" />
          {tabs.map((t, i) => {
            const Icon = [
              MessageSquare,
              Layers,
              BriefcaseBusiness,
              CodeXml,
              ContactRound,
            ][i];
            return (
              <button
                key={t}
                aria-label={t}
                title={t + " · Alt+" + (i + 1)}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => experience.visit(i)}
              >
                <Icon size={16} />
                <span>{t}</span>
                <span className="shortName">
                  {["Ask", "Projects", "Jobs", "Studio", "Brief"][i]}
                </span>
              </button>
            );
          })}
        </nav>
        <aside>
          <Library
            preferences={
              <>
                {" "}
                {experience.options}
                <Preferences
                  prefs={prefs}
                  update={updatePrefs}
                  mode={mode}
                  language={language}
                  focus={focus}
                  cards={cards}
                />
              </>
            }
            busy={busy || listening}
            chats={chats}
            load={(turns) => {
              setRetryError("");
              toggleHistory(false);
              latest();
              page(0);
              type("");
              set(
                turns.map((t) =>
                  t.role === "assistant"
                    ? { ...t, content: publicText(t.content) }
                    : t,
                ),
              );
            }}
          />
          <Palette
            actions={{
              ...Object.fromEntries(
                tabs.map((name, i) => [name, () => page(i)]),
              ),
              "Inside ECHO": () => {
                openView("Inside ECHO");
                page(1);
              },
              "Toggle theme": () => switchTheme(),
              ...Object.fromEntries(
                cards.map((c) => [
                  c.name,
                  () => {
                    openView("Catalog");
                    selectCategory("All");
                    skillPick("");
                    search(c.name);
                    page(1);
                  },
                ]),
              ),
            }}
          />
          <button
            title="Toggle theme"
            aria-label="Toggle theme"
            onClick={switchTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a
            href="https://saurabhraj.is-a.dev/"
            target="_blank"
            rel="noreferrer"
          >
            Portfolio <ArrowUpRight size={16} />
          </a>
        </aside>
      </header>
      {tab === 0 ? (
        <main key={tab} className={active ? "chat" : "home"}>
          {!active ? (
            <section className="hero">
              <div className="orbFrame">
                <Orb
                  state={
                    !online
                      ? "offline"
                      : listening
                        ? "listening"
                        : input
                          ? "typing"
                          : "idle"
                  }
                />
              </div>
              <Headline typing={!!input} />
              <div className="intro">
                <span>
                  I’m ECHO. Ask me to explain Saurabh’s projects, trace a skill
                  to the code or check a role against his work.
                </span>
                <Tour cards={cards} profile={profile} navigate={page} />
              </div>
            </section>
          ) : (
            <>
              <div className="bar">
                <strong>
                  <Orb small state={energy} />
                  Conversation
                </strong>
                <button
                  onClick={() => toggleHistory(!historyOpen)}
                  aria-expanded={historyOpen}
                >
                  History
                </button>
                <button onClick={exportChat}>Export</button>
                <button
                  onClick={() => {
                    toggleHistory(false);
                    controller.current?.abort();
                    controller.current = null;
                    loading(false);
                    setRetryError("");
                    chats.record([]);
                    set([]);
                    type("");
                  }}
                >
                  <Trash2 size={15} />
                  Clear chat
                </button>
              </div>
              {historyOpen && (
                <div className="history">
                  <small>
                    Conversation outline · Bookmarks follow your history
                    settings.
                  </small>
                  {messages.map(
                    (m, i) =>
                      m.role === "user" && (
                        <button
                          key={i}
                          onClick={() => {
                            stick.current = false;
                            toggleHistory(false);
                            document
                              .getElementById("turn" + i)
                              ?.scrollIntoView({ block: "center" });
                          }}
                        >
                          {messages[i + 1]?.bookmarked ? "★ " : ""}
                          {i / 2 + 1} · {m.content}
                        </button>
                      ),
                  )}
                </div>
              )}
              <section
                ref={thread}
                tabIndex={0}
                className="thread"
                aria-label="Conversation"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  stick.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 40;
                  setAway(!stick.current);
                }}
              >
                {messages.map((m, i) =>
                  m.role === "user" ? (
                    <div id={"turn" + i} className="question" key={i}>
                      {m.content}
                      <button
                        disabled={busy}
                        onClick={() => {
                          type(m.content);
                          editor.current?.focus();
                        }}
                      >
                        Edit & resend
                      </button>
                    </div>
                  ) : (
                    <article key={i}>
                      <strong>
                        <AudioLines size={19} /> ECHO
                      </strong>
                      <div className="answer">
                        {m.links ? (
                          <Suspense fallback={m.content}>
                            <Answer
                              key={m.content}
                              text={m.content}
                              cards={cards}
                              links={m.links}
                            />
                          </Suspense>
                        ) : (
                          m.content ||
                          (!m.error ? (
                            <span className="searchLight">
                              Searching evidence…
                            </span>
                          ) : (
                            ""
                          ))
                        )}
                      </div>
                      {m.fallback && (
                        <small>{m.fallback} Showing local evidence.</small>
                      )}
                      {retryError && i === messages.length - 1 && (
                        <p role="alert">{retryError}</p>
                      )}
                      {m.error && <p role="alert">{m.error}</p>}
                      {m.links?.length ? (
                        <Visual
                          cards={cards}
                          profile={profile}
                          question={messages[i - 1]?.content || ""}
                          links={m.links}
                          ask={(q) => send(q, "Technical")}
                        />
                      ) : null}
                      {m.links && <Sources links={m.links} />}
                      {m.links && !busy && (
                        <Footnotes
                          key={m.content}
                          cards={cards}
                          profile={profile}
                          links={m.links}
                          saved={!!m.bookmarked}
                          toggle={() =>
                            set((old) =>
                              old.map((item, k) =>
                                k === i
                                  ? { ...item, bookmarked: !item.bookmarked }
                                  : item,
                              ),
                            )
                          }
                        />
                      )}

                      {m.links && !busy && i < messages.length - 1 && (
                        <button
                          onClick={() => {
                            setRetryError("");
                            chats.choose(crypto.randomUUID());
                            set(messages.slice(0, i + 1));
                            type("");
                            editor.current?.focus();
                          }}
                        >
                          Branch from here
                        </button>
                      )}
                      {m.content && (!busy || i < messages.length - 1) && (
                        <button
                          className="copy"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(m.content);
                              copy({ turn: m, ok: true });
                            } catch {
                              copy({ turn: m, ok: false });
                            }
                          }}
                        >
                          {copied?.turn === m && copied.ok ? (
                            <Check size={15} />
                          ) : (
                            <Copy size={15} />
                          )}
                          {copied?.turn === m && copied.ok
                            ? "Copied"
                            : copied?.turn === m && !copied.ok
                              ? "Select text to copy"
                              : "Copy"}
                        </button>
                      )}
                      {i === messages.length - 1 && !busy && (
                        <div className="follow">
                          {m.content && (
                            <ReadAloud
                              text={m.content}
                              language={language}
                              playing={speaking}
                              toggle={toggleSpeech}
                            />
                          )}
                          <button
                            disabled={messages[i - 1]?.role !== "user" || busy}
                            onClick={() =>
                              send(
                                messages[i - 1]?.content,
                                mode,
                                messages.slice(0, i - 1),
                              )
                            }
                          >
                            Regenerate
                          </button>
                          {m.links?.length === 0 && !m.error && (
                            <button onClick={() => page(1)}>
                              Browse project evidence
                            </button>
                          )}
                          {m.links?.some((l) => l.label === "Résumé") && (
                            <button
                              onClick={() =>
                                send(
                                  /education|degree|university/i.test(
                                    messages[i - 1]?.content || "",
                                  )
                                    ? "Which projects apply Saurabh’s data science skills?"
                                    : "What are Saurabh’s strongest technical skills?",
                                )
                              }
                            >
                              Explore related skills
                            </button>
                          )}
                          {m.links?.some((l) => l.label === "Résumé") && (
                            <button onClick={() => page(4)}>
                              Open recruiter brief
                            </button>
                          )}
                          {(m.links ?? [])
                            .filter((l) =>
                              cards.some((c) => c.name === l.label),
                            )
                            .slice(0, 2)
                            .map((l) => (
                              <button
                                key={l.url}
                                onClick={() =>
                                  send(
                                    (messages[i - 1]?.content
                                      .toLowerCase()
                                      .includes("stack")
                                      ? "Explain the trade-offs in "
                                      : "Explain the stack of ") + l.label,
                                    "Technical",
                                  )
                                }
                              >
                                {l.label}{" "}
                                {messages[i - 1]?.content
                                  .toLowerCase()
                                  .includes("stack")
                                  ? "trade-offs"
                                  : "stack"}
                              </button>
                            ))}
                        </div>
                      )}
                    </article>
                  ),
                )}
              </section>
            </>
          )}
          <div className="composer" data-writing={!!input}>
            {listening && (
              <div className="wave" aria-label="Listening">
                {Array.from({ length: 11 }, (_, i) => (
                  <i key={i} style={{ animationDelay: -i * 0.13 + "s" }} />
                ))}
              </div>
            )}
            {active && away && (
              <button
                className="latest"
                title="Jump to latest"
                aria-label="Jump to latest"
                onClick={latest}
              >
                <ArrowDown size={17} />
              </button>
            )}
            {!busy && !listening && (
              <ComposerHints
                cards={cards}
                value={input}
                fill={(v) => {
                  type(v);
                  editor.current?.focus();
                }}
              />
            )}
            <textarea
              ref={editor}
              aria-label="Ask ECHO"
              placeholder={
                active
                  ? "Ask a follow-up…"
                  : remembered
                    ? "Ask about " + remembered.name + "…"
                    : mode === "Technical"
                      ? "How does the RAG assistant rank sources?"
                      : mode === "Project Expert"
                        ? "Compare two project architectures…"
                        : "Ask about projects, skills or experience…"
              }
              maxLength={1800}
              value={input}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <div className="bar">
              <Choice
                label="Answer mode"
                value={mode}
                icon={
                  mode === "Recruiter" ? (
                    <UserRound size={16} />
                  ) : (
                    <CodeXml size={16} />
                  )
                }
                options={[
                  "General",
                  "Recruiter",
                  "Technical",
                  "Project Expert",
                  "Job Intelligence",
                  "Interview Studio",
                ]}
                onChange={(selection) => {
                  if (selection === "Interview Studio") page(3);
                  else if (selection === "Job Intelligence") page(2);
                  else setMode(selection);
                }}
              />
              {!busy && (
                <Voice
                  language={language}
                  change={changeLanguage}
                  append={(text) =>
                    type((old) => (old + " " + text).trim().slice(0, 1800))
                  }
                  listening={listening}
                  setListening={setListening}
                />
              )}
              <Talk
                language={language}
                disabled={!ready || busy || listening || speaking}
                send={(q) => send(q)}
                cancel={() => controller.current?.abort()}
              />
              <button
                className="primary send"
                disabled={!busy && (!input.trim() || !ready)}
                aria-label={busy ? "Stop" : "Send"}
                onClick={() =>
                  busy ? controller.current?.abort() : send(input)
                }
              >
                {busy ? <Square size={17} /> : <ArrowUp />}
              </button>
            </div>
          </div>
          {!active && (
            <div className="suggest">
              {suggestions.map(([Icon, t, q]) => (
                <button key={t} disabled={!ready} onClick={() => send(q)}>
                  <Icon size={16} />
                  {t}
                </button>
              ))}
            </div>
          )}
          <small role="status">
            {status}{" "}
            {busy
              ? "Generating…"
              : !ready
                ? ""
                : status === "ECHO online"
                  ? "· An external service may process your questions."
                  : "· Answers use documented evidence."}
          </small>
        </main>
      ) : tab === 1 ? (
        <main key={tab} className="explore">
          <h2>Projects</h2>
          <Views view={view} change={openView} />
          {view !== "Catalog" ? (
            <Suspense fallback={<p className="searchLight">Loading tools…</p>}>
              {view === "Discover" ? (
                <Discover
                  cards={cards}
                  focus={focus}
                  choose={choose}
                  ask={(q) => send(q, "Technical")}
                  disabled={!ready || busy}
                />
              ) : (
                <Lab request={get} view={view} cards={cards} />
              )}
            </Suspense>
          ) : (
            <>
              <p>
                Select two projects to compare, or choose a skill to see where
                Saurabh used it.
              </p>
              <Focus focus={focus} choose={choose} />
              <div className="tools">
                <label>
                  <Search size={18} />
                  <input
                    aria-label="Search projects"
                    placeholder="Search projects"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
              </div>
              <div className="galleryControls">
                <div className="slices">
                  {[
                    "All",
                    "Featured",
                    "AI & data",
                    "Systems",
                    "Web & tools",
                  ].map((k) => (
                    <button
                      key={k}
                      aria-pressed={category === k}
                      onClick={() => selectCategory(k)}
                    >
                      {k}
                    </button>
                  ))}
                  <small>{filtered.length} {filtered.length === 1 ? "project" : "projects"}</small>
                </div>
                <div className="chips layouts">
                  <button
                    className="artToggle"
                    onClick={() => pauseArt(!paused)}
                  >
                    {paused ? <Play size={14} /> : <Pause size={14} />}{" "}
                    {paused ? "Play art" : "Pause art"}
                  </button>
                  {[LayoutGrid, List, GalleryHorizontalEnd].map((Icon, i) => {
                    const name = ["Grid", "List", "Showcase"][i];
                    return (
                      <button
                        key={name}
                        aria-pressed={layout === name}
                        onClick={() => display(name)}
                      >
                        <Icon size={15} /> {name}
                      </button>
                    );
                  })}
                </div>
              </div>
              {pair.length > 0 && (
                <Tray
                  pair={pair}
                  pick={pick}
                  disabled={busy || !ready}
                  compare={() => {
                    setMode("Technical");
                    send("Compare " + pair.join(" and "), "Technical");
                  }}
                />
              )}
              {pair.length === 2 && (
                <Comparison
                  projects={cards.filter((c) => pair.includes(c.name))}
                />
              )}
              {skillFilter && (
                <div className="skillResult">
                  <strong>
                    {skillFilter} · {filtered.length} {filtered.length === 1 ? "project" : "projects"}
                  </strong>
                  <button onClick={() => skillPick("")}>Clear skill ×</button>
                </div>
              )}
              <div className={"grid " + layout}>
                {filtered.map((c) => (
                  <section
                    key={c.id}
                    className={c.featured ? "spotlight" : ""}
                    style={
                      {
                        "--tint":
                          "hsl(" +
                          (c.featured
                            ? c.id.startsWith("ai-")
                              ? 265
                              : c.id.startsWith("cryptex")
                                ? 15
                                : 205
                            : [...c.id].reduce(
                                (a, b) => a + b.charCodeAt(0),
                                0,
                              ) % 360) +
                          " 78% 56%)",
                      } as React.CSSProperties
                    }
                  >
                    <div className="featureMark">
                      <ProjectIcon id={c.id} />
                      <span>{group(c)}</span>
                      {c.featured && (
                        <span className="featuredTag">Featured</span>
                      )}
                    </div>
                    <CardArt
                      project={c}
                      paused={paused || experience.lite}
                    />
                    <label>
                      <input
                        type="checkbox"
                        checked={pair.includes(c.name)}
                        disabled={pair.length === 2 && !pair.includes(c.name)}
                        onChange={(e) =>
                          pick(
                            e.target.checked
                              ? [...pair, c.name]
                              : pair.filter((n) => n !== c.name),
                          )
                        }
                      />
                      {c.name}
                    </label>

                    <p>
                      {c.id === "agentic-rag-assistant"
                        ? "Combines keyword and vector search, reranks passages and checks answers against citations."
                        : c.id === "cryptex-file-sharing"
                          ? "Shares files using tokens, visibility controls and optional end-to-end encryption."
                          : c.value.split(". ")[0].replace(/\.$/, "") + "."}
                    </p>
                    <div className="skillLinks">
                      {c.skills.slice(0, 4).map((skill) => (
                        <button
                          key={skill}
                          aria-label={"Show projects using " + skill}
                          aria-pressed={skillFilter === skill}
                          onClick={() => {
                            skillPick(skill === skillFilter ? "" : skill);
                            search("");
                            selectCategory("All");
                            document
                              .querySelector(".galleryControls")
                              ?.scrollIntoView({ block: "start" });
                          }}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                    <ProjectLinks project={c} showDemo={false} />
                    <div className="projectActions">
                      <ProjectDetails
                        cards={cards}
                        collection={filtered}
                        disabled={!ready || busy}
                        project={c}
                        ask={(text) => send(text, "Technical")}
                      />

                      <button
                        aria-label={"Ask ECHO about " + c.name}
                        className="askProject"
                        disabled={busy || !ready}
                        onClick={() => send("Explain " + c.name, "Technical")}
                      >
                        Ask ECHO <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </section>
                ))}
              </div>
              {!filtered.length && (
                <div className="note6">
                  <h3>No projects match these filters</h3>
                  <button
                    onClick={() => {
                      search("");
                      skillPick("");
                      selectCategory("All");
                    }}
                  >
                    Show all projects
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      ) : tab === 4 ? (
        profile ? (
          <Suspense key="recruiter" fallback={<main role="status">Loading recruiter brief…</main>}>
            <Recruiter
              pins={pins}
              pin={pin}
              notes={notes}
              note={note}
              ask={(q) => send(q, "Technical")}
              disabled={!ready || busy}
              focus={focus}
              choose={choose}
              profile={profile}
              cards={cards}
              rows={report}
              navigate={page}
            />
          </Suspense>
        ) : (
          <main role="status">
            {!online ? (
              "No profile saved on this device."
            ) : profileError ? (
              "Profile unavailable. Reopen this tab to retry."
            ) : (
              <span className="loading6">Loading profile…</span>
            )}
          </main>
        )
      ) : tab === 3 ? (
        <Suspense key="studio" fallback={<main role="status">Loading Studio…</main>}>
          <Studio
            drill={drill}
            request={get}
            disabled={!ready || busy}
            cards={ranked}
            initial={
              focus === "General" ? "Python" : ranked[0]?.skills[0]
            }
            ask={(text) => send(text, "Technical")}
          />
        </Suspense>
      ) : (
        <main key={tab} className="jobs">
          <Heading />
          <Steps ready={!!report.length} />
          <div className="jobLayout">
            <div className="roleInput">
              <div className="bar">
                <h3>Role requirements</h3>
                <button
                  disabled={!!jd || jobState.startsWith("Reading")}
                  onClick={() =>
                    edit("Python and SQL\nReact with Kubernetes\nPreferred RAG")
                  }
                >
                  Try example
                </button>
              </div>
              <Description
                disabled={jobState.startsWith("Reading")}
                apply={(value) => {
                  edit(value);
                  show([]);
                  notice("");
                }}
              />
              <Templates
                disabled={!!jd || jobState.startsWith("Reading")}
                set={edit}
              />
              <small>
                One requirement per line. Omit private details. Clear to change
                templates.
              </small>
              <textarea
                aria-label="Requirements"
                placeholder={
                  "Python and SQL\nReact with Kubernetes\n3 years of FastAPI"
                }
                maxLength={10000}
                value={jd}
                disabled={jobState.startsWith("Reading")}
                onChange={(e) => {
                  edit(e.target.value);
                  notice("");
                  show([]);
                }}
              />
              <div className="bar">
                <button
                  onClick={() => {
                    edit("");
                    show([]);
                    notice("");
                  }}
                  disabled={jobState.startsWith("Reading")}
                >
                  Clear
                </button>
                <button
                  className="primary"
                  disabled={
                    !ready || !count || count > 60 || jobState.startsWith("Reading")
                  }
                  onClick={analyze}
                >
                  Map requirements <ArrowUpRight size={17} />
                </button>
              </div>
              <Lines text={jd} />
              <p role="status">{jobState}</p>
            </div>
            <div className="roleResults">
              <RoleDesk
                rows={report}
                raw={jd}
                reset={() => {
                  show([]);
                  edit("");
                  notice("");
                  document
                    .querySelector<HTMLTextAreaElement>(
                      'textarea[aria-label="Requirements"]',
                    )
                    ?.focus();
                }}
              />
              {!report.length && (
                <section className="emptyRole">
                  <BriefcaseBusiness size={24} />
                  <h3>Evidence map</h3>
                  <p>
                    Each requirement gets a source, an open question, or both.
                    Review partial matches before downloading a recruiter brief.
                  </p>
                  <div className="key">
                    <span>Documented</span>
                    <span>Partial</span>
                    <span>Not documented</span>
                  </div>
                </section>
              )}
              {report.length > 0 && (
                <>
                  <button
                    className="primary"
                    onClick={() => {
                      pin([]);
                      page(4);
                    }}
                  >
                    Build a role presentation
                  </button>
                  <small>
                    Uses the strongest project matches. Replaces manual picks in
                    this tab.
                  </small>
                  <Report rows={report} />
                </>
              )}
              {report.length > 0 && (
                <Tailor
                  rows={report}
                  request={(body) => get("/api/brief", body)}
                />
              )}
              {!!report.length && (
                <Matches
                  rows={report}
                  cards={cards}
                  practice={(item) => {
                    prepare(item);
                    page(3);
                    window.scrollTo(0, 0);
                  }}
                />
              )}
            </div>
          </div>
        </main>
      )}
      <EchoBot />
      <footer>
        <span>Saurabh Raj Shekhar · NSUT{tab !== 0 ? " · ECHO 6.0" : ""}</span>

        <a
          href="https://github.com/Zephyrex21"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={14} />
        </a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
