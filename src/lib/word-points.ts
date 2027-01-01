import { AREA_COLORS, hexToRgb } from "./area-colors";

/** The words as they stand on the page: the box around them on the canvas, their font, and each word's place in that box. */
export type Words = {
  parts: { text: string; x: number; y: number; w: number }[];
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  spacing: string;
  family: string;
};

export type WordPoints = {
  place(width: number, height: number, dpr: number, words: Words): void;
  /** `gather` is 0 while the points drift about, and 1 once they are the words. */
  draw(time: number, gather: number, pointer: { x: number; y: number; on: number }, burst: number): void;
  theme(light: boolean): void;
  dispose(): void;
};

const VERTEX = `
attribute vec2 to;
attribute vec4 rnd;
uniform vec2 uSize, uMid;
uniform float uTime, uGather, uDpr, uWide, uHover, uBurst, uLight, uDot;
uniform vec2 uMouse;
uniform vec3 uTint[4];
varying vec4 vColor;
float ease(float t) { return t * t * (3.0 - 2.0 * t); }
vec3 tint(float t) {
  t = fract(t) * 4.0;
  vec3 a = mix(uTint[0], uTint[1], smoothstep(0.0, 1.0, t));
  a = mix(a, uTint[2], smoothstep(1.0, 2.0, t));
  a = mix(a, uTint[3], smoothstep(2.0, 3.0, t));
  return mix(a, uTint[0], smoothstep(3.0, 4.0, t));
}
void main() {
  // Each point sets off at a moment of its own, the left of the words a little earlier.
  float late = rnd.w * 0.45 + (to.x / uWide + 0.5) * 0.3;
  float g = ease(clamp(uGather * 1.75 - late, 0.0, 1.0));
  float s = rnd.w * 6.283;
  // Loose, they fill the whole scene and drift. The near ones are larger and move more.
  float near = rnd.z * rnd.z;
  vec2 loose = (rnd.xy * 1.16 - 0.08) * uSize;
  loose += vec2(sin(uTime * 0.21 + s), cos(uTime * 0.17 + s * 1.7)) * (14.0 + near * 46.0);
  // Gathered, a slow wave runs through the words.
  vec2 word = uMid + to;
  word.y += sin(to.x * 0.011 - uTime * 1.25) * uWide * 0.0045;
  word += vec2(sin(uTime * 1.1 + s), cos(uTime * 0.9 + s)) * 0.55;
  vec2 way = word - loose;
  float arc = g * (1.0 - g);
  vec2 p = mix(loose, word, g) + vec2(-way.y, way.x) * arc * (0.55 + rnd.x * 0.5) * (rnd.y > 0.5 ? 1.0 : -0.6);
  // A click throws them out, and they come back.
  vec2 out_ = normalize(p - uMouse + 0.001);
  p += out_ * uBurst * uBurst * (40.0 + rnd.x * 260.0) * g;
  // The pointer pushes them aside.
  vec2 d = p - uMouse;
  float dist = length(d);
  float reach = uWide * 0.085 + 24.0;
  float f = uHover * smoothstep(reach, 0.0, dist);
  p += (d / max(dist, 0.001)) * f * reach * (0.4 + rnd.x * 0.4);
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
  float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + rnd.x * 40.0);
  gl_PointSize = uDpr * mix(1.1 + near * 3.4, uDot * (0.75 + rnd.x * 0.6), g) * (1.0 + f * 0.7);
  vec3 c = tint(to.x / uWide * 0.75 + 0.5 - uTime * 0.045);
  c = mix(c, uLight > 0.5 ? c * 0.8 : vec3(1.0), f * 0.5 + (1.0 - uLight) * 0.12 * g);
  float a = mix(0.2 + near * 0.35, uLight > 0.5 ? 0.95 : 0.9, g) * twinkle;
  vColor = vec4(c, a);
}`;

const FRAGMENT = `
precision mediump float;
varying vec4 vColor;
uniform float uLight;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.28, d) * vColor.a;
  gl_FragColor = vec4(vColor.rgb * a, a);
}`;

