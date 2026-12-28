import * as T2 from "three";

import * as T from "three";
import { RoundedBoxGeometry } from "./rbg.js";

var INK = "#2a1718";
var mk = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
var rng = (s) => () => {
  s |= 0;
  s = s + 1831565813 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

var RB = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
var cache = {};
function paint(key, w, h, fn, rep = [1, 1], n = 3, o = {}) {
  if (!cache[key]) {
    const A = mk(w, h), B = mk(w, h), a = A.getContext("2d"), b = B.getContext("2d", { willReadFrequently: true }), R = rng(key.length * 7919 + key.charCodeAt(0) * 31 + key.charCodeAt(key.length - 1));
    b.fillStyle = "#808080";
    b.fillRect(0, 0, w, h);
    fn(a, b, R, w, h);
    const s = b.getImageData(0, 0, w, h).data, N = mk(w, h), q = N.getContext("2d"), O = q.createImageData(w, h), H = (x, y) => s[((y + h) % h * w + (x + w) % w) * 4] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * n, dy = (H(x, y + 1) - H(x, y - 1)) * n, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      O.data[i] = (-dx / l * 0.5 + 0.5) * 255;
      O.data[i + 1] = (dy / l * 0.5 + 0.5) * 255;
      O.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      O.data[i + 3] = 255;
    }
    q.putImageData(O, 0, 0);
    cache[key] = [A, N];
  }
  const t = (cv2, s) => {
    const t2 = new T.CanvasTexture(cv2);
    t2.wrapS = t2.wrapT = T.RepeatWrapping;
    t2.repeat.set(...rep);
    t2.anisotropy = 8;
    if (s) t2.colorSpace = T.SRGBColorSpace;
    return t2;
  };
  return new T.MeshStandardMaterial({ map: t(cache[key][0], 1), normalMap: t(cache[key][1]), roughness: 0.85, ...o });
}
var dabs = (c, R, w, h, n, cols, a = 0.08, s0 = 8, s1 = 60) => {
  for (let i = 0; i < n; i++) {
    c.globalAlpha = a * R();
    c.fillStyle = cols[R() * cols.length | 0];
    const s = s0 + R() * (s1 - s0);
    c.beginPath();
    c.ellipse(R() * w, R() * h, s, s * (0.3 + R() * 0.5), R() * 3, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
};
var flat = (col, o = {}) => {
  const k = "flat" + col;
  return paint(k, 256, 256, (a, b, R, w, h) => {
    a.fillStyle = col;
    a.fillRect(0, 0, w, h);
    dabs(a, R, w, h, 260, ["#fff", "#6a3a20", col], 0.09, 14, 50);
    dabs(b, R, w, h, 120, ["#fff", "#000"], 0.08, 8, 24);
  }, [1, 1], 0.8, o);
};

var add = (g, geo, m, x, y, z, r = [0, 0, 0]) => {
  const q = new T2.Mesh(geo, m);
  q.position.set(x, y, z);
  q.rotation.set(...r);
  q.castShadow = q.receiveShadow = true;
  g.add(q);
  return q;
};
var cv = (w, h, fn) => {
  const C = mk(w, h);
  fn(C.getContext("2d"), w, h);
  const t = new T2.CanvasTexture(C);
  t.colorSpace = T2.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
var lab = (t, w, h, o = {}) => new T2.Mesh(new T2.PlaneGeometry(w, h), new T2.MeshStandardMaterial({ map: t, roughness: 0.8, ...o }));
function eraser() {
  const g = new T2.Group(), W = 5.6, D = 2.8;
  const pk = paint("erpink", 512, 512, (a, b, R, w, h) => {
    a.fillStyle = "#f2788c";
    a.fillRect(0, 0, w, h);
    dabs(a, R, w, h, 300, ["#ffb0b8", "#c94a66", "#ff93a2"], 0.25, 14, 70);
    a.lineCap = b.lineCap = "round";
    for (let i = 0; i < 90; i++) {
      const x = R() * w, y = R() * h;
      a.strokeStyle = `rgba(70,50,66,${0.08 + R() * 0.2})`;
      b.strokeStyle = "#333";
      for (const c of [a, b]) {
        c.lineWidth = 2 + R() * 7;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 30 + R() * 70, y - 14 + R() * 28);
        c.stroke();
      }
    }
  }, [1, 1], 3, { roughness: 0.9 });
  add(g, RB(W, 4.6, D, 0.55), pk, 0, 2.3, 0);
  add(g, RB(W, 2.6, D, 0.5), flat("#4f86c6"), 0, 8.1, 0);
  add(g, RB(W + 0.14, 3.5, D + 0.14, 0.12), flat("#fbf3e2"), 0, 5.6, 0);
  const t = cv(1024, 640, (c, w, h) => {
    c.fillStyle = "#fbf3e2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2f66a8";
    c.fillRect(0, 0, w, 74);
    c.fillRect(0, h - 74, w, 74);
    c.fillStyle = "#d8433a";
    c.fillRect(0, 92, w, 22);
    c.fillRect(0, h - 114, w, 22);
    c.textAlign = "center";
    c.fillStyle = INK;
    c.font = "900 176px Arial Black, Arial, sans-serif";
    c.fillText("PAMBURA", w / 2, h / 2 + 62, w - 90);
    dabs(c, rng(4), w, h, 120, ["#7a5236"], 0.12, 10, 50);
  });
  const l = lab(t, W - 0.1, 3.3);
  l.position.set(0, 5.6, D / 2 + 0.08);
  l.receiveShadow = true;
  g.add(l);
  const s = lab(cv(512, 256, (c, w, h) => {
    const R = rng(3);
    for (let i = 0; i < 130; i++) {
      c.strokeStyle = `rgba(58,44,58,${0.12 + R() * 0.3})`;
      c.lineWidth = 4 + R() * 12;
      c.lineCap = "round";
      const x = R() * w, y = h - R() * R() * h * 0.8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 50 * R(), y - 20 * R());
      c.stroke();
    }
  }), W - 0.6, 2.2, { transparent: true });
  s.position.set(0, 1.25, D / 2 + 0.012);
  g.add(s);
  return g;
}
function crumbs(n, box, seed = 1, sz = 0.1) {
  const R = rng(seed), g = new T2.CapsuleGeometry(0.5, 1, 3, 7), I = new T2.InstancedMesh(g, new T2.MeshStandardMaterial({ roughness: 0.9 }), n), o = new T2.Object3D(), C = ["#f2788c", "#ff9aa8", "#c94a66", "#8a6a78"].map((c) => new T2.Color(c));
  for (let i = 0; i < n; i++) {
    o.position.set(box[0] + R() * box[3], box[1] + R() * R() * box[4], box[2] + R() * box[5]);
    o.rotation.set(R() * 6, R() * 6, R() * 6);
    const s = sz * (0.4 + R() * 1.2);
    o.scale.set(s, s * (1 + R()), s);
    o.updateMatrix();
    I.setMatrixAt(i, o.matrix);
    I.setColorAt(i, C[R() * 4 | 0]);
  }
  I.castShadow = true;
  I.frustumCulled = false;
  return I;
}
function paper(w, d, seed = 2, edge = 0.3) {
  const t = cv(1024, 1024, (c, W, H) => {
    const R = rng(seed);
    c.lineCap = "round";
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = R() < 0.75 ? "#fdf9f0" : "#f1e9dd";
      c.lineWidth = 26 + R() * 44;
      const x = R() * W, y = R() * H * (1 - edge) + (R() < 0.3 ? R() * H * edge * 0.9 : 0);
      c.beginPath();
      c.moveTo(x - 150 * R(), y + 30);
      c.lineTo(x + 150 * R(), y - 30);
      c.stroke();
    }
    c.fillStyle = "#fdf9f0";
    c.fillRect(0, 0, W, H * (1 - edge) * 0.93);
    for (let i = 0; i < 120; i++) {
      c.strokeStyle = `rgba(120,110,130,${0.1 + R() * 0.16})`;
      c.lineWidth = 2 + R() * 3;
      const x = R() * W, y = R() * H * (1 - edge);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (R() - 0.5) * 260, y + (R() - 0.5) * 60);
      c.stroke();
    }
  });
  const m = new T2.Mesh(new T2.PlaneGeometry(w, d), new T2.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 1, emissive: "#fff6e6", emissiveIntensity: 0.25, emissiveMap: t }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}
export {
  crumbs,
  eraser,
  paper
};
