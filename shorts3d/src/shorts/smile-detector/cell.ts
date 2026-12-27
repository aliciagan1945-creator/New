import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INK, inkMesh, part } from "../../toon/ink";
import { P2, P3, at, ball, sweep } from "../../toon/shapes";
import { bikeHorn, sign, truckHorn } from "./props";

// The punishment room, the chair, the chains and everything that breaks.
export const WALL = -2.05;
const V = THREE.Vector3;
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tube = (pts: P3[], r: number) => sweep(pts, () => r, { rad: 14, seg: 60 });

const TEAL = ["#5fb0a2", "#52a094"];
export const cell = () => {
  const g = new THREE.Group();
  const flat = { line: 0, cast: false } as const;
  // Padded panels on three walls. The side walls are only used when the camera turns.
  const wall = (name: string, w: number, place: (o: THREE.Object3D) => void) => {
    const o = new THREE.Group();
    o.name = name;
    o.add(at(part(box(w, 9, 0.1), "#2c5c5a", { ...flat, hatch: 0.4 }), 0, 4.5, -0.12));
    const geo: THREE.BufferGeometry[][] = [[], []];
    const n = Math.round(w / 1.12);
    for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) geo[(i + j) % 2].push(box(1.04, 1.04, 0.12, (i - (n - 1) / 2) * 1.12, 1.02 + j * 1.12, 0));
    geo.forEach((q, i) => o.add(part(mergeGeometries(q), TEAL[i], { line: 3, lineColor: "#1f4543", cast: false, hatch: 0.8 })));
    const dots: THREE.BufferGeometry[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) dots.push(new THREE.CircleGeometry(0.045, 14).translate((i - (n - 1) / 2) * 1.12, 1.02 + j * 1.12, 0.065));
    o.add(inkMesh(mergeGeometries(dots), "#1f4543"));
    o.add(at(part(box(w, 0.42, 0.16), "#c8743c", { line: 4, cast: false }), 0, 0.21, 0.02));
    place(o);
    g.add(o);
  };
  wall("wall", 15.7, (o) => (o.position.z = WALL));
  wall("wallL", 13.5, (o) => at(o, -5.6, 0, 4.2, 0, Math.PI / 2));
  wall("wallR", 13.5, (o) => at(o, 5.6, 0, 4.2, 0, -Math.PI / 2));
  wall("wallF", 15.7, (o) => at(o, 0, 0, 10, 0, Math.PI));
  // Checkered floor.
  const tiles: THREE.BufferGeometry[][] = [[], []];
  for (let i = -8; i < 8; i++) for (let j = 0; j < 18; j++) tiles[(i + j + 8) % 2].push(new THREE.PlaneGeometry(0.98, 0.98).rotateX(-Math.PI / 2).translate(i + 0.5, 0, WALL + j + 0.5));
  g.add(at(part(box(20, 0.1, 20), "#22304e", flat), 0, -0.06, 7));
  tiles.forEach((q, i) => g.add(part(mergeGeometries(q), i ? "#4d6fa3" : "#6d92c4", flat)));

  // Brass pipes along the top, a shelf of horns, dials, a sign, and a hanging lamp.
  const pipes = new THREE.Group();
  for (const [y, z, c] of [[5.55, -1.7, "#e8a33a"], [5.95, -1.75, "#d8604a"]] as const) pipes.add(part(tube([[-8, y, z], [8, y, z]], 0.13), c, { line: 5 }));
  pipes.add(part(tube([[2.65, 5.55, -1.7], [2.68, 4.6, -1.72], [2.65, 3.7, -1.72], [2.9, 3.45, -1.7], [6, 3.45, -1.7]], 0.12), "#e8a33a", { line: 5 }));
  for (const x of [-3.4, -0.4, 2.2]) pipes.add(at(part(box(0.18, 0.95, 0.42), "#39415e", { line: 4 }), x, 5.75, -1.76));
  g.add(pipes);
  const shelf = at(new THREE.Group(), 1.95, 2.95, WALL + 0.34);
  shelf.add(part(box(1.75, 0.1, 0.5), "#c8743c", { line: 5 }));
  for (const x of [-0.7, 0.7]) shelf.add(part(tube([[x, -0.05, 0.15], [x, -0.3, -0.1]], 0.035), "#39415e", { line: 3 }));
  const small = (h: THREE.Group, x: number, s: number, y: number) => {
    h.scale.setScalar(s);
    shelf.add(at(h, x, y, 0.05, 0, -0.5));
  };
  small(bikeHorn(), -0.18, 0.5, 0.2);
  small(truckHorn(), 0.72, 0.42, 0.3);
  shelf.add(at(sign(["SMALL"], 0.5, 0.15, { back: "#fff6e3", color: INK, size: 0.8 }), -0.48, -0.14, 0.27), at(sign(["LOUD"], 0.5, 0.15, { back: "#ffe03a", color: "#c4212f", size: 0.8 }), 0.4, -0.14, 0.27));
  g.add(shelf);
  // "No smiling" sign.
  const no = at(new THREE.Group(), -2.35, 4.25, WALL + 0.14, 0, 0, 0.05);
  no.add(part(box(1.15, 1.45, 0.07), "#fff6e3", { line: 5 }), at(part(new THREE.CircleGeometry(0.4, 40), "#ffd21f", { line: 4, cast: false }), 0, 0.17, 0.06));
  for (const s of [-1, 1]) no.add(at(inkMesh(ball(0.05, 0.075, 0.005)), s * 0.14, 0.27, 0.075));
  no.add(inkMesh(sweep([[-0.22, 0.1, 0.075], [-0.1, -0.03, 0.075], [0.1, -0.03, 0.075], [0.22, 0.1, 0.075]], () => 0.026, { rad: 8 })));
  no.add(at(part(new THREE.TorusGeometry(0.47, 0.055, 12, 50), "#e8304a", { line: 3, hatch: 0, cast: false }), 0, 0.17, 0.1), at(part(box(0.9, 0.1, 0.05), "#e8304a", { line: 3, hatch: 0, cast: false }), 0, 0.17, 0.1, 0, 0, -0.78));
  no.add(at(sign(["NO SMILING"], 1.0, 0.26, { back: "#e8304a", color: "#ffffff", size: 0.62 }), 0, -0.53, 0.05));
  g.add(no);
  for (const [x, y, a] of [[-3.7, 3.3, 0.7], [-3.75, 2.4, -0.4]]) {
    const d = at(new THREE.Group(), x, y, WALL + 0.16);
    d.add(part(new THREE.CylinderGeometry(0.33, 0.33, 0.12, 40).rotateX(Math.PI / 2), "#e8a33a", { line: 5 }), at(part(new THREE.CircleGeometry(0.26, 40), "#fff6e3", { line: 0 }), 0, 0, 0.07), at(inkMesh(new THREE.PlaneGeometry(0.03, 0.22).translate(0, 0.09, 0), "#e8304a"), 0, 0, 0.085, 0, 0, a));
    g.add(d);
  }
  const lamp = new THREE.Group();
  lamp.name = "lamp";
  lamp.position.set(0.25, 8, -0.2);
  lamp.add(inkMesh(new THREE.CylinderGeometry(0.02, 0.02, 2.9, 8).translate(0, -1.45, 0)));
  lamp.add(at(part(new THREE.CylinderGeometry(0.1, 0.62, 0.42, 40, 1, true), "#39415e", { side: THREE.DoubleSide, line: 5, cast: false }), 0, -3.0, 0), at(inkMesh(ball(0.2), "#fff3a8"), 0, -3.18, 0));
  g.add(lamp);
  return g;
};

