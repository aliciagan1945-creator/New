import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FACES, Face } from "../../characters/face";
import { CatLook, catArms, noodle, setCat } from "../../characters/noodle";
import { GRIN, Outfit, Pose, ROCCO, roccoBody, roccoHead } from "../../characters/rocco";
import { INK, inkMesh, part, sun } from "../../toon/ink";
import { Soft, Track, blink, drift, keys, speed, spring } from "../../toon/motion";
import { P3, at, ball, sweep } from "../../toon/shapes";
import { chainAlong, chair, wrap } from "../smile-detector/cell";
import { bell, sign } from "../smile-detector/props";
import { Cam, face, view, with_ } from "../smile-detector/world";

export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export { keys, view, with_, face };
const V = THREE.Vector3;
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tube = (pts: P3[], r: number, seg = 50) => sweep(pts, () => r, { rad: 14, seg });

// Same man, calmer colours, a dark work coat and boots. No sticker, no print.
export const COAT: Outfit = { ...ROCCO, plain: true, skin: "#e9b48e", nose: "#dc9476", hair: "#dcb63a", stubble: "#a67c2a", brow: "#8a641c", hoodie: "#33353f", jeans: "#24262e", shoe: "#1b1c22", sole: "#2d2a2b", iris: "#8d6a2f" };

// ---------- Faces ----------
const [, LAUGH0, ANNOYED, UNEASY, WORRIED, , SCARED, PANIC, BEG, BROKEN] = FACES;
const still = (f: Face, extra: Partial<Face> = {}): Face => ({ ...f, wilt: 0, lean: 0, nod: 0, ...extra });
export const F = {
  smug: still(GRIN, { lid: [0.42, 0.34], iris: 0.4, brow: [[0.27, 0.33, 0.35], [0.33, 0.41, 0.36]], mouth: { ...GRIN.mouth, w: 0.24, curve: 0.09, down: 0.085 } }),
  laugh: still(LAUGH0, { mouth: { ...LAUGH0.mouth, w: 0.23, down: 0.2 } }),
  sure: still(ANNOYED, { lid: [0.4, 0.36], tilt: -0.05, brow: [[0.31, 0.36, 0.35], [0.35, 0.42, 0.37]], wrinkles: 0, gaze: [0, 0], mouth: { ...ANNOYED.mouth, w: 0.16, curve: 0.03, skew: 0.05 } }),
  tired: still(WORRIED, { lid: [0.5, 0.44], tilt: 0.16, bags: 3, sweat: 0, wrinkles: 2, brow: [[0.38, 0.39, 0.33], [0.4, 0.42, 0.34]], mouth: { ...ANNOYED.mouth, w: 0.14, curve: -0.02, skew: -0.02 }, pale: 0.25, wilt: 0.2 }),
  asleep: still(WORRIED, { lid: [0.97, 0.97], low: 0.06, tilt: 0.02, bags: 3, sweat: 0, wrinkles: 0, brow: [[0.39, 0.4, 0.34], [0.39, 0.4, 0.34]], mouth: { ...ANNOYED.mouth, w: 0.1, curve: -0.015, skew: 0.02, up: 0.02, down: 0.05, teeth: "none", wobble: 0 }, pale: 0.25, wilt: 0.25 }),
  shock: still(PANIC, { mouth: { ...PANIC.mouth, w: 0.17, up: 0.1, down: 0.17, wobble: 0.01 }, sweat: 3, tears: 0, bags: 3, pale: 0.3, wilt: 0.15 }),
  stare: still(SCARED, { iris: 0.24, eye: 1.12, sweat: 2, bags: 4, wrinkles: 2, pale: 0.4, wilt: 0.35, brow: [[0.42, 0.42, 0.36], [0.4, 0.42, 0.36]], mouth: { ...ANNOYED.mouth, w: 0.12, curve: -0.01, skew: 0, up: 0.01, down: 0.03, teeth: "none" } }),
  uneasy: still(UNEASY, { bags: 3, pale: 0.3, wilt: 0.35 }),
  beg: still(BEG, { sweat: 2, tears: 1, wilt: 0.5 }),
  broken: still(BROKEN, { wilt: 0.6, tears: 1 }),
};

