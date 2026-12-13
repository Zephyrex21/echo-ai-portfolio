import { memo, useEffect, useRef } from "react";

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main(){ uv=position; gl_Position=vec4(position,0.,1.); }
`;
// Shade a breathing sphere and several refracted, interference-striped shells.
const fragment = `
precision highp float;
varying vec2 uv;
uniform float time, energy;
uniform vec2 gaze;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec2 p=uv*1.21-gaze*.045;
 float a=atan(p.y,p.x);
 float radius=1.+.034*sin(3.*a+time)+.025*cos(4.*a-time*.7)+.025*sin(time*1.6);
 float r=length(p)/radius;
 if(r>1.0)discard;
 float z=sqrt(max(0.,1.-r*r));
 vec3 n=vec3(p/radius,z);
 vec3 color=mix(vec3(.16,.20,.94),vec3(.33,.93,1.),smoothstep(-.4,1.1,n.y-n.x*.62));
 color=mix(color,vec3(.95,.43,.97),smoothstep(.05,1.25,n.x-n.y*.67));
 vec3 q=n;
 q.xz=rotate(.45*sin(time*.43)+gaze.x*.32)*q.xz;
 q.yz=rotate(.35*cos(time*.52)+gaze.y*.3)*q.yz;
 vec3 light=normalize(vec3(-.46,.78,.75));
 float rim=pow(1.-z,2.);
 vec3 c=color*(.58+.33*z)+vec3(.09,.07,.18);
 for(int i=0;i<4;i++){
  float f=float(i);
  q.xy=rotate(.6+f*.46)*q.xy;
  float band=q.y+.29*sin(3.4*q.x+time+f)+.32*cos(q.z*4.+time*.6+f*.9);
  float d=abs(band);
  vec3 tint=mix(vec3(.35,.97,1.),vec3(1.,.51,.97),f/3.);
  c=mix(c,tint,.52*exp(-5.*d));
  c+=vec3(.38,.47,.55)*exp(-44.*d);
  c+=.088*(1.+sin(band*134.+time*2.))*exp(-4.*d);
 }
 c+=.27*pow(max(0.,dot(n,light)),8.)+.38*rim;
 c+=.54*pow(max(0.,dot(n,normalize(vec3(-.42,.58,.72)))),65.);
 c+=.38*exp(-140.*abs(r-.955));
 c=mix(c,vec3(1.),energy*.13*(.5+.5*sin(time*5.+z*12.)));
 gl_FragColor=vec4(c,1.-smoothstep(.987,1.,r));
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
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0,
    t = 0,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    visible = true;
  const pointer = (e: PointerEvent) => {
    dx = (e.clientX / innerWidth) * 2 - 1;
    dy = 1 - (e.clientY / innerHeight) * 2;
  };
  function paint(now: number) {
    if (!visible || document.hidden) return;
    const dt = Math.min(60, now - last);
    if (dt >= 1000 / (innerWidth < 640 ? 30 : 60) || !last || motion.matches) {
      last = now;
      const state = canvas.dataset.state;
      const power =
        state === "thinking"
          ? 1
          : state === "typing"
            ? 0.52
            : state === "speaking" || state === "listening"
              ? 0.85
              : state === "responding"
                ? 0.68
                : 0;
      t += dt * (0.00067 + power * 0.0018);
      x += (dx - x) * 0.06;
      y += (dy - y) * 0.06;
      gl.uniform1f(clock, t);
      gl.uniform1f(energy, power);
      gl.uniform2f(gaze, x, y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!motion.matches) frame = requestAnimationFrame(paint);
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
  window.addEventListener("pointermove", pointer);
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  refresh();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", refresh);
    window.removeEventListener("pointermove", pointer);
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
  const size = small ? 90 : innerWidth < 600 ? 310 : 480;
  return (
    <span aria-hidden="true" className={"pearl" + (small ? " compact" : "")}>
      <canvas ref={ref} width={size} height={size} data-state={state} />
    </span>
  );
});
