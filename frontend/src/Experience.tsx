import { useEffect, useRef, useState } from "react";
import { AudioLines, Feather, Check } from "lucide-react";

export function useExperience(tab: number, navigate: (n: number) => void) {
  const [lite, limit] = useState(false),
    [sound, enable] = useState(false);
  const positions = useRef<number[]>([]);
  const previous = useRef(tab);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-lite", lite);
    window.dispatchEvent(new Event("echo-motion"));
  }, [lite]);
  useEffect(() => {
    const old = previous.current;
    previous.current = tab;
    if (old === tab) return;
    const id = requestAnimationFrame(() =>
      window.scrollTo({
        top: positions.current[tab] || 0,
        behavior: "instant",
      }),
    );
    return () => cancelAnimationFrame(id);
  }, [tab]);
  useEffect(() => {
    let audio: AudioContext | undefined;
    function chime(e: MouseEvent) {
      if (
        !sound ||
        !(e.target instanceof Element) ||
        !e.target.closest("header nav button,button.primary") ||
        !window.AudioContext
      )
        return;
      try {
        audio ??= new AudioContext();
        const o = audio.createOscillator(),
          g = audio.createGain(),
          t = audio.currentTime;
        o.frequency.value = 620;
        o.frequency.exponentialRampToValueAtTime(850, t + 0.08);
        g.gain.value = 0.025;
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        o.connect(g).connect(audio.destination);
        o.start();
        o.stop(t + 0.15);
      } catch {}
    }
    document.addEventListener("click", chime);
    return () => {
      document.removeEventListener("click", chime);
      void audio?.close();
    };
  }, [sound]);
  useEffect(() => {
    let start: Touch | undefined;
    function begin(e: TouchEvent) {
      start =
        e.touches.length === 1 &&
        e.target instanceof Element &&
        !e.target.closest(
          'input,button,a,textarea,dialog,svg,.network,.thread,.practice,.enlarged,[role="listbox"]',
        )
          ? e.touches[0]
          : undefined;
    }
    function finish(e: TouchEvent) {
      if (
        !start ||
        innerWidth > 850 ||
        document.querySelector(
          ".practice .round6, .practice textarea:not(:placeholder-shown), .practice .interview canvas",
        )
      )
        return;
      const dx = start.clientX - e.changedTouches[0].clientX,
        dy = start.clientY - e.changedTouches[0].clientY;
      start = undefined;
      if (
        Math.abs(dx) > 95 &&
        Math.abs(dx) > Math.abs(dy) * 2.5 &&
        !window.getSelection()?.toString()
      ) {
        const next = tab + Math.sign(dx);
        if (next >= 0 && next <= 4) visit(next);
      }
    }
    document.addEventListener("touchstart", begin, { passive: true });
    document.addEventListener("touchend", finish);
    return () => {
      document.removeEventListener("touchstart", begin);
      document.removeEventListener("touchend", finish);
    };
  }, [tab, navigate]);
  function visit(n: number) {
    positions.current[tab] = scrollY;
    navigate(n);
  }
  return {
    lite,
    visit,
    options: (
      <div className="chips experienceOptions">
        <button aria-pressed={lite} onClick={() => limit(!lite)}>
          <Feather size={15} />
          Lightweight mode {lite && <Check size={14} />}
        </button>
        <button aria-pressed={sound} onClick={() => enable(!sound)}>
          <AudioLines size={15} />
          Interface sounds {sound && <Check size={14} />}
        </button>
      </div>
    ),
  };
}

export function tilt(e: React.PointerEvent) {
  if (
    e.pointerType !== "mouse" ||
    document.documentElement.hasAttribute("data-lite") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const el = (e.target as Element).closest<HTMLElement>(
    ".grid>section,button.primary",
  );
  if (!el || (e.target as Element).closest("dialog")) return;
  const r = el.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--px", x * 100 + "%");
  el.style.setProperty("--py", y * 100 + "%");
  el.style.setProperty(
    "--tilt",
    "perspective(1050px) rotateX(" +
      (0.5 - y) * 4 +
      "deg) rotateY(" +
      (x - 0.5) * 5 +
      "deg)",
  );
  el.style.setProperty("--pull", (x - 0.5) * 5 + "px " + (y - 0.5) * 5 + "px");
}
