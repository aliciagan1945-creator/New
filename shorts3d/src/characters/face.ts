import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, sweep } from "../toon/shapes";

// Faces shared by all the villains: the ten expressions, and the eyes, brows, mouth, sweat and tears that show them.
const WHITE = "#ffffff";
const SWEAT = "#a5e4f7";

export type Rig = {
  head: Surf;
  skin: THREE.Color;
  brow: string;
  iris: string;
  eyeX: number;
  eyeY: number;
  eyes?: { rx: number; ry: number; slant: number; white: string; pupil: P2; size: P2; iris: number; socket?: string };
  mouth?: { head: Surf; wide: number }; // its own height and width
  braces?: boolean;
  wide?: number; // spreads brows, sweat and cheek lines on a wider face
};

export type Face = {
  name: string;
  lid: P2; // upper lids, 0 = wide open, 1 = shut (his right eye, his left eye)
  low: number; // lower lids
  tilt: number; // lid slant: + sad, - angry
  gaze: P2;
  iris: number;
  eye: number; // eye size
  brow: [number, number, number][]; // height of inner, middle and outer end, per brow
  mouth: { y: number; w: number; curve: number; skew: number; up: number; down: number; teeth: "none" | "top" | "grit" | "both"; tongue?: boolean; wobble?: number };
  sweat: number;
  tears: number; // 0 none, 1 wet, 2 streams
  wrinkles: number;
  bags: number;
  gaunt: number; // hatching on the cheeks
  pale: number;
  wilt: number; // hair: 0 proud, 1 collapsed
  blow?: number; // hair blown to one side by a loud noise
  lean: number;
  nod: number;
};

const b = (r: [number, number, number], l: [number, number, number] = r) => [r, l];

