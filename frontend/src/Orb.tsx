import { audioLevel, voiceEnergy } from "./level";
import { memo, useEffect, useRef } from "react";

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main(){ uv=position; gl_Position=vec4(position,0.,1.); }
`;
// Moving folds around a translucent core. Each layer has its own tilt,
// thickness, specular edge and fine interference lines.
const fragment = `
precision highp float;
varying vec2 uv;
uniform float time, energy;
uniform vec2 gaze;
void main(){
 float t=time;
 vec2 p=(uv-gaze*.035)/(1.+energy*.047);
 float r=length(p);
 if(r>.99) discard;
 float a=atan(p.y,p.x+.00001);
 float b=a+.28*sin(t*.64)+gaze.x*.28;
 float outer=.759+.037*sin(3.*b+t)+.018*sin(5.*a-t)+.015*cos(2.*t);
 float u=r/outer;
 float z=sqrt(max(0.,1.-u*u));
 float side=p.x*.72+p.y*.38;
 vec3 violet=vec3(.33,.105,.94), rose=vec3(1.,.22,.59);
 vec3 gold=vec3(1.,.61,.27), blue=vec3(.13,.47,1.);
 vec3 base=mix(violet,rose,smoothstep(-.25,.72,side));
 base=mix(base,blue,smoothstep(.0,.77,p.y*.55-p.x));
 base=mix(base,gold,smoothstep(.18,.84,p.x+p.y*.5));
 vec3 col=mix(base,vec3(.99,.88,1.),.63*z);
 float opacity=(1.-smoothstep(.975,1.,u))*(.48+.42*u);
 for(int i=0;i<5;i++){
   float f=float(i);
   float h=b+f*1.256637+.34*t+.19*sin(f*1.8+t*.45);
   float twist=sin(2.*h+.77*t+.6*sin(3.*a-t));
   float fold=cos(h-.9*t+gaze.y*.54);
   float center=.52+.137*twist+.11*fold+.052*sin(3.*h-t);
   float width=.135+.086*sin(h+.9*t)+.039*fold;
   float v=(r-center)/max(.027,width);
   float mask=1.-smoothstep(.94,1.04,abs(v));
   float depth=.5+.5*sin(h+.6*t);
   vec3 tint=mix(base,violet,.37+.33*sin(h+t*.61));
   tint=mix(tint,rose,.33+.31*cos(h+1.3*t));
   tint=mix(tint,gold,smoothstep(.35,.96,cos(h+t*.32))*smoothstep(-.25,.72,p.x));
   tint=mix(tint,blue,smoothstep(.15,.76,-p.x+p.y*.4)*depth);
   float shine=pow(.5+.5*cos(3.5*v+2.*fold+t*.7),4.);
   float edge=pow(min(1.,abs(v)),10.);
   float silk=.5+.5*sin(44.*v+6.*twist+t);
   tint*=.75+.23*depth+.12*silk;
   tint=mix(tint,vec3(1.,.96,1.),.40*shine+.46*edge+.10*silk);
   float alpha=mask*(.53+.26*depth);
   col=mix(col,tint,alpha);
   opacity=mix(opacity,1.,alpha);
 }
 float rim=exp(-105.*abs(u-.998));
 col+=.43*rim+.42*exp(-22.*abs(u-.943))*smoothstep(.0,.65,p.y-p.x);
 col+=.52*exp(-11.*r*r)*(.91+energy*.22*sin(t*3.));
 float reflection=exp(-60.*pow(abs(length(p-vec2(-.23,.23))-.37),2.))*smoothstep(.4,.85,p.y-p.x);
 col+=.27*reflection;
 opacity=mix(opacity,.96,exp(-18.*r*r));
 gl_FragColor=vec4(col,opacity*(1.-smoothstep(.88,.964,r)));
}`;

function drawOrb(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
  });
  if (!context) return;
  const gl = context;
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const index = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
  const clock = gl.getUniformLocation(program, "time"),
    gaze = gl.getUniformLocation(program, "gaze"),
    energy = gl.getUniformLocation(program, "energy");
  const limited = () => document.documentElement.hasAttribute("data-lite");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0,
    t = 0,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    visible = true;
  const hero = !!canvas.closest(".orbFrame");
  let response = 0,
    target = 0;
  const leave = () => {
    target = 0;
    dx = dy = 0;
  };
  const pointer = (e: PointerEvent) => {
    if (motion.matches || !hero) return;
    if (
      e.target === canvas ||
      canvas.parentElement?.contains(e.target as Node)
    ) {
      const r = canvas.getBoundingClientRect();
      dx = ((e.clientX - r.left) / r.width) * 2 - 1;
      dy = 1 - ((e.clientY - r.top) / r.height) * 2;
      target = Math.max(0, 1.25 - Math.hypot(dx, dy) * 0.95);
      dx *= 2;
      dy *= 2;
      return;
    }
    target = 0;
    dx = (e.clientX / innerWidth) * 2 - 1;
    dy = 1 - (e.clientY / innerHeight) * 2;
  };
  let amplitude = 0;
  function paint(now: number) {
    if (!visible || document.hidden) return;
    const dt = Math.min(60, now - last);
    if (dt >= 1000 / (innerWidth < 640 ? 30 : 60) || !last || motion.matches) {
      last = now;
      const state = canvas.dataset.state;
      amplitude += (voiceEnergy() - amplitude) * 0.36;
      const power =
        state === "listening"
          ? 0.25 + audioLevel.current * 1.25
          : state === "thinking" || state === "searching"
            ? 1
            : state === "typing"
              ? 0.52
              : state === "speaking"
                ? 0.32
                : state === "responding"
                  ? 0.68
                  : 0;
      response += (target - response) * 0.12;
      t += dt * (0.00084 + (power + amplitude) * 0.0011 + response * 0.0016);
      x += (dx - x) * 0.06;
      y += (dy - y) * 0.06;
      gl.uniform1f(clock, t);
      gl.uniform1f(energy, power + amplitude * 1.2 + response * 0.85);
      gl.uniform2f(gaze, x, y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!motion.matches && !limited()) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    paint(performance.now());
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  canvas.classList.add("painted");
  if (hero) {
    window.addEventListener("pointermove", pointer, { passive: true });
    canvas.addEventListener("pointerdown", pointer);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
  }
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  window.addEventListener("echo-motion", refresh);
  refresh();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", refresh);
    window.removeEventListener("echo-motion", refresh);
    window.removeEventListener("pointermove", pointer);
    canvas.removeEventListener("pointerdown", pointer);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointercancel", leave);
    document.removeEventListener("visibilitychange", refresh);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
export const Orb = memo(function Orb({
  state = "idle",
  small = false,
}: {
  state?: string;
  small?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => drawOrb(ref.current!), []);
  const size = small ? 90 : innerWidth < 600 ? 368 : 530;
  return (
    <span
      data-mood={state}
      aria-hidden="true"
      className={"pearl" + (small ? " compact" : "")}
    >
      <i className="pulseRing" />
      <i className="orbitDust" />
      <i className="orbitSpecks" />
      <canvas ref={ref} width={size} height={size} data-state={state} />
    </span>
  );
});
