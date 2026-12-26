import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, prof, sweep } from "../toon/shapes";
import { FACES, Face, faceParts } from "./face";

// Rocco Spratt, the troublemaker kid next door. Original design.
export const ROCCO = {
  skin: "#ffc49c", nose: "#ff9a7d", hair: "#ffd92e", stubble: "#e0a012", brow: "#c98a08", hoodie: "#383a46", bolt: "#ffe03a",
  shorts: "#2c2e39", shoe: "#ffffff", sole: "#383a46", sock: "#ffffff", iris: "#f0a500", plaster: "#ffe6c4", gadget: "#aeb9d6", button: "#ff2f3f",
};

export const GRIN: Face = {
  ...FACES[0], name: "Up to no good", lid: [0.3, 0.12], low: 0.22, tilt: -0.16, gaze: [0, -0.05], iris: 0.3,
  brow: [[0.24, 0.31, 0.37], [0.33, 0.4, 0.36]],
  mouth: { y: -0.27, w: 0.31, curve: 0.13, skew: 0.03, up: 0.02, down: 0.15, teeth: "grit" }, lean: 0.09, nod: 0.03,
};

const head = new Surf(
  0.6,
  prof([[-0.6, 0.3], [-0.36, 0.5], [-0.05, 0.57], [0.3, 0.5], [0.6, 0.42]]),
  prof([[-0.6, 0.32], [-0.2, 0.46], [0.6, 0.42]]),
  prof([[-0.6, 0.1], [-0.2, 0.02], [0.6, 0]]),
  2.2,
  3,
);

const spikes = (w: number) => {
  const g = new THREE.Group();
  const rows: [number, number, number][] = [[62, 0.42, 0.12], [80, 0.55, 0.145], [100, 0.6, 0.16], [122, 0.52, 0.15], [150, 0.42, 0.13], [178, 0.32, 0.11]];
  rows.forEach(([deg, len, r], i) => {
    for (const c of i % 2 ? [-0.5, 0.5] : [-1, 0, 1]) {
      const a = THREE.MathUtils.degToRad(deg);
      const out = new THREE.Vector3(c * 0.42, Math.sin(a), Math.cos(a)).normalize();
      const base = new THREE.Vector3(c * 0.17, 0.46 * Math.sin(a), 0.33 * Math.cos(a));
      const L = len * (c === 0 ? 1 : 0.86);
      const tip = base.clone().addScaledVector(out, L + 0.12).add(new THREE.Vector3(c * 0.1, -w * 0.55, -0.1 + w * 0.2));
      const mid = base.clone().addScaledVector(out, (L + 0.1) * 0.55).add(new THREE.Vector3(0, w * 0.05, 0.02));
      g.add(part(sweep([base, mid, tip], (t) => r * (1 - t) ** 0.85 + 0.008, { seg: 40, rad: 18 }), ROCCO.hair, { push: 0.02 }));
    }
  });
  return g;
};

