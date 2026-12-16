import {
  useId,
  useRef,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  names?: Record<string, string>;
  short?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export function Choice({
  label,
  value,
  options,
  onChange,
  names,
  short,
  icon,
  disabled,
}: Props) {
  const id = useId(),
    trigger = useRef<HTMLButtonElement>(null),
    list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [index, highlight] = useState(0);
  const query = useRef({ text: "", time: 0 });
  useLayoutEffect(() => {
    if (!open) return;
    if (disabled || !options.length) setOpen(false);
    else if (index >= options.length) highlight(0);
  }, [open, disabled, options.length, index]);
  const title = (v: string) => names?.[v] ?? v;
  function show() {
    highlight(Math.max(0, options.indexOf(value)));
    query.current.text = "";
    setOpen(true);
  }
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(v: string) {
    close();
    onChange(v);
  }
  useLayoutEffect(() => {
    const box = list.current,
      button = trigger.current;
    if (!open || !box || !button) return;
    function position() {
      if (!box || !button) return;
      const rect = button.getBoundingClientRect();
      const view = window.visualViewport;
      const above = rect.top - (view?.offsetTop || 0),
        below = (view?.height || innerHeight) - above - rect.height;
      const up = below < Math.min(310, box.scrollHeight + 24) && above > below;
      box.style.bottom = up ? "calc(100% + 8px)" : "auto";
      box.style.top = up ? "auto" : "calc(100% + 8px)";
      box.style.maxHeight =
        Math.min(310, Math.max(48, (up ? above : below) - 20)) + "px";
      const left = Math.min(rect.left, innerWidth - box.offsetWidth - 12);
      box.style.left = Math.max(12, left) - rect.left + "px";
    }
    position();
    box.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!button.parentElement?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", position);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    const reposition = (event: Event) => {
      if (event.target !== box) position();
    };
    document.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
      document.removeEventListener("scroll", reposition, true);
    };
  }, [open, options.length]);
  useLayoutEffect(() => {
    const box = list.current,
      item = box?.children[index] as HTMLElement | undefined;
    if (!box || !item) return;
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop - 5;
    else if (
      item.offsetTop + item.offsetHeight >
      box.scrollTop + box.clientHeight
    )
      box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight + 5;
  }, [index, open]);
  return (
    <div
      className="choice"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="choiceTrigger"
        aria-label={label}
        title={title(value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled || !options.length}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            show();
          }
          if (e.key === "Escape") close();
        }}
      >
        {icon}
        <span>{short ?? title(value)}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={id + "-" + index}
          onKeyDown={(e) => {
            const n = options.length;
            switch (e.key) {
              case "Escape":
                e.stopPropagation();
                close();
                break;
              case "Enter":
              case " ":
                if (index < n) choose(options[index]);
                break;
              case "ArrowDown":
                highlight((index + 1) % n);
                break;
              case "ArrowUp":
                highlight((index + n - 1) % n);
                break;
              case "Home":
                highlight(0);
                break;
              case "End":
                highlight(n - 1);
                break;
              case "Tab":
                return;
              default: {
                if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey)
                  return;
                const now = Date.now(),
                  prefix =
                    (now - query.current.time < 700 ? query.current.text : "") +
                    e.key.toLowerCase();
                query.current = { text: prefix, time: now };
                const match = options.findIndex((v) =>
                  title(v).toLowerCase().startsWith(prefix),
                );
                if (match >= 0) highlight(match);
              }
            }
            e.preventDefault();
          }}
        >
          {options.map((v, i) => (
            <div
              key={v}
              id={id + "-" + i}
              role="option"
              aria-selected={v === value}
              data-focus={i === index}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(v)}
            >
              {title(v)}
              {v === value && <Check size={16} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
