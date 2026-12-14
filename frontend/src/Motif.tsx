import type { ReactNode } from "react";
const seq = (n: number, render: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{render(i)}</g>);
function dots(pts: number[][]) {
  return pts.map(([cx, cy], i) => (
    <circle key={i} cx={cx} cy={cy} r={5 + (i % 3)} strokeWidth="2" />
  ));
}
function flower(x: number, y: number, r: number, n: number) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        {seq(n, (i) => (
          <ellipse
            cy={-r * 0.46}
            rx={r * 0.27}
            ry={r * 0.53}
            transform={`rotate(${(360 * i) / n})`}
            fillOpacity=".22"
          />
        ))}
        <circle r={r * 0.22} />
      </g>
    </g>
  );
}
export function Motif({ id }: { id: string }) {
  switch (id) {
    case "vision-interpretability-studio":
      return (
        <>
          <path
            d="M44 44 Q150 -30 256 44 Q150 118 44 44Z"
            fillOpacity=".12"
            strokeWidth="2"
          />
          {seq(10, (i) => (
            <circle
              cx="150"
              cy="44"
              r={3 + i * 2.7}
              fillOpacity=".13"
              opacity={1 - i * 0.055}
            />
          ))}
          <path
            d="M55 27V13H76 M224 13H245V27 M55 61V75H76 M224 75H245V61"
            fill="none"
            strokeWidth="2"
          />
        </>
      );
    case "urban-heat-mitigation":
      return (
        <>
          {seq(19, (i) => (
            <path
              fill="none"
              opacity={0.4 + i * 0.03}
              d={`M5 ${36 + i * 2.4} Q70 ${-13 + i * 3} 117 ${35 + i * 2} T210 ${31 + i * 2} T295 ${20 + i * 2}`}
            />
          ))}
          <circle cx="202" cy="24" r="15" stroke="none" />
        </>
      );
    case "context-engineering-toolkit":
      return (
        <>
          {seq(6, (i) => (
            <path
              transform={`translate(0 ${i * 8})`}
              d="M64 24L150 6L236 24L150 42Z"
              fillOpacity=".23"
              strokeWidth="1.5"
            />
          ))}{" "}
        </>
      );
    case "kaira-ai-agent":
      return (
        <>
          {seq(45, (i) => {
            const h =
              4 +
              Math.pow(Math.cos(i * 0.41), 2) *
                62 *
                Math.sin((Math.PI * i) / 44);
            return (
              <rect
                x={16 + i * 6}
                y={44 - h / 2}
                width="3.8"
                height={h}
                rx="2"
                stroke="none"
              />
            );
          })}
        </>
      );
    case "pulselab-rough-fuzzy-ecg":
      return (
        <>
          {seq(4, (i) => (
            <path
              fill="none"
              opacity={1 - i * 0.18}
              transform={`translate(0 ${i * 3})`}
              strokeWidth="2"
              d="M8 45H33Q42 27 48 45H68L78 55L89 10L98 68L106 45H120Q133 20 148 45H180L190 54L203 9L212 66L219 45H235Q249 25 263 45H292"
            />
          ))}
        </>
      );
    case "mind-forge":
      return (
        <>
          {flower(150, 44, 39, 14)}
          {flower(73, 44, 23, 8)}
          {flower(227, 44, 23, 8)}
        </>
      );
    case "chatsite-ai":
      return (
        <>
          {seq(3, (i) => (
            <g transform={`translate(${52 + i * 42} ${7 + i * 23})`}>
              <path
                d="M0 10Q0 0 10 0H102Q112 0 112 10V12Q112 22 102 22H20L9 29V22Q0 22 0 12Z"
                fillOpacity=".25"
              />
              <path d="M16 9H90 M16 14H68" strokeWidth="2" />
            </g>
          ))}
        </>
      );
    case "github-contribution-radar":
      return (
        <>
          {seq(7, (i) => (
            <circle cx="149" cy="44" r={5 + i * 5.5} fillOpacity=".06" />
          ))}
          <path d="M149 44L149 6A38 38 0 0 1 184 30Z" />
          {seq(6, (i) => (
            <circle
              cx={65 + i * 34}
              cy={44 + 19 * Math.sin(i * 1.9)}
              r={3 + (i % 3)}
            />
          ))}
        </>
      );
    case "smart-city-fuzzy-platform":
      return (
        <>
          {seq(22, (i) => {
            const h = 14 + ((i * 31) % 55);
            return (
              <rect
                x={19 + 12 * i}
                width="10"
                y={79 - h}
                height={h}
                opacity={0.18 + h / 96}
                rx="2"
              />
            );
          })}
          <path
            d="M10 44Q60 3 110 37T212 31T290 23"
            fill="none"
            strokeWidth="2"
          />
        </>
      );
    case "routelab-network-routing-simulator":
      return (
        <>
          <path
            d="M26 45L88 17L151 59L215 18L273 49L204 73L151 59L76 69L26 45 M88 17L76 69 M204 73L215 18 M88 17H215"
            fill="none"
          />
          <path d="M26 45L88 17H215L273 49" strokeWidth="3" fill="none" />
          {dots([
            [26, 45],
            [88, 17],
            [151, 59],
            [215, 18],
            [273, 49],
            [204, 73],
            [76, 69],
          ])}
        </>
      );
    case "cadence-hospital-scheduling":
      return (
        <>
          <path d="M50 17H67V35H85V52H67V70H50V52H32V35H50Z" />
          {seq(24, (i) => (
            <rect
              x={108 + (i % 6) * 26}
              y={13 + Math.floor(i / 6) * 16}
              width="22"
              height="12"
              rx="3"
              opacity={0.2 + ((i * 7) % 11) / 14}
            />
          ))}
        </>
      );
    case "dev-tools-suite":
      return (
        <>
          {seq(5, (i) => (
            <path
              d="M110 20L73 44L110 68 M190 20L227 44L190 68 M162 12L138 76"
              transform={`translate(${(i - 2) * 6} 0)`}
              strokeWidth="3"
              fill="none"
              opacity={0.25 + i * 0.18}
            />
          ))}
        </>
      );
    case "git-scope":
      return (
        <>
          <path
            d="M31 58H267 M70 58C92 58 83 23 118 23H186C223 23 206 58 242 58"
            fill="none"
            strokeWidth="3"
          />
          {dots([
            [31, 58],
            [70, 58],
            [118, 23],
            [152, 23],
            [186, 23],
            [162, 58],
            [242, 58],
            [267, 58],
          ])}
        </>
      );
    case "cors-toolkit":
      return (
        <>
          {seq(2, (i) => (
            <g transform={`translate(${i * 172} 0)`}>
              <rect
                x="26"
                y="17"
                width="76"
                height="54"
                rx="8"
                fillOpacity=".15"
              />
              <path d="M26 31H102" />
              {dots([
                [39, 24],
                [55, 24],
              ])}
            </g>
          ))}
          <path
            d="M112 36H188L178 26M188 52H112L122 62"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case "rbt-visualizer":
    case "cfg-studio":
      return (
        <>
          {seq(3, (i) => {
            const p = [150, 91, 209][i],
              y = i ? 41 : 14,
              x = i ? 29 : 59;
            return (
              <path
                d={`M${p - x} ${y + 27}L${p} ${y}L${p + x} ${y + 27}`}
                fill="none"
                strokeWidth="2"
              />
            );
          })}
          {[150, 91, 209, 62, 120, 180, 238].map((x, i) => {
            const y = i ? (i < 3 ? 41 : 68) : 14;
            return id === "cfg-studio" ? (
              <rect
                key={i}
                x={x - 17}
                y={y - 8}
                width="34"
                height="16"
                rx="5"
                fillOpacity={0.9 - i * 0.08}
              />
            ) : (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="9"
                fill={i === 1 || i === 2 ? "#ee5375" : "#44375b"}
              />
            );
          })}
        </>
      );
    case "task-scheduler-visualizer":
      return (
        <>
          {seq(5, (i) => (
            <g transform={`translate(21 ${11 + i * 14})`}>
              <path d="M0 5H257" opacity=".25" strokeDasharray="3 4" />
              <rect x={i * 39} width={48 + i * 6} height="10" rx="4" />
              <rect
                x={(i * 39 + 124) % 220}
                width="25"
                height="10"
                rx="4"
                opacity=".5"
              />
            </g>
          ))}
        </>
      );
    case "automata-visualizer":
      return (
        <>
          <path
            d="M77 44H130L122 37M169 44H222L214 37M47 31C18 -2 95 -2 68 31M139 58C119 89 182 89 161 58"
            fill="none"
            strokeWidth="2"
          />
          {seq(3, (i) => (
            <circle
              cx={58 + 92 * i}
              cy="44"
              r="18"
              strokeWidth="2"
              fillOpacity=".2"
            />
          ))}
          <circle cx="242" cy="44" r="13" fill="none" />
        </>
      );
    case "csp-playground":
      return (
        <>
          {seq(3, (k) => (
            <g transform={`translate(${42 + k * 79} 10)`}>
              {seq(25, (i) => (
                <rect
                  x={(i % 5) * 14}
                  y={Math.floor(i / 5) * 14}
                  rx="2"
                  width="11"
                  height="11"
                  opacity={
                    i % 5 === (Math.floor(i / 5) * 2 + k) % 5
                      ? 1
                      : 0.13 + (i % 2) * 0.13
                  }
                />
              ))}
            </g>
          ))}
        </>
      );
    case "rosea-product-landing":
      return (
        <>
          {seq(9, (i) => (
            <path
              transform={`translate(${46 + i * 22} 0) rotate(${(i - 4) * 4} 16 44)`}
              d="M6 8H25V21Q33 29 33 39V72Q33 78 25 78H6Q0 78 0 72V39Q0 29 6 21Z"
              fillOpacity={i === 4 ? 0.9 : 0.09}
            />
          ))}
        </>
      );
    case "aethera-sanctuary":
      return (
        <>
          {seq(5, (i) =>
            flower(40 + i * 55, 44, 36 - Math.abs(i - 2) * 8, 5 + i),
          )}
        </>
      );
    default:
      return null;
  }
}