// ---------- The chair. He sits at the origin and looks to +z. ----------
export const chair = ({ RED, STEEL, BRASS, CUFF, arm }: { RED: string; STEEL: string; BRASS: string; CUFF: string; arm: number } = { RED: "#e5483d", STEEL: "#cdd6ea", BRASS: "#ffd21f", CUFF: "#8e9bbd", arm: 1.6 }) => {
  const g = new THREE.Group();
  const pad = (w: number, h: number, d: number) => {
    const s = new THREE.Shape();
    const [a, b, r] = [w / 2 - 0.06, h / 2 - 0.06, Math.min(w, h) * 0.24];
    s.moveTo(-a + r, -b).lineTo(a - r, -b).quadraticCurveTo(a, -b, a, -b + r).lineTo(a, b - r).quadraticCurveTo(a, b, a - r, b).lineTo(-a + r, b).quadraticCurveTo(-a, b, -a, b - r).lineTo(-a, -b + r).quadraticCurveTo(-a, -b, -a + r, -b);
    return new THREE.ExtrudeGeometry(s, { depth: d - 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -d / 2 + 0.06);
  };
  g.add(part(new THREE.CylinderGeometry(0.85, 0.95, 0.14, 50), STEEL).translateY(0.07), part(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 30), STEEL).translateY(0.45));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    g.add(at(part(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 6), "#e8a33a", { line: 3 }), Math.sin(a) * 0.76, 0.17, Math.cos(a) * 0.76));
  }
  g.add(at(part(pad(1.5, 1.35, 0.28), RED), 0, 0.82, 0.02, -Math.PI / 2));
  g.add(at(part(pad(1.55, 2.1, 0.3), RED), 0, 1.95, -0.72));
  g.add(at(part(pad(1.68, 2.24, 0.12), STEEL), 0, 1.95, -0.86));
  g.add(at(part(pad(0.95, 0.62, 0.24), RED), 0, 3.05, -0.72));
  for (const x of [-0.45, 0, 0.45]) for (const y of [1.55, 2.15, 2.7]) g.add(at(part(ball(0.045, 0.045, 0.03), BRASS, { line: 3 }), x, y, -0.56));
  for (const s of [-1, 1]) {
    g.add(at(part(box(0.32, 0.15, arm), RED), s * 0.87, 1.525, -0.58 + arm / 2));
    g.add(part(tube([[s * 0.87, 1.48, arm - 0.8], [s * 0.87, 1.1, 0.7], [s * 0.72, 0.8, 0.5]], 0.06), STEEL, { line: 5 }));
    g.add(part(tube([[s * 0.87, 1.48, -0.45], [s * 0.8, 1.0, -0.5]], 0.06), STEEL, { line: 5 }));
    // Wrist and ankle cuffs with rivets.
    const cuff = at(part(new THREE.CylinderGeometry(0.155, 0.155, 0.17, 36, 1, true).rotateX(Math.PI / 2), CUFF, { side: THREE.DoubleSide, line: 6 }), s * 0.87, 1.71, 0.62);
    cuff.name = "cuff";
    const lip = part(new THREE.TorusGeometry(0.155, 0.032, 10, 36), CUFF, { line: 4 });
    const l2 = lip.clone();
    cuff.add(at(lip, 0, 0, 0.085), at(l2, 0, 0, -0.085), at(part(ball(0.035), BRASS, { line: 3 }), 0, 0.17, 0));
    g.add(cuff);
    const ank = at(part(new THREE.TorusGeometry(0.215, 0.05, 14, 44).rotateX(Math.PI / 2), CUFF, { line: 5 }), s * 0.33, 0.53, 0.95);
    ank.name = "ankle";
    g.add(ank);
  }
  g.add(at(part(box(1.25, 0.1, 0.72), STEEL), 0, 0.13, 1.08), part(tube([[0, 0.45, 0], [0, 0.3, 0.45], [0, 0.17, 0.8]], 0.09), STEEL));
  return g;
};

