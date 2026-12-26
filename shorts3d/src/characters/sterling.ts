import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, prof, shifted, sweep } from "../toon/shapes";
import { FACES, Face, Rig, faceParts } from "./face";

// Two villains in black suits who share one hairdo: slicked back, with a curl. It falls in their faces as they break.
export const SUIT = { suit: "#353742", satin: "#62667f", shirt: "#ffffff" };
export const HAIR = {
  black: { hair: "#2b2e42", shine: "#8fa3e6", brow: "#2b2e42" },
  white: { hair: "#f7f8ff", shine: "#b4c0ea", brow: "#dfe4f6" },
};
export type HairColor = keyof typeof HAIR;

export type Look = {
  head: Surf;
  dy: number; // how much higher the eyes and hair sit than on a normal head
  headY: number;
  mouth: { dy: number; wide: number };
  girth: number;
  skin: string;
  noseColor: string;
  accent: string;
  iris: string;
  eyeX: number;
  eyeY: number;
  eyes: NonNullable<Rig["eyes"]>;
  wide: number;
  nose: (z: number) => { geo: THREE.BufferGeometry; at?: P3 };
  lines: P2[][];
  ear: P3;
  nape: P2; // hairline at the ears and at the back
  finger: number; // where the pointing finger rests on the jaw
};

// Sterling Grubb: a long crescent-moon face with a scooped-out chin, and narrow snake eyes in dark sockets.
export const STERLING: Look = {
  head: new Surf(
    0.92,
    prof([[-0.92, 0.17], [-0.74, 0.22], [-0.45, 0.29], [-0.08, 0.43], [0.2, 0.45], [0.6, 0.4], [0.92, 0.35]]),
    prof([[-0.92, 0.17], [-0.7, 0.23], [-0.3, 0.34], [0.1, 0.4], [0.92, 0.37]]),
    prof([[-0.92, 0.46], [-0.72, 0.34], [-0.42, 0.13], [-0.1, 0.02], [0.92, 0]]),
    2.2,
    4,
  ),
  dy: 0.26, headY: 3.1, mouth: { dy: 0.1, wide: 0.9 }, girth: 0.88,
  skin: "#efc3a4", noseColor: "#e39a86", accent: "#12c4c4", iris: "#e5402f",
  eyeX: 0.205, eyeY: 0.15, wide: 0.98,
  eyes: { rx: 0.168, ry: 0.112, slant: 0.24, white: "#fff2a8", pupil: [0.42, 1.35], size: [1, 1], iris: 1.25, socket: "#b98397" },
  nose: (z) => ({ geo: sweep([[0, 0.14, z - 0.05], [0, 0.0, z + 0.05], [0, -0.14, z + 0.15], [0, -0.23, z + 0.2]], (t) => 0.036 + 0.034 * Math.sin(Math.PI * t * 0.8) - 0.03 * t * t, { rad: 20 }) }),
  lines: [[[0.4, -0.08], [0.36, -0.2], [0.27, -0.32]], [[0.36, -0.13], [0.31, -0.24], [0.24, -0.33]]],
  ear: [0.45, 0.02, -0.02],
  nape: [0, -0.34],
  finger: 0.27,
};

// Mortimer Crisp: a wide toad face that sinks into his collar, and mismatched, far-apart eyes with flat pupils.
export const MORTIMER: Look = {
  head: new Surf(
    0.66,
    prof([[-0.66, 0.62], [-0.38, 0.86], [-0.08, 0.7], [0.2, 0.5], [0.42, 0.4], [0.66, 0.35]]),
    prof([[-0.66, 0.42], [-0.35, 0.5], [0.1, 0.42], [0.66, 0.37]]),
    prof([[-0.66, 0.1], [-0.35, 0.08], [0.1, 0.01], [0.66, 0]]),
    2.1,
    3.4,
  ),
  dy: 0, headY: 2.84, mouth: { dy: -0.03, wide: 1.6 }, girth: 1.16,
  skin: "#ffc0a0", noseColor: "#ff9d86", accent: "#ff7a1a", iris: "#58c7f2",
  eyeX: 0.275, eyeY: 0.13, wide: 1.36,
  eyes: { rx: 0.15, ry: 0.15, slant: -0.16, white: "#ffffff", pupil: [1.5, 0.62], size: [1.16, 0.8], iris: 1.1 },
  nose: (z) => ({ geo: ball(0.1, 0.062, 0.085), at: [0, -0.07, z + 0.03] }),
  lines: [[[0.5, -0.12], [0.6, -0.26], [0.56, -0.42]], [[0.3, -0.575], [0, -0.61], [-0.3, -0.575]]],
  ear: [0.62, 0.08, 0.02],
  nape: [0.16, 0.12],
  finger: 0.4,
};

