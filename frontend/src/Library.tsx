import { useState, useRef, useEffect } from "react";
import { MessagesSquare, Plus, Trash2, X } from "lucide-react";
import type { Turn } from "./main";
type Chat = { id: string; turns: Turn[] };
const key = "echo.chats.v1";
function read(): Chat[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    return data
      .filter(
        (c) =>
          typeof c?.id === "string" &&
          Array.isArray(c.turns) &&
          c.turns.length > 0 &&
          c.turns.length <= 60 &&
          c.turns.length % 2 === 0 &&
          c.turns.every(
            (t: Turn, i: number) =>
              t?.role === (i % 2 ? "assistant" : "user") &&
              (t.error === undefined || typeof t.error === "string") &&
              (t.fallback === undefined || typeof t.fallback === "string") &&
              typeof t.content === "string" &&
              (!t.links ||
                (Array.isArray(t.links) &&
                  t.links.every(
                    (l) =>
                      typeof l?.label === "string" &&
                      typeof l.url === "string" &&
                      /^https:\/\//.test(l.url),
                  ))),
          ),
      )
      .slice(0, 20);
  } catch {
    return null;
  }
}
export function useChats() {
  const [saved, save] = useState(read);
  const [id, setId] = useState<string>(() => crypto.randomUUID());
  const [error, warn] = useState("");
  const baseline = useRef<string | undefined>(undefined);
  function choose(next: string, turns?: Turn[]) {
    baseline.current = JSON.stringify(turns);
    setId(next);
  }
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return;
      const latest = event.newValue === null ? null : read();
      // Another tab can revoke consent, but cannot opt this session in.
      save((current) => current === null ? null : latest);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function persist(next: Chat[] | null) {
    try {
      if (next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
      save(next);
      warn("");
      return true;
    } catch {
      warn("Storage unavailable. Check site storage or remove older chats.");
    }
  }
  function remove(target: string) {
    const latest = read();
    if (!latest) return save(null);
    persist(latest.filter((chat) => chat.id !== target));
  }
  function record(turns: Turn[]) {
    if (saved === null) return;
    const latest = read();
    if (!latest) return save(null);
    const previous = latest.find((c) => c.id === id);
    if (JSON.stringify(previous?.turns) !== baseline.current) {
      save(latest);
      warn("This chat changed in another tab. Open the saved version or start a new chat. Your current changes are unsaved.");
      return;
    }
    const recent = turns.slice(-60);
    const serialized = recent.length ? JSON.stringify(recent) : undefined;
    if (serialized === baseline.current) return;
    const rest = latest.filter((c) => c.id !== id);
    const next = recent.length ? [{ id, turns: recent }, ...rest].slice(0, 20) : rest;
    if (persist(next)) baseline.current = serialized;
  }
  function enable() {
    choose(crypto.randomUUID());
    persist(read() ?? []);
  }
  return { id, choose, saved, persist, enable, remove, record, error };
}
export function Library({
  preferences,
  chats,
  load,
  busy,
}: {
  preferences: import("react").ReactNode;
  chats: ReturnType<typeof useChats>;
  load: (turns: Turn[]) => void;
  busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirm, request] = useState(false);
  const { saved, persist, choose, id, error } = chats;
  function open(c?: Chat) {
    choose(c?.id || crypto.randomUUID(), c?.turns);
    load(c?.turns || []);
    dialog.current?.close();
  }
  useEffect(() => {
    if (error) dialog.current?.showModal();
  }, [error]);
  return (
    <>
      <button
        aria-label="Saved conversations"
        title="Saved conversations"
        disabled={busy}
        onClick={() => dialog.current?.showModal()}
      >
        <MessagesSquare size={19} />
      </button>
      <dialog
        className="sheet"
        ref={dialog}
        onClose={() => request(false)}
        aria-label="Saved conversations"
      >
        <div className="bar">
          <h3>Conversations</h3>
          <button
            aria-label="Close conversations"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <p>
          Save up to 20 chats on this browser, with the last 60 messages in
          each. Anyone using this browser profile can read them.
        </p>
        <label>
          <input
            type="checkbox"
            checked={saved !== null}
            onChange={() => (saved === null ? chats.enable() : request(true))}
          />
          Remember chats on this device
        </label>
        {preferences}
        {confirm && (
          <div className="bar">
            <button onClick={() => request(false)}>Cancel</button>
            <button
              onClick={() => {
                persist(null);
                request(false);
              }}
            >
              Turn off and delete saved chats
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" onClick={() => open()}>
          <Plus size={16} />
          New chat
        </button>
        {saved?.map((c) => (
          <div className="bar saved" key={c.id}>
            <button aria-current={id === c.id} onClick={() => open(c)}>
              {c.turns[0].content.slice(0, 80)}
            </button>
            <button
              aria-label={"Delete " + c.turns[0].content.slice(0, 30)}
              onClick={() => {
                chats.remove(c.id);
                if (id === c.id) open();
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </dialog>
    </>
  );
}