// ---------- Chains ----------
const LINK = new THREE.TorusGeometry(0.088, 0.03, 9, 20).scale(1.35, 1, 1);
// One long chain along the given points. "count" links are merged into one shape, so it can grow link by link.
export const chainAlong = (pts: THREE.Vector3[], color = "#aab5d0", step = 0.168) => {
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const n = Math.max(2, Math.round(curve.getLength() / step));
  const geo: THREE.BufferGeometry[] = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n);
    const x = curve.getTangentAt(i / n);
    const y = new V(0, 0, 1).addScaledVector(x, -x.z);
    if (y.length() < 0.2) y.set(0, 1, 0);
    y.normalize();
    const z = new V().crossVectors(x, y);
    // Flat links and upright links take turns.
    const m = i % 2 ? new THREE.Matrix4().makeBasis(x, y, z) : new THREE.Matrix4().makeBasis(x, z, y.clone().negate());
    geo.push(LINK.clone().applyMatrix4(m.setPosition(p)));
  }
  const mesh = part(mergeGeometries(geo), color, { line: 4, hatch: 0.8, push: 0.015 });
  mesh.userData = { links: geo.length, per: LINK.index!.count };
  return mesh;
};
export const showLinks = (mesh: THREE.Mesh, k: number) => mesh.geometry.setDrawRange(0, Math.max(0, Math.round(mesh.userData.links * Math.min(1, k))) * mesh.userData.per);