export const FACES: Face[] = [
  { name: "Smug", lid: [0.52, 0.44], low: 0.16, tilt: -0.08, gaze: [0.15, -0.05], iris: 0.42, eye: 1, brow: b([0.31, 0.36, 0.33], [0.36, 0.46, 0.4]), mouth: { y: -0.27, w: 0.25, curve: 0.13, skew: 0.045, up: 0.0, down: 0.085, teeth: "top" }, sweat: 0, tears: 0, wrinkles: 0, bags: 0, gaunt: 0, pale: 0, wilt: 0, lean: 0.07, nod: -0.06 },
  { name: "Mocking", lid: [0.62, 0.62], low: 0.42, tilt: -0.05, gaze: [0, 0], iris: 0.42, eye: 1, brow: b([0.38, 0.45, 0.38]), mouth: { y: -0.22, w: 0.27, curve: 0.12, skew: 0, up: 0.0, down: 0.27, teeth: "top", tongue: true }, sweat: 0, tears: 0, wrinkles: 0, bags: 0, gaunt: 0, pale: 0, wilt: 0, lean: -0.08, nod: -0.14 },
  { name: "Annoyed", lid: [0.46, 0.46], low: 0.3, tilt: -0.3, gaze: [-0.35, 0], iris: 0.4, eye: 1, brow: b([0.235, 0.32, 0.38]), mouth: { y: -0.27, w: 0.17, curve: -0.015, skew: 0.05, up: 0.012, down: 0.012, teeth: "none" }, sweat: 0, tears: 0, wrinkles: 1, bags: 0, gaunt: 0, pale: 0, wilt: 0.06, lean: 0, nod: 0 },
  { name: "Uneasy", lid: [0.3, 0.3], low: 0.12, tilt: 0.1, gaze: [0.45, 0.05], iris: 0.38, eye: 1.03, brow: b([0.39, 0.38, 0.34], [0.36, 0.4, 0.37]), mouth: { y: -0.27, w: 0.23, curve: 0.075, skew: -0.03, up: 0.0, down: 0.075, teeth: "grit" }, sweat: 2, tears: 0, wrinkles: 2, bags: 0, gaunt: 0, pale: 0.08, wilt: 0.16, lean: 0.06, nod: 0 },
  { name: "Worried", lid: [0.2, 0.2], low: 0.1, tilt: 0.22, gaze: [0, 0.1], iris: 0.36, eye: 1.07, brow: b([0.44, 0.41, 0.34]), mouth: { y: -0.27, w: 0.2, curve: -0.03, skew: 0, up: 0.03, down: 0.045, teeth: "grit", wobble: 0.012 }, sweat: 4, tears: 0, wrinkles: 3, bags: 1, gaunt: 0, pale: 0.16, wilt: 0.3, lean: -0.06, nod: 0.03 },
  { name: "In pain", lid: [0.7, 0.62], low: 0.52, tilt: 0.12, gaze: [0, 0], iris: 0.34, eye: 1.02, brow: b([0.27, 0.3, 0.36], [0.27, 0.32, 0.38]), mouth: { y: -0.27, w: 0.27, curve: -0.02, skew: 0, up: 0.085, down: 0.085, teeth: "grit" }, sweat: 6, tears: 1, wrinkles: 3, bags: 2, gaunt: 0.4, pale: 0.2, wilt: 0.42, lean: 0.12, nod: 0.06 },
  { name: "Scared", lid: [0.02, 0.02], low: 0, tilt: 0.15, gaze: [0, 0], iris: 0.27, eye: 1.2, brow: b([0.455, 0.44, 0.36]), mouth: { y: -0.29, w: 0.21, curve: -0.06, skew: 0, up: 0.05, down: 0.055, teeth: "grit", wobble: 0.018 }, sweat: 8, tears: 0, wrinkles: 4, bags: 2, gaunt: 0.5, pale: 0.35, wilt: 0.55, lean: 0, nod: 0 },
  { name: "Panicking", lid: [0, 0], low: 0, tilt: 0.1, gaze: [-0.05, 0.1], iris: 0.2, eye: 1.27, brow: b([0.47, 0.455, 0.37]), mouth: { y: -0.31, w: 0.17, curve: -0.02, skew: 0, up: 0.12, down: 0.2, teeth: "both", tongue: true }, sweat: 10, tears: 1, wrinkles: 4, bags: 3, gaunt: 0.7, pale: 0.5, wilt: 0.7, lean: 0.1, nod: -0.12 },
  { name: "Begging", lid: [0.26, 0.26], low: 0.18, tilt: 0.42, gaze: [0, 0.35], iris: 0.36, eye: 1.15, brow: b([0.475, 0.41, 0.3]), mouth: { y: -0.31, w: 0.17, curve: -0.09, skew: 0, up: 0.09, down: 0.045, teeth: "top", wobble: 0.02 }, sweat: 6, tears: 2, wrinkles: 4, bags: 3, gaunt: 0.8, pale: 0.6, wilt: 0.85, lean: -0.13, nod: -0.05 },
  { name: "Completely broken", lid: [0.4, 0.3], low: 0.1, tilt: 0.34, gaze: [0.12, -0.28], iris: 0.17, eye: 1.2, brow: b([0.45, 0.38, 0.27], [0.47, 0.41, 0.31]), mouth: { y: -0.33, w: 0.15, curve: -0.075, skew: -0.03, up: 0.03, down: 0.05, teeth: "none", wobble: 0.024 }, sweat: 3, tears: 2, wrinkles: 4, bags: 4, gaunt: 1, pale: 0.9, wilt: 1, lean: 0.24, nod: 0.12 },
];