// ---------- The room at the top of a lighthouse ----------
const IRON = ["#64786f", "#5b6e67"];
const BRASS = "#b98d3f";
const DARK = "#3c464b";
const room = () => {
  const g = new THREE.Group();
  const flat = { line: 0, cast: false } as const;
  const wall = (name: string, cols: number, hole: number, place: (o: THREE.Object3D) => void) => {
    const o = new THREE.Group();
    o.name = name;
    const geo: THREE.BufferGeometry[][] = [[], []];
    const rivets: THREE.BufferGeometry[] = [];
    const w = 1.5;
    for (let i = 0; i < cols; i++) for (let j = 0; j < 5; j++) {
      const x = (i - (cols - 1) / 2) * w;
      const y = 1.35 + j * 1.75;
      if (hole && Math.hypot(x, y - 4.1) < 0.9) continue;
      geo[(i * 2 + j) % 2].push(box(w - 0.03, 1.72, 0.1, x, y, 0));
      for (let k = 0; k < 4; k++) rivets.push(ball(0.04, 0.04, 0.03).translate(x - w / 2 + 0.12 + (k * (w - 0.24)) / 3, y + 0.76, 0.06), ball(0.04, 0.04, 0.03).translate(x - w / 2 + 0.12 + (k * (w - 0.24)) / 3, y - 0.76, 0.06));
    }
    geo.forEach((q, i) => q.length && o.add(part(mergeGeometries(q), IRON[i], { line: 3, lineColor: "#33413d", cast: false, hatch: 0.8 })));
    o.add(part(mergeGeometries(rivets), "#4b5a55", { line: 2, lineColor: "#26312e", cast: false, hatch: 0 }));
    o.add(at(part(box(cols * w, 0.5, 0.18), "#4d3b30", { line: 4, cast: false }), 0, 0.25, 0.03));
    place(o);
    g.add(o);
  };
  // Three walls at an angle, like the inside of a tower.
  wall("back", 4, 1, (o) => at(o, 0, 0, -2.9));
  wall("left", 6, 0, (o) => at(o, -5.25, 0, 0.98, 0, 1.047));
  wall("right", 6, 0, (o) => at(o, 5.25, 0, 0.98, 0, -1.047));
  wall("front", 9, 0, (o) => at(o, 0, 0, 11, 0, Math.PI));
  // Floor boards.
  const boards: THREE.BufferGeometry[][] = [[], [], []];
  for (let i = -12; i < 12; i++) boards[(i * 5 + 60) % 3].push(new THREE.PlaneGeometry(0.62, 18).rotateX(-Math.PI / 2).translate(i * 0.64 + 0.32, 0, 5));
  g.add(at(part(box(24, 0.1, 22), "#2a201b", flat), 0, -0.06, 6));
  boards.forEach((q, i) => g.add(part(mergeGeometries(q), ["#75594a", "#6b5042", "#7d6150"][i], flat)));

  // A round window with the sea, the moon and the turning light outside.
  const win = at(new THREE.Group(), 0, 4.1, -2.76);
  const pane = (r: number, y0: number, y1: number, c: string, z: number) => {
    const s = new THREE.Shape();
    const n = 50;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const p = [Math.cos(a) * r, clamp(Math.sin(a) * r, y0, y1)] as const; i ? s.lineTo(...p) : s.moveTo(...p); }
    return at(inkMesh(new THREE.ShapeGeometry(s), c), 0, 0, z);
  };
  win.add(pane(1.4, -2, 2, "#1b2a44", -0.05), at(inkMesh(new THREE.CircleGeometry(0.27, 40), "#e9e2c6"), 0.55, 0.62, 0), at(inkMesh(new THREE.CircleGeometry(0.24, 40), "#1b2a44"), 0.44, 0.68, 0.005), pane(1.4, -2, -0.42, "#121d31", 0.02));
  const beam = new THREE.Group();
  beam.name = "beam";
  beam.position.set(-0.2, 0.1, 0.01);
  const ray = new THREE.Shape([new THREE.Vector2(0, -0.02), new THREE.Vector2(1.1, -0.17), new THREE.Vector2(1.1, 0.17), new THREE.Vector2(0, 0.02)]);
  beam.add(new THREE.Mesh(new THREE.ShapeGeometry(ray), new THREE.MeshBasicMaterial({ color: "#f3e3ad", transparent: true, opacity: 0.35, side: THREE.DoubleSide })));
  win.add(beam);
  for (const [x, y, w] of [[-0.6, -0.62, 0.5], [0.45, -0.75, 0.6], [-0.1, -0.95, 0.42], [0.55, -0.55, 0.25]]) win.add(at(inkMesh(new THREE.PlaneGeometry(w, 0.025), "#5b7192"), x, y, 0.03));
  win.add(at(part(new THREE.TorusGeometry(1.33, 0.13, 20, 70), BRASS, { line: 5 }), 0, 0, 0.08));
  win.add(at(part(box(0.08, 2.6, 0.08), BRASS, { line: 4 }), 0, 0, 0.05), at(part(box(2.6, 0.08, 0.08), BRASS, { line: 4 }), 0, 0, 0.05));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; win.add(at(part(ball(0.05, 0.05, 0.04), DARK, { line: 3 }), Math.cos(a) * 1.33, Math.sin(a) * 1.33, 0.2)); }
  // Behind the window everything is night, so gaps between the plates never show.
  g.add(at(inkMesh(new THREE.PlaneGeometry(8, 10), "#33413d"), 0, 4.5, -3.05), win);

  // Pipes, a pressure dial and a rack of iron tools on the side walls.
  const pipe = (pts: P3[], r: number, c = BRASS) => g.add(part(tube(pts, r, 80), c, { line: 5 }));
  pipe([[-4.6, 6.1, 0.1], [-2.9, 6.1, -2.55], [2.9, 6.1, -2.55], [4.6, 6.1, 0.1]], 0.13, "#7c5236");
  pipe([[2.35, 0, -2.5], [2.35, 2.6, -2.5], [2.35, 6.1, -2.5]], 0.1);
  pipe([[-2.4, 6.1, -2.5], [-2.4, 3.6, -2.5], [-2.4, 3.3, -2.4], [-3.3, 3.3, -1.7]], 0.08);
  for (const y of [1.1, 3.2, 5.2]) g.add(at(part(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 24), DARK, { line: 4 }), 2.35, y, -2.5));
  const dial = at(new THREE.Group(), 2.35, 3.95, -2.36);
  dial.add(part(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 40).rotateX(Math.PI / 2), BRASS, { line: 5 }), at(part(new THREE.CircleGeometry(0.25, 40), "#e6dcc3", { line: 0 }), 0, 0, 0.08));
  for (let i = 0; i < 7; i++) { const a = -2.2 + (i / 6) * 4.4; dial.add(at(inkMesh(new THREE.PlaneGeometry(0.018, 0.06)), Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0.09, 0, 0, -a)); }
  const hand = at(inkMesh(new THREE.PlaneGeometry(0.025, 0.19).translate(0, 0.07, 0), "#8e2a20"), 0, 0, 0.095);
  hand.name = "needle";
  dial.add(hand);
  g.add(dial);
  // Coiled rope and a coat of the keeper on hooks.
  for (const [i, r] of [0.42, 0.36, 0.3].entries()) g.add(at(part(new THREE.TorusGeometry(r, 0.055, 12, 40), "#a98f63", { line: 4 }), -2.75, 2.35 - i * 0.03, -1.85 + i * 0.09, 0, 0.9));
  // The oil lamp.
  const lamp = new THREE.Group();
  lamp.name = "lamp";
  lamp.position.set(-0.95, 7.6, 0.1);
  lamp.add(inkMesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 8).translate(0, -0.95, 0)));
  lamp.add(at(part(new THREE.ConeGeometry(0.34, 0.24, 36), DARK, { line: 5 }), 0, -1.95, 0), at(inkMesh(new THREE.CylinderGeometry(0.2, 0.24, 0.42, 30), "#f6d98a"), 0, -2.28, 0), at(part(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 36), DARK, { line: 5 }), 0, -2.52, 0));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.78; lamp.add(at(inkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 6)), Math.sin(a) * 0.27, -2.28, Math.cos(a) * 0.27)); }
  g.add(lamp);
  return g;
};

