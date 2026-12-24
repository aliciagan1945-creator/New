import * as THREE from 'three';
THREE.ColorManagement.enabled = false; // everything is authored in display space
export const W = 1080, H = 1920, FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sine = u => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
export const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
export const easeIn = u => Math.pow(clamp(u), 2);
export const backOut = (u, c = 1.7) => { u = clamp(u); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const bump = (t, a, b, r = 0.2) => Math.min(sine((t - a) / r), sine((b - t) / r));
export const rng = seed => { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let r = Math.imul(s ^ s >>> 15, 1 | s); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
export const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v) * 255)).join(',')},${a})`;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function tex(c, wrap = false) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
