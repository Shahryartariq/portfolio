import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { AREA_COLORS, hexToRgb } from "./area-colors";
import { buildShape, type ShapeId } from "./shapes";
import * as THREE from "./three-lite";

/** A place on the canvas, in CSS pixels: the middle of it, and its size. */
export type Place = { x: number; y: number; w: number; h: number };

export type StoryOptions = {
  width: number;
  height: number;
  dpr: number;
  small: boolean;
  still: boolean;
  light: boolean;
  shape: ShapeId;
  products: { src: string; light?: string; glow: string }[];
  /** The mark on the lid, drawn on the page, where the site's font is. */
  mark: ImageBitmap | null;
};

export type StoryMessage =
  | { type: "shape"; id: ShapeId }
  /** `p` is 0 beside the introduction, and 1, 2, 3 at each product. */
  | { type: "scroll"; p: number; cloud: Place }
  | { type: "size"; width: number; height: number; dpr: number; laptop: Place }
  /** Where the pointer is on the canvas, from -1 to 1. `over` when it is on the object. */
  | { type: "pointer"; x: number; y: number; over: boolean }
  | { type: "drag"; dx: number }
  | { type: "release" }
  | { type: "burst" }
  | { type: "theme"; light: boolean }
  | { type: "visible"; visible: boolean };

export type StoryEngine = { on(m: StoryMessage): void; dispose(): void };

const MORPH_S = 2.4;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* The laptop, in scene units. Closed, it lies flat with its hinge at the back. */
const W = 3.2;
const D = 2.16;
const BASE = 0.11;
const LID = 0.06;
const OPEN = 1.9; // radians

/** A flat box with round corners, lying in x and y with its thickness along z. */
function slab(w: number, d: number, h: number, r: number) {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, d / 2];
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  const b = Math.min(0.018, h / 3);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h - b * 2,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelOffset: -b,
    bevelSegments: 3,
    curveSegments: 10,
  });
  return g.translate(0, 0, b);
}

