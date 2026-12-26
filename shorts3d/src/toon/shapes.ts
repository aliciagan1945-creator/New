import * as THREE from "three";

const V = THREE.Vector3;
export type P3 = [number, number, number];
export type P2 = [number, number];
type Fn = (v: number) => number;

// Smooth curve through [position, value] pairs.
export const prof = (k: P2[]): Fn => (v) => {
  if (v <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (v <= k[i][0]) {
      const t = (v - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
      return THREE.MathUtils.lerp(k[i - 1][1], k[i][1], t * t * (3 - 2 * t));
    }
  }
  return k[k.length - 1][1];
};

const spow = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;

const indexed = (pos: number[], idx: number[]) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// A rounded body (head, chest...) that knows its own surface, so faces and clothes can be drawn on it.
export class Surf {
  constructor(
    public h: number,
    public w: Fn,
    public d: Fn,
    public cz: Fn = () => 0,
    public n = 2.4,
    public m = 3.5,
    public bump: (x: number, y: number) => number = () => 0,
  ) {}
  cap(y: number) {
    return Math.max(0, 1 - Math.min(1, Math.abs(y / this.h)) ** this.m) ** (1 / this.m);
  }
  at(a: number, y: number, off = 0) {
    const c = this.cap(y);
    const x = (this.w(y) * c + off) * spow(Math.sin(a), 2 / this.n);
    const f = spow(Math.cos(a), 2 / this.n);
    const z = this.cz(y) + (this.d(y) * c + off) * f;
    return new V(x, y, z + (f > 0 ? this.bump(x, y) * Math.min(1, f * 1.6) : 0));
  }
  // Point on the front, straight ahead of (x, y).
  front(x: number, y: number, off = 0) {
    const s = Math.min(0.999, Math.abs(x) / Math.max(1e-4, this.w(y) * this.cap(y)));
    return this.at(Math.asin(Math.sign(x) * s ** (this.n / 2)), y, off);
  }
  geometry(seg = 72, rows = 56) {
    const pos: number[] = [0, -this.h, this.cz(-this.h)];
    const idx: number[] = [];
    for (let r = 1; r < rows; r++) {
      const y = -this.h * Math.cos((Math.PI * r) / rows);
      for (let s = 0; s < seg; s++) pos.push(...this.at((s / seg) * Math.PI * 2, y).toArray());
    }
    pos.push(0, this.h, this.cz(this.h));
    const top = pos.length / 3 - 1;
    const id = (r: number, s: number) => 1 + (r - 1) * seg + (s % seg);
    for (let s = 0; s < seg; s++) {
      idx.push(0, id(1, s + 1), id(1, s), top, id(rows - 1, s), id(rows - 1, s + 1));
      for (let r = 1; r < rows - 1; r++)
        idx.push(id(r, s), id(r, s + 1), id(r + 1, s), id(r, s + 1), id(r + 1, s + 1), id(r + 1, s));
    }
    return indexed(pos, idx);
  }
  // The part of the surface above a line that goes around the body (hair, for example).
  above(line: (a: number) => number, off: number, seg = 72, rows = 24) {
    const pos: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r <= rows; r++)
      for (let s = 0; s < seg; s++) {
        const a = (s / seg) * Math.PI * 2;
        const lo = Math.asin(line(a) / this.h);
        const y = this.h * Math.sin(lo + ((Math.PI / 2 - lo) * r) / rows) * 0.9999;
        const p = this.at(a, y, off);
        pos.push(p.x, p.y + (off * r) / rows, p.z);
      }
    const id = (r: number, s: number) => r * seg + (s % seg);
    for (let r = 0; r < rows; r++)
      for (let s = 0; s < seg; s++) idx.push(id(r, s), id(r, s + 1), id(r + 1, s), id(r, s + 1), id(r + 1, s + 1), id(r + 1, s));
    return indexed(pos, idx);
  }
  // A flat colour patch lying on the front, between two lines, left to right.
  patch(x0: number, x1: number, lo: Fn, hi: Fn, off: number, nx = 40, ny = 10) {
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++) {
        const x = x0 + ((x1 - x0) * i) / nx;
        const a = lo(x);
        pos.push(...this.front(x, a + ((Math.max(a, hi(x)) - a) * j) / ny, off).toArray());
      }
    const id = (i: number, j: number) => i * (ny + 1) + j;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
    return indexed(pos, idx);
  }
  // Same, but between a left and a right line, from bottom to top.
  patchY(y0: number, y1: number, left: Fn, right: Fn, off: number, ny = 30, nx = 8) {
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const y = y0 + ((y1 - y0) * j) / ny;
        pos.push(...this.front(THREE.MathUtils.lerp(left(y), right(y), i / nx), y, off).toArray());
      }
    const id = (i: number, j: number) => j * (nx + 1) + i;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
    return indexed(pos, idx);
  }
  disc(x: number, y: number, rx: number, ry: number, off: number) {
    const f = (v: number) => ry * Math.sqrt(Math.max(0, 1 - ((v - x) / rx) ** 2));
    return this.patch(x - rx, x + rx, (v) => y - f(v), (v) => y + f(v), off);
  }
  // A drawn line on the front.
  line(pts: P2[], r: number, off = 0.004, taper = true) {
    const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(Math.max(8, pts.length * 6));
    return sweep(c.map((p) => this.front(p.x, p.y, off)), (t) => r * (taper ? 0.35 + 0.65 * Math.sin(Math.PI * t) ** 0.6 : 1), { seg: 36, rad: 8 });
  }
  ring(y: number, r: number, off = 0) {
    const pts = Array.from({ length: 48 }, (_, i) => this.at((i / 48) * Math.PI * 2, y, off));
    return sweep(pts, () => r, { closed: true, seg: 120, rad: 12 });
  }
}