export const roccoHead = (f: Face) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(ROCCO.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  const o = { hatch: 0.75, shade: 0.55 };
  g.add(part(head.geometry(), skin, o));
  for (const s of [-1, 1]) {
    g.add(at(part(ball(0.13, 0.17, 0.07), skin, { ...o, push: 0.03 }), s * 0.63, 0.04, -0.03, 0, s * 0.45, s * -0.2));
    g.add(at(inkMesh(sweep([[-0.045 * s, 0.07, 0], [0.04 * s, 0.06, 0], [0.045 * s, -0.04, 0]], () => 0.009, { rad: 8 })), s * 0.645, 0.04, 0.045, 0, s * 0.45, s * -0.2));
    for (const [x, y] of [[0.3, -0.1], [0.37, -0.06], [0.36, -0.14]]) {
      const p = head.front(s * x, y, 0.002);
      if (s > 0) g.add(at(inkMesh(ball(0.017, 0.017, 0.008), "#d9764f"), p.x, p.y, p.z));
    }
  }
  // Snub nose.
  const z = head.front(0, -0.05).z;
  g.add(part(sweep([[0, 0.02, z - 0.04], [0, -0.03, z + 0.05], [0, 0.0, z + 0.12]], (t) => 0.05 + 0.03 * t, { rad: 22 }), ROCCO.nose, { ...o, push: 0.03, line: 5 }));
  g.add(faceParts(f, {
    head, skin, brow: ROCCO.brow, iris: ROCCO.iris, eyeX: 0.205, eyeY: 0.14, wide: 1.08, braces: true,
    eyes: { rx: 0.145, ry: 0.15, slant: 0.1, white: "#ffffff", pupil: [1, 1], size: [0.9, 1.14], iris: 1 },
  }));
  // Sticking plaster on one cheek.
  const lo = (x: number) => -0.13 + (x + 0.35) * 0.5;
  const hi = (x: number) => lo(x) + 0.075;
  g.add(part(head.patch(-0.44, -0.27, lo, hi, 0.01, 12, 4), ROCCO.plaster, { line: 0, cast: false, side: THREE.DoubleSide, hatch: 0.5, shade: 0.6 }));
  g.add(inkMesh(head.line([[-0.44, lo(-0.44)], [-0.355, lo(-0.355)], [-0.27, lo(-0.27)]], 0.008, 0.012, false)), inkMesh(head.line([[-0.44, hi(-0.44)], [-0.355, hi(-0.355)], [-0.27, hi(-0.27)]], 0.008, 0.012, false)));
  for (const x of [-0.44, -0.27]) g.add(inkMesh(head.line([[x, lo(x)], [x, hi(x)]], 0.008, 0.012, false)));
  // Clipped short at the sides, spikes on top.
  const hairline = (a: number) => {
    const c = Math.cos(a);
    return c > 0.3 ? 0.4 : c > -0.1 ? THREE.MathUtils.lerp(0.12, 0.4, THREE.MathUtils.smoothstep(c, -0.05, 0.3)) : THREE.MathUtils.lerp(-0.16, 0.12, THREE.MathUtils.smoothstep(c, -0.5, -0.1));
  };
  g.add(part(head.above(hairline, 0.018), ROCCO.stubble, { side: THREE.DoubleSide }));
  g.add(inkMesh(sweep(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return head.at(a, hairline(a), 0.02); }), () => 0.01, { closed: true, seg: 200, rad: 6 })));
  g.add(spikes(f.wilt));
  g.rotation.set(f.nod, 0, f.lean, "ZXY");
  return g;
};

const torso = new Surf(0.5, prof([[-0.5, 0.42], [-0.1, 0.45], [0.5, 0.34]]), prof([[-0.5, 0.34], [-0.1, 0.36], [0.5, 0.27]]), () => 0, 2.2, 4);

export const ROCCO_HEAD_Y = 2.06;