const mouth = (g: THREE.Group, m: Face["mouth"], { head, braces }: Rig) => {
  const arc = (s: number) => Math.max(0, 1 - s * s) ** 0.55;
  const mid = (s: number) => m.y + m.curve * s * s + m.skew * s + (m.wobble ?? 0) * Math.sin(s * 9.5);
  const S = (x: number) => THREE.MathUtils.clamp(x / m.w, -1, 1);
  const U = (x: number) => mid(S(x)) + m.up * arc(S(x));
  const D = (x: number) => mid(S(x)) - m.down * arc(S(x));
  const flat = (geo: THREE.BufferGeometry, c: string) => {
    const k = part(geo, c, { line: 0, hatch: 0, shade: 0.55, cast: false, side: THREE.DoubleSide });
    g.add(k);
  };
  const tall = m.up + m.down;
  if (tall > 0.03) {
    flat(head.patch(-m.w, m.w, D, U, 0.006), m.teeth === "grit" ? WHITE : "#6b1524");
    if (m.tongue) flat(head.patch(-m.w * 0.62, m.w * 0.62, D, (x) => D(x) + tall * 0.42 * arc(x / (m.w * 0.62)), 0.01), "#ff7d86");
    if (m.teeth === "top" || m.teeth === "both") {
      const th = Math.min(0.075, tall * 0.8);
      const T = (x: number) => Math.max(D(x), U(x) - th);
      flat(head.patch(-m.w, m.w, T, U, 0.013), WHITE);
      g.add(inkMesh(head.line(Array.from({ length: 13 }, (_, i) => { const x = m.w * 0.94 * (i / 6 - 1); return [x, T(x)] as P2; }), 0.006, 0.014, false)));
      for (const s of [-0.6, -0.3, 0, 0.3, 0.6]) g.add(inkMesh(head.line([[s * m.w, U(s * m.w)], [s * m.w, T(s * m.w)]], 0.004, 0.014, false)));
    }
    if (m.teeth === "both") flat(head.patch(-m.w * 0.8, m.w * 0.8, D, (x) => D(x) + 0.04 * arc(x / (m.w * 0.8)), 0.013), WHITE);
    if (m.teeth === "grit") {
      g.add(inkMesh(head.line(Array.from({ length: 13 }, (_, i) => { const x = m.w * 0.96 * (i / 6 - 1); return [x, (U(x) + D(x)) / 2] as P2; }), 0.006, 0.012, false)));
      for (const s of [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75]) g.add(inkMesh(head.line([[s * m.w, U(s * m.w)], [s * m.w, D(s * m.w)]], 0.005, 0.012, false)));
    }
  }
  if (braces && tall > 0.05 && m.teeth !== "none") {
    // Wire and brackets along the upper teeth.
    const row = (x: number) => (m.teeth === "grit" ? 0.72 * U(x) + 0.28 * D(x) : U(x) - Math.min(0.075, tall * 0.8) * 0.5);
    g.add(inkMesh(head.line(Array.from({ length: 13 }, (_, i) => { const x = m.w * 0.9 * (i / 6 - 1); return [x, row(x)] as P2; }), 0.006, 0.017, false), "#5f7396"));
    for (const s of [-0.63, -0.38, -0.125, 0.125, 0.38, 0.63]) {
      const p = head.front(s * m.w, row(s * m.w), 0.02);
      g.add(at(inkMesh(new THREE.BoxGeometry(0.03, 0.026, 0.01), "#5f7396"), p.x, p.y, p.z));
    }
  }
  const edge = (f: (x: number) => number) => Array.from({ length: 25 }, (_, i) => { const x = m.w * Math.sin((Math.PI / 2) * (i / 12 - 1)); return [x, f(x)] as P2; });
  g.add(inkMesh(head.line(edge(U), 0.014, 0.012)), inkMesh(head.line(edge(D), 0.014, 0.012)));
  // Little creases at the corners.
  for (const s of [-1, 1]) {
    const x = s * (m.w + 0.012);
    const y = mid(s);
    g.add(inkMesh(head.line([[x - s * 0.02, y + 0.04], [x + s * 0.012, y], [x - s * 0.015, y - 0.035]], 0.01, 0.006)));
  }
};