// ---------- Things ----------
const crate = (h: number) => {
  const g = new THREE.Group();
  g.add(at(part(box(1.05, h, 0.95), "#6f5140"), 0, h / 2, 0));
  const n = Math.round(h / 0.32);
  for (let i = 0; i < n; i++) g.add(at(part(box(1.1, h / n - 0.05, 0.05), i % 2 ? "#94704f" : "#8a6748", { line: 4 }), 0, (h * (i + 0.5)) / n, 0.49));
  for (const x of [-0.47, 0.47]) g.add(at(part(box(0.13, h, 0.06), "#a07b57", { line: 4 }), x, h / 2, 0.53));
  g.add(at(part(box(1.16, 0.09, 1.06), "#a07b57"), 0, h, 0));
  return g;
};
const lockPlain = () => {
  const g = new THREE.Group();
  g.add(part(tube([[-0.13, 0.1, 0], [-0.13, 0.28, 0], [0, 0.4, 0], [0.13, 0.28, 0], [0.13, 0.1, 0]], 0.04), "#aeb6bb", { line: 5 }));
  g.add(at(part(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 6).rotateX(Math.PI / 2), "#a57b35"), 0, -0.08, 0), at(part(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 30).rotateX(Math.PI / 2), "#7d5a22", { line: 3 }), 0, -0.08, 0.085));
  g.add(at(inkMesh(ball(0.03, 0.03, 0.01)), 0, -0.065, 0.105), at(inkMesh(new THREE.PlaneGeometry(0.024, 0.07)), 0, -0.105, 0.106));
  return g;
};
const bowl = () => {
  const pts = [[0.02, 0.03], [0.2, 0.03], [0.24, 0], [0.27, 0.03], [0.42, 0.14], [0.5, 0.3], [0.52, 0.31], [0.5, 0.33], [0.46, 0.3], [0.37, 0.16], [0.2, 0.08], [0.01, 0.07]].map(([x, y]) => new THREE.Vector2(x, y));
  return part(new THREE.LatheGeometry(pts, 60), BRASS, { side: THREE.DoubleSide });
};
export const HORNS = { small: [0.3, 0.85, 0.045], long: [0.4, 1.75, 0.05], fog: [1.12, 2.9, 0.09] } as const;
type Horn = keyof typeof HORNS;
const horn = (k: Horn) => {
  const [r, len, neck] = HORNS[k];
  const g = new THREE.Group();
  g.add(bell(r, len, neck, k === "fog" ? "#8c4a33" : BRASS, "#2c1a10"));
  const cup = part(new THREE.CylinderGeometry(0.06, 0.1, 0.1, 30).rotateZ(-Math.PI / 2), "#d9c79a", { line: 4 });
  g.add(at(cup, -len - 0.03, 0, 0));
  for (const t of k === "fog" ? [0.3, 0.55, 0.78] : [0.35, 0.62]) {
    const rr = neck + (r - neck) * t ** 2.6;
    g.add(at(part(new THREE.TorusGeometry(rr + 0.01, k === "fog" ? 0.05 : 0.025, 12, 40).rotateY(Math.PI / 2), k === "fog" ? BRASS : "#7d5a22", { line: 4 }), -len + len * t, 0, 0));
  }
  return g;
};
const bills = () => {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const b = at(new THREE.Group(), (i - 1.5) * 0.1, Math.cos((i - 1.5) * 0.4) * 0.05, i * 0.012, 0, 0, (1.5 - i) * 0.24);
    b.add(at(part(box(0.27, 0.58, 0.01), "#a9b98c", { line: 4, cast: false }), 0, 0.3, 0), at(part(new THREE.CircleGeometry(0.08, 30), "#dfe3c8", { line: 0 }), 0, 0.33, 0.008));
    const one = sign(["1"], 0.12, 0.14, { color: "#46573a", back: "#dfe3c8", size: 0.9 });
    b.add(at(one, 0, 0.33, 0.012));
    g.add(b);
  }
  return g;
};
// Outside, in the evening: a wooden table, a fence and a sky.
const yard = () => {
  const g = new THREE.Group();
  g.add(at(inkMesh(new THREE.PlaneGeometry(40, 24), "#d9a577"), 0, 7, -9), at(inkMesh(new THREE.CircleGeometry(1.5, 60), "#f3d8a0"), 2.1, 5.5, -8.9), at(part(box(40, 0.1, 24), "#77805a", { line: 0, cast: false }), 0, -0.05, 2));
  const hills = new THREE.Shape();
  hills.moveTo(-14, -3);
  for (let i = 0; i <= 60; i++) hills.lineTo(-14 + (i * 28) / 60, 2.3 + 0.8 * Math.sin(i * 0.22 + 1) + 0.35 * Math.sin(i * 0.6));
  hills.lineTo(14, -3);
  g.add(at(inkMesh(new THREE.ShapeGeometry(hills), "#8f7a69"), 0, 0.6, -8));
  const planks: THREE.BufferGeometry[][] = [[], []];
  for (let i = -14; i < 14; i++) planks[Math.abs(i) % 2].push(box(0.52, 2.35 + 0.12 * Math.sin(i * 2.3), 0.09, i * 0.56, 1.17, -2.6));
  planks.forEach((q, i) => g.add(part(mergeGeometries(q), ["#8d7966", "#857160"][i], { line: 4 })));
  for (const y of [0.6, 1.85]) g.add(at(part(box(16, 0.16, 0.08), "#74614f", { line: 4 }), 0, y, -2.52));
  const table = at(new THREE.Group(), 0.4, 0, 1.0);
  table.add(at(part(box(3.3, 0.13, 1.25), "#9a7450"), 0, 1.35, 0));
  for (const x of [-1.45, 1.45]) for (const z of [-0.48, 0.48]) table.add(at(part(box(0.14, 1.3, 0.14), "#7d5c40"), x, 0.65, z));
  // Old books for sale.
  for (const [i, c] of ["#6e3b33", "#3f5563", "#8a7a4c"].entries()) table.add(at(part(box(0.62 - i * 0.06, 0.12, 0.44), c, { line: 5 }), 1.22, 1.48 + i * 0.125, -0.05, 0, 0.2 - i * 0.2));
  g.add(table);
  return g;
};
// The front door at night.
const porch = () => {
  const g = new THREE.Group();
  const boards: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) boards.push(box(14, 0.4, 0.1, 0, 0.22 + i * 0.43, -1.6));
  g.add(part(mergeGeometries(boards), "#56707a", { line: 3, lineColor: "#2c3c43", cast: false }));
  g.add(at(part(box(2.5, 4.7, 0.14), "#d9d2bd"), 0, 2.35, -1.55), at(inkMesh(new THREE.PlaneGeometry(2.05, 4.4), "#f0c878"), 0, 2.2, -1.46));
  g.add(at(part(box(14, 0.12, 5), "#8a6c52", { line: 0, cast: false }), 0, -0.06, 0.9), at(part(box(2.3, 0.06, 1.2), "#7a5a3c", { line: 4 }), 0, 0.03, 0.25));
  g.add(at(part(box(0.09, 4.4, 1.0), "#7b3f34"), -1.03, 2.2, -0.98), at(part(ball(0.09), BRASS, { line: 4 }), -0.93, 2.1, -0.62));
  return g;
};

