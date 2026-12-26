import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";

export const ROOM = { wall: "#ffd34f", floor: "#6fd3c3", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };

// A clean, simple room: wall, floor, skirting board, and optionally a window and a round rug.
export type Colors = typeof ROOM;
export const PEACH: Colors = { wall: "#ffb088", floor: "#7f9cf5", board: "#fff6e3", sky: "#8fdcff", rug: "#ffe08a" };
export const SKY: Colors = { wall: "#79cdfb", floor: "#c6a4f5", board: "#fff6e3", sky: "#fff0a8", rug: "#ff8fb0" };
export const VIOLET: Colors = { wall: "#b79bff", floor: "#ffd45e", board: "#fff6e3", sky: "#ffb3c7", rug: "#ff7f6b" };

export const room = ({ window: win = false, rug = false, wallZ = -1.5, round = false, colors: ROOM_ = ROOM }: { window?: boolean; rug?: boolean; wallZ?: number; round?: boolean; colors?: Colors } = {}) => {
  const g = new THREE.Group();
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, line = 0) => {
    const m = part(new THREE.BoxGeometry(w, h, d), c, { line });
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(40, 16, 0.2, ROOM_.wall, 0, 6, wallZ - 0.1).castShadow = false;
  box(40, 0.2, 30, ROOM_.floor, 0, -0.1, wallZ + 15).castShadow = false;
  box(40, 0.3, 0.08, ROOM_.board, 0, 0.15, wallZ + 0.04);
  for (const y of [0.012, 0.3]) {
    const l = inkMesh(new THREE.BoxGeometry(40, 0.022, 0.02));
    l.position.set(0, y, wallZ + 0.085);
    g.add(l);
  }
  if (win) {
    const w = new THREE.Group();
    w.position.set(1.12, 4.2, wallZ + 0.02);
    const add = (sx: number, sy: number, c: string, x: number, y: number, z: number, line = 0) => {
      const m = part(new THREE.BoxGeometry(sx, sy, 0.08), c, { line });
      m.position.set(x, y, z);
      w.add(m);
    };
    add(1.5, 1.9, ROOM_.board, 0, 0, 0);
    const rim = inkMesh(new THREE.BoxGeometry(1.56, 1.96, 0.05));
    w.add(rim);
    for (const x of [-0.345, 0.345]) for (const y of [-0.44, 0.44]) {
      const r = inkMesh(new THREE.BoxGeometry(0.61, 0.8, 0.09));
      r.position.set(x, y, 0.0);
      w.add(r);
      add(0.57, 0.76, ROOM_.sky, x, y, 0.02);
    }
    add(1.75, 0.14, ROOM_.board, 0, -1.02, 0.08, 4);
    g.add(w);
  }
  if (round) {
    const w = new THREE.Group();
    w.position.set(-0.95, 4.1, wallZ + 0.02);
    // Flat layers, each a little in front of the last: ink, frame, ink, sky, then the bars.
    const layer = (geo: THREE.BufferGeometry, c: string | null, z: number) => {
      const m = c ? part(geo, c, { line: 0, cast: false }) : inkMesh(geo);
      m.position.z = z;
      w.add(m);
    };
    [[0.975, null], [0.95, ROOM_.board], [0.765, null], [0.74, ROOM_.sky]].forEach(([r, c], i) => layer(new THREE.CircleGeometry(r as number, 90), c as string | null, 0.02 + i * 0.015));
    for (const [z, grow, c] of [[0.08, 0.045, null], [0.095, 0, ROOM_.board]] as const)
      for (const [sx, sy] of [[0.09 + grow, 1.48], [1.48, 0.09 + grow]]) layer(new THREE.PlaneGeometry(sx, sy), c, z);
    g.add(w);
  }
  if (rug) {
    const a = part(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 80), ROOM_.rug, { line: 5 });
    a.position.set(0, 0.02, 0.35);
    const c = part(new THREE.CylinderGeometry(1.4, 1.4, 0.01, 80), ROOM_.board, { line: 0 });
    c.position.set(0, 0.045, 0.35);
    const d = part(new THREE.CylinderGeometry(1.25, 1.25, 0.01, 80), ROOM_.rug, { line: 0 });
    d.position.set(0, 0.051, 0.35);
    g.add(a, c, d);
  }
  return g;
};