const LOCKS = [
  { x: -0.33, lift: -0.05, fall: -0.02, side: -0.06 },
  { x: -0.17, lift: 0.0, fall: 0.16, side: -0.06 },
  { x: 0.0, lift: 0.03, fall: 0.1, side: 0.04 },
  { x: 0.17, lift: 0.04, fall: 0.27, side: 0.05 },
  { x: 0.33, lift: -0.02, fall: 0.06, side: 0.07 },
];

const hair = (head: Surf, w: number, c: (typeof HAIR)["black"]) => {
  const g = new THREE.Group();
  const k = THREE.MathUtils.smoothstep(w, 0.05, 1);
  LOCKS.forEach(({ x, lift, fall, side }) => {
    const z = head.front(x, 0.46).z;
    const neat: P3[] = [[x * 0.96, 0.5, z - 0.02], [x, 0.62 + lift, z - 0.05], [x * 1.03, 0.74 + lift, 0.08], [x * 1.1, 0.66, -0.3], [x * 1.12, 0.25, -0.46], [x * 1.12, -0.25, -0.43], [x * 1.3, -0.46, -0.52]];
    const messy: P3[] = [[x + side * 1.6, 0.46 - fall, z + 0.1], [x + side, 0.6, z + 0.09], [x * 1.05, 0.76, 0.1], [x * 1.2, 0.66, -0.3], [x * 1.25, 0.25, -0.48], [x * 1.3, -0.2, -0.5], [x * 1.6, -0.36, -0.64]];
    const pts = neat.map((p, i): P3 => [0, 1, 2].map((a) => THREE.MathUtils.lerp(p[a], messy[i][a], k)) as P3);
    g.add(part(sweep(pts, (t) => (0.108 - 0.01 * k) * Math.min(1, 0.25 + t * 6 + (1 - k) * 0.6) * (t > 0.75 ? 1 - 2.6 * (t - 0.75) : 1) + 0.008, { seg: 90, rad: 20 }), c.hair, { push: 0.02 }));
    // Shine on the black hair.
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
    for (const [a, b] of [[0.1, 0.27], [0.5, 0.68]]) {
      const glow = Array.from({ length: 9 }, (_, i) => {
        const u = a + ((b - a) * i) / 8;
        const out = new THREE.Vector3(1, 0, 0).cross(curve.getTangentAt(u)).normalize();
        return curve.getPointAt(u).addScaledVector(out, 0.106 - 0.01 * k).add(new THREE.Vector3(0.02, 0, 0));
      });
      g.add(inkMesh(sweep(glow, (t) => 0.017 * Math.sin(Math.PI * (0.05 + 0.9 * t)) + 0.002, { seg: 30, rad: 10 }), c.shine));
    }
  });
  // One vain little curl on the forehead. It unrolls when he loses control.
  const z = head.front(0.05, 0.42).z + 0.05;
  const curl: P3[] = [[0.12, 0.62, z - 0.02], [0.02, 0.52, z + 0.03], [0.0, 0.42, z + 0.05], [0.07, 0.36, z + 0.05], [0.13, 0.41, z + 0.05], [0.08, 0.45, z + 0.06]];
  const loose: P3[] = [[0.0, 0.66, z - 0.02], [-0.02, 0.56, z + 0.06], [-0.05, 0.44, z + 0.07], [-0.04, 0.32, z + 0.07], [-0.07, 0.22, z + 0.08], [-0.04, 0.13, z + 0.1]];
  g.add(part(sweep(curl.map((p, i): P3 => [0, 1, 2].map((a) => THREE.MathUtils.lerp(p[a], loose[i][a], k)) as P3), (t) => 0.036 * (1 - t) + 0.011, { seg: 60, rad: 14 }).translate(-0.13, 0.04, 0), c.hair, { line: 4 }));
  for (let i = 0; i < Math.round(Math.max(0, w - 0.35) * 9); i++) {
    const d = i % 2 ? 1 : -1;
    const x = d * (0.05 + 0.065 * i);
    const y = 0.8 - 0.3 * Math.abs(x);
    g.add(part(sweep([[x, y - 0.1, 0], [x + d * 0.02, y + 0.12, 0.02], [x + d * 0.13, y + 0.2, 0.04]], (t) => 0.045 * (1 - t) + 0.006, { rad: 12 }), c.hair, { line: 4 }));
  }
  return g;
};