/** A soft round spot that fades to nothing before the edge of its square. A little noise keeps it free of rings. */
function spot(power: number) {
  const n = 256;
  const data = new Uint8Array(n * n * 4).fill(255);
  for (let i = 0; i < n * n; i++) {
    const d = Math.hypot((i % n) + 0.5 - n / 2, Math.floor(i / n) + 0.5 - n / 2) / (n / 2);
    const a = 255 * Math.max(0, 1 - d) ** power;
    data[i * 4 + 3] = a < 1 ? 0 : clamp(a + (Math.random() - 0.5) * 10, 0, 255);
  }
  const t = new THREE.DataTexture(data, n, n);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * The 3D object of the home page: a cloud of points that takes the shape of each area of
 * work, then gathers into a laptop that opens and shows one product at a time. It draws on
 * one canvas as large as the window, so the points can leave their place beside the
 * introduction. Works on a normal canvas, or on an OffscreenCanvas in a Web Worker.
 */
export function createStory(canvas: HTMLCanvasElement | OffscreenCanvas, o: StoryOptions): StoryEngine {
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas as HTMLCanvasElement,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  let light = o.light;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.z = 9;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const lamp = new THREE.DirectionalLight("#ffffff", 1.6);
  lamp.position.set(-3, 5, 4);
  scene.add(lamp);

  const rig = new THREE.Group();
  const laptop = new THREE.Group();
  rig.add(laptop);
  scene.add(rig);

  /* ── The laptop ── */
  // It dissolves in as a pattern of dots, like the points it grows from.
  const solid: (THREE.MeshStandardMaterial | THREE.MeshBasicMaterial)[] = [];
  const surface = (color: string, roughness: number, metalness: number) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, alphaHash: true });
    solid.push(m);
    return m;
  };
  const body = surface("#9fb0c6", 0.42, 0.85);
  const keyMat = surface("#2a3240", 0.6, 0.15);
  const flat = (mesh: THREE.Mesh, x: number, y: number, z: number, side = -1) => {
    mesh.rotation.x = (side * Math.PI) / 2;
    mesh.position.set(x, y, z);
    return mesh;
  };
  const keysZ = -D * 0.185;
  const [cols, rows] = [14, 5];
  const [kw, kd] = [(W * 0.86) / cols, (D * 0.45) / rows];
  const keys = new THREE.InstancedMesh(slab(kw * 0.86, kd * 0.84, 0.018, 0.02), keyMat, cols * rows - 5);
  const at = new THREE.Matrix4();
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c > 4 && c < 10) continue; // the space bar
      at.makeRotationX(-Math.PI / 2).setPosition((c - (cols - 1) / 2) * kw, 0.003, keysZ + (r - (rows - 1) / 2) * kd);
      keys.setMatrixAt(k++, at);
    }
  }
  laptop.add(
    flat(new THREE.Mesh(slab(W, D, BASE, 0.13), body), 0, -BASE, 0),
    flat(new THREE.Mesh(new THREE.PlaneGeometry(W * 0.88, D * 0.47), surface("#11161e", 0.7, 0.1)), 0, 0.002, keysZ),
    flat(new THREE.Mesh(slab(kw * 4.86, kd * 0.84, 0.018, 0.02), keyMat), kw * 0.5, 0.003, keysZ + 2 * kd),
    flat(new THREE.Mesh(slab(W * 0.36, D * 0.33, 0.004, 0.05), surface("#9aa6b6", 0.5, 0.7)), 0, 0.0005, D * 0.29),
    keys,
  );

  const lid = new THREE.Group();
  const lidZ = D / 2 - 0.02;
  lid.position.set(0, 0.006, -lidZ);
  laptop.add(lid);
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const screenMat = new THREE.MeshBasicMaterial({ color: "#000000", map: blank, toneMapped: false, alphaHash: true });
  solid.push(screenMat);
  lid.add(
    flat(new THREE.Mesh(slab(W, D, LID, 0.13), body), 0, 0, lidZ),
    flat(new THREE.Mesh(new THREE.PlaneGeometry(W * 0.982, D * 0.972), surface("#05070b", 0.45, 0.2)), 0, -0.002, lidZ, 1),
    flat(new THREE.Mesh(new THREE.PlaneGeometry(W * 0.95, (W * 0.95) / 1.6), screenMat), 0, -0.004, lidZ, 1),
  );
  const markMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  if (o.mark) {
    const t = new THREE.Texture(o.mark);
    t.flipY = false; // an ImageBitmap can't be turned over here, so the page draws it that way
    t.needsUpdate = true;
    markMat.map = t;
    const mark = flat(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), markMat), 0, LID + 0.002, lidZ);
    mark.rotation.z = Math.PI;
    lid.add(mark);
  }

  /* ── The light behind it, in the product's own colour, and the shadow under it ── */
  const glowMat = new THREE.MeshBasicMaterial({ map: spot(2.2), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 6.6), glowMat);
  scene.add(glow);
  const shadowMat = new THREE.MeshBasicMaterial({ color: "#000000", map: spot(1.3), transparent: true, opacity: 0, depthWrite: false });
  laptop.add(flat(new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, D * 1.35), shadowMat), 0, -BASE - 0.12, 0));

  /* ── The products' screens ── */
  let gone = false;
  const load = (src: string) => {
    const t = new THREE.Texture();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.flipY = false;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status} for ${src}`))))
      .then((b) => createImageBitmap(b, { imageOrientation: "flipY" }))
      .then((image) => {
        if (gone) return image.close();
        t.image = image;
        t.needsUpdate = true;
        renderer.initTexture(t);
        settled = 0;
      })
      // The laptop then keeps a dark screen, and the words beside it still say what the product is.
      .catch((e: unknown) => console.warn("A product's screen didn't load.", e));
    return t;
  };
  const products = o.products.map((p) => ({
    dark: load(p.src),
    light: p.light ? load(p.light) : null,
    glow: new THREE.Color(p.glow),
  }));
  const count = products.length;

  /* ── The points ── */
  const N = o.small ? 4200 : 7000;
  const seeds = Float32Array.from({ length: N }, () => Math.random());
  const shapes: Partial<Record<ShapeId, Float32Array>> = {};
  const shapeOf = (id: ShapeId) => (shapes[id] ??= buildShape(id, N));
  // Where each point ends up: all over the closed laptop, with more of them along its edges.
  const ends = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    let x = (Math.random() - 0.5) * W;
    let z = (Math.random() - 0.5) * D;
    if (i % 3 === 0) {
      if (Math.random() < W / (W + D)) z = (Math.sign(z) * D) / 2;
      else x = (Math.sign(x) * W) / 2;
    }
    ends.set([x, i % 2 ? LID : mix(-BASE, LID, Math.random()), z], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  const attribute = (name: string, data: Float32Array, size: number) => {
    const a = new THREE.BufferAttribute(data, size);
    geometry.setAttribute(name, a);
    return a;
  };
  const from = attribute("position", new Float32Array(shapeOf(o.shape)), 3);
  const to = attribute("next", new Float32Array(shapeOf(o.shape)), 3);
  const tint = attribute("tint", new Float32Array(N * 3), 3);
  const nextTint = attribute("nextTint", new Float32Array(N * 3), 3);
  attribute("ends", ends, 3);
  attribute("seed", seeds, 1);
  const u = {
    uSize: { value: 1 },
    uTime: { value: 0 },
    uAlpha: { value: 1 },
    uMorph: { value: 1 },
    uGather: { value: 0 },
    uShape: { value: 1 },
    uBurst: { value: 0 },
    uMouse: { value: [9, 9] },
    uReach: { value: 0.2 },
    uHover: { value: 0 },
    uAspect: { value: 1 },
  };
  const pointMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: u,
    vertexShader: `
      attribute vec3 next;
      attribute vec3 ends;
      attribute vec3 tint;
      attribute vec3 nextTint;
      attribute float seed;
      uniform float uSize, uTime, uMorph, uGather, uShape, uBurst, uReach, uHover, uAspect;
      uniform vec2 uMouse;
      varying vec3 vColor;
      varying float vLight;
      float ease(float t) { return t * t * (3.0 - 2.0 * t); }
      void main() {
        // Each point sets off at a moment of its own.
        float m = ease(clamp(uMorph * 1.6 - seed * 0.6, 0.0, 1.0));
        float g = ease(clamp(uGather * 1.6 - seed * 0.6, 0.0, 1.0));
        vec3 p = mix(position, next, m);
        // Between two shapes the points open up a little, so they flow instead of crossing.
        p *= (1.0 + m * (1.0 - m) * (0.35 + seed * 0.7)) * (1.0 + uBurst * uBurst * (0.6 + seed * 2.2)) * uShape;
        float s = seed * 6.283;
        p.y += sin(uTime * 0.9 + s) * 0.014 * uShape;
        p.z += cos(uTime * 0.7 + s) * 0.014 * uShape;
        // On the way to the laptop they swirl around it.
        p = mix(p, ends, g);
        float a = g * (1.0 - g) * (2.0 + seed * 2.5);
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        p *= 1.0 + g * (1.0 - g) * 0.9 * seed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // Push points away from the pointer, on screen, and light them up.
        vec2 ndc = gl_Position.xy / gl_Position.w;
        vec2 d = ndc - uMouse;
        d.x *= uAspect;
        float dist = length(d);
        float f = uHover * smoothstep(uReach, 0.0, dist);
        vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
        dir.x /= uAspect;
        gl_Position.xy = (ndc + dir * f * uReach * (0.35 + seed * 0.25)) * gl_Position.w;
        vLight = max(0.62 + 0.38 * sin(uTime * 1.6 + seed * 40.0), f);
        vColor = mix(mix(tint, nextTint, m), vec3(1.0), f * 0.4);
        gl_PointSize = uSize * (0.55 + seed * 0.75);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vLight;
      uniform float uAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * uAlpha * vLight);
      }`,
  });
  const points = new THREE.Points(geometry, pointMat);
  points.frustumCulled = false;
  rig.add(points);

  const paint = (id: ShapeId, a: THREE.BufferAttribute) => {
    const c = hexToRgb(AREA_COLORS[id][light ? "light" : "dark"]);
    for (let i = 0; i < N; i++) a.array.set(c, i * 3);
    a.needsUpdate = true;
  };
  let current = o.shape;
  /** Seconds since the shape last changed. */
  let since = MORPH_S;
  const setShape = (id: ShapeId) => {
    if (id === current) return;
    // Settle on the shape it was heading for, then head for the new one.
    from.array.set(to.array);
    tint.array.set(nextTint.array);
    from.needsUpdate = tint.needsUpdate = true;
    to.array.set(shapeOf(id));
    to.needsUpdate = true;
    paint(id, nextTint);
    current = id;
    since = o.still ? MORPH_S : 0;
  };

  const applyTheme = () => {
    pointMat.blending = glowMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    pointMat.needsUpdate = glowMat.needsUpdate = true;
    body.color.set(light ? "#c6cdd6" : "#9fb0c6");
    scene.environmentIntensity = light ? 1 : 0.7;
    paint(current, tint);
    paint(current, nextTint);
  };
  applyTheme();

  /* ── Size and place ── */
  const view = { w: 1, h: 1, unit: 1, dpr: 1 };
  let cloud: Place = { x: 0, y: 0, w: 0, h: 0 };
  let place: Place = { x: o.width / 2, y: o.height / 2, w: o.width, h: o.height };
  const resize = (width: number, height: number, dpr: number) => {
    // A very large window is drawn a little less sharp, to stay smooth.
    view.dpr = Math.min(dpr, 2, Math.sqrt(5e6 / Math.max(1, width * height)));
    view.w = width;
    view.h = height;
    view.unit = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, height);
    renderer.setPixelRatio(view.dpr);
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    u.uAspect.value = camera.aspect;
  };
  resize(o.width, o.height, o.dpr);

  /* ── Every frame ── */
  let want = 0;
  let p = 0;
  let placed = false;
  let isVisible = true;
  let hover = 0;
  let burst = 0;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const turnBy = { angle: 0, speed: 0, held: false };
  /** Frames drawn since anything last moved. A laptop that stands still isn't drawn again and again. */
  let settled = 0;
  const glowColor = new THREE.Color();

  const draw = (time: number, dt: number) => {
    since += dt;
    const before = p;
    p = o.still ? 0 : p + (want - p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(want - p) < 0.0004) p = want;
    tilt.x += (tilt.tx - tilt.x) * 0.06;
    tilt.y += (tilt.ty - tilt.y) * 0.06;
    if (!turnBy.held) {
      turnBy.angle = (turnBy.angle + turnBy.speed) * Math.exp(-dt * 1.6);
      turnBy.speed *= 0.94;
    }
    burst *= 0.94;

    // The points gather, the laptop takes their place, and then it opens and lights up.
    const gather = smooth(0.1, 0.62, p);
    const form = smooth(0.56, 0.7, p);
    const open = smooth(0.68, 0.98, p);
    const lit = smooth(0.8, 0.98, p);
    const pose = smooth(0.1, 0.72, p);

    const calm =
      p === before && form === 1 && !turnBy.held && Math.abs(turnBy.angle) < 0.001 && Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) < 0.002;
    settled = calm ? settled + 1 : 0;
    if (settled > 3) return;

    u.uTime.value = o.still ? 0 : time;
    u.uMorph.value = clamp(since / MORPH_S);
    u.uGather.value = gather;
    u.uBurst.value = burst;
    u.uHover.value += (hover * (1 - gather) - u.uHover.value) * 0.12;
    const fade = 1 - smooth(0.6, 0.74, p);
    u.uAlpha.value = (light ? 0.85 : 0.72) * fade;
    points.visible = fade > 0;

    laptop.visible = form > 0;
    for (const m of solid) m.opacity = form;
    markMat.opacity = 0.85 * form;
    lid.rotation.x = -OPEN * open;

    // Which product is on the screen. It changes while the back of the lid faces us.
    const product = products[clamp(Math.floor(p + 0.5), 1, count) - 1];
    const map = (light && product.light) || product.dark;
    screenMat.map = map.image ? map : blank;
    screenMat.color.setScalar(lit);

    // One full turn between two products.
    const step = clamp(Math.floor(p), 1, count);
    const turning = p <= 1 ? 0 : smooth(0.16, 0.84, p - step);
    const sway = o.still ? 0.35 : Math.sin(time * 0.42) * 0.6;
    rig.rotation.y =
      mix(sway, place.x > view.w * 0.55 ? -0.42 : -0.3, pose) + (step - 1 + turning) * Math.PI * 2 + turnBy.angle + tilt.x * 0.14;
    rig.rotation.x = mix(0.1, 0.2, pose) - tilt.y * 0.07;

    // The shapes are up to 3.7 units wide and 2.8 high. The laptop with its lid up is 3.2 by about 2.7.
    const cloudSize = Math.min(cloud.w / 3.7, cloud.h / 2.9) * view.unit;
    const laptopSize = Math.min((place.w * view.unit) / 3.75, (place.h * view.unit) / 2.9);
    const size = mix(cloudSize, laptopSize, pose);
    const px = mix(cloud.x, place.x, pose);
    const py = mix(cloud.y, place.y, pose);
    rig.scale.setScalar(size * (1 - Math.sin(Math.PI * turning) * 0.12));
    rig.position.set((px - view.w / 2) * view.unit, (view.h / 2 - py) * view.unit - pose * size * 0.85, 0);
    u.uShape.value = cloudSize / Math.max(size, 0.001);
    u.uReach.value = (Math.min(cloud.w, cloud.h) / Math.max(1, view.h)) * 0.5;
    // Points keep their size against the cloud, so a small cloud doesn't turn into a white ball.
    u.uSize.value = view.dpr * clamp(Math.min(cloud.w, cloud.h) * (light ? 0.0125 : 0.0115), 1.6, 5);

    glow.position.set(rig.position.x, rig.position.y + size * 0.7, -2.6);
    glow.scale.setScalar(size);
    glowColor.copy(products[step - 1].glow).lerp(products[Math.min(step, count - 1)].glow, turning);
    glowMat.color.copy(glowColor);
    glowMat.opacity = lit * (light ? 0.34 : 0.17);
    shadowMat.opacity = form * (light ? 0.3 : 0.7);

    renderer.render(scene, camera);
  };

  renderer.compile(scene, camera);
  let frame = 0;
  let last = performance.now();
  const t0 = last;
  const hasRaf = typeof requestAnimationFrame === "function";
  const again = () => {
    frame = hasRaf ? requestAnimationFrame(tick) : (setTimeout(() => tick(performance.now()), 16) as unknown as number);
  };
  function tick(now: number) {
    again();
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (isVisible && placed) draw((now - t0) / 1000, dt);
  }
  again();

  return {
    on(m) {
      settled = 0;
      if (m.type === "shape") setShape(m.id);
      else if (m.type === "scroll") {
        // The first time, start where the visitor already is.
        if (!placed) p = m.p;
        placed = true;
        want = m.p;
        cloud = m.cloud;
      } else if (m.type === "size") {
        resize(m.width, m.height, m.dpr);
        place = m.laptop;
      } else if (m.type === "pointer") {
        if (!o.still) {
          tilt.tx = m.x;
          tilt.ty = m.y;
        }
        hover = m.over ? 1 : 0;
        if (m.over) u.uMouse.value = [m.x, m.y];
      } else if (m.type === "drag") {
        turnBy.held = true;
        turnBy.speed = m.dx;
        turnBy.angle += m.dx;
      } else if (m.type === "release") {
        turnBy.held = false;
        turnBy.speed = clamp(turnBy.speed, -0.12, 0.12);
      } else if (m.type === "burst") {
        if (!o.still) burst = 1;
      } else if (m.type === "theme") {
        light = m.light;
        applyTheme();
      } else if (m.type === "visible") isVisible = m.visible;
    },
    dispose() {
      gone = true;
      if (hasRaf) cancelAnimationFrame(frame);
      else clearTimeout(frame);
      scene.traverse((x) => {
        if (!(x instanceof THREE.Mesh || x instanceof THREE.Points)) return;
        x.geometry.dispose();
        (x.material as { dispose(): void }).dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
