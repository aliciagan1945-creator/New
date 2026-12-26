import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, prof, sweep } from "../toon/shapes";
import { FACES, Face, faceParts } from "./face";

// Preston Vanderhorn, a second villain. His hair stands up like two horns, and falls as he breaks. Original design.
export const PRESTON = {
  skin: "#f3b38c", nose: "#f0906f", hair: "#dbe6f7", brow: "#56688c", coat: "#0c9b63", fur: "#fffaf0",
  gold: "#ffc62e", vest: "#ff8a1f", trousers: "#4a3f63", iris: "#c9771d",
};

const head = new Surf(
  0.64,
  prof([[-0.64, 0.44], [-0.4, 0.53], [-0.1, 0.48], [0.35, 0.41], [0.64, 0.36]]),
  prof([[-0.64, 0.38], [-0.3, 0.44], [0.1, 0.43], [0.64, 0.36]]),
  prof([[-0.64, 0.1], [-0.3, 0.04], [0.64, 0]]),
  2.7,
  4.5,
);

// The horns: standing, sideways, hanging.
const UP: P3[] = [[0.08, 0.4, -0.06], [0.32, 0.7, -0.08], [0.6, 0.84, -0.04], [0.8, 1.04, 0.02], [0.8, 1.28, 0.06], [0.7, 1.46, 0.08]];
const SIDE: P3[] = [[0.08, 0.4, -0.06], [0.34, 0.68, -0.06], [0.62, 0.74, -0.02], [0.88, 0.7, 0.03], [1.08, 0.56, 0.07], [1.2, 0.36, 0.1]];
const DOWN: P3[] = [[0.08, 0.4, -0.06], [0.34, 0.64, -0.04], [0.62, 0.54, 0], [0.78, 0.24, 0.05], [0.8, -0.1, 0.1], [0.72, -0.38, 0.12]];

const horns = (w: number) => {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    // One side gives up a little before the other.
    const k = 2 * THREE.MathUtils.smoothstep(Math.min(1, w * (s < 0 ? 1.15 : 0.95)), 0, 1);
    const [from, to, t] = k < 1 ? [UP, SIDE, k] : [SIDE, DOWN, k - 1];
    const path = from.map((p, i): P3 => { const v = new THREE.Vector3(...p).lerp(new THREE.Vector3(...to[i]), t); return [s * v.x, v.y, v.z]; });
    g.add(part(sweep(path, (u) => 0.27 * (1 - u) ** 0.75 + 0.012, { seg: 90, rad: 26 }), PRESTON.hair, { push: 0.02 }));
    // Combed strands, so it reads as hair and not as a helmet.
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, "centripetal");
    for (const front of [1, -1])
      for (const [side, a, b] of [[0.5, 0.2, 0.8], [0.02, 0.12, 0.88], [-0.48, 0.24, 0.72]]) {
        const pts = Array.from({ length: 14 }, (_, i) => {
          const u = a + ((b - a) * i) / 13;
          const rad = 0.27 * (1 - u) ** 0.75 + 0.012;
          const d = curve.getTangentAt(u);
          const across = new THREE.Vector3(-d.y, d.x, 0).normalize();
          return curve.getPointAt(u).addScaledVector(across, side * rad).add(new THREE.Vector3(0, 0, front * (rad * Math.sqrt(1 - side * side) + 0.004)));
        });
        g.add(inkMesh(sweep(pts, (u) => 0.012 * Math.sin(Math.PI * (0.06 + 0.88 * u)), { seg: 40, rad: 8 })));
      }
    // Side whiskers that end in a point.
    g.add(part(sweep([head.at(s * 1.42, 0.12, 0.01), head.at(s * 1.32, -0.12, 0.02), head.at(s * 1.05, -0.33, 0.015), head.at(s * 0.82, -0.36, 0.0)], (u) => 0.02 + 0.085 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12)), { rad: 18 }), PRESTON.hair));
  }
  // Loose tufts.
  for (let i = 0; i < Math.round(Math.max(0, w - 0.35) * 9); i++) {
    const d = i % 2 ? 1 : -1;
    const x = d * (0.04 + 0.07 * i);
    g.add(part(sweep([[x, 0.6, 0], [x + d * 0.02, 0.88 - 0.2 * Math.abs(x), 0.02], [x + d * 0.12, 0.98 - 0.2 * Math.abs(x), 0.04]], (t) => 0.045 * (1 - t) + 0.006, { rad: 12 }), PRESTON.hair, { line: 4 }));
  }
  return g;
};

export const prestonHead = (f: Face) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(PRESTON.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  const o = { hatch: 0.75, shade: 0.55 };
  g.add(part(head.geometry(), skin, o));
  for (const s of [-1, 1]) {
    g.add(at(part(ball(0.07, 0.14, 0.1), skin, { ...o, push: 0.05 }), s * 0.5, 0.0, -0.02, 0, s * 0.35, s * -0.14));
  }
  // Hooked beak of a nose.
  const z = head.front(0, 0).z;
  g.add(part(sweep([[0, 0.1, z - 0.07], [0, 0.07, z + 0.09], [0, -0.03, z + 0.2], [0, -0.14, z + 0.17]], (t) => 0.06 + 0.035 * Math.sin(Math.PI * t) - 0.022 * t, { rad: 22 }), PRESTON.nose, { ...o, push: 0.04, line: 5 }));
  g.add(faceParts(f, { head, skin, brow: PRESTON.brow, iris: PRESTON.iris, eyeX: 0.2, eyeY: 0.16 }));
  const hairline = (a: number) => {
    const c = Math.cos(a);
    return c > 0.3 ? 0.46 : c > -0.1 ? THREE.MathUtils.lerp(0.08, 0.46, THREE.MathUtils.smoothstep(c, -0.1, 0.3)) : THREE.MathUtils.lerp(-0.34, 0.08, THREE.MathUtils.smoothstep(c, -0.55, -0.1));
  };
  g.add(part(head.above(hairline, 0.04), PRESTON.hair, { side: THREE.DoubleSide }));
  g.add(inkMesh(sweep(Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; return head.at(a, hairline(a), 0.041); }), () => 0.011, { closed: true, seg: 200, rad: 6 })));
  g.add(horns(f.wilt));
  g.rotation.set(f.nod, 0, f.lean * 0.9, "ZXY");
  return g;
};

