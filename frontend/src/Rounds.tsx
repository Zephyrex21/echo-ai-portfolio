import { useEffect, useRef } from "react";
import { cues } from "./Review";
export function pacing(text: string, seconds: number) {
  const count = text.trim().split(/\s+/).filter(Boolean).length;
  const fillers =
    text.match(/\b(?:um+|uh+|erm+|hmm+|you know|sort of|kind of)\b/gi) || [];
  return [
    count + " words",
    seconds
      ? Math.round((60 * count) / seconds) + " words/min over " + seconds + "s"
      : "Timer off",
    fillers.length +
      " possible fillers" +
      (fillers.length ? " (" + fillers.slice(0, 3).join(", ") + ")" : ""),
  ].join(" · ");
}
export function Timeline6({
  log,
}: {
  log: { response: string; seconds: number }[];
}) {
  return (
    <div className="round6">
      <small>
        Practice timeline · Estimated pace and fillers. Dictation may skip
        words.
      </small>
      {log.map((r, i) => (
        <div key={i}>
          <b>{i + 1}</b>
          <span>
            {pacing(r.response, r.seconds)}
            <meter
              min={0}
              max={4}
              value={cues(r.response).filter((c) => c.hit).length}
              aria-label={"Round " + (i + 1) + " cues"}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
export function MicMeter() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current,
      ctx = el?.getContext("2d");
    if (
      !el ||
      !ctx ||
      !navigator.mediaDevices?.getUserMedia ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      document.documentElement.hasAttribute("data-lite")
    )
      return;
    let cancelled = false,
      stream: MediaStream | undefined,
      ac: AudioContext | undefined,
      frame = 0;
    function cleanup() {
      cancelled = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      void ac?.close();
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((s) => {
        stream = s;
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        ac = new AudioContext();
        const a = ac.createAnalyser();
        a.fftSize = 256;
        ac.createMediaStreamSource(s).connect(a);
        const data = new Uint8Array(a.fftSize);
        ctx.strokeStyle = getComputedStyle(el).color;
        ctx.lineWidth = 2;
        function draw() {
          if (cancelled || !ctx) return;
          a.getByteTimeDomainData(data);
          ctx.clearRect(0, 0, 512, 64);
          ctx.beginPath();
          data.forEach((v, i) => ctx.lineTo(i * 2, 32 + (v - 128) * 0.85));
          ctx.stroke();
          frame = requestAnimationFrame(draw);
        }
        draw();
      })
      .catch(cleanup);
    return cleanup;
  }, []);
  return (
    <canvas
      width="512"
      height="64"
      ref={ref}
      className="mic6"
      aria-label="Local microphone waveform"
    />
  );
}
