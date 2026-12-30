// Shared helpers: seeded random, painted canvas textures, materials, simple mesh builders, ink outlines.
import * as THREE from './three.module.min.js';
export { THREE };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// smooth curve through [t, v] keys (measured camera keys use this)
export function curve(k, t) {
  if (t <= k[0][0]) return k[0][1]; const n = k.length; if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (k[i + 1][0] < t) i++;
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], h = t1 - t0, u = (t - t0) / h;
  const sl = j => (j <= 0 || j >= n - 1) ? 0 : (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0]);
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * sl(i) + (3 * u2 - 2 * u3) * v1 + (u3 - u2) * h * sl(i + 1);
}
export function canvas(w, h, fn, { srgb = true, rep = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
// soft brushy mottling: blotches of light and dark over a base colour
export function mottle(g, w, h, seed, n, r0, r1, a) {
  const R = rng(seed); for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, r = lerp(r0, r1, R()), d = R() < .5, al = a * R();
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue;
      const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, d ? `rgba(0,0,0,${al})` : `rgba(255,255,255,${al})`); q.addColorStop(1, d ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,0)');
      g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
}
const mk = (seed, base, n, r0, r1, a, extra) => canvas(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); mottle(g, w, h, seed, n, r0, r1, a); extra && extra(g, w, h); }, { rep: [1, 1] });
export const TX = {
  stucco: mk(1, '#ececec', 900, 6, 60, .10),
  bump: canvas(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); mottle(g, w, h, 2, 2600, 3, 16, .5); }, { srgb: false, rep: [1.5, 1.5] }),
  road: mk(3, '#ebe8e4', 1400, 4, 70, .075, (g, w, h) => { const R = rng(9); g.strokeStyle = 'rgba(40,36,34,.35)'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + R() * 1.5; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (R() - .5) * 60; y += (R() - .3) * 46; g.lineTo(x, y); } g.stroke(); } }),
  roof: canvas(512, 512, (g, w, h) => { const R = rng(4); g.fillStyle = '#6b3626'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const X = (x - (y % 2) * .5) * 64, Y = y * 64, l = 26 + R() * 16; g.fillStyle = `hsl(${12 + R() * 10},${42 + R() * 14}%,${l}%)`; g.beginPath(); g.roundRect(X + 2, Y - 8, 60, 70, 22); g.fill(); g.fillStyle = 'rgba(20,6,0,.35)'; g.fillRect(X, Y + 58, 64, 6); } }, { rep: [2, 1.5] }),
  wood: canvas(256, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#e8e0d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.strokeStyle = R() < .6 ? `rgba(30,12,0,${.18 * R()})` : `rgba(255,240,220,${.25 * R()})`; g.lineWidth = 1 + R() * 5; const x = R() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 9 * R(), h * .3, x - 9 * R(), h * .6, x + 6 * R(), h); g.stroke(); } }, { rep: [1, 1] }),
  weave: canvas(256, 256, (g, w, h) => { g.fillStyle = '#7d5a20'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = g.createLinearGradient(x * 16, 0, x * 16 + 16, 0); q.addColorStop(0, '#b98a35'); q.addColorStop(.45, (x + y) % 2 ? '#f0cc78' : '#dcae54'); q.addColorStop(1, '#a0752a'); g.fillStyle = q; g.beginPath(); g.roundRect(x * 16 + 1, y * 16 + ((x % 2) ? 2 : 0), 13, 13, 4); g.fill(); } }, { rep: [2.2, 1.6] }),
  leaf: mk(6, '#e4e8d8', 500, 6, 40, .22),
};
const cache = new Map();
export function mat(color, o = {}) {
  const { tex, rough = .86, bump = 0, metal = 0, side, key = '' } = o, id = [color, tex, rough, bump, metal, side, key].join();
  if (!cache.has(id)) cache.set(id, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map: tex ? TX[tex] : null, bumpMap: bump ? TX.bump : null, bumpScale: bump, side: side ?? THREE.FrontSide }));
  return cache.get(id);
}
export const wall = c => mat(c, { tex: 'stucco', bump: 1.1 });
export const wood = c => mat(c, { tex: 'wood' });
export const texMat = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: .85, ...o });
const G = {}; const geo = (k, f) => G[k] ??= f();
// without a position the mesh keeps the one it has (limb() places itself)
export const add = (p, m, x, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (x !== undefined) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); } p && p.add(m); return m; };
const M = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
export const mesh = M;
export const box = (w, h, d, m) => { const o = M(geo('b', () => new THREE.BoxGeometry(1, 1, 1)), m); o.scale.set(w, h, d); return o; };
export const cyl = (r, h, m, r2 = r, n = 18) => { const k = (r2 / r).toFixed(2); const o = M(geo('c' + k + n, () => new THREE.CylinderGeometry(+k, 1, 1, n)), m); o.scale.set(r, h, r); return o; };
export const ball = (r, m, sy = 1, sz = 1) => { const o = M(geo('s', () => new THREE.SphereGeometry(1, 28, 20)), m); o.scale.set(r, r * sy, r * sz); return o; };
export const torus = (R, r, m, arc = Math.PI * 2, n = 40) => M(new THREE.TorusGeometry(R, r, 12, n, arc), m);
export const tube = (pts, r, m, n = 30) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 10), m);
export function limb(a, b, r, m) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = cyl(r, d.length(), m); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; }
export const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p && p.add(g); return g; };
// ink outline: back-face hull pushed out by a near constant number of pixels
const inkMats = {};
export function ink(px = 2.4, col = '#1c120d') {
  const k = px + col; if (inkMats[k]) return inkMats[k];
  return inkMats[k] = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { px: { value: px }, c: { value: new THREE.Color(col) }, fogC: INK.fogC, fogD: INK.fogD, res: INK.res },
    vertexShader: `uniform float px; uniform vec2 res; varying float vz; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vz=-p.z; vec4 q=projectionMatrix*p; vec3 n=normalize(normalMatrix*normal); vec2 d=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5); float k=px*clamp(9./vz,.35,1.5); q.xy+=d*k*2./res*q.w; q.z+=.0004*q.w; gl_Position=q; }`,
    fragmentShader: `uniform vec3 c,fogC; uniform float fogD; varying float vz; void main(){ gl_FragColor=vec4(mix(fogC,c,exp(-fogD*fogD*vz*vz)),1.); }` });
}
export const INK = { fogC: { value: new THREE.Color('#ece2cb') }, fogD: { value: .02 }, res: { value: new THREE.Vector2(720, 1280) } };
export function outline(root, px, col) { const L = []; root.traverse(o => { if (o.isMesh && !o.userData.noInk) L.push(o); }); for (const o of L) { const h = new THREE.Mesh(o.geometry, ink(px, col)); h.userData.noInk = true; o.add(h); } return root; }