export const suitHead = (look: Look, f: Face, color: HairColor) => {
  const g = new THREE.Group();
  const c = HAIR[color];
  const { head, dy } = look;
  const face = shifted(head, dy);
  const skin = new THREE.Color(look.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  const o = { hatch: 0.75, shade: 0.52 };
  g.add(part(head.geometry(72, 72), skin, o));
  const [ex, ey, ez] = look.ear;
  for (const s of [-1, 1]) g.add(at(part(ball(0.065, 0.14, 0.09), skin, { ...o, push: 0.05 }), s * ex, ey + dy, ez, 0, s * 0.35, s * -0.18));
  const nose = look.nose(face.front(0, 0).z);
  const n = part(nose.geo, look.noseColor, { ...o, push: 0.03, line: 5 });
  n.position.set(...(nose.at ?? [0, 0, 0]));
  n.position.y += dy;
  g.add(n);
  g.add(faceParts(f, {
    head: face, skin, brow: c.brow, iris: look.iris, eyeX: look.eyeX, eyeY: look.eyeY, eyes: look.eyes, wide: look.wide,
    mouth: { head: shifted(head, look.mouth.dy), wide: look.mouth.wide },
  }));
  for (const line of look.lines) for (const s of [-1, 1]) g.add(inkMesh(face.line(line.map(([x, y]): P2 => [x * s, y]), 0.011, 0.005)));
  const hairline = (a: number) => {
    const k = Math.cos(a);
    return dy + (k > 0.32 ? 0.47 : k > -0.1 ? THREE.MathUtils.lerp(look.nape[0], 0.47, THREE.MathUtils.smoothstep(k, 0.05, 0.32)) : THREE.MathUtils.lerp(look.nape[1], look.nape[0], THREE.MathUtils.smoothstep(k, -0.5, -0.1)));
  };
  g.add(part(head.above(hairline, 0.035), c.hair, { side: THREE.DoubleSide }));
  g.add(inkMesh(sweep(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return head.at(a, hairline(a), 0.036); }), () => 0.011, { closed: true, seg: 200, rad: 6 })));
  const top = hair(face, f.wilt, c);
  top.position.y = dy;
  g.add(top);
  g.rotation.set(f.nod, 0, f.lean * 0.9, "ZXY");
  return g;
};

const jacket = new Surf(
  0.76,
  prof([[-0.76, 0.52], [-0.25, 0.46], [0.35, 0.66], [0.76, 0.52]]),
  prof([[-0.76, 0.4], [-0.25, 0.36], [0.35, 0.45], [0.76, 0.32]]),
  prof([[-0.76, 0], [0.35, 0.05], [0.76, 0]]),
  2.4,
  5,
);

const BODY_Y = 1.52;

