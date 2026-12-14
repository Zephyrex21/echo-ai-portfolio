import { useEffect, useRef } from "react";

// The catalog owns these effects. The tour, deck and architecture view share
// the same SVG artwork but retain their own playback controls.
function animateArt(root: SVGGElement, id: string) {
  const animations: Animation[] = [];
  const accents: SVGPathElement[] = [];
  const parts: SVGElement[] = [];
  const each = (
    selector: string,
    fn: (node: SVGGraphicsElement, index: number) => void,
  ) => root.querySelectorAll<SVGGraphicsElement>(selector).forEach(fn);
  function cycle(
    node: SVGElement,
    frames: PropertyIndexedKeyframes,
    seconds: number,
    phase = 0,
    linear = false,
  ) {
    if (!node.hasAttribute("transform") && node.tagName !== "path") {
      node.classList.add("motionPart");
      parts.push(node);
    }
    animations.push(
      node.animate(frames, {
        duration: seconds * 1000,
        iterations: Infinity,
        delay: -phase * 1000,
        easing: linear ? "linear" : "ease-in-out",
      }),
    );
  }
  const breath = (node: SVGElement, i: number) =>
    cycle(
      node,
      { scale: ["1", "1.3", "1"], opacity: [1, 0.52, 1] },
      3.6,
      i * 0.36,
    );
  // Trace a short highlight over the original, preserving the complete route.
  function trace(node: SVGGraphicsElement, seconds: number, phase = 0) {
    const line = node.cloneNode(false) as SVGPathElement;
    line.setAttribute("pathLength", "100");
    line.setAttribute("stroke-dasharray", "10 90");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("stroke-width", "2.6");
    line.setAttribute(
      "stroke",
      id === "agentic-rag-assistant" ? "currentColor" : "#ffffff",
    );
    line.style.filter = "drop-shadow(0 0 2px currentColor)";
    line.setAttribute("fill", "none");
    line.setAttribute("opacity", "1");
    node.parentNode?.appendChild(line);
    accents.push(line);
    cycle(
      line,
      { strokeDashoffset: ["10", "-90"], opacity: [0, 1, 1, 1, 0] },
      seconds,
      phase,
      true,
    );
  }
  switch (id) {
    case "ai-data-analyst-agent":
      each("rect", (n, i) =>
        cycle(
          n,
          {
            transformOrigin: ["center bottom", "center bottom"],
            scale: ["1 .54", "1 1.08", "1 .54"],
          },
          4.6,
          i * 0.28,
        ),
      );
      break;
    case "agentic-rag-assistant":
      each("circle", breath);
      each("path", (n, i) => {
        if (i % 3 === 0) trace(n, 3.2, i * 0.29);
      });
      break;
    case "cryptex-file-sharing":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          {
            rotate: ["-14deg", "14deg", "-14deg"],
            translate: ["0 -2px", "0 2px", "0 -2px"],
          },
          6,
          i * 0.18,
        ),
      );
      break;
    case "vision-interpretability-studio":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          { translate: ["-23px", "23px", "-23px"], scale: [".9", "1", ".9"] },
          6,
          i * 0.024,
        ),
      );
      break;
    case "urban-heat-mitigation":
      each("path", (n, i) =>
        cycle(n, { translate: ["0 -3px", "0 3px", "0 -3px"] }, 5, i * 0.17),
      );
      each("circle", (n) =>
        cycle(n, { translate: ["0 4px", "0 -4px", "0 4px"] }, 7),
      );
      break;
    case "context-engineering-toolkit":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          { translate: ["0 0", "0 " + (2.5 - i) * 4 + "px", "0 0"] },
          4.8,
          i * 0.06,
        ),
      );
      break;
    case "kaira-ai-agent":
      each("rect", (n, i) =>
        cycle(n, { scale: ["1 .38", "1 1.13", "1 .38"] }, 2.7, i * 0.1),
      );
      break;
    case "pulselab-rough-fuzzy-ecg":
      each("path", (n, i) => {
        if (!i) trace(n, 3.4);
      });
      break;
    case "mind-forge":
      each(":scope > g > g", (n, i) =>
        cycle(
          n,
          { rotate: ["0deg", i ? "-360deg" : "360deg"] },
          i ? 32 : 48,
          0,
          true,
        ),
      );
      break;
    case "chatsite-ai":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          { opacity: [1, 0.42, 1], translate: ["0 0", "-8px 0", "0 0"] },
          4.5,
          i * 1.5,
        ),
      );
      break;
    case "github-contribution-radar":
      each("path", (n) =>
        cycle(
          n,
          {
            transformOrigin: ["149px 44px", "149px 44px"],
            rotate: ["0deg", "360deg"],
          },
          5,
          0,
          true,
        ),
      );
      each("circle", (n, i) => {
        if (i >= 7) breath(n, i);
      });
      break;
    case "smart-city-fuzzy-platform":
      each("rect", (n, i) =>
        cycle(n, { opacity: [0.32, 0.92, 0.32] }, 5, i * 0.22),
      );
      each("path", (n) => trace(n, 5));
      break;
    case "routelab-network-routing-simulator":
      each("path", (n, i) => {
        if (i === 1) trace(n, 3.8);
      });
      each("circle", (n, i) => {
        if (i !== 2 && i < 5) breath(n, 5 - i);
      });
      break;
    case "cadence-hospital-scheduling":
      each("rect", (n, i) =>
        cycle(
          n,
          { scale: ["1", ".8", "1"], opacity: [0.92, 0.22, 0.92] },
          4,
          (i % 6) * 0.51 + Math.floor(i / 6) * 0.14,
        ),
      );
      break;
    case "dev-tools-suite":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          {
            translate: [
              (i - 2) * 3 + "px",
              (2 - i) * 4 + "px",
              (i - 2) * 3 + "px",
            ],
          },
          4,
        ),
      );
      break;
    case "git-scope":
      each("path", (n) => trace(n, 5));
      each("circle", (n, i) => breath(n, 8 - i));
      break;
    case "cors-toolkit":
      each(":scope > path", (n) => trace(n, 3.6));
      break;
    case "rbt-visualizer":
      each("circle", (n, i) =>
        cycle(
          n,
          { scale: ["1", "1.22", "1"], opacity: [1, 0.6, 1] },
          4,
          4 - [0, 1, 1, 2, 2, 2, 2][i] * 0.65,
        ),
      );
      break;
    case "task-scheduler-visualizer":
      each("rect", (n, i) =>
        cycle(
          n,
          {
            transformOrigin: ["left center", "left center"],
            scale: [".5 1", "1 1", ".5 1"],
          },
          5,
          5 - i * 0.47,
        ),
      );
      break;
    case "automata-visualizer":
      each("g circle", (n, i) =>
        cycle(
          n,
          { fillOpacity: [0.14, 0.85, 0.14, 0.14] },
          4.5,
          4.5 - i * 1.5,
          true,
        ),
      );
      break;
    case "cfg-studio":
      each("rect", (n, i) =>
        cycle(
          n,
          { fillOpacity: [0.26, 0.97, 0.26], scale: ["1", "1.1", "1"] },
          4.2,
          4.2 - i * 0.55,
        ),
      );
      break;
    case "csp-playground":
      each("rect", (n, i) => {
        if (n.getAttribute("opacity") === "1")
          cycle(n, { scale: ["1", ".53", "1"] }, 3.8, i * 0.085);
      });
      break;
    case "rosea-product-landing":
      each(":scope > g", (n, i) =>
        cycle(n, { translate: ["0 3px", "0 -3px", "0 3px"] }, 5, i * 0.45),
      );
      break;
    case "aethera-sanctuary":
      each(":scope > g", (n, i) =>
        cycle(
          n,
          {
            rotate: ["-12deg", "12deg", "-12deg"],
            scale: [".79", "1.04", ".79"],
          },
          7,
          i * 0.94,
        ),
      );
      break;
  }
  return {
    animations,
    dispose() {
      animations.forEach((a) => a.cancel());
      accents.forEach((a) => a.remove());
      parts.forEach((n) => n.classList.remove("motionPart"));
    },
  };
}

export function useCardMotion(id: string, paused: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const active = useRef<ReturnType<typeof animateArt> | null>(null);
  const blocked = useRef(paused);
  useEffect(() => {
    blocked.current = paused;
    active.current?.animations.forEach((a) => (paused ? a.pause() : a.play()));
  }, [paused]);
  useEffect(() => {
    const box = frame.current;
    const root = box?.querySelector<SVGGElement>("svg.artwork > g");
    if (
      !box ||
      !root ||
      typeof IntersectionObserver === "undefined" ||
      !root.animate
    )
      return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function update() {
      if (!visible || document.hidden || reduced.matches) {
        active.current?.dispose();
        active.current = null;
      } else if (!active.current && root) {
        active.current = animateArt(root, id);
        if (blocked.current)
          active.current.animations.forEach((a) => a.pause());
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(box);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
      active.current?.dispose();
      active.current = null;
    };
  }, [id]);
  return frame;
}
