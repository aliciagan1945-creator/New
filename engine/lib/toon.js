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

// Inverted-hull outline with constant world thickness (normal extrusion in shader)
const outlineCache = new Map();
export function outlineMat(width = 0.02, color = INK) {
  const k = width + '_' + color;
  if (outlineCache.has(k)) return outlineCache.get(k);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = { value: width };
    s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position;
       vec3 wn = normalize(mat3(modelMatrix) * normal);
       vec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
       transformed += normal * uW / sc;`);
  };
  outlineCache.set(k, m); return m;
}
export function inked(geo, mat, width = 0.02, color = INK) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  const o = new THREE.Mesh(geo, outlineMat(width * 0.72, color));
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
