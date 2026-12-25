import Matter from "matter-js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import data from "@/data/letters.json";
import * as THREE from "./three-lite";

const { Bodies, Body, Composite, Constraint, Engine, Query } = Matter;

export type PileWord = { name: string; color: string; solid: boolean };

export type PileOptions = {
  words: PileWord[];
  width: number;
  height: number;
  /** Height of the heading at the top of the stage, which the settled pile stays under. */
  head: number;
  dpr: number;
  /** Reduced motion: the words are already lying there, and nothing moves by itself. */
  still: boolean;
  light: boolean;
};

/** Where an opened word should sit: its middle and its width, in stage pixels. */
export type Spot = { x: number; y: number; width: number };

export type PileEvent = { type: "hover"; index: number | null } | { type: "pick"; index: number; x: number; y: number };

export type Pile = {
  /** Pointer position in stage pixels, or null when it has left. */
  move(x: number | null, y?: number): void;
  down(x: number, y: number): void;
  /** `tap` is a press that didn't move, which picks the word under it. */
  up(tap: boolean): void;
  drop(): void;
  /** Scrolling the page shakes the pile a little. */
  shake(speed: number): void;
  /** Makes the words of one project jump. */
  jump(indexes: number[]): void;
  open(index: number, spot: Spot): void;
  /** Turns the opened word dark, for when its colour fills the stage. */
  fix(on: boolean): void;
  close(): void;
  resize(width: number, height: number, dpr: number): void;
  theme(light: boolean): void;
  visible(v: boolean): void;
  dispose(): void;
};

/** Every method the page calls, by name, with what it takes: the worker's messages. */
export type PileCall = {
  [K in Exclude<keyof Pile, "dispose">]: { call: K; args: Parameters<Pile[K]> };
}[Exclude<keyof Pile, "dispose">];

export const callPile = (pile: Pile, m: PileCall) => (pile[m.call] as (...args: PileCall["args"]) => void)(...m.args);

const INK = "#03080f";
const EM = 1000;
/** How thick the letters are, in ems. Hollow ones are thinner, so you can see through them. */
const DEPTH = { solid: 0.42, hollow: 0.17 };
/** The share of the stage that all the names together cover. */
const FILL = 0.44;
/** Height of a name's block, in ems: from the baseline to the top of a capital. */
const TALL = 0.735;
const STEP = 1000 / 60;
const MOST_STEPS = 8;
const WALL = 400;
const SOLID_MASK = 0xffffffff;

type Letters = Record<string, { box: number[]; solid: number[][][]; hollow: number[][][] }>;
const letters = data.letters as Letters;
const spelled = data.words as unknown as Record<string, [string, number][]>;

