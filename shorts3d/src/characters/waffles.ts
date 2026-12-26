import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { Surf, at, ball, prof, sweep } from "../toon/shapes";

// Waffles, a baby raccoon with a beanie and a snack. Original design.
export const WAFFLES = { fur: "#93a1bd", dark: "#3f3a55", light: "#ffffff", nose: "#2b1b22", hat: "#ffd02e", band: "#ff6f91", eye: "#241a2e", waffle: "#f5b03e", crust: "#d9822b", pink: "#ff9fb0" };

const head = new Surf(0.4, prof([[-0.4, 0.46], [-0.1, 0.6], [0.4, 0.42]]), prof([[-0.4, 0.4], [0.4, 0.38]]), prof([[-0.4, 0.05], [0.4, 0]]), 2.1, 2.2, (x, y) => 0.1 * Math.exp(-((x / 0.17) ** 2) - ((y + 0.13) / 0.12) ** 2));
const body = new Surf(0.46, prof([[-0.46, 0.4], [-0.15, 0.4], [0.46, 0.26]]), prof([[-0.46, 0.36], [-0.15, 0.37], [0.46, 0.25]]), () => 0, 2, 2.6);

export const waffles = () => {
  const g = new THREE.Group();
  const soft = { hatch: 0.8, shade: 0.55 };
  const flat = { ...soft, line: 0, cast: false, side: THREE.DoubleSide } as const;
  // Big ringed tail.
  const tail = new THREE.CatmullRomCurve3([[-0.1, 0.24, -0.3], [-0.45, 0.2, -0.46], [-0.78, 0.42, -0.48], [-0.86, 0.8, -0.44], [-0.74, 1.12, -0.38]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  const fat = (t: number) => 0.09 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 0.78 + 0.1));
  for (let i = 0; i < 7; i++) {
    const [a, b] = [i / 7, (i + 1) / 7];
    const c = [0, 0.33, 0.66, 1].map((k) => tail.getPoint(THREE.MathUtils.clamp(a - 0.045 + (b - a + 0.09) * k, 0, 1)));
    g.add(part(sweep(c, (t) => (i === 6 ? 0.2 * (1 - t) ** 0.7 + 0.03 : fat(a + (b - a) * t)), { seg: 24, rad: 24 }), i % 2 ? WAFFLES.dark : WAFFLES.fur, soft));
  }
  const b = new THREE.Group();
  b.position.y = 0.52;
  g.add(b);
  b.add(part(body.geometry(), WAFFLES.fur, soft));
  b.add(part(body.disc(0, -0.08, 0.25, 0.3, 0.006), WAFFLES.light, flat));
  for (const s of [-1, 1]) g.add(at(part(ball(0.145, 0.1, 0.2), WAFFLES.dark, soft), s * 0.2, 0.1, 0.2, 0, s * 0.35));

  // The waffle, with one bite gone, held in both paws.
  const w = at(new THREE.Group(), 0, 0.63, 0.5, -0.12, 0, 0.12);
  const [R, r, dir] = [0.25, 0.1, 0.95];
  const half = 2 * Math.asin(r / (2 * R));
  const turn = Math.PI / 2 + half / 2;
  const mid = new THREE.Vector2(Math.cos(dir) * R, Math.sin(dir) * R);
  const shape = new THREE.Shape([
    ...Array.from({ length: 70 }, (_, i) => { const a = dir + half + ((Math.PI * 2 - 2 * half) * i) / 70; return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R); }),
    ...Array.from({ length: 21 }, (_, i) => { const a = dir - turn - ((Math.PI * 2 - 2 * turn) * i) / 20; return new THREE.Vector2(mid.x + Math.cos(a) * r, mid.y + Math.sin(a) * r); }),
  ]);
  const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false, curveSegments: 4 });
  w.add(part(slab, WAFFLES.crust, { hatch: 0.6, shade: 0.6 }));
  const inner = part(new THREE.ShapeGeometry(shape), WAFFLES.waffle, { line: 0, cast: false, hatch: 0.6, shade: 0.6 });
  inner.scale.setScalar(0.88);
  inner.position.z = 0.074;
  w.add(inner);
  for (const k of [-0.13, -0.045, 0.04, 0.125]) {
    const h = Math.sqrt(0.205 ** 2 - k * k);
    const topV = k > 0.02 ? 0.09 : h;
    w.add(inkMesh(sweep([[k, -h, 0.078], [k, topV, 0.078]], () => 0.011, { rad: 8 }), WAFFLES.crust));
    w.add(inkMesh(sweep([[-h, k, 0.078], [k > 0.02 ? 0.06 : h, k, 0.078]], () => 0.011, { rad: 8 }), WAFFLES.crust));
  }
  g.add(w);
  for (const s of [-1, 1]) {
    g.add(part(sweep([[s * 0.26, 0.78, 0.1], [s * 0.38, 0.62, 0.28], [s * 0.27, 0.56, 0.5]], () => 0.085), WAFFLES.fur, { ...soft, push: 0.03 }));
    g.add(at(part(ball(0.09, 0.085, 0.08), WAFFLES.dark, soft), s * 0.235, 0.57, 0.58));
  }

  const h = new THREE.Group();
  at(h, 0, 1.24, 0.05, 0.03, 0, 0.07);
  g.add(h);
  for (const s of [-1, 1]) {
    // Ears and fluffy cheeks.
    h.add(part(sweep([[s * 0.32, 0.18, 0], [s * 0.45, 0.4, 0], [s * 0.5, 0.52, 0.01]], (t) => 0.15 * (1 - t) ** 0.6 + 0.03, { rad: 22 }), WAFFLES.dark, soft));
    h.add(part(sweep([[s * 0.37, 0.24, 0.1], [s * 0.45, 0.4, 0.115]], (t) => 0.06 * (1 - t) + 0.02), WAFFLES.pink, { ...soft, line: 0, cast: false }));
    h.add(part(sweep([[s * 0.42, -0.08, 0.06], [s * 0.6, -0.14, 0.05], [s * 0.72, -0.22, 0.04]], (t) => 0.17 * (1 - t) + 0.01, { rad: 20 }), WAFFLES.light, soft));
  }
  h.add(part(head.geometry(), WAFFLES.fur, soft));
  const paint = (geo: THREE.BufferGeometry, c: string) => h.add(part(geo, c, flat));
  paint(head.patch(-0.54, 0.54, (x) => -0.12 - 0.2 * Math.abs(x) + (Math.abs(x) < 0.12 ? 0.12 : 0), (x) => 0.21 - 1.3 * x * x, 0.006, 80), WAFFLES.dark);
  paint(head.disc(0, -0.185, 0.19, 0.135, 0.012), WAFFLES.light);
  paint(head.patchY(-0.12, 0.2, () => -0.035, () => 0.035, 0.011), WAFFLES.fur);
  for (const s of [-1, 1]) {
    const p = head.front(s * 0.235, 0.02);
    const e = at(new THREE.Group(), p.x, p.y, p.z, -0.03, s * 0.32);
    e.add(part(ball(0.125, 0.145, 0.045), WAFFLES.light, { hatch: 0, cast: false, line: 4, push: 0.02 }));
    e.add(at(inkMesh(ball(0.098, 0.12, 0.05), WAFFLES.eye), s * -0.008, -0.006, 0.02));
    e.add(at(inkMesh(ball(0.06, 0.045, 0.02), "#6b4bb5"), s * -0.008, -0.065, 0.053));
    e.add(at(inkMesh(ball(0.036, 0.042, 0.014), "#ffffff"), 0.026, 0.045, 0.067));
    e.add(at(inkMesh(ball(0.016), "#ffffff"), -0.04, -0.02, 0.066));
    h.add(e);
    h.add(inkMesh(head.line([[0, -0.2], [s * 0.04, -0.235], [s * 0.095, -0.205]], 0.012, 0.018)));
    for (const y of [-0.17, -0.205]) h.add(inkMesh(ball(0.007).translate(...head.front(s * 0.125, y, 0.016).toArray())));
  }
  h.add(at(part(ball(0.062, 0.045, 0.045), WAFFLES.nose, { line: 4, hatch: 0, cast: false, shade: 0.8 }), 0, -0.12, head.front(0, -0.12).z + 0.03));
  h.add(at(inkMesh(ball(0.016, 0.01, 0.008), "#ffffff"), 0.02, -0.1, head.front(0, -0.12).z + 0.074));
  // Beanie.
  const line = (a: number) => 0.235 - 0.03 * Math.cos(a);
  h.add(part(head.above(line, 0.05), WAFFLES.hat, { side: THREE.DoubleSide }));
  h.add(part(sweep(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return head.at(a, line(a), 0.035); }), () => 0.062, { closed: true, seg: 120, rad: 18 }), WAFFLES.band));
  h.add(at(part(ball(0.12), WAFFLES.band, soft), 0, 0.53, 0));
  for (const x of [-0.2, 0, 0.2]) h.add(inkMesh(head.line([[x, 0.3], [x * 0.75, 0.375]], 0.009, 0.066)));
  return g;
};