const eye = (f: Face, s: number, { head, skin, iris, eyeX, eyeY, eyes }: Rig) => {
  const g = new THREE.Group();
  const x = s * eyeX;
  const y = eyeY;
  const p = head.front(x, y);
  at(g, p.x, p.y, p.z - 0.012, -0.04, s * 0.22, 0);
  const e = new THREE.Group();
  const size = f.eye * (eyes?.size[s < 0 ? 0 : 1] ?? 1);
  const [rx, ry] = [eyes?.rx ?? 0.132, eyes?.ry ?? 0.15];
  e.scale.set(rx * size, ry * size, 0.085);
  e.rotation.z = s * (eyes?.slant ?? 0);
  g.add(e);
  const o = { cast: false, hatch: 0, receive: false };
  e.add(part(ball(1), eyes?.white ?? WHITE, { ...o, line: 4, push: 0.03 }));
  if (eyes) {
    // Iris and pupil of any shape, lying on the eyeball so the lids can cover them.
    const k = Math.min(1, ry / rx);
    const [cx, cy] = [Math.sin(f.gaze[0] * 0.9 - s * 0.08) * k, Math.sin(f.gaze[1] * 0.9)];
    const r = Math.sin(f.iris * eyes.iris);
    const spot = (a: number, b: number, up: number, c?: string, dx = 0, dy = 0) => {
      const rings = new THREE.RingGeometry(0.001, 1, 40, 8);
      const p = rings.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [x, y] = [cx + dx + p.getX(i) * a * k, cy + dy + p.getY(i) * b];
        const d = Math.min(1, 0.97 / Math.max(0.001, Math.hypot(x, y)));
        p.setXYZ(i, x * d, y * d, Math.sqrt(up * up - x * x * d * d - y * y * d * d));
      }
      return inkMesh(rings, c);
    };
    e.add(spot(r + 0.08, r + 0.08, 1.015), spot(r, r, 1.03, iris), spot(r * 0.55 * eyes.pupil[0], r * 0.55 * eyes.pupil[1], 1.045), spot(r * 0.25, r * 0.25, 1.06, "#ffffff", r * 0.45 * k, r * 0.45));
  } else {
    const look = new THREE.Group();
    look.rotation.set(-f.gaze[1] * 0.9, f.gaze[0] * 0.9 - s * 0.08, 0);
    const capGeo = (r: number, a: number) => new THREE.SphereGeometry(r, 36, 10, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2);
    look.add(inkMesh(capGeo(1.015, f.iris + 0.09)), inkMesh(capGeo(1.03, f.iris), iris), inkMesh(capGeo(1.045, f.iris * 0.55)));
    const shine = inkMesh(capGeo(1.07, 0.1 + f.iris * 0.12), "#ffffff");
    shine.rotation.set(-f.iris * 0.6, f.iris * 0.6, 0);
    look.add(shine);
    e.add(look);
  }
  const lid = (upper: boolean, k: number) => {
    const slant = new THREE.Group();
    slant.rotation.z = s * -f.tilt * (upper ? 1 : 0.25);
    const turn = new THREE.Group();
    turn.rotation.x = (upper ? 1 : -1) * THREE.MathUtils.degToRad(-78 + 156 * k);
    const shell = new THREE.SphereGeometry(1.1, 40, 14, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2);
    turn.add(part(shell, skin, { cast: false, receive: false, hatch: 0, line: 3, push: 0.01, side: THREE.DoubleSide }));
    const rim = new THREE.TorusGeometry(1.11, upper ? 0.085 : 0.05, 8, 40, Math.PI).rotateX(Math.PI / 2);
    turn.add(inkMesh(rim));
    slant.add(turn);
    return slant;
  };
  e.add(lid(true, f.lid[s < 0 ? 0 : 1]), lid(false, f.low));
  return g;
};

const DROPS: P2[] = [[0.375, 0.02], [-0.365, -0.05], [0.0, 0.42], [0.335, -0.17], [-0.33, -0.2], [-0.385, 0.13], [0.27, -0.27], [0.36, -0.32], [-0.36, -0.33], [0.39, 0.22]];

const drop = (head: Surf, x: number, y: number, r: number) => {
  const p = head.front(x, y, 0.012);
  const g = new THREE.Group();
  g.add(part(sweep([[0, r * 2.1, -r * 0.4], [0, r * 0.7, 0], [0, -r * 0.7, 0]], (t) => r * (0.12 + 0.88 * t ** 0.8), { seg: 24 }), SWEAT, { line: 4, hatch: 0, shade: 0.7, cast: false }));
  g.add(at(inkMesh(ball(r * 0.22), "#ffffff"), -r * 0.3, 0, r * 0.88));
  g.position.copy(p);
  return g;
};