// ---------- Acting ----------
// Targets only. The springs below turn them into movement: eyes first, then the head, then the chest, then the hair.
export type Act = {
  face: (n: number) => Face;
  yaw?: Track; pitch?: Track; roll?: Track; // head
  fwd?: Track; side?: Track; shrug?: Track; // chest and shoulders
  gaze?: [Track, Track];
  open?: Track; // the hand lets go
  jolt?: number; // frame of a honk
  restless?: number;
  blinks?: boolean;
  laugh?: Track; // chest shakes
};
const zero: Track = () => 0;
type CatAct = { pos?: P3; turn?: number; look?: (n: number) => CatLook; horn?: Horn; aim?: P3; blow?: Track; scale?: number };
export const EAR: P3 = [-0.52, 2.86, 0.05];
export const CRATE = 1.45;
export const CAT: P3 = [-1.95, CRATE + 0.05, 0.75];
export const BOWL: P3 = [0.98, 0.02, 1.16];

export class World {
  root = new THREE.Group();
  private things: Record<string, THREE.Group> = {};
  private light = sun(new V(), 6);
  private man = new THREE.Group();
  private gear = new THREE.Group();
  private neck = new THREE.Group();
  private lock = lockPlain();
  private bodies: Record<string, { g: THREE.Group; soft: Soft }> = {};
  private catSoft: Soft;
  private headKey = "";

