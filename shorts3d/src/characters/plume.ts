import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, prof, sweep } from "../toon/shapes";
import { FACES, Face, faceParts } from "./face";

// Chadwick Plume, the villain. Original design.
export const PLUME = {
  skin: "#f6b48f", nose: "#f58f74", hair: "#f07a22", brow: "#a8430c", robe: "#2b5cf0",
  trim: "#fff4dc", shirt: "#ffffff", cravat: "#ff4f64", eye: "#ffffff", iris: "#36a852", sweat: "#a5e4f7",
};

const head = new Surf(
  0.68,
  prof([[-0.68, 0.27], [-0.48, 0.32], [-0.24, 0.42], [0.05, 0.42], [0.4, 0.38], [0.68, 0.35]]),
  prof([[-0.68, 0.3], [-0.3, 0.38], [0.1, 0.42], [0.68, 0.38]]),
  prof([[-0.68, 0.17], [-0.45, 0.13], [-0.15, 0.02], [0.68, 0]]),
  2.4,
  3.4,
  (x, y) => 0.13 * Math.exp(-((x / 0.17) ** 2) - ((y + 0.53) / 0.11) ** 2),
);

// Five locks that rise like a wave and curl over the forehead. "w" goes from 0 (proud) to 1 (collapsed).
const PROUD: P3[] = [[0, 0.3, -0.3], [0, 0.78, -0.38], [0, 1.17, -0.14], [0, 1.25, 0.22], [0, 1.03, 0.52], [0, 0.76, 0.52], [0, 0.63, 0.4]];
const FLOP: P3[] = [[0, 0.3, -0.3], [0, 0.6, -0.27], [0, 0.74, 0.0], [0, 0.74, 0.28], [0, 0.62, 0.46], [0, 0.5, 0.5], [0, 0.4, 0.49]];
const LOCKS = [
  { x: 0, size: 1, r: 0.18, fan: 0, out: 0.05, drop: 0.0 },
  { x: -0.17, size: 0.88, r: 0.17, fan: -0.16, out: -0.13, drop: 0.13 },
  { x: 0.17, size: 0.92, r: 0.17, fan: 0.16, out: 0.15, drop: 0.2 },
  { x: -0.29, size: 0.7, r: 0.14, fan: -0.24, out: -0.2, drop: 0.5 },
  { x: 0.29, size: 0.74, r: 0.14, fan: 0.24, out: 0.2, drop: 0.38 },
];
const crest = (w: number) => {
  const g = new THREE.Group();
  LOCKS.forEach(({ x, size, r, fan, out, drop: d }) => {
    const k = THREE.MathUtils.smoothstep(w, 0, 1);
    const pts = PROUD.map((p, j): P3 => {
      const q = FLOP[j];
      const t = j / (PROUD.length - 1);
      const y0 = 0.3 + (p[1] - 0.3) * size;
      const y1 = q[1] - d * t * t - (Math.abs(x) > 0.2 ? 0.06 : 0);
      const px = x + fan * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (0.5 + 0.5 * size) + k * t * out;
      return [px, THREE.MathUtils.lerp(y0, y1, k), THREE.MathUtils.lerp(p[2] * (0.75 + 0.25 * size), q[2] - Math.abs(x + out) * 0.42 * t, k)];
    });
    const thick = r * (1 - 0.3 * k);
    g.add(part(sweep(pts, (t) => thick * (t < 0.55 ? 0.8 + 0.36 * t : 1 - 1.75 * (t - 0.55)) + 0.006, { seg: 90, rad: 22 }), PLUME.hair, { push: 0.04 }));
  });
  // Short loose tufts when he falls apart.
  for (let i = 0; i < Math.round(Math.max(0, w - 0.4) * 9); i++) {
    const dir = i % 2 ? 1 : -1;
    const x = dir * (0.07 + 0.075 * i);
    const up = 0.86 - 0.35 * Math.abs(x);
    g.add(part(sweep([[x, 0.6, -0.05], [x + dir * 0.02, up, 0], [x + dir * 0.1, up + 0.1, 0.03]], (t) => 0.045 * (1 - t) + 0.006, { rad: 12 }), PLUME.hair, { line: 4 }));
  }
  return g;
};