export const faceParts = (f: Face, rig: Rig) => {
  const { head, brow, eyeX, eyeY, eyes, wide = 1 } = rig;
  const [bx, by] = [(eyes?.rx ?? 0.132) / 0.132, eyes?.ry ?? 0.15];
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    if (eyes?.socket) {
      const k = f.eye * eyes.size[s < 0 ? 0 : 1];
      g.add(part(head.disc(s * eyeX, eyeY - 0.015, eyes.rx * k + 0.04, eyes.ry * k + 0.055, 0.003), eyes.socket, { line: 0, cast: false, hatch: 0.75, shade: 0.52, side: THREE.DoubleSide }));
    }
    g.add(eye(f, s, rig));
  }
  // Brows.
  f.brow.forEach(([i, m, o], k) => {
    const s = k ? 1 : -1;
    const pts = ([[0.055, i], [0.17, m], [0.32, o]] as P2[]).map(([x, y]) => head.front(s * x * wide, y, 0.035));
    g.add(part(sweep(pts, (t) => 0.036 * (1 - 0.62 * t), { rad: 12 }), brow, { line: 4, cast: false, hatch: 0 }));
  });
  mouth(g, rig.mouth ? { ...f.mouth, w: f.mouth.w * rig.mouth.wide } : f.mouth, rig.mouth ? { ...rig, head: rig.mouth.head } : rig);
  for (let i = 0; i < f.wrinkles; i++) {
    const y = 0.4 + (i % 2 ? -0.034 : 0) - (i > 1 ? 0.068 : 0) + 0.03;
    const w = 0.12 - 0.018 * i;
    if (f.brow[0][0] < y - 0.015) g.add(inkMesh(head.line([[-w, y - 0.012], [0, y + 0.008], [w, y - 0.012]], 0.007)));
  }
  if (f.brow[0][0] < 0.3 || f.wrinkles > 2) for (const s of [-1, 1]) g.add(inkMesh(head.line([[s * 0.02, 0.25], [s * 0.028, 0.32]], 0.008)));
  for (const s of [-1, 1]) {
    for (let i = 0; i < f.bags; i++) {
      const r = by * f.eye + 0.028 + i * 0.026;
      g.add(inkMesh(head.line([[s * ((eyeX - 0.007) - (0.1 - i * 0.012) * bx), eyeY - r * 0.82], [s * (eyeX - 0.002), eyeY - r], [s * ((eyeX - 0.007) + (0.1 - i * 0.012) * bx), eyeY - r * 0.8]], 0.007)));
    }
    const n = Math.round(f.gaunt * 7);
    for (let i = 0; i < n; i++) g.add(inkMesh(head.line([[s * 0.375 * wide, -0.09 - i * 0.03], [s * (0.31 - 0.01 * (i % 2)) * wide, -0.13 - i * 0.03]], 0.0065)));
    if (f.tears) {
      const x = s * (eyeX + 0.023);
      const top = eyeY - (by - 0.02) * f.eye;
      if (f.tears > 1) {
        const pts = [[x, top], [x + s * 0.03, top - 0.14], [x + s * 0.02, top - 0.3], [x - s * 0.02, top - 0.44]].map(([a, c]) => head.front(a, c, 0.004));
        g.add(part(sweep(pts, (t) => 0.026 + 0.014 * t, { rad: 12 }), SWEAT, { line: 4, hatch: 0, shade: 0.7, cast: false }));
      } else g.add(drop(head, x + s * 0.03, top - 0.05, 0.03));
    }
  }
  DROPS.slice(0, f.sweat).forEach(([x, y], i) => g.add(drop(head, x * wide, y, 0.03 + 0.008 * ((i * 7) % 3))));
  return g;
};
