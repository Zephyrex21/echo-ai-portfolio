import { Motif } from "./Motif";
import { useId } from "react";
export function Artwork({ id }: { id: string }) {
  const uid = useId(),
    seed = Array.from(id).reduce((s, c) => s + c.charCodeAt(0), 0);
  const hue = id.startsWith("cryptex")
    ? 12
    : id.startsWith("agentic")
      ? 205
      : id.startsWith("ai-data")
        ? 261
        : seed % 300;
  return (
    <svg
      viewBox="0 0 300 88"
      aria-hidden="true"
      className="artwork"
      style={{ color: "hsl(" + hue + " 80% 57%)" }}
    >
      <defs>
        <linearGradient id={uid} x2="1" y2="1">
          <stop stopColor="currentColor" />
          <stop
            offset="1"
            stopColor={"hsl(" + ((hue + 52) % 360) + " 85% 65%)"}
          />
        </linearGradient>
      </defs>
      <g fill={"url(#" + uid + ")"} stroke="currentColor">
        {![
          "ai-data-analyst-agent",
          "agentic-rag-assistant",
          "cryptex-file-sharing",
        ].includes(id) ? (
          <Motif id={id} />
        ) : (
          Array.from({ length: 20 }, (_, i) => {
            const x = 12 + i * 14,
              h = 14 + 48 * (0.5 + 0.5 * Math.sin(i * 0.55 + seed));
            if (id === "ai-data-analyst-agent")
              return (
                <rect
                  key={i}
                  x={x}
                  y={77 - h}
                  width={9}
                  rx={4}
                  height={h}
                  stroke="none"
                  opacity={0.4 + h / 100}
                />
              );
            if (id === "agentic-rag-assistant")
              return (
                <g key={i}>
                  <path d={`M${x} ${h + 4} Q150 44 150 44`} opacity=".55" />
                  <circle cx={x} cy={h + 4} r={(i % 4) + 2} />
                </g>
              );
            if (id === "cryptex-file-sharing")
              return (
                <g key={i}>
                  <rect
                    x={60 + i * 7}
                    y={13}
                    width={48}
                    height={59}
                    rx={10}
                    fill="none"
                    transform={`rotate(${i * 4 - 38} ${84 + i * 7} 44)`}
                  />
                </g>
              );
            return null;
          })
        )}
      </g>
    </svg>
  );
}