export const rocco = (f: Face = GRIN) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(ROCCO.skin);
  const sk = { hatch: 0.75, shade: 0.55 };
  for (const s of [-1, 1]) {
    // Skinny legs, falling socks, big sneakers.
    g.add(part(sweep([[s * 0.2, 0.55, 0], [s * 0.21, 0.15, 0.01]], () => 0.08), skin, sk));
    g.add(part(sweep([[s * 0.205, s > 0 ? 0.3 : 0.24, 0.005], [s * 0.21, 0.12, 0.01]], () => 0.105), ROCCO.sock));
    const shoe = at(new THREE.Group(), s * 0.23, 0, 0.1, 0, s * 0.25);
    shoe.add(at(part(ball(0.135, 0.06, 0.27), ROCCO.shoe), 0, 0.055, 0));
    shoe.add(at(part(ball(0.12, 0.115, 0.235), ROCCO.sole, { push: 0.01 }), 0, 0.12, -0.02));
    shoe.add(at(part(ball(0.095, 0.06, 0.08), ROCCO.shoe, { line: 4 }), 0, 0.105, 0.17));
    for (const z of [0.0, 0.055]) shoe.add(part(sweep([[-0.06, 0.222 - z * 0.45, z], [0, 0.24 - z * 0.45, z + 0.01], [0.06, 0.222 - z * 0.45, z]], () => 0.014, { rad: 8 }), ROCCO.shoe, { line: 3 }));
    g.add(shoe);
    g.add(part(sweep([[s * 0.17, 0.72, 0], [s * 0.21, 0.46, 0.01]], (t) => 0.2 + 0.015 * t, { rad: 24 }), ROCCO.shorts));
  }
  const body = new THREE.Group();
  body.position.y = 1.08;
  g.add(body);
  body.add(part(torso.geometry(), ROCCO.hoodie));
  body.add(part(torso.ring(-0.42, 0.055, 0.0), ROCCO.hoodie));
  // Lightning bolt.
  const bolt: P2[] = [[0.05, 0.36], [-0.13, 0.12], [-0.02, 0.13], [-0.08, -0.08], [0.14, 0.19], [0.03, 0.18], [0.12, 0.36]];
  const shape = new THREE.Shape(bolt.map((p) => new THREE.Vector2(...p)));
  const flat = new THREE.ShapeGeometry(shape);
  const p = flat.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...(torso.front(p.getX(i), p.getY(i), 0.02).toArray() as P3));
  flat.computeVertexNormals();
  body.add(part(flat, ROCCO.bolt, { line: 0, cast: false, side: THREE.DoubleSide }));
  bolt.forEach((a, i) => body.add(inkMesh(torso.line([a, bolt[(i + 1) % bolt.length]], 0.011, 0.024, false))));
  // Hood and strings.
  g.add(part(sweep([[-0.3, 1.52, 0.12], [-0.36, 1.58, -0.12], [-0.2, 1.52, -0.34], [0, 1.46, -0.4], [0.2, 1.52, -0.34], [0.36, 1.58, -0.12], [0.3, 1.52, 0.12]], (t) => 0.1 + 0.08 * Math.sin(Math.PI * t), { seg: 70, rad: 24 }), ROCCO.hoodie));
  g.add(part(sweep([[-0.3, 1.52, 0.14], [-0.14, 1.46, 0.28], [0, 1.44, 0.31], [0.14, 1.46, 0.28], [0.3, 1.52, 0.14]], () => 0.075, { seg: 50 }), ROCCO.hoodie));
  g.add(part(sweep([[0, 1.45, 0], [0, 1.65, 0.02]], () => 0.15), skin, sk));

  // A remote control with one big red button. Nobody knows what it does.
  const r = at(new THREE.Group(), -0.03, 0.88, 0.66, -0.45, 0.1, 0.08);
  r.add(part(new THREE.BoxGeometry(0.36, 0.44, 0.1), ROCCO.gadget, { line: 5, receive: false }));
  r.add(at(part(new THREE.CylinderGeometry(0.115, 0.125, 0.07, 40).rotateX(Math.PI / 2), ROCCO.button, { line: 5, receive: false }), 0, 0.04, 0.075));
  for (const x of [-0.09, 0, 0.09]) r.add(at(inkMesh(ball(0.026, 0.026, 0.012), ["#35d95b", "#ffe03a", "#58c7f2"][Math.round((x + 0.09) / 0.09)]), x, -0.14, 0.055));
  r.add(part(sweep([[-0.13, 0.2, 0], [-0.17, 0.52, -0.02]], () => 0.014, { rad: 8 }), "#c9d2e6", { line: 4 }));
  r.add(at(part(ball(0.035), ROCCO.button, { line: 4 }), -0.172, 0.54, -0.02));
  g.add(r);
  const finger = (pts: P3[]) => g.add(part(sweep(pts, () => 0.036, { rad: 12, seg: 24 }), skin, { ...sk, line: 4 }));
  const sleeve = (pts: P3[]) => g.add(part(sweep(pts, (t) => 0.135 - 0.015 * t, { seg: 50, rad: 20 }), ROCCO.hoodie));
  sleeve([[-0.34, 1.4, 0], [-0.56, 1.22, 0.05], [-0.56, 0.98, 0.28]]);
  g.add(part(sweep([[-0.55, 0.97, 0.3], [-0.42, 0.88, 0.5], [-0.28, 0.84, 0.6]], () => 0.07), skin, sk));
  g.add(at(part(ball(0.1, 0.1, 0.085), skin, sk), -0.25, 0.82, 0.62));
  for (let i = 0; i < 3; i++) finger([[-0.27, 0.88 - i * 0.065, 0.7], [-0.17, 0.89 - i * 0.065, 0.735 + i * 0.03], [-0.12, 0.885 - i * 0.065, 0.735 + i * 0.03]]);
  sleeve([[0.34, 1.4, 0], [0.6, 1.3, 0.06], [0.64, 1.14, 0.32]]);
  g.add(part(sweep([[0.63, 1.13, 0.34], [0.52, 1.12, 0.6], [0.4, 1.13, 0.8]], () => 0.07), skin, sk));
  g.add(at(part(ball(0.105, 0.09, 0.095), skin, sk), 0.33, 1.13, 0.87));
  finger([[0.27, 1.13, 0.93], [0.14, 1.11, 0.95], [0.03, 1.02, 0.86]]);
  for (let i = 0; i < 3; i++) finger([[0.3, 1.09 - i * 0.02, 0.95 - i * 0.05], [0.22, 1.05 - i * 0.02, 0.96 - i * 0.05], [0.25, 1.01 - i * 0.02, 0.92 - i * 0.05]]);
  const h = roccoHead(f);
  h.position.set(0, ROCCO_HEAD_Y, 0.03);
  g.add(h);
  return g;
};
