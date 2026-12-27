import * as THREE from "three";

// Natural movement. Everything is worked out from the frame number, so any frame can be drawn on its own.
const { clamp, smoothstep, lerp } = THREE.MathUtils;
export type Track = (f: number) => number;

const hash = (i: number, seed: number) => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};
// Slow drift without a rhythm, between -1 and 1. Nobody sits perfectly still, and nobody sways like a clock.
export const drift = (f: number, frames: number, seed: number) => {
  const t = f / frames;
  const i = Math.floor(t);
  const k = t - i;
  return lerp(hash(i, seed), hash(i + 1, seed), k * k * k * (k * (k * 6 - 15) + 10));
};

// Values at certain frames, with a soft way between them.
export const keys = (...k: [number, number][]): Track => (f) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], smoothstep(f, k[i - 1][0], k[i][0]));
  return k[k.length - 1][1];
};

// A weight on a spring that chases the target: it starts late, goes a little too far, and settles.
// hz: how quickly. soft: 1 = no overshoot, 0.4 = loose.
export const spring = (target: Track, f: number, hz = 2.2, soft = 0.55) => {
  const w = (2 * Math.PI * hz) / 30;
  const wd = w * Math.sqrt(1 - Math.min(0.999, soft) ** 2);
  const n = Math.min(80, Math.ceil(4.5 / (soft * w)));
  let sum = 0;
  let all = 0;
  for (let k = 0; k <= n; k++) {
    const h = Math.exp(-soft * w * (k + 0.5)) * Math.sin(wd * (k + 0.5));
    sum += h * target(f - k);
    all += h;
  }
  return sum / all;
};
export const speed = (t: Track, f: number) => t(f) - t(f - 1);

// Eyelids: closes in two frames, opens in five, at uneven moments (3 to 4 seconds apart).
export const blink = (f: number, seed = 0) => {
  const i = Math.floor(f / 104);
  for (const j of [i - 1, i]) {
    const n = f - (j * 104 + 40 + 24 * hash(j, seed + 3));
    if (n >= 0 && n < 9) return n < 2 ? n / 2 : n < 3 ? 1 : 1 - smoothstep(n, 3, 9);
  }
  return 0;
};

// Bends solid models like rubber. "warp" moves one point, given in the space of the root.
export class Soft {
  private items: { attr: THREE.BufferAttribute; rest: Float32Array; m: THREE.Matrix4; inv: THREE.Matrix4 }[] = [];
  constructor(root: THREE.Object3D, parts: THREE.Object3D[] = [root]) {
    root.updateMatrixWorld(true);
    const back = root.matrixWorld.clone().invert();
    const seen = new Set<THREE.BufferGeometry>();
    for (const p of parts)
      p.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || seen.has(o.geometry)) return;
        seen.add(o.geometry);
        const attr = o.geometry.attributes.position as THREE.BufferAttribute;
        const m = back.clone().multiply(o.matrixWorld);
        this.items.push({ attr, rest: Float32Array.from(attr.array), m, inv: m.clone().invert() });
        o.frustumCulled = false;
      });
  }
  bend(warp: (v: THREE.Vector3) => void) {
    const v = new THREE.Vector3();
    for (const { attr, rest, m, inv } of this.items) {
      for (let i = 0; i < attr.count; i++) {
        v.set(rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]).applyMatrix4(m);
        warp(v);
        v.applyMatrix4(inv);
        attr.setXYZ(i, v.x, v.y, v.z);
      }
      attr.needsUpdate = true;
    }
  }
}
export const near = (v: number, a: number, b: number) => clamp(smoothstep(v, Math.min(a, b), Math.max(a, b)) * (a < b ? 1 : -1) + (a < b ? 0 : 1), 0, 1);