  constructor() {
    const add = (name: string, g: THREE.Object3D) => {
      const h = new THREE.Group();
      h.add(g);
      this.things[name] = h;
      this.root.add(h);
      return h;
    };
    add("room", room());
    add("yard", yard());
    add("porch", porch());
    add("crate", crate(CRATE));
    add("bowl", bowl());
    add("steel", part(ball(0.135), "#c3ccd2", { line: 5, hatch: 0.9 })).add(at(inkMesh(ball(0.03, 0.02, 0.01), "#ffffff"), 0.035, 0.07, 0.112, -0.5, 0.3));
    for (const k of Object.keys(HORNS) as Horn[]) add(k, horn(k));
    add("bills", bills());
    add("tag", sign(["$4"], 0.62, 0.42, { back: "#efe4c8", color: "#7a2a20", border: "#7a2a20", size: 0.8 }));
    this.catSoft = new Soft(add("cat", noodle()).children[0]);

    const legs = "sit" as const;
    const seat = roccoBody({ arms: "hold", legs }, COAT);
    const chains = wrap(seat);
    const leash = chainAlong([new V(-0.36, 0.5, 1.17), new V(-0.15, 0.4, 1.27), new V(0.15, 0.4, 1.27), new V(0.36, 0.5, 1.17)], "#8d979d");
    for (const c of chains) (c.material as THREE.MeshLambertMaterial).color.set("#8d979d");
    const throne = chair({ RED: "#6d3a2c", STEEL: "#59636a", BRASS, CUFF: "#7d888f", arm: 1.24 });
    this.gear.add(throne, leash, ...chains, this.lock);
    this.lock.scale.setScalar(0.85);
    this.man.add(seat, this.gear);
    this.bodies.sit = { g: seat, soft: new Soft(this.man, [seat, ...chains]) };
    for (const [key, pose] of [["count", { arms: "count" }], ["down", { arms: "down" }]] as [string, Pose][]) {
      const g = roccoBody(pose, COAT);
      this.man.add(g);
      this.bodies[key] = { g, soft: new Soft(this.man, [g]) };
    }
    this.man.add(this.neck);
    this.root.add(this.man, this.light);
  }
  clear() {
    for (const g of Object.values(this.things)) g.visible = false;
    this.man.visible = false;
  }
  hide(name: string) {
    this.things[name].visible = false;
  }
  show(name: string, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0], scale = 1) {
    const g = this.things[name];
    g.visible = true;
    at(g, ...pos, ...rot);
    g.scale.setScalar(scale);
    return g;
  }

  him(n: number, a: Act, body: "sit" | "count" | "down" = "sit", pos: P3 = [0, 0, 0], turn = 0) {
    const { yaw = zero, pitch = zero, roll = zero, fwd = zero, side = zero, shrug = zero, gaze = [zero, zero], open = zero, jolt, restless = 1, blinks = true, laugh = zero } = a;
    for (const [k, b] of Object.entries(this.bodies)) b.g.visible = k === body;
    this.gear.visible = body === "sit";
    this.man.visible = true;
    at(this.man, ...pos, 0, turn);
    // A honk throws the head away from the horn, and the chest follows.
    const J: Track = (f) => (jolt === undefined || f < jolt ? 0 : Math.exp(-(f - jolt) / 9));
    const q = restless;
    const breath = Math.sin(((n + 7 * drift(n, 60, 1)) / 52) * Math.PI);
    const Fw = spring((f) => fwd(f) - 0.1 * J(f), n - 2, 1.5, 0.5) + 0.018 * q * drift(n, 46, 2) + 0.018 * laugh(n) * Math.sin(n * 1.15);
    const Sd = spring((f) => side(f) - 0.2 * J(f), n - 1, 1.6, 0.42) + 0.022 * q * drift(n, 58, 3);
    const yawT: Track = (f) => yaw(f) + 0.34 * J(f);
    const Yw = spring(yawT, n - 2, 2.1, 0.55) + 0.05 * q * drift(n, 40, 4);
    const Pt = spring((f) => pitch(f) - 0.12 * J(f), n - 2, 2, 0.5) + 0.028 * q * drift(n, 33, 5) + 0.05 * laugh(n) * Math.sin(n * 1.15 - 0.9);
    const Rl = spring((f) => roll(f) - 0.34 * J(f), n - 3, 1.9, 0.42) + 0.035 * q * drift(n, 51, 6);
    const Tw = 0.3 * spring(yawT, n - 6, 1.3, 0.6);
    const Sh = spring((f) => shrug(f) + 0.09 * J(f), n, 2.2, 0.5) + 0.012 * breath + 0.02 * laugh(n) * Math.sin(n * 1.15 + 0.5);
    // Weight of the bend: hips and strapped forearms stay, the shoulders move with the spine.
    const pivot = 1.15;
    const mx = new THREE.Euler();
    const warp = (v: THREE.Vector3) => {
      const up = smoothstep(v.y, pivot - 0.05, 2.45);
      const strapped = body === "sit" ? smoothstep(Math.abs(v.x), 0.5, 0.78) * smoothstep(v.z, 0.0, 0.42) : 0;
      const behind = body === "sit" ? smoothstep(v.z, -0.75, -0.42) : 1;
      const w = up * (1 - strapped) * behind;
      const chest = Math.exp(-(((v.y - 1.98) / 0.34) ** 2)) * smoothstep(v.z, -0.1, 0.4) * (1 - strapped);
      if (w > 0) {
        v.y -= pivot;
        v.applyEuler(mx.set(Fw * w, Tw * w, Sd * w));
        v.y += pivot + Sh * smoothstep(v.y + pivot, 1.75, 2.3) * (1 - strapped);
      }
      v.z += 0.026 * (0.5 + 0.5 * breath) * chest;
    };
    const B = this.bodies[body];
    B.soft.bend(warp);
    const upY = B.g.getObjectByName("up")!.position.y;
    const base = new V(0, upY + 2.42, -0.02);
    warp(base);
    this.neck.position.copy(base);
    this.neck.rotation.set(Fw + Pt, Tw * 0.4 + Yw, Sd * 0.6 + Rl, "YXZ");
    // The eyes get there first and hold still while the head catches up.
    const lead = clamp((yawT(n + 2) - Yw) * 2.6, -0.9, 0.9);
    const f0 = a.face(n);
    const dart = 0.05 * Math.round(2 * drift(n, 19, 8));
    const lids = blinks ? Math.max(blink(n + 50), Math.abs(speed(yaw, n)) > 0.05 ? 0.6 : 0) : 0;
    const hair = spring((f) => -9 * (spring(yawT, f, 2.1, 0.55) - spring(yawT, f - 1, 2.1, 0.55)), n - 1, 2.4, 0.35);
    const fc = face(f0, f0, 0, {
      gaze: [clamp(f0.gaze[0] + spring(gaze[0], n, 5, 0.9) + lead + dart, -1, 1), clamp(f0.gaze[1] + spring(gaze[1], n, 5, 0.9), -1, 1)],
      lid: f0.lid.map((l) => Math.max(l, lids * 0.97)) as [number, number],
      blow: clamp((f0.blow ?? 0) + hair, -0.8, 0.9) + 0.75 * J(n),
      lean: 0, nod: 0,
    });
    const hk = JSON.stringify(fc);
    if (hk !== this.headKey) {
      this.neck.traverse((o) => o instanceof THREE.Mesh && (o.geometry.dispose(), (o.material as THREE.Material).dispose()));
      this.neck.clear();
      const h = roccoHead(fc, COAT);
      h.position.set(0, 0.45, 0.05);
      h.scale.setScalar(0.7);
      this.neck.add(h);
      this.headKey = hk;
    }
    const L = new V(0, 1.62, 0.74);
    if (body === "sit") {
      warp(L);
      this.lock.position.copy(L);
      this.lock.rotation.set(-Fw * 0.5, Tw, spring((f) => 0.6 * Math.exp(-Math.max(0, f - (jolt ?? 1e9)) / 6) * (f >= (jolt ?? 1e9) ? 1 : 0), n - 3, 1.7, 0.18) + 0.03 * drift(n, 30, 9));
      const o = spring(open, n, 2.6, 0.6);
      const palm = B.g.getObjectByName("palm")!;
      palm.rotation.set(0.62 * o + 0.03 * drift(n, 22, 10), 0, -0.12 * o);
      B.g.getObjectByName("fingers")!.rotation.x = 1.15 * o + 0.05 * drift(n, 26, 11);
      B.g.getObjectByName("thumb")!.rotation.z = 0.7 * o;
    }
    return { yaw: Yw, base };
  }

  // The ball lies in his hand until "drop", then it falls into the bowl and rolls to a stop.
  ball(n: number, drop = 1e9) {
    const palm = this.bodies.sit.g.getObjectByName("palm")!;
    this.root.updateMatrixWorld(true);
    const p = palm.localToWorld(new V(0, 0.155, 0.105));
    this.show("bowl", BOWL);
    if (n < drop) return this.show("steel", p.toArray() as P3);
    const t = n - drop;
    const floor = BOWL[1] + 0.2;
    const from = new V(0.98, 1.72, 1.02);
    const land = Math.sqrt((from.y - floor) / 0.0125);
    const z = lerp(from.z, BOWL[2], Math.min(1, t / land));
    const k = Math.max(0, 1 - t / 4); // it rolls off the fingers first
    if (t < land) return this.show("steel", [lerp(from.x, p.x, k), lerp(from.y, p.y, k) - 0.0125 * t * t, lerp(z, p.z, k)], [t * 0.2, 0, 0]);
    const r = t - land;
    const hop = Math.abs(Math.sin(r * 0.42)) * 0.42 * Math.exp(-r / 6);
    const a = r * 0.55;
    const c = 0.16 * Math.exp(-r / 14);
    return this.show("steel", [BOWL[0] + Math.sin(a) * c, floor + hop + c * 0.15, BOWL[2] + (Math.cos(a) - 1) * c], [a, a, 0]);
  }

  cat(n: number, { pos = CAT, turn = 0.62, look = () => ({}), horn: h, aim = EAR, blow = zero, scale = 0.86 }: CatAct) {
    const g = this.show("cat", pos, [0, turn, 0], scale);
    const cat = g.children[0] as THREE.Group;
    // The tail swings like a whip and the body breathes.
    const b = Math.sin((n / 44) * Math.PI);
    const puff = spring(blow, n, 4, 0.6);
    this.catSoft.bend((v) => {
      const tail = smoothstep(-v.z, 0.28, 0.4) * smoothstep(v.x, 0.05, 0.6);
      if (tail > 0) {
        const s = 0.2 * Math.sin(n / 13 - v.y * 2.2) + 0.1 * drift(n, 35, 21);
        v.x += tail * s * v.y;
        v.z += tail * 0.12 * Math.sin(n / 17 - v.y * 2) * v.y;
      }
      const chest = Math.exp(-(((v.y - 0.5) / 0.3) ** 2)) * (1 - tail);
      const k = 1 + (0.014 * b + 0.07 * puff) * chest;
      v.x *= k;
      v.z *= k;
    });
    const l = look(n);
    const s = (t: Track, hz = 1.8) => spring(t, n - 2, hz, 0.55);
    const L: CatLook = { roll: 0, ...l, yaw: s((f) => look(f).yaw ?? 0) + 0.03 * drift(n, 48, 22), pitch: s((f) => look(f).pitch ?? 0.02) + 0.02 * drift(n, 37, 23), blow: puff > 0.05 ? 0.8 + 0.2 * Math.sin(n * 1.9) : 0, lid: puff > 0.3 ? 1 : blink(n, 5) > 0.45 ? 1 : Math.max(l.lid ?? 0.34, blink(n, 5)) };
    setCat(cat, L);
    cat.getObjectByName("legs")!.visible = !h;
    const old = cat.getObjectByName("hornArms");
    old?.traverse((o) => o instanceof THREE.Mesh && (o.geometry.dispose(), (o.material as THREE.Material).dispose()));
    old?.removeFromParent();
    if (!h) return;
    // The horn goes from her mouth towards his ear; she grips it with both paws.
    this.root.updateMatrixWorld(true);
    const m = cat.getObjectByName("head")!.localToWorld(new V(0.02, -0.2, 0.5));
    const d = new V(...aim).sub(m).normalize();
    const len = HORNS[h][1];
    const kick = puff * (0.03 + 0.02 * Math.sin(n * 2.6));
    const tip = m.clone().addScaledVector(d, len + 0.06 + kick);
    const H = this.show(h, tip.toArray() as P3);
    H.quaternion.setFromUnitVectors(new V(1, 0, 0), d);
    H.scale.set(1, 1 + puff * 0.05, 1 + puff * 0.05);
    const grip = (t: number, dz: number, dy: number) => cat.worldToLocal(m.clone().addScaledVector(d, t).add(new V(0, dy, dz))).toArray() as P3;
    const arms = catArms([grip(0.24, 0.04, -0.05), grip(h === "small" ? 0.46 : 0.66, 0.05, -0.05)]);
    arms.name = "hornArms";
    cat.add(arms);
  }

  aim(cam: Cam): Cam {
    const t = new V(...cam.to);
    const [l, target] = this.light.children as [THREE.DirectionalLight, THREE.Object3D];
    t.z = 0;
    target.position.copy(t);
    l.position.copy(t).add(new V(4.6, 5.4, 6.2));
    const w = this.things.room;
    const inside = (a: number) => Math.cos(a) * (cam.from[2] - 0.98) + Math.sin(a) * cam.from[0];
    w.getObjectByName("left")!.visible = inside(1.047) > Math.sin(1.047) * -5.25;
    w.getObjectByName("right")!.visible = inside(-1.047) > Math.sin(-1.047) * 5.25;
    w.getObjectByName("front")!.visible = cam.from[2] < 10.5;
    return cam;
  }
  // The room is never still: the lamp swings a little and the light outside turns.
  tower(f: number, shake = 0) {
    const r = this.show("room");
    r.getObjectByName("lamp")!.visible = true;
    r.getObjectByName("lamp")!.rotation.set(0.03 * Math.sin(f / 23), 0, 0.045 * Math.sin(f / 19) + shake);
    r.getObjectByName("beam")!.rotation.z = Math.PI + 0.9 * Math.cos((f / 75) * Math.PI);
    r.getObjectByName("needle")!.rotation.z = 0.6 * drift(f, 14, 31) - 0.6;
    this.show("crate", [CAT[0], 0, CAT[2] - 0.05], [0, 0.3, 0]);
  }
}
