import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { Surf, at, ball, prof, sweep } from "../toon/shapes";

// Button, the pet: a round bunny with one ear up and one ear down. Original design.
export const BUTTON = { fur: "#fff3dd", cocoa: "#9a5b38", pink: "#ff9fb0", scarf: "#22c78f", eye: "#2b1713" };

const head = new Surf(0.4, prof([[-0.4, 0.5], [-0.1, 0.52], [0.4, 0.4]]), prof([[-0.4, 0.42], [0.4, 0.38]]), prof([[-0.4, 0.05], [0.4, 0]]), 2.1, 2.3);
const body = new Surf(0.44, prof([[-0.44, 0.44], [-0.1, 0.4], [0.44, 0.24]]), prof([[-0.44, 0.4], [-0.1, 0.36], [0.44, 0.24]]), () => 0, 2, 2.4);

export const button = () => {
  const g = new THREE.Group();
  const soft = { hatch: 0.8, shade: 0.55 };
  const b = new THREE.Group();
  b.position.y = 0.46;
  g.add(b);
  b.add(part(body.geometry(), BUTTON.fur, soft));
  // Feet, paws, tail.
  for (const s of [-1, 1]) {
    g.add(at(part(ball(0.15, 0.1, 0.23), BUTTON.fur, soft), s * 0.25, 0.1, 0.27, 0, s * 0.3));
    for (const k of [-1, 1]) g.add(inkMesh(sweep([[s * 0.3 + k * 0.045, 0.15, 0.47], [s * 0.305 + k * 0.045, 0.085, 0.492]], () => 0.009, { rad: 6 })));
    g.add(part(sweep([[s * 0.27, 0.66, 0.16], [s * 0.26, 0.52, 0.33], [s * 0.13, 0.47, 0.41]], (t) => 0.075 + 0.02 * t), BUTTON.fur, { ...soft, push: 0.06 }));
  }
  g.add(at(part(ball(0.14), "#ffffff", { ...soft, push: 0.08 }), 0, 0.27, -0.42));
  // Bandana with a knot at the back.
  g.add(part(sweep(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * 0.29, 0.83 - 0.035 * Math.cos(a), 0.02 + Math.cos(a) * 0.28); }), () => 0.07, { closed: true, seg: 80 }), BUTTON.scarf));
  const bib = (x: number) => 0.14 + 1.15 * Math.abs(x);
  b.add(part(body.patch(-0.2, 0.2, (x) => bib(x) - 0.03, () => 0.36, 0.075), BUTTON.scarf, { line: 0, side: THREE.DoubleSide }));
  b.add(inkMesh(body.line([[-0.2, bib(0.2) - 0.03], [0, 0.11], [0.2, bib(0.2) - 0.03]], 0.013, 0.078, false)));
  g.add(at(part(ball(0.07), BUTTON.scarf, { push: 0.05 }), 0, 0.84, -0.32));
  for (const s of [-1, 1]) g.add(part(sweep([[s * 0.03, 0.83, -0.34], [s * 0.14, 0.76, -0.41], [s * 0.2, 0.62, -0.43]], (t) => 0.035 + 0.03 * t), BUTTON.scarf));

  const h = new THREE.Group();
  at(h, 0, 1.17, 0.04, 0.02, 0, -0.06);
  g.add(h);
  h.add(part(head.geometry(), BUTTON.fur, soft));
  const flat = (geo: THREE.BufferGeometry, c: string) => h.add(part(geo, c, { line: 0, cast: false, hatch: 0.8, shade: 0.55, side: THREE.DoubleSide }));
  flat(head.disc(-0.215, 0.06, 0.165, 0.2, 0.006), BUTTON.cocoa);
  for (const s of [-1, 1]) {
    flat(head.disc(s * 0.335, -0.115, 0.075, 0.05, 0.008), BUTTON.pink);
    // Big glossy eyes.
    const p = head.front(s * 0.205, 0.045);
    const e = at(new THREE.Group(), p.x, p.y, p.z - 0.005, -0.03, s * 0.32);
    e.add(part(ball(0.1, 0.125, 0.055), BUTTON.eye, { hatch: 0, cast: false, shade: 0.8, line: 4, push: 0.03 }));
    e.add(at(inkMesh(ball(0.062, 0.05, 0.02), "#a85a2c"), 0, -0.058, 0.036));
    e.add(at(inkMesh(ball(0.036, 0.042, 0.014), "#ffffff"), 0.032, 0.05, 0.049));
    e.add(at(inkMesh(ball(0.016), "#ffffff"), -0.036, -0.02, 0.05));
    h.add(e);
    h.add(inkMesh(head.line([[s * 0.15, 0.225], [s * 0.21, 0.255], [s * 0.265, 0.235]], 0.013, 0.008)));
    h.add(inkMesh(head.line([[0, -0.125], [s * 0.035, -0.158], [s * 0.085, -0.135]], 0.012, 0.008)));
  }
  flat(head.patchY(-0.198, -0.142, () => -0.03, () => 0.03, 0.012), "#ffffff");
  h.add(inkMesh(head.line([[-0.03, -0.148], [-0.028, -0.2], [0.028, -0.2], [0.03, -0.148]], 0.008, 0.014, false)));
  h.add(at(part(ball(0.05, 0.036, 0.036), BUTTON.pink, { line: 4, hatch: 0, cast: false, push: 0.05 }), 0, -0.075, head.front(0, -0.075).z + 0.01));
  h.add(inkMesh(head.line([[0, -0.1], [0, -0.135]], 0.009, 0.01, false)));
  // Ears: one up, one flopped over.
  const ear = (pts: [number, number, number][], inner: [number, number, number][], c: string) => {
    const e = new THREE.Group();
    e.add(part(sweep(pts, (t) => 0.06 + 0.09 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.08)) ** 0.8, { seg: 50, rad: 24 }), c, soft));
    e.add(part(sweep(inner, (t) => 0.02 + 0.06 * Math.sin(Math.PI * t), { seg: 40 }), BUTTON.pink, { ...soft, line: 0, cast: false }));
    e.scale.z = 0.62;
    h.add(e);
  };
  ear([[0.18, 0.3, 0], [0.25, 0.56, -0.02], [0.27, 0.83, 0], [0.22, 1.04, 0.05]], [[0.22, 0.46, 0.115], [0.262, 0.7, 0.125], [0.245, 0.93, 0.13]], BUTTON.fur);
  ear([[-0.17, 0.3, 0], [-0.27, 0.46, 0], [-0.42, 0.51, 0.02], [-0.56, 0.42, 0.05], [-0.63, 0.22, 0.08], [-0.63, -0.08, 0.1]], [[-0.6, 0.3, 0.19], [-0.64, 0.12, 0.22], [-0.635, -0.02, 0.23]], BUTTON.cocoa);
  return g;
};