// pose "think": arms folded, hand on his chin. pose "down": arms at his sides.
export const suited = (look: Look, color: HairColor = "black", f: Face = FACES[0], pose: "think" | "down" = "think") => {
  const man = new THREE.Group();
  const g = new THREE.Group();
  g.scale.x = look.girth;
  man.add(g);
  const skin = new THREE.Color(look.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  const sk = { hatch: 0.75, shade: 0.52 };
  for (const s of [-1, 1]) {
    g.add(part(sweep([[s * 0.21, 0.95, 0], [s * 0.225, 0.55, 0], [s * 0.24, 0.27, 0]], (t) => 0.165 - 0.03 * t), SUIT.suit));
    g.add(part(sweep([[s * 0.24, 0.26, 0], [s * 0.24, 0.12, 0]], () => 0.095), look.accent));
    g.add(part(sweep([[s * 0.24, 0.11, -0.1], [s * 0.26, 0.11, 0.12], [s * 0.31, 0.08, 0.42]], (t) => 0.125 - 0.055 * t), SUIT.suit));
    g.add(at(inkMesh(ball(0.05, 0.012, 0.07), "#ffffff"), s * 0.29, 0.195, 0.2, 0.25, s * 0.2));
  }
  const body = new THREE.Group();
  body.position.y = BODY_Y;
  g.add(body);
  body.add(part(jacket.geometry(), SUIT.suit));
  const plain = { line: 0, cast: false, side: THREE.DoubleSide } as const;
  const [low, high] = [-0.3, 0.7];
  const V = (y: number) => 0.27 * THREE.MathUtils.clamp((y - low) / (high - low), 0, 1);
  body.add(part(jacket.patchY(low, high, (y) => -V(y), V, 0.006), SUIT.shirt, plain));
  // Tie.
  const T = (y: number) => 0.045 + 0.05 * THREE.MathUtils.clamp((0.5 - y) / 0.5, 0, 1);
  const tieLow = -0.08;
  body.add(part(jacket.patchY(tieLow, 0.5, (y) => -Math.min(T(y), V(y)), (y) => Math.min(T(y), V(y)), 0.02), look.accent, plain));
  for (const s of [-1, 1]) body.add(inkMesh(jacket.line(Array.from({ length: 8 }, (_, i) => { const y = tieLow + ((0.5 - tieLow) * i) / 7; return [s * Math.min(T(y), V(y)), y] as P2; }), 0.011, 0.022, false)));
  body.add(at(part(ball(0.075, 0.07, 0.055), look.accent, { line: 5, push: 0.02 }), 0, 0.55, jacket.front(0, 0.55).z + 0.03));
  for (const s of [-1, 1]) {
    // Shiny lapels with a sharp notch.
    const inner = (y: number) => s * V(y);
    const wide = prof([[low, 0], [0.12, 0.15], [0.34, 0.2], [0.36, 0.11], [high, 0.09]]);
    const outer = (y: number) => s * (V(y) + wide(y));
    body.add(part(s < 0 ? jacket.patchY(low, high, outer, inner, 0.024, 60) : jacket.patchY(low, high, inner, outer, 0.024, 60), SUIT.satin, plain));
    const ln = (fn: (y: number) => number) => jacket.line(Array.from({ length: 24 }, (_, i) => { const y = low + ((high - low) * i) / 23; return [fn(y), y] as P2; }), 0.013, 0.027, false);
    body.add(inkMesh(ln(inner)), inkMesh(ln(outer)));
    // Shirt collar points.
    g.add(part(sweep([[s * 0.2, 2.28, 0.16], [s * 0.13, 2.2, 0.33], [s * 0.1, 2.1, 0.4]], (t) => 0.06 * (1 - t) + 0.025), SUIT.shirt, { line: 5 }));
  }
  body.add(inkMesh(jacket.line([[0, low], [0.02, -0.5], [0.09, -0.74]], 0.013, 0.004, false)));
  body.add(at(part(ball(0.045, 0.045, 0.03), SUIT.satin, { line: 4, push: 0.02 }), 0.0, -0.4, jacket.front(0, -0.4).z + 0.01));
  // Folded pocket square.
  const q = jacket.front(0.44, 0.26);
  body.add(at(part(sweep([[-0.05, 0, 0], [0.02, 0.09, 0]], (t) => 0.04 * (1 - t) + 0.01), look.accent, { line: 4 }), q.x, q.y, q.z));
  body.add(at(part(sweep([[-0.01, 0, 0], [0.08, 0.075, 0]], (t) => 0.04 * (1 - t) + 0.01), look.accent, { line: 4 }), q.x, q.y, q.z));
  g.add(part(sweep([[0, 2.15, 0], [0, 2.36, 0.02]], () => 0.24), SUIT.shirt));
  g.add(part(sweep([[0, 2.2, 0.02], [0, 2.75, 0.04]], () => 0.19), skin, sk));

  const sleeve = (pts: P3[], r0 = 0.175, r1 = 0.14) => g.add(part(sweep(pts, (t) => r0 + (r1 - r0) * t, { seg: 60, rad: 22 }), SUIT.suit));
  const cuff = (a: P3, b: P3) => g.add(part(sweep([a, b], () => 0.145, { rad: 20 }), SUIT.shirt, { line: 5 }));
  const finger = (pts: P3[], r = 0.042) => g.add(part(sweep(pts, () => r, { rad: 14, seg: 26 }), skin, { ...sk, line: 4 }));
  if (pose === "think") {
    // One arm folded across, holding the other elbow.
    sleeve([[-0.5, 2.03, 0], [-0.78, 1.84, 0.04], [-0.88, 1.52, 0.18], [-0.64, 1.35, 0.5], [-0.24, 1.34, 0.66], [0.2, 1.36, 0.74]]);
    cuff([0.2, 1.36, 0.74], [0.36, 1.37, 0.77]);
    g.add(at(part(ball(0.14, 0.12, 0.1), skin, sk), 0.47, 1.375, 0.8));
    for (let i = 0; i < 4; i++) finger([[0.5, 1.455 - i * 0.058, 0.86], [0.66, 1.47 - i * 0.062, 0.87], [0.8, 1.465 - i * 0.06, 0.76]]);
    // The other arm goes up to his chin.
    sleeve([[0.5, 2.03, 0], [0.8, 1.86, 0.06], [0.86, 1.58, 0.26], [0.7, 1.4, 0.56]], 0.175, 0.16);
    sleeve([[0.7, 1.4, 0.58], [0.56, 1.66, 0.68], [0.38, 1.94, 0.74]], 0.16, 0.135);
    cuff([0.375, 1.95, 0.745], [0.3, 2.07, 0.755]);
    g.add(at(part(ball(0.12, 0.13, 0.1), skin, sk), 0.24, 2.16, 0.75, 0, 0, 0.5));
    for (let i = 0; i < 3; i++) finger([[0.24, 2.2 - i * 0.07, 0.83], [0.1, 2.23 - i * 0.07, 0.86], [0.03, 2.2 - i * 0.065, 0.79]]);
    finger([[0.17, 2.24, 0.78], [0.08, 2.32, 0.78], [-0.07, 2.37, 0.71]]);
    finger([[0.29, 2.22, 0.76], [(0.32 + look.finger) / 2, 2.36, 0.74], [look.finger, 2.5, 0.63]]);
  } else {
    for (const s of [-1, 1]) {
      sleeve([[s * 0.5, 2.03, 0], [s * 0.76, 1.84, 0.02], [s * 0.86, 1.45, 0.04], [s * 0.84, 1.1, 0.12]]);
      cuff([s * 0.84, 1.1, 0.12], [s * 0.838, 1.03, 0.135]);
      g.add(at(part(ball(0.115, 0.14, 0.12), skin, sk), s * 0.83, 0.9, 0.16));
      for (let i = 0; i < 4; i++) finger([[s * 0.8, 0.86, 0.26 - i * 0.062], [s * 0.79, 0.76, 0.27 - i * 0.062], [s * 0.77, 0.7, 0.23 - i * 0.06]]);
    }
  }
  const h = suitHead(look, f, color);
  h.position.set(0, look.headY, 0.02);
  man.add(h);
  return man;
};