const coat = new Surf(
  0.82,
  prof([[-0.82, 0.66], [-0.3, 0.6], [0.35, 0.68], [0.82, 0.55]]),
  prof([[-0.82, 0.52], [-0.3, 0.5], [0.35, 0.5], [0.82, 0.36]]),
  () => 0,
  2.4,
  6,
);

const puffs = (n: number, rx: number, rz: number, y: number, r: number, tilt = 0) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.add(at(part(ball(r * (i % 2 ? 1 : 1.12)), PRESTON.fur, { hatch: 0.8, shade: 0.55 }), Math.sin(a) * rx, y - tilt * Math.cos(a), Math.cos(a) * rz));
  }
  return g;
};

export const PRESTON_HEAD_Y = 2.86;

export const preston = (f: Face = FACES[0]) => {
  const g = new THREE.Group();
  const skin = new THREE.Color(PRESTON.skin).lerp(new THREE.Color("#dcd3c4"), f.pale * 0.8);
  for (const s of [-1, 1]) {
    g.add(part(sweep([[s * 0.24, 0.85, 0], [s * 0.25, 0.45, 0], [s * 0.26, 0.16, 0]], () => 0.15), PRESTON.trousers));
    g.add(part(sweep([[s * 0.26, 0.11, -0.1], [s * 0.28, 0.11, 0.15], [s * 0.33, 0.1, 0.46]], (t) => 0.13 - 0.04 * t), PRESTON.gold));
  }
  const body = new THREE.Group();
  body.position.y = 1.46;
  g.add(body);
  body.add(part(coat.geometry(), PRESTON.coat));
  const edge = (y: number) => 0.15 + 0.06 * (y + 0.8);
  body.add(part(coat.patchY(-0.76, 0.76, (y) => -edge(y), edge, 0.006), PRESTON.vest, { line: 0, cast: false, side: THREE.DoubleSide }));
  for (const s of [-1, 1]) body.add(inkMesh(coat.line(Array.from({ length: 9 }, (_, i) => { const y = -0.76 + i * 0.19; return [s * edge(y), y] as P2; }), 0.014, 0.01, false)));
  for (const y of [-0.56, -0.36, -0.16]) {
    const p = coat.front(0, y);
    body.add(at(part(ball(0.06, 0.06, 0.04), PRESTON.gold, { push: 0.02, line: 5 }), p.x, p.y, p.z + 0.015));
  }
  body.add(part(coat.ring(-0.74, 0.055, 0.01), PRESTON.gold));
  g.add(puffs(13, 0.5, 0.36, 2.2, 0.175, 0.07));
  // Fingertips together: he is planning something.
  const arms = at(new THREE.Group(), 0, 0.3, 0.02);
  g.add(arms);
  const sk = { hatch: 0.75, shade: 0.55, line: 4 };
  for (const s of [-1, 1]) {
    arms.add(part(sweep([[s * 0.56, 1.7, 0], [s * 0.84, 1.5, 0.05], [s * 0.96, 1.2, 0.2], [s * 0.72, 1.08, 0.5], [s * 0.44, 1.14, 0.72]], (t) => 0.172 - 0.02 * t, { seg: 60, rad: 22 }), PRESTON.coat));
    const cuff = part(new THREE.TorusGeometry(0.135, 0.07, 18, 40).rotateX(Math.PI / 2), PRESTON.gold);
    cuff.position.set(s * 0.4, 1.155, 0.74);
    cuff.rotation.set(0.35, 0, s * 1.2);
    arms.add(cuff);
    if (s > 0) arms.add(at(part(new THREE.TorusGeometry(0.043, 0.017, 10, 24), PRESTON.gold, { line: 3 }), 0.165, 1.365, 0.875, 1.1, 0.2, 0.9));
    arms.add(at(part(ball(0.115, 0.135, 0.09), skin, { ...sk, line: 5 }), s * 0.225, 1.235, 0.83, 0, 0, s * 0.45));
    for (let i = 0; i < 4; i++)
      arms.add(part(sweep([[s * (0.2 + 0.018 * i), 1.3 - i * 0.045, 0.85 + 0.02 * i], [s * 0.13, 1.42 - i * 0.055, 0.87 + 0.025 * i], [s * 0.02, 1.52 - i * 0.068, 0.87 + 0.03 * i]], (t) => 0.036 - 0.006 * t, { rad: 12, seg: 24 }), skin, sk));
  }
  const h = prestonHead(f);
  h.position.set(0, PRESTON_HEAD_Y, 0.04);
  g.add(h);
  return g;
};