export const plumeHead = (f: Face) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(PLUME.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  const nose = new THREE.Color(PLUME.nose).lerp(new THREE.Color("#e3b9a8"), f.pale * 0.7);
  g.add(part(head.geometry(), skin, { hatch: 0.75, shade: 0.5 }));
  for (const s of [-1, 1]) {
    g.add(at(part(ball(0.075, 0.15, 0.1), skin, { hatch: 0.75, shade: 0.5, push: 0.06 }), s * 0.44, 0.02, -0.03, 0, s * 0.35, s * -0.14));
  }
  // Long ski-slope nose with a sharp tip.
  const z = head.front(0, 0.05).z;
  g.add(part(sweep([[0, 0.03, z - 0.09], [0, -0.01, z + 0.03], [0, -0.06, z + 0.17], [0, -0.055, z + 0.29], [0, 0.0, z + 0.4]], (t) => 0.012 + 0.105 * Math.min(1, (t + 0.25) * 1.7) * (1 - t) ** 0.8, { seg: 44, rad: 24 }), nose, { hatch: 0.6, shade: 0.55, push: 0.06 }));
  for (const s of [-1, 1]) g.add(inkMesh(head.line([[s * 0.075, -0.045], [s * 0.115, -0.075], [s * 0.1, -0.11]], 0.009, 0.006)));
  // Hair: a cap with sideburns, then the wave.
  const hairline = (a: number) => {
    const c = Math.cos(a);
    return c > 0.35 ? 0.5 : c > -0.15 ? THREE.MathUtils.lerp(-0.02, 0.5, THREE.MathUtils.smoothstep(c, 0.12, 0.35)) : THREE.MathUtils.lerp(-0.3, -0.02, THREE.MathUtils.smoothstep(c, -0.5, -0.15));
  };
  g.add(part(head.above(hairline, 0.035), PLUME.hair, { side: THREE.DoubleSide }));
  g.add(inkMesh(sweep(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return head.at(a, hairline(a), 0.036); }), () => 0.011, { closed: true, seg: 200, rad: 6 })));
  g.add(crest(f.wilt));
  g.add(faceParts(f, { head, skin, brow: PLUME.brow, iris: PLUME.iris, eyeX: 0.192, eyeY: 0.16 }));
  // Chin: outline of the big jut, and a dimple.
  for (const s of [-1, 1]) g.add(inkMesh(head.line([[s * 0.085, -0.435], [s * 0.15, -0.475], [s * 0.17, -0.54]], 0.01, 0.005)));
  g.add(inkMesh(head.line([[0, -0.5], [0.006, -0.555]], 0.011, 0.005)));
  g.rotation.set(f.nod, 0, f.lean, "ZXY");
  return g;
};

const torso = new Surf(
  0.86,
  prof([[-0.86, 0.6], [-0.3, 0.4], [0.1, 0.5], [0.5, 0.72], [0.86, 0.6]]),
  prof([[-0.86, 0.46], [-0.3, 0.32], [0.45, 0.47], [0.86, 0.32]]),
  prof([[-0.86, 0], [-0.3, 0], [0.4, 0.09], [0.86, 0]]),
  2.3,
  5,
);

export const HEAD_Y = 2.98;

