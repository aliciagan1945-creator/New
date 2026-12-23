// Toon kit: materials, ink outlines, primitives. three r160.
import * as THREE from 'three';

const grad = (() => {
  // 3-band toon ramp: shadow / mid / lit  (matches the reference's soft cel bands)
  const d = new Uint8Array([105, 105, 105, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

export const INK = 0x1a1420;
export function toon(color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
}
export function flat(color, extra = {}) { return new THREE.MeshBasicMaterial({ color, ...extra }); }

// Inverted-hull outline with constant SCREEN thickness: INK_PX pixels on the 1080x1920 frame at any distance
// or lens (measured in ../style.md: body and prop outlines stay about 4.9 px from close-up to wide shot).
// `width` keeps its old world-size meaning only as a hint: 0.012 and up = full line, smaller = finer detail line.
export const INK_PX = 4.9, INK_PX_MIN = 3, FRAME_H = 1920;
export const inkPx = (width) => Math.max(INK_PX_MIN, INK_PX * Math.min(1, width / 0.012));
// Hull direction per vertex: hard-edged shapes (boxes, extrusions, cylinder caps) have several normals at one corner,
// which would tear the hull open. Give every vertex at a corner the same mitred direction so the line stays closed.
export function hull(geo) {
  if (geo.attributes.aHull) return geo;
  const p = geo.attributes.position, n = geo.attributes.normal, at = new Map(), key = [];
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); key.push(k);
    const v = new THREE.Vector3().fromBufferAttribute(n, i), L = at.get(k) || at.set(k, []).get(k);
    if (!L.some(o => o.dot(v) > 0.98)) L.push(v);
  }
  const dir = new Map();
  for (const [k, L] of at) {
    const m = L.reduce((a, v) => a.add(v), new THREE.Vector3()).normalize();
    const c = Math.min(...L.map(v => v.dot(m)));
    dir.set(k, m.lengthSq() < 0.5 ? L[0] : m.multiplyScalar(Math.min(1.8, 1 / Math.max(0.2, c))));
  }
  const a = new Float32Array(p.count * 3); key.forEach((k, i) => dir.get(k).toArray(a, i * 3));
  geo.setAttribute('aHull', new THREE.BufferAttribute(a, 3)); return geo;
}
const outlineCache = new Map();
export function outlineMat(width = 0.02, color = INK) {
  const px = inkPx(width), k = px + '_' + color;
  if (outlineCache.has(k)) return outlineCache.get(k);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPx = { value: px / FRAME_H };
    s.vertexShader = 'uniform float uPx;\nattribute vec3 aHull;\n' + s.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position;
       vec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
       float inkDepth = max(0.01, -(modelViewMatrix * vec4(position, 1.0)).z);
       float inkW = uPx * 2.0 * inkDepth / projectionMatrix[1][1];   // world size of uPx frame-heights at this depth
       transformed += aHull * inkW / sc;`);
  };
  outlineCache.set(k, m); return m;
}
export function inked(geo, mat, width = 0.02, color = INK) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  const o = new THREE.Mesh(hull(geo), outlineMat(width, color));
  g.add(m, o); g.userData.mesh = m; return g;
}
export function tube(points, radius, color = INK, seg = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, radius, 8, false);
  const m = new THREE.Mesh(geo, flat(color));
  // round caps
  const capG = new THREE.SphereGeometry(radius, 8, 6);
  const c1 = new THREE.Mesh(capG, m.material); c1.position.copy(curve.getPoint(0));
  const c2 = new THREE.Mesh(capG, m.material); c2.position.copy(curve.getPoint(1));
  const g = new THREE.Group(); g.add(m, c1, c2); return g;
}
// Tapered ink stroke (thick middle, thin ends) — eyebrows, lid creases
export function stroke(points, rMax, color = INK, seg = 32) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, seg, rMax, 8, false);
  const pos = geo.attributes.position; const n = 9;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, w = 0.35 + 0.65 * Math.sin(Math.PI * t);
    const c = curve.getPoint(t);
    for (let j = 0; j < n; j++) {
      const k = i * n + j; const v = new THREE.Vector3().fromBufferAttribute(pos, k);
      v.sub(c).multiplyScalar(w).add(c); pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return new THREE.Mesh(geo, flat(color));
}
export function blob(r, color, sx = 1, sy = 1, sz = 1, w = 0.02, ink = INK) {
  const g = inked(new THREE.SphereGeometry(r, 32, 20), toon(color), w, ink);
  g.scale.set(sx, sy, sz); return g;
}
export function capsule(r, len, color, w = 0.02) {
  return inked(new THREE.CapsuleGeometry(r, len, 8, 20), toon(color), w);
}
export const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