const ringOf = <T extends THREE.Path>(path: T, ring: number[], dx: number) => {
  for (let i = 0; i < ring.length; i += 2) {
    const x = (ring[i] + dx) / EM;
    const y = ring[i + 1] / EM;
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return path;
};

/** One name as a single block of thick letters, one unit per em, standing on y = 0. */
function wordGeometry(name: string, solid: boolean): THREE.BufferGeometry {
  const depth = DEPTH[solid ? "solid" : "hollow"];
  const shapes = spelled[name].flatMap(([ch, dx]) =>
    letters[ch][solid ? "solid" : "hollow"].map(([outline, ...holes]) => {
      const shape = ringOf(new THREE.Shape(), outline, dx);
      shape.holes = holes.map((h) => ringOf(new THREE.Path(), h, dx));
      return shape;
    }),
  );
  const parts = shapes.map(
    (s) =>
      new THREE.ExtrudeGeometry(s, {
        depth: depth - 0.05,
        curveSegments: 1,
        bevelThickness: 0.025,
        bevelSize: 0.012,
        bevelOffset: -0.004,
        bevelSegments: 2,
      }),
  );
  const geo = toCreasedNormals(mergeGeometries(parts), 0.55);
  parts.forEach((p) => p.dispose());
  // Every front is level, so the names touch where they seem to touch.
  geo.translate(0, 0, DEPTH.solid / 2 - depth + 0.025);
  return geo;
}

const widthOf = (name: string) => {
  const spots = spelled[name];
  const [first, last] = [spots[0], spots[spots.length - 1]];
  const left = first[1] + letters[first[0]].box[0];
  return { left: left / EM, width: (last[1] + letters[last[0]].box[2] - left) / EM };
};

/**
 * The open source pile: every pull request is its project's name in thick letters,
 * and they fall, land on each other and can be thrown about. Works on a normal
 * canvas or an OffscreenCanvas in a Web Worker.
 *
 * One world unit is one CSS pixel at z = 0, where all the words live, so the page and
 * the scene share coordinates. The physics is flat, which keeps the names readable.
 */
export function createPile(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  o: PileOptions,
  emit: (e: PileEvent) => void,
): Pile {
  const raf: (cb: (t: number) => void) => number =
    typeof requestAnimationFrame === "function"
      ? requestAnimationFrame
      : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;
  const caf = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame : (id: number) => clearTimeout(id);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas as HTMLCanvasElement, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = false;

  // A small lit room to reflect, so the letters look like something you could pick up.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 1.5;
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(0.6, 0.1, 1);
  scene.add(key, key.target, fill);

  // Nothing to see but the shadows on it: the page itself is the background.
  const shadowMat = new THREE.ShadowMaterial({ color: 0x000814, opacity: 0 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  wall.receiveShadow = true;
  scene.add(wall);

  let light = o.light;
  let W = o.width;
  let H = o.height;
  let em = 1;

  const engine = Engine.create({ enableSleeping: true, positionIterations: 16, velocityIterations: 12 });
  engine.gravity.y = 1.5;

  const geos = new Map<string, THREE.BufferGeometry>();
  const words = o.words.map((w) => {
    const id = `${w.name}/${w.solid}`;
    if (!geos.has(id)) geos.set(id, wordGeometry(w.name, w.solid));
    const mat = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.32, metalness: 0 });
    const mesh = new THREE.Mesh(geos.get(id)!, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.visible = false;
    scene.add(mesh);
    return {
      ...w,
      ...widthOf(w.name),
      mat,
      mesh,
      body: null as unknown as Matter.Body,
      /** From the left end of the baseline to the middle of the body, in ems. */
      mid: { x: 0, y: 0 },
      bright: new THREE.Color(w.color),
      shown: new THREE.Color(w.color),
      lift: 0,
      grow: 1,
      in: false,
    };
  });
  type Word = (typeof words)[number];

  const makeBody = (w: Word) => {
    // One plain block per name. Tails like the g's hang over the edge a little, but blocks
    // stack cleanly, where letter-shaped bodies hook into each other and get stuck.
    const x = (w.left + w.width / 2) * em;
    const body = Bodies.rectangle(x, (-TALL / 2) * em, w.width * em, TALL * em, {
      restitution: 0.18,
      friction: 0.5,
      frictionStatic: 0.9,
      frictionAir: 0.008,
      density: 0.001,
      slop: 0.2,
      sleepThreshold: 60,
    });
    w.mid = { x: w.left + w.width / 2, y: TALL / 2 };
    return body;
  };

  let walls: Matter.Body[] = [];
  const makeWalls = () => {
    if (walls.length) Composite.remove(engine.world, walls);
    const tall = H * 8;
    const fixed = { isStatic: true, friction: 0.6 };
    walls = [
      Bodies.rectangle(W / 2, H + WALL / 2 - em * 0.16, W + WALL * 2, WALL, fixed),
      Bodies.rectangle(-WALL / 2 + em * 0.25, H - tall / 2, WALL, tall, fixed),
      Bodies.rectangle(W + WALL / 2 - em * 0.25, H - tall / 2, WALL, tall, fixed),
    ];
    Composite.add(engine.world, walls);
  };

  const collide = (b: Matter.Body, on: boolean) => {
    b.collisionFilter.mask = on ? SOLID_MASK : 0;
  };

  /** Puts words above the stage, a few at a time, so that they rain in. */
  const rain = (list: Word[]) => {
    let y = -em;
    let left = Math.random() < 0.5;
    // The long names go first and make a floor for the others.
    for (const w of [...list].sort((a, b) => b.width - a.width + (Math.random() - 0.5) * 3)) {
      const half = (w.width * em) / 2 + em * 0.3;
      const room = Math.max(0, W - half * 2);
      const x = half + room * (left ? Math.random() * 0.45 : 1 - Math.random() * 0.45);
      left = !left;
      if (w.in) Composite.remove(engine.world, w.body);
      w.body = makeBody(w);
      Body.setPosition(w.body, { x, y });
      Body.setAngle(w.body, (Math.random() - 0.5) * (W < 700 ? 0.08 : 0.36));
      Body.setVelocity(w.body, { x: (Math.random() - 0.5) * 3, y: 6 });
      Body.setAngularVelocity(w.body, (Math.random() - 0.5) * 0.03);
      Composite.add(engine.world, w.body);
      w.in = true;
      w.grow = 1;
      w.mesh.visible = true;
      y -= em * 1.9;
    }
  };

  let dropped = false;
  let opened: { word: Word; spot: Spot; fixed: boolean } | null = null;
  let grab: Matter.Constraint | null = null;
  let hovered: number | null = null;
  let pointer: { x: number; y: number } | null = null;
  const eye = { x: 0, y: 0 };
  /** Frames still to draw after the last thing that moved. */
  let awake = 3;
  const wake = (frames = 40) => {
    awake = Math.max(awake, frames);
  };

  const layout = (w: number, h: number, dpr: number) => {
    [W, H] = [Math.max(1, w), Math.max(1, h)];
    renderer.setPixelRatio(Math.min(dpr, 2));
    renderer.setSize(W, H, false);
    // As big as fits: enough letters to fill the stage, but the longest name on one line.
    const inked = words.reduce((n, x) => n + x.width * 0.7, 0);
    em = Math.min(Math.sqrt((FILL * W * Math.max(H * 0.5, H - o.head)) / inked), (W * (W < 700 ? 0.8 : 0.84)) / Math.max(...words.map((x) => x.width)));
    wall.scale.set(W * 3, H * 3, 1);
    wall.position.set(W / 2, -H / 2, -em * 0.62);
    key.position.set(W * 0.5 - H * 0.45, H * 0.75, H * 1.1);
    key.target.position.set(W / 2, -H / 2, 0);
    const span = Math.hypot(W, H) * 0.56;
    Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: H * 5 + W });
    key.shadow.camera.updateProjectionMatrix();
    makeWalls();
  };

  const place = () => {
    // An off-centre lens: moving the eye turns the letters' sides into view, while
    // everything at z = 0 stays exactly where the page thinks it is.
    const far = H * 1.55;
    const near = far * 0.2;
    const k = near / far;
    camera.position.set(W / 2 + eye.x, -H / 2 + eye.y, far);
    camera.updateMatrix();
    camera.matrixWorldNeedsUpdate = true;
    camera.projectionMatrix.makePerspective(
      (-W / 2 - eye.x) * k,
      (W / 2 - eye.x) * k,
      (H / 2 - eye.y) * k,
      (-H / 2 - eye.y) * k,
      near,
      far * 3,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };

  const m = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  const tint = new THREE.Color();
  /** Eases by the time that passed, not by the frame, and not at all for reduced motion. */
  const draw = (steps: number) => {
    const ease = (rate: number) => (o.still ? 1 : 1 - (1 - rate) ** Math.max(1, steps));
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (!w.in) continue;
      const { x, y } = w.body.position;
      // The opened name steps back until its front is level with the page.
      const goal = opened?.word === w ? (-DEPTH.solid / 2) * w.grow : i === hovered && !opened ? 0.42 : 0;
      w.lift += (goal - w.lift) * ease(0.22);
      if (Math.abs(goal - w.lift) > 0.004) wake(2);
      const isOpen = opened?.word === w;
      if (!isOpen && w.grow !== 1) {
        w.grow += (1 - w.grow) * ease(0.14);
        if (Math.abs(1 - w.grow) < 0.004) w.grow = 1;
        wake(2);
      }
      const rough = isOpen && opened?.fixed ? 0.75 : 0.32;
      w.mat.roughness += (rough - w.mat.roughness) * ease(0.2);
      tint.copy(isOpen && opened?.fixed ? ink : w.bright);
      w.shown.lerp(tint, ease(0.2));
      if (Math.abs(w.shown.r - tint.r) + Math.abs(w.shown.g - tint.g) + Math.abs(w.shown.b - tint.b) > 0.01) wake(2);
      w.mat.color.copy(w.shown);
      const s = em * w.grow;
      w.mesh.matrix.makeTranslation(x, -y, w.lift * em);
      if (isOpen) w.mesh.matrix.multiply(turn.makeRotationY(tilt.x)).multiply(turn.makeRotationX(tilt.y));
      w.mesh.matrix
        .multiply(turn.makeRotationZ(-w.body.angle))
        .multiply(turn.makeScale(s, s, s))
        .multiply(m.makeTranslation(-w.mid.x, -w.mid.y, 0));
      w.mesh.matrixWorldNeedsUpdate = true;
      w.mesh.visible = y - em * 3 * w.grow < H && y > -em * 14;
    }
    // Less shadow while there is something to read.
    const shade = (light ? 0.22 : 0.55) * (opened ? 0.45 : 1);
    if (Math.abs(shade - shadowMat.opacity) > 0.004) wake(2);
    shadowMat.opacity += (shade - shadowMat.opacity) * ease(0.15);
    const glow = opened?.fixed ? 0.1 : light ? 0.55 : 0.36;
    if (Math.abs(glow - scene.environmentIntensity) > 0.01) wake(2);
    scene.environmentIntensity += (glow - scene.environmentIntensity) * ease(0.15);
    place();
    renderer.render(scene, camera);
  };
  const ink = new THREE.Color(INK);
  const tilt = { x: 0, y: 0 };

  const paint = () => {
    wake();
  };

  const under = (x: number, y: number, reach = 0.16): number | null => {
    const live = words.filter((w) => w.in && w !== opened?.word).map((w) => w.body);
    // Try the exact point, then a little around it, because fingers and gaps in letters.
    for (const r of [0, em * 0.16, em * reach]) {
      for (const [dx, dy] of r ? [[r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) {
        const hit = Query.point(live, { x: x + dx, y: y + dy })[0];
        if (hit) return words.findIndex((w) => w.body === hit);
      }
    }
    return null;
  };
  const hover = (i: number | null) => {
    if (i === hovered) return;
    hovered = i;
    wake();
    emit({ type: "hover", index: i });
  };

  const rouse = (b: Matter.Body) => Matter.Sleeping.set(b, false);
  const letGo = () => {
    if (!grab) return;
    const b = grab.bodyB!;
    Composite.remove(engine.world, grab);
    grab = null;
    const v = b.velocity;
    const speed = Math.hypot(v.x, v.y);
    const most = 42;
    if (speed > most) Body.setVelocity(b, { x: (v.x / speed) * most, y: (v.y / speed) * most });
  };

  const step = () => {
    for (const w of words) {
      if (!w.in || w.body.isStatic || w.body.isSleeping || grab?.bodyB === w.body) continue;
      // Turn gently the right way up, so that a name can be read wherever it lands. On a
      // phone a name is almost as wide as the stage and would stay wedged on end, so harder.
      const off = Math.atan2(Math.sin(w.body.angle), Math.cos(w.body.angle));
      const narrow = W < 700;
      if (Math.abs(off) > (narrow ? 0.4 : 0.5) && (narrow || w.body.speed > 1.2)) {
        Body.setAngularVelocity(w.body, w.body.angularVelocity - off * (narrow ? 0.006 : 0.0022));
      }
    }
    // Two half steps, so that fast names don't sink into each other.
    Engine.update(engine, STEP / 2);
    Engine.update(engine, STEP / 2);
    for (const w of words) {
      // Whoever fell out of the open stage waits underneath, out of the way.
      if (w.in && w.body.position.y > H + em * 9) {
        Composite.remove(engine.world, w.body);
        w.in = false;
        w.mesh.visible = false;
      }
    }
  };

  const settle = () => {
    // Rains and lands without being seen, for reduced motion.
    for (let i = 0; i < 900; i++) step();
    wake(3);
  };

  layout(o.width, o.height, o.dpr);
  paint();
  // Ready the shaders now, while nothing is moving, so that the fall starts smoothly.
  renderer.compile(scene, camera);

  let isVisible = true;
  let frame = 0;
  let last = performance.now();
  let owed = 0;
  let nextHop = 0;
  const tick = (now: number) => {
    frame = raf(tick);
    const dt = Math.min(150, now - last);
    last = now;
    if (!isVisible || !dropped) return;

    // Every so often one of them gets restless.
    if (!o.still && !opened && !grab && now > nextHop) {
      if (nextHop) {
        const w = words[Math.floor(Math.random() * words.length)];
        if (w.in) hop(w, 0.75);
      }
      nextHop = now + 2600 + Math.random() * 2200;
    }

    owed += dt;
    const moving = () => words.some((w) => w.in && !w.body.isStatic && !w.body.isSleeping);
    let steps = 0;
    // Slow devices draw fewer frames, but the names still fall at the same speed.
    while (owed >= STEP && steps < MOST_STEPS) {
      owed -= STEP;
      steps++;
      if (moving() || grab) {
        step();
        wake(2);
      }
      const goalX = pointer && !o.still ? (pointer.x / W - 0.5) * W * 0.16 : 0;
      const goalY = H * 0.3 + (pointer && !o.still ? (0.5 - pointer.y / H) * H * 0.18 : 0);
      if (Math.abs(goalX - eye.x) + Math.abs(goalY - eye.y) > 0.6) {
        eye.x += (goalX - eye.x) * 0.07;
        eye.y += (goalY - eye.y) * 0.07;
        wake(2);
      }
      if (opened) {
        const { word, spot } = opened;
        const size = (spot.width / (word.width * em)) * 0.97;
        const p = word.body.position;
        const pull = o.still ? 1 : 0.13;
        const wantX = pointer && !o.still ? (pointer.x / W - 0.5) * 0.2 : 0;
        const wantY = pointer && !o.still ? (pointer.y / H - 0.5) * 0.12 : 0;
        const far = Math.abs(spot.x - p.x) + Math.abs(spot.y - p.y) + Math.abs(size - word.grow) * em * 4;
        const off = Math.atan2(Math.sin(word.body.angle), Math.cos(word.body.angle));
        if (far > 0.3 || Math.abs(off) > 0.002) {
          Body.setPosition(word.body, { x: p.x + (spot.x - p.x) * pull, y: p.y + (spot.y - p.y) * pull });
          Body.setAngle(word.body, off * (1 - pull));
          word.grow += (size - word.grow) * pull;
          wake(2);
        }
        if (Math.abs(wantX - tilt.x) + Math.abs(wantY - tilt.y) > 0.002) {
          tilt.x += (wantX - tilt.x) * 0.08;
          tilt.y += (wantY - tilt.y) * 0.08;
          wake(2);
        }
      }
    }
    if (steps === MOST_STEPS) owed = 0;
    if (awake <= 0) return;
    awake--;
    draw(steps);
  };
  const hop = (w: Word, strength: number) => {
    rouse(w.body);
    Body.setVelocity(w.body, { x: (Math.random() - 0.5) * 5, y: -Math.sqrt(em * 1.5) * 1.5 * strength });
    Body.setAngularVelocity(w.body, (Math.random() - 0.5) * 0.05);
    // Whatever was leaning on it has to notice.
    for (const x of words) if (x.in) rouse(x.body);
  };
  frame = raf(tick);

  /** The word an opened pull request leaves behind drops out with the rest. */
  const release = (w: Word, on: boolean) => {
    const at = { ...w.body.position };
    const angle = w.body.angle;
    Composite.remove(engine.world, w.body);
    w.body = makeBody(w);
    Body.setPosition(w.body, at);
    Body.setAngle(w.body, angle);
    collide(w.body, on);
    Composite.add(engine.world, w.body);
  };

  return {
    move(x, y) {
      if (x === null || y === undefined) {
        pointer = null;
        letGo();
        hover(null);
        return;
      }
      const from = pointer;
      pointer = { x, y };
      if (grab) {
        grab.pointA = { x, y };
        return;
      }
      if (opened || !dropped) return;
      const i = under(x, y);
      hover(i);
      if (i === null || !from || o.still) return;
      const [dx, dy] = [x - from.x, y - from.y];
      const speed = Math.hypot(dx, dy);
      // A quick swipe across the pile knocks it about. Slow moves leave it alone.
      if (speed < 28) return;
      const b = words[i].body;
      rouse(b);
      const push = Math.min(8, speed * 0.12) / speed;
      Body.setVelocity(b, { x: b.velocity.x + dx * push, y: b.velocity.y + dy * push - 1.5 });
      Body.setAngularVelocity(b, b.angularVelocity + ((x - b.position.x) / (em * 8)) * Math.sign(dy || 1) * 0.03);
    },
    down(x, y) {
      pointer = { x, y };
      if (opened || !dropped) return;
      const i = under(x, y, 0.45);
      hover(i);
      if (i === null) return;
      const b = words[i].body;
      rouse(b);
      const [dx, dy] = [x - b.position.x, y - b.position.y];
      grab = Constraint.create({
        pointA: { x, y },
        bodyB: b,
        pointB: { x: dx, y: dy },
        length: 0,
        stiffness: 0.12,
        damping: 0.08,
      });
      Composite.add(engine.world, grab);
    },
    up(tap) {
      const held = grab ? words.findIndex((w) => w.body === grab!.bodyB) : -1;
      letGo();
      if (tap && held >= 0 && pointer) emit({ type: "pick", index: held, x: pointer.x, y: pointer.y });
    },
    drop() {
      if (dropped) return;
      dropped = true;
      rain(words);
      if (o.still) settle();
      nextHop = performance.now() + 7000;
      wake();
    },
    shake(speed) {
      if (!dropped || opened || o.still) return;
      const v = Math.max(-7, Math.min(7, speed));
      for (const w of words) {
        if (!w.in) continue;
        rouse(w.body);
        Body.setVelocity(w.body, { x: w.body.velocity.x + (Math.random() - 0.5) * v * 0.5, y: w.body.velocity.y - Math.abs(v) * Math.random() });
      }
    },
    jump(indexes) {
      if (!dropped || opened || o.still) return;
      for (const i of indexes) if (words[i].in) hop(words[i], 1.1);
    },
    open(index, spot) {
      if (!dropped) {
        dropped = true;
      }
      letGo();
      hover(null);
      const word = words[index];
      if (opened?.word === word) {
        opened.spot = spot;
        wake();
        return;
      }
      for (const w of words) {
        if (w === word || !w.in) continue;
        const wasOpen = opened?.word === w;
        if (wasOpen) release(w, false);
        collide(w.body, false);
        rouse(w.body);
        // Out of the way, quickly: a kick to the side and then down through the floor.
        const side = Math.sign(w.body.position.x - W / 2) || 1;
        Body.setVelocity(w.body, { x: side * (4 + Math.random() * 10), y: wasOpen ? 14 : 6 + Math.random() * 10 });
        Body.setAngularVelocity(w.body, side * Math.random() * 0.07);
        if (o.still) w.body.position.y = H + em * 20;
      }
      if (!word.in) {
        word.body = makeBody(word);
        Body.setPosition(word.body, { x: spot.x, y: -em * 2 });
        Body.setAngle(word.body, (Math.random() - 0.5) * 0.8);
        Composite.add(engine.world, word.body);
        word.in = true;
        word.grow = spot.width / (word.width * em);
      }
      word.shown.copy(word.bright);
      collide(word.body, false);
      Body.setStatic(word.body, true);
      opened = { word, spot, fixed: false };
      wake();
    },
    fix(on) {
      if (opened) opened.fixed = on;
      wake();
    },
    close() {
      if (!opened) return;
      const { word } = opened;
      opened = null;
      release(word, true);
      Body.setVelocity(word.body, { x: 0, y: -6 });
      rain(words.filter((w) => w !== word));
      if (o.still) settle();
      nextHop = performance.now() + 7000;
      wake();
    },
    resize(w, h, dpr) {
      if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return;
      const old = { W, H };
      const at = words.map((x) => (x.in ? { p: { ...x.body.position }, a: x.body.angle, s: x.body.isStatic } : null));
      layout(w, h, dpr);
      words.forEach((x, i) => {
        const was = at[i];
        if (!was) return;
        Composite.remove(engine.world, x.body);
        x.body = makeBody(x);
        Body.setPosition(x.body, { x: (was.p.x / old.W) * W, y: H - ((old.H - was.p.y) / old.H) * H - em * 0.2 });
        Body.setAngle(x.body, was.a);
        if (was.s) Body.setStatic(x.body, true);
        if (opened) collide(x.body, false);
        Composite.add(engine.world, x.body);
      });
      if (o.still && dropped && !opened) settle();
      wake();
    },
    theme(l) {
      light = l;
      paint();
    },
    visible(v) {
      isVisible = v;
      last = performance.now();
      wake();
    },
    dispose() {
      caf(frame);
      geos.forEach((g) => g.dispose());
      words.forEach((w) => w.mat.dispose());
      wall.geometry.dispose();
      shadowMat.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