export const plume = (f: Face = FACES[0]) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(PLUME.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  // Tiny legs and curly slippers.
  for (const s of [-1, 1]) {
    g.add(part(sweep([[s * 0.2, 0.85, 0], [s * 0.21, 0.45, 0], [s * 0.22, 0.12, 0]], () => 0.105), PLUME.trim));
    g.add(at(part(ball(0.15, 0.115, 0.25), PLUME.cravat), s * 0.25, 0.115, 0.12, 0, s * 0.25));
    g.add(part(sweep([[s * 0.29, 0.12, 0.3], [s * 0.315, 0.16, 0.43], [s * 0.315, 0.27, 0.44], [s * 0.305, 0.28, 0.35]], (t) => 0.075 * (1 - t) + 0.025), PLUME.cravat));
    g.add(part(ball(0.06), PLUME.trim).translateX(s * 0.275).translateY(0.22).translateZ(0.24));
  }
  const body = new THREE.Group();
  body.position.y = 1.52;
  g.add(body);
  body.add(part(torso.geometry(), PLUME.robe));
  const V = (y: number) => 0.3 * THREE.MathUtils.clamp((y + 0.26) / 1.02, 0, 1);
  const plain = { line: 0, cast: false, side: THREE.DoubleSide } as const;
  body.add(part(torso.patchY(-0.26, 0.8, (y) => -V(y), V, 0.006), PLUME.shirt, plain));
  for (const s of [-1, 1]) {
    const inner = (y: number) => s * V(y);
    const outer = (y: number) => s * (V(y) + 0.045 + 0.13 * Math.sin(Math.PI * THREE.MathUtils.clamp((y + 0.3) / 1.25, 0, 1)));
    body.add(part(s < 0 ? torso.patchY(-0.26, 0.8, outer, inner, 0.022) : torso.patchY(-0.26, 0.8, inner, outer, 0.022), PLUME.trim, plain));
    const ln = (fn: (y: number) => number) => torso.line(Array.from({ length: 10 }, (_, i) => { const y = -0.26 + (1.06 * i) / 9; return [fn(y), y] as P2; }), 0.013, 0.024, false);
    body.add(inkMesh(ln(inner)), inkMesh(ln(outer)));
  }
  // Robe opening, belt, trim at the bottom.
  body.add(inkMesh(torso.line([[0.02, -0.3], [0.05, -0.55], [0.03, -0.8]], 0.013, 0.004, false)));
  body.add(part(torso.ring(-0.3, 0.055, 0.02), PLUME.trim));
  body.add(part(torso.ring(-0.8, 0.05, 0.0), PLUME.trim));
  const bz = torso.front(0.06, -0.3).z;
  body.add(at(part(ball(0.085, 0.075, 0.07), PLUME.trim), 0.06, -0.3, bz + 0.07));
  for (const s of [-1, 1]) {
    const x = 0.06 + s * 0.05;
    body.add(part(sweep([[x, -0.33, bz + 0.09], [x + s * 0.03, -0.48, bz + 0.1], [x + s * 0.025, -0.62 + s * 0.04, bz + 0.13]], () => 0.026, { rad: 10 }), PLUME.trim, { line: 5 }));
    body.add(part(sweep([[x + s * 0.025, -0.61 + s * 0.04, bz + 0.13], [x + s * 0.03, -0.72 + s * 0.04, bz + 0.15]], (t) => 0.035 + 0.022 * t, { rad: 12 }), PLUME.cravat, { line: 5 }));
  }
  // Neck, collar and a puffy cravat.
  g.add(part(sweep([[0, 2.2, 0], [0, 2.5, 0.02]], () => 0.17), skin, { hatch: 0.75, shade: 0.5 }));
  g.add(part(sweep(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.sin(a) * 0.23, 2.33 - 0.04 * Math.cos(a), 0.02 + Math.cos(a) * 0.23] as P3; }), () => 0.075, { closed: true, seg: 80 }), PLUME.shirt));
  // A silly, oversized silk bow.
  const bow = at(new THREE.Group(), 0, 0.52, torso.front(0, 0.52).z + 0.07, 0.1, 0, -0.05);
  for (const s of [-1, 1]) {
    const loop = part(sweep([[s * 0.03, 0, 0], [s * 0.17, 0.035, 0], [s * 0.36, 0.05, -0.02]], (t) => 0.06 + 0.12 * t ** 0.9, { seg: 40, rad: 26 }), PLUME.cravat);
    loop.scale.z = 0.55;
    bow.add(loop);
    for (const [y, l] of [[0.045, 0.2], [-0.02, 0.17]])
      bow.add(inkMesh(sweep([[s * 0.09, y * 0.7, 0.062], [s * l, y * 1.5 + 0.015, 0.088]], (t) => 0.009 * (1 - 0.6 * t), { rad: 8 })));
    const tail = part(sweep([[s * 0.02, -0.02, -0.03], [s * 0.08, -0.16, -0.03], [s * 0.15, -0.31, -0.02]], (t) => 0.035 + 0.05 * t), PLUME.cravat, { push: 0.02 });
    tail.scale.z = 0.6;
    bow.add(tail);
  }
  bow.add(at(part(ball(0.075, 0.085, 0.075), PLUME.cravat, { push: 0.03 }), 0, 0, 0.045));
  body.add(bow);
  // The collar goes on around the back of the neck.
  body.add(part(sweep(Array.from({ length: 30 }, (_, i) => torso.at(0.5 + ((Math.PI * 2 - 1.0) * i) / 29, 0.8, -0.035)), () => 0.062, { seg: 90 }), PLUME.trim));
  g.add(at(part(ball(0.47, 0.1, 0.35), PLUME.trim, { line: 0 }), 0, 2.335, 0));
  // Arms: fists on hips.
  for (const s of [-1, 1]) {
    g.add(part(sweep([[s * 0.5, 2.12, 0], [s * 0.78, 2.03, -0.03], [s * 1.0, 1.84, -0.07], [s * 1.09, 1.62, -0.07], [s * 1.0, 1.43, 0], [s * 0.84, 1.34, 0.08], [s * 0.68, 1.3, 0.16]], (t) => 0.175 - 0.025 * t, { seg: 60, rad: 22 }), PLUME.robe));
    g.add(part(sweep([[s * 0.76, 1.325, 0.115], [s * 0.655, 1.292, 0.175]], () => 0.185, { rad: 22 }), PLUME.trim));
    g.add(at(part(ball(0.14, 0.13, 0.13), skin, { hatch: 0.75, shade: 0.5 }), s * 0.53, 1.27, 0.24));
    for (let i = 0; i < 4; i++) {
      const y = 1.345 - i * 0.062;
      g.add(part(sweep([[s * 0.55, y, 0.31], [s * 0.42, y - 0.005, 0.385], [s * (0.33 + 0.012 * i), y - 0.015, 0.395]], () => 0.037, { rad: 12, seg: 24 }), skin, { hatch: 0.75, shade: 0.5, line: 4 }));
    }
  }
  const h = plumeHead(f);
  h.position.set(0, HEAD_Y, 0.02);
  g.add(h);
  return g;
};