// Lays chains over a sitting body by feeling where its surface is.
export const wrap = (body: THREE.Object3D) => {
  body.updateMatrixWorld(true);
  const solid: THREE.Mesh[] = [];
  body.traverse((o) => o instanceof THREE.Mesh && o.material instanceof THREE.MeshLambertMaterial && solid.push(o));
  const ray = new THREE.Raycaster();
  const feel = (x: number, y: number) => {
    ray.set(new V(x, y, 4), new V(0, 0, -1));
    const hit = ray.intersectObjects(solid, false)[0];
    return hit ? hit.point.z : null;
  };
  const lay = (a: P2, b: P2, lift: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const [x, y] = [THREE.MathUtils.lerp(a[0], b[0], i / 16), THREE.MathUtils.lerp(a[1], b[1], i / 16)];
      const z = feel(x, y);
      if (z !== null && z > -0.35) pts.push(new V(x, y, z + lift));
    }
    const end = (p: P2) => new V(p[0], p[1], -0.62);
    return chainAlong([end(a), ...pts, end(b)]);
  };
  return [lay([-0.66, 2.2], [0.68, 1.28], 0.07), lay([0.66, 2.2], [-0.68, 1.28], 0.13), lay([-0.72, 1.42], [0.72, 1.42], 0.1), lay([-0.7, 1.95], [0.7, 1.95], 0.1)];
};

// A padlock with cat ears.
export const padlock = () => {
  const g = new THREE.Group();
  const gold = "#ffc21f";
  const s = part(sweep([[-0.13, 0.12, 0], [-0.13, 0.33, 0], [0, 0.45, 0], [0.13, 0.33, 0], [0.13, 0.12, 0]], () => 0.042, { rad: 14 }), "#dfe6f5", { line: 5 });
  s.name = "shackle";
  g.add(s);
  const body = new THREE.Shape();
  body.moveTo(-0.24, -0.2).quadraticCurveTo(-0.25, -0.27, -0.15, -0.27).lineTo(0.15, -0.27).quadraticCurveTo(0.25, -0.27, 0.24, -0.2).lineTo(0.27, 0.27).lineTo(0.12, 0.17).lineTo(-0.12, 0.17).lineTo(-0.27, 0.27).closePath();
  g.add(part(new THREE.ExtrudeGeometry(body, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }).translate(0, 0, -0.06), gold));
  for (const k of [-1, 1]) {
    g.add(inkMesh(sweep([[k * 0.13 - 0.045, 0.02, 0.1], [k * 0.13, 0.055, 0.1], [k * 0.13 + 0.045, 0.02, 0.1]], () => 0.012, { rad: 6 })));
    for (const y of [-0.06, -0.11]) g.add(inkMesh(sweep([[k * 0.11, y, 0.1], [k * 0.2, y + (y + 0.085) * 0.6, 0.1]], () => 0.007, { rad: 6 })));
  }
  g.add(at(inkMesh(ball(0.04, 0.036, 0.01)), 0, -0.05, 0.095), at(inkMesh(new THREE.PlaneGeometry(0.03, 0.11)), 0, -0.11, 0.097));
  return g;
};

// ---------- Mess ----------
// Round dust clouds that burst out of a point.
export const puffs = (n = 9) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4;
    // Each cloud is a few round lumps in one.
    const lumps = [[0, 0, 0, 0.72], [0.55, -0.15, 0.1, 0.5], [-0.55, -0.1, 0.12, 0.55], [0.2, 0.45, 0.05, 0.52], [-0.28, 0.4, -0.1, 0.42], [0.05, -0.3, 0.35, 0.5]].map(([x, y, z, r]) => ball(r).translate(x, y, z));
    const m = part(mergeGeometries(lumps), "#f3f5ff", { line: 4, hatch: 0, shade: 0.72, cast: false });
    m.userData = { x: Math.cos(a), z: Math.sin(a) * 0.6, r: 0.75 + 0.5 * ((i * 0.618) % 1) };
    g.add(m);
  }
  return g;
};
export const setPuffs = (g: THREE.Object3D, t: number, size: number, up = 0.5) =>
  g.children.forEach((m) => {
    const { x, z, r } = m.userData;
    const k = 1 - (1 - Math.min(1, t)) ** 3;
    m.position.set(x * k * size * 1.7, up * k * size * r, z * k * size * 1.7);
    m.scale.setScalar(Math.max(0.001, size * 0.4 * r * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.8));
  });

