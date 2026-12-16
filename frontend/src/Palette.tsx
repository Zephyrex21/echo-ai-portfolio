import { useEffect, useRef, useState } from "react";
import { Command, Search, X } from "lucide-react";

export function Palette({ actions }: { actions: Record<string, () => void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [term, search] = useState("");
  const matches = Object.keys(actions).filter((title) =>
    title.toLowerCase().includes(term.trim().toLowerCase()),
  );
  function run(title: string) {
    dialog.current?.close();
    actions[title]();
  }
  function open() {
    search("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || event.isComposing) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        aria-label="Command menu"
        title="Commands (Ctrl K)"
        onClick={open}
      >
        <Command size={18} />
      </button>
      <dialog
        ref={dialog}
        aria-label="Commands"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="bar">
          <Search size={17} />
          <input
            autoFocus
            placeholder="Search actions or projects"
            aria-label="Search actions"
            value={term}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.key === "Enter" && matches.length) run(matches[0]);
            }}
          />
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        {matches.map((t) => (
          <button key={t} onClick={() => run(t)}>
            {t}
          </button>
        ))}
        {!matches.length && <p>No matching actions</p>}
      </dialog>
    </>
  );
}
