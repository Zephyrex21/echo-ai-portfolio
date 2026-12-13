import { memo, useEffect, useRef } from "react";

// Stack translucent contours around a softly lit center.
export const Orb = memo(function Orb() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.translate(240, 240);
    ctx.scale(2, 2);
    const colors = ctx.createLinearGradient(-85, -75, 75, 85);
    ["#85e5ff", "#3184fb", "#5846f9", "#ae60fa", "#ff9bcb"].forEach(
      (color, i) => colors.addColorStop(i / 4, color),
    );
    ctx.strokeStyle = colors;
    ctx.lineWidth = 0.85;
    for (let layer = 0; layer < 134; layer++) {
      const t = layer / 133;
      ctx.beginPath();
      for (let i = 0; i <= 360; i++) {
        const angle = (Math.PI * i) / 180;
        const radius =
          84 +
          10 * Math.sin(3 * angle + 5 * t) +
          4 * Math.cos(2 * angle - 6 * t);
        const x = radius * Math.cos(angle);
        const y =
          radius *
            Math.sin(angle) *
            (0.26 + 0.74 * Math.abs(Math.cos(t * Math.PI))) +
          13 * Math.sin(2 * angle + 5 * t);
        const tilt = 1.4 * t - 1.1;
        ctx.lineTo(
          x * Math.cos(tilt) - y * Math.sin(tilt),
          x * Math.sin(tilt) + y * Math.cos(tilt),
        );
      }
      ctx.globalAlpha = 0.32 + 0.42 * Math.pow(Math.cos(t * 3 * Math.PI), 4);
      ctx.stroke();
    }
  }, []);
  return (
    <canvas
      ref={canvas}
      width="480"
      height="480"
      className="orb"
      aria-hidden="true"
    />
  );
});