// Wall panels that get knocked off.
export const debris = (n = 12) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const q = (k: number) => ((i * k) % 1) * 2 - 1;
    const m = part(i % 3 ? box(0.55, 0.42, 0.1) : box(0.95, 0.9, 0.12), TEAL[i % 2], { line: 5 });
    m.userData = { p: [q(0.618) * 2.2, 3.2 + q(0.37) * 1.6, WALL + 0.4], v: [q(0.77) * 0.05, 0.05 + 0.03 * q(0.53), 0.1 + 0.05 * q(0.29)], s: [q(0.41) * 0.25, q(0.93) * 0.2, q(0.17) * 0.25], d: (i * 0.41) % 6 };
    g.add(m);
  }
  return g;
};
export const setDebris = (g: THREE.Object3D, n: number) =>
  g.children.forEach((m) => {
    const { p, v, s, d } = m.userData;
    const t = Math.max(0, n - d);
    m.visible = t > 0;
    const y = p[1] + v[1] * t - 0.006 * t * t;
    m.position.set(p[0] + v[0] * t, Math.max(0.12, y), p[2] + v[2] * Math.min(t, 34));
    const f = y > 0.12 ? t : 30;
    m.rotation.set(y > 0.12 ? s[0] * f : -Math.PI / 2, s[1] * f, s[2] * f);
  });

// The hole he leaves in the wall: spiky hair, head, shoulders, chair.
export const hole = () => {
  const g = new THREE.Group();
  const pts: P2[] = [[-0.95, 0.35], [-1.0, 1.75], [-0.75, 2.05], [-0.5, 2.25], [-0.62, 2.75], [-0.95, 3.1], [-0.55, 3.2], [-0.72, 3.85], [-0.3, 3.5], [-0.1, 4.2], [0.12, 3.55], [0.55, 4.0], [0.5, 3.35], [0.95, 3.35], [0.6, 2.8], [0.5, 2.25], [0.78, 2.05], [1.0, 1.75], [0.95, 0.35], [0.45, 0.5], [0.3, 0.2], [-0.25, 0.25], [-0.5, 0.5]];
  const shape = (k: number) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * k, (y - 2.1) * k + 2.1))));
  g.add(at(part(shape(1.12), "#e9eefb", { line: 6, cast: false, side: THREE.DoubleSide }), 0, 0, 0), at(inkMesh(shape(1), "#121633"), 0, 0, 0.02));
  for (const [x, y] of [[-0.5, 1.4], [0.35, 1.9], [0.1, 2.9], [-0.25, 2.3], [0.6, 1.1], [-0.05, 1.0]]) g.add(at(inkMesh(new THREE.CircleGeometry(0.035, 5), "#fff3a8"), x, y, 0.03));
  for (const [x, y, a] of [[-1.15, 2.6, 2.6], [1.1, 2.7, 0.5], [-1.2, 1.1, 3.4], [1.2, 1.0, -0.3], [0.7, 4.3, 1.1], [-0.75, 4.2, 2.1]]) g.add(at(inkMesh(sweep([[0, 0, 0], [0.18, 0.05, 0], [0.3, -0.04, 0], [0.5, 0.03, 0]], (t) => 0.022 * (1 - t * 0.7), { rad: 6 })), x, y, 0.02, 0, 0, a));
  return g;
};