/** Places spread evenly over the letters, with extra ones along their edges to keep them sharp. */
function letterPlaces(words: Words, most: number): Float32Array {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(words.w));
  c.height = Math.max(1, Math.ceil(words.h));
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!x) return new Float32Array();
  x.font = `800 ${words.size}px ${words.family}`;
  if ("fontStretch" in x) x.fontStretch = "expanded";
  if ("letterSpacing" in x) x.letterSpacing = words.spacing;
  x.textBaseline = "middle";
  // Exactly as wide as the words on the page, also where the canvas can't use the wide letters.
  for (const p of words.parts) {
    x.setTransform(p.w / Math.max(1, x.measureText(p.text).width), 0, 0, 1, p.x, p.y);
    x.fillText(p.text, 0, 0);
  }
  const { data } = x.getImageData(0, 0, c.width, c.height);
  const inside: number[] = [];
  const edge: number[] = [];
  const solid = (i: number) => data[i * 4 + 3] > 127;
  for (let i = c.width; i < c.width * (c.height - 1); i++) {
    if (!solid(i)) continue;
    inside.push(i);
    if (!solid(i - 1) || !solid(i + 1) || !solid(i - c.width) || !solid(i + c.width)) edge.push(i);
  }
  if (!inside.length) return new Float32Array();
  const count = Math.min(most, Math.round(inside.length / 3 + edge.length * 0.9));
  const out = new Float32Array(count * 2);
  for (let k = 0; k < count; k++) {
    const from = k % 4 === 0 ? edge : inside;
    const i = from[Math.floor(Math.random() * from.length)];
    out[k * 2] = (i % c.width) + Math.random() - c.width / 2;
    out[k * 2 + 1] = Math.floor(i / c.width) + Math.random() - c.height / 2;
  }
  return out;
}

/**
 * Draws words with thousands of points in the four colours of the 3D object. One draw call
 * and all the movement on the graphics card, so it needs neither three.js nor a worker.
 * Returns null where WebGL isn't available, and the page then keeps its normal heading.
 */
export function createWordPoints(canvas: HTMLCanvasElement, light: boolean): WordPoints | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn("The words of points can't be drawn.", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = Object.fromEntries(
    ["uSize", "uMid", "uTime", "uGather", "uDpr", "uWide", "uHover", "uBurst", "uLight", "uDot", "uMouse", "uTint"].map((n) => [n, at(n)]),
  );
  const buffer = (name: string, size: number) => {
    const b = gl.createBuffer();
    const spot = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, size, gl.FLOAT, false, 0, 0);
    return (data: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    };
  };
  const setTo = buffer("to", 2);
  const setRnd = buffer("rnd", 4);
  let count = 0;

  const theme = (isLight: boolean) => {
    gl.blendFunc(gl.ONE, isLight ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.uniform1f(u.uLight, isLight ? 1 : 0);
    const all = (["fullstack", "ai", "blockchain", "security"] as const).flatMap((a) => hexToRgb(AREA_COLORS[a][isLight ? "light" : "dark"]));
    gl.uniform3fv(u.uTint, all);
  };
  theme(light);

  return {
    theme,
    place(width, height, dpr, words) {
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const places = letterPlaces(words, width < 700 ? 14000 : 38000);
      count = places.length / 2;
      setTo(places);
      setRnd(Float32Array.from({ length: count * 4 }, () => Math.random()));
      gl.uniform2f(u.uSize, width, height);
      gl.uniform2f(u.uMid, words.x, words.y);
      gl.uniform1f(u.uWide, words.w);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uDot, words.size > 150 ? 2.5 : 1.9);
    },
    draw(time, gather, pointer, burst) {
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uGather, gather);
      gl.uniform2f(u.uMouse, pointer.x, pointer.y);
      gl.uniform1f(u.uHover, pointer.on);
      gl.uniform1f(u.uBurst, burst);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