// The same surface with its zero height moved, so a face made for one head fits a longer or shorter one.
export const shifted = (s: Surf, dy: number) => {
  const v = new Surf(s.h, s.w, s.d, s.cz, s.n, s.m, s.bump);
  v.front = (x, y, off = 0) => s.front(x, y + dy, off);
  return v;
};

// A tube with a changing thickness and round ends: arms, hair, nose, brows, drawn lines.
export const sweep = (
  points: (THREE.Vector3 | P3)[],
  radius: Fn,
  { seg = 40, rad = 16, closed = false }: { seg?: number; rad?: number; closed?: boolean } = {},
) => {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p instanceof V ? p : new V(...p))), closed, "centripetal");
  const len = curve.getLength();
  const ts = Array.from({ length: seg + 1 }, (_, i) => (closed ? i / seg : (1 - Math.cos((Math.PI * i) / seg)) / 2));
  const pos: number[] = [];
  const idx: number[] = [];
  let nrm = new V();
  let prev = new V();
  ts.forEach((t, i) => {
    const c = curve.getPointAt(Math.min(1, t));
    const tan = curve.getTangentAt(Math.min(1, t));
    if (i === 0) nrm = new V(0, 0, 1).cross(tan).length() > 0.2 ? new V(0, 0, 1).cross(tan).normalize() : new V(0, 1, 0).cross(tan).normalize();
    else nrm.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(prev, tan));
    nrm.addScaledVector(tan, -nrm.dot(tan)).normalize();
    prev = tan;
    const bin = new V().crossVectors(tan, nrm);
    let r = radius(t);
    if (!closed) {
      const s = Math.min(t, 1 - t) * len;
      if (s < r) r *= Math.sqrt(Math.max(0.0004, 1 - (1 - s / r) ** 2));
    }
    for (let k = 0; k < rad; k++) {
      const a = (k / rad) * Math.PI * 2;
      pos.push(...c.clone().addScaledVector(nrm, Math.cos(a) * r).addScaledVector(bin, Math.sin(a) * r).toArray());
    }
  });
  const id = (i: number, k: number) => i * rad + (k % rad);
  for (let i = 0; i < seg; i++) for (let k = 0; k < rad; k++) idx.push(id(i, k), id(i, k + 1), id(i + 1, k), id(i, k + 1), id(i + 1, k + 1), id(i + 1, k));
  return indexed(pos, idx);
};

const unit = new THREE.SphereGeometry(1, 40, 28);
export const ball = (rx: number, ry = rx, rz = rx) => unit.clone().scale(rx, ry, rz);

export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