// A cut through his head: a room with a door in each ear.
export const mind = () => {
  const g = new THREE.Group();
  const out = new THREE.Shape();
  out.absellipse(0, 0, 1.62, 1.75, 0, Math.PI * 2, false, 0);
  const win = new THREE.Path();
  win.absellipse(0, 0.05, 1.32, 1.42, 0, Math.PI * 2, true, 0);
  out.holes.push(win);
  const skin = "#f2b48c";
  g.add(at(part(new THREE.CircleGeometry(1.5, 60).scale(1, 1.08, 1), "#ffd9ec", { line: 0, cast: false }), 0, 0, -0.5));
  g.add(part(new THREE.ExtrudeGeometry(out, { depth: 0.35, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 40 }).translate(0, 0, -0.2), skin));
  for (const s of [-1, 1]) g.add(at(part(ball(0.3, 0.42, 0.2), skin), s * 1.75, -0.1, 0), at(inkMesh(ball(0.15, 0.25, 0.05)), s * 1.79, -0.1, 0.17));
  for (let i = -3; i <= 3; i++) g.add(part(sweep([[i * 0.36, 1.35 - Math.abs(i) * 0.1, 0], [i * 0.45, 1.9 - Math.abs(i) * 0.12, 0], [i * 0.56, 2.6 - Math.abs(i) * 0.16, 0.05]], (t) => 0.3 * (1 - t) ** 0.85 + 0.015, { rad: 20 }), "#ffd21f"));
  g.add(part(sweep([[-0.75, -1.62, 0], [-0.72, -2.6, 0]], () => 0.12), skin), at(part(new THREE.CylinderGeometry(0.62, 0.8, 1.3, 40), skin), 0, -2.15, -0.1), at(part(new THREE.TorusGeometry(0.85, 0.3, 16, 40).rotateX(Math.PI / 2), "#2c2e39"), 0, -2.75, 0));
  g.add(at(part(box(2.5, 0.12, 0.7), "#d58ab0", { line: 4 }), 0, -0.98, -0.2));
  return g;
};

export const earmuffs = () => {
  const g = new THREE.Group();
  g.name = "muffs";
  g.add(part(sweep([[-0.52, 0.05, 0.02], [-0.42, 0.42, 0.02], [0, 0.55, 0.02], [0.42, 0.42, 0.02], [0.52, 0.05, 0.02]], () => 0.045), "#39415e", { line: 4 }));
  for (const s of [-1, 1]) g.add(at(part(ball(0.13, 0.19, 0.19), "#ff5fa2"), s * 0.55, 0.0, 0.04));
  return g;
};

// A key with a fish for a handle.
export const key = () => {
  const g = new THREE.Group();
  const gold = "#ffc21f";
  g.add(part(ball(0.16, 0.105, 0.05), gold, { line: 5 }), at(part(new THREE.ConeGeometry(0.11, 0.16, 3), gold, { line: 5 }), -0.2, 0, 0, 0, 0, -Math.PI / 2));
  g.add(at(inkMesh(ball(0.02, 0.02, 0.01)), 0.08, 0.025, 0.05), part(tube([[0.14, 0, 0], [0.52, 0, 0]], 0.032), gold, { line: 4 }));
  for (const x of [0.4, 0.49]) g.add(at(part(box(0.05, 0.13, 0.04), gold, { line: 4 }), x, -0.07, 0));
  return g;
};

// The remote control, on its own.
export const remote = () => {
  const g = new THREE.Group();
  g.add(part(box(0.42, 0.12, 0.5), "#9aa6c6", { line: 5 }));
  const b = at(part(new THREE.CylinderGeometry(0.13, 0.14, 0.09, 40), "#ff2f3f", { line: 5 }), 0, 0.09, -0.05);
  b.name = "button";
  g.add(b, part(sweep([[-0.16, 0.03, -0.2], [-0.2, 0.4, -0.3]], () => 0.015, { rad: 8 }), "#c9d2e6", { line: 4 }), at(part(ball(0.04), "#ff2f3f", { line: 4 }), -0.2, 0.42, -0.31));
  return g;
};

export const slice = () => {
  const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.24, 0.72), new THREE.Vector2(-0.24, 0.72)]);
  const g = new THREE.Group();
  g.add(part(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), "#ffd84a", { line: 5 }), at(part(sweep([[-0.27, 0.74, 0.03], [0, 0.79, 0.03], [0.27, 0.74, 0.03]], () => 0.07), "#e39a45", { line: 5 }), 0, 0, 0));
  for (const [x, y] of [[0, 0.32], [-0.07, 0.56], [0.1, 0.55]]) g.add(at(part(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 20).rotateX(Math.PI / 2), "#e8304a", { line: 3 }), x, y, 0.07));
  return g;
};
