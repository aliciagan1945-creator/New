// "The Luckiest Deliveryman Alive" — 5 sets (hook pileup, security gate, soap-slide lobby, hallway 4B, curb).
// Every set is real 3D toon geometry with ink outlines; layer 1 = background (gets depth-of-field blur).
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { toon, flat, inked, blob, capsule, tube, INK } from './toon.js';
import { makeHero, setFace, pose, makeBox, PAL } from './hero.js';

// ---------- shared helpers ----------
let seed = 99; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BG = (o) => { o.traverse(c => c.layers.set(1)); return o; };
function base(fov, sun = 0xffe2b8, sunPos = [-3, 6, 4], hemiTop = 0xfff1dd, hemiBot = 0x8a6fb0) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.05, 400);
  const hemi = new THREE.HemisphereLight(hemiTop, hemiBot, 1.25); hemi.layers.enableAll(); scene.add(hemi);
  const key = new THREE.DirectionalLight(sun, 2.3); key.position.set(...sunPos); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  key.shadow.bias = -0.0005; key.layers.enableAll(); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc9e8, 0.8); rim.position.set(3, 2, -4); rim.layers.enableAll(); scene.add(rim);
  return { scene, camera, key, hemi };
}
function sky(top, mid, bot) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(bot) } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b,c; varying vec3 p; void main(){ float h=p.y; vec3 col = h>0.05? mix(b,a,smoothstep(0.05,0.6,h)) : mix(c,b,smoothstep(-0.3,0.05,h)); gl_FragColor=vec4(col,1.); }' });
  return BG(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), m));
}
function puff(n, r, color, ink, spread = 1, w = 0.04) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = blob(r * (0.55 + R() * 0.6), color, 1, 0.9, 1, w, ink);
    b.position.set((R() - 0.5) * 2 * r * spread, (R() - 0.3) * r * spread, (R() - 0.5) * r * spread); g.add(b); }
  return g;
}
const rbox = (w, h, d, color, r = 0.04, ink = 0.02) => inked(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), toon(color), ink);
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function sign(text, w, h, { bg = '#ffffff', fg = '#1a1420', font = 'Anton', border = '#1a1420', size = 0.62 } = {}) {
  const tex = canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, H * 0.06); g.strokeRect(0, 0, W, H); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = text.split('\n'); const fs = Math.min(H * size / lines.length, W * 0.9 / Math.max(...lines.map(l => l.length)) * 1.7);
    g.font = `${fs}px ${font}`; lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.05));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: tex }));
}
const glow = (color, r, opacity = 0.55) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));

// ---------- props ----------
function car(color, opts = {}) {
  const g = new THREE.Group();
  const body = rbox(3.4, 0.8, 1.6, color, 0.25, 0.03); body.position.y = 0.65; g.add(body);
  const cab = rbox(1.9, 0.75, 1.45, color, 0.28, 0.03); cab.position.set(-0.15, 1.35, 0); g.add(cab);
  for (const s of [-1, 1]) {                     // windows
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.5), toon(0x9fd6ee)); win.position.set(-0.15, 1.38, s * 0.731); win.rotation.y = s > 0 ? 0 : Math.PI; g.add(win);
  }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.52), toon(0xb9e4f5)); ws.position.set(0.81, 1.36, 0); ws.rotation.y = Math.PI / 2; g.add(ws);
  for (const [x, z] of [[-1.1, 0.72], [1.1, 0.72], [-1.1, -0.72], [1.1, -0.72]]) {
    const w = inked(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 22), toon(0x2b2b33), 0.02); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w);
    const hub = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), toon(0xd8d8de)); hub.position.set(x, 0.36, z + Math.sign(z) * 0.155); hub.rotation.y = z > 0 ? 0 : Math.PI; g.add(hub);
  }
  for (const s of [-1, 1]) { const hl = blob(0.11, 0xfff2b0, 1, 0.8, 0.5, 0.012); hl.position.set(1.7, 0.75, s * 0.5); g.add(hl); }
  if (opts.siren) {
    const bar = rbox(0.9, 0.14, 0.4, 0x2b2b33, 0.05, 0.015); bar.position.set(-0.15, 1.8, 0); g.add(bar);
    const red = blob(0.14, 0xff3b3b, 1.4, 0.8, 1, 0.012); red.position.set(-0.4, 1.9, 0); g.add(red);
    const blue = blob(0.14, 0x3b7bff, 1.4, 0.8, 1, 0.012); blue.position.set(0.1, 1.9, 0); g.add(blue);
    const gr = glow(0xff4040, 0.55, 0.35); gr.position.copy(red.position); g.add(gr);
    const gb = glow(0x4080ff, 0.55, 0.35); gb.position.copy(blue.position); g.add(gb);
  }
  if (opts.stripe) { for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.14), flat(opts.stripe)); st.position.set(0, 0.62, s * 0.805); st.rotation.y = s > 0 ? 0 : Math.PI; g.add(st); } }
  return g;
}
function cone() {
  const g = new THREE.Group();
  g.add(inked(new THREE.ConeGeometry(0.22, 0.62, 24), toon(0xff7a1f), 0.018));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.15, 0.1, 24, 1, true), toon(0xffffff)); band.position.y = -0.02; g.add(band);
  const foot = rbox(0.5, 0.06, 0.5, 0xff7a1f, 0.02, 0.014); foot.position.y = -0.33; g.add(foot);
  return g;
}
function building(w, h, color, winColor = 0x8ec9e6, seedOff = 0) {
  const tex = canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#' + new THREE.Color(color).getHexString(); g.fillRect(0, 0, W, H);
    for (let y = 30; y < H - 60; y += 70) for (let x = 24; x < W - 30; x += 58) {
      g.fillStyle = '#1a1420'; g.fillRect(x - 3, y - 3, 40, 52);
      g.fillStyle = (R() < 0.25) ? '#ffe6a3' : '#' + new THREE.Color(winColor).getHexString(); g.fillRect(x, y, 34, 46);
    }
  });
  const b = inked(new THREE.BoxGeometry(w, h, 2), new THREE.MeshToonMaterial({ map: tex }), 0.03); return b;
}
function drone() {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.18, 0.5, 0xe8e8ee, 0.06, 0.015));
  const cam = blob(0.08, 0x22222a, 1, 1, 1, 0.01); cam.position.set(0, -0.12, 0.2); g.add(cam);
  for (const [x, z] of [[0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]]) {
    const arm = inked(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), toon(0x3a3a44), 0.01); arm.rotation.z = Math.PI / 2; arm.rotation.y = Math.atan2(z, x) * -1; arm.position.set(x / 2, 0, z / 2); g.add(arm);
    const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.01, 24), new THREE.MeshBasicMaterial({ color: 0xbfc6d6, transparent: true, opacity: 0.55 })); rot.position.set(x, 0.1, z); g.add(rot);
  }
  return g;
}
function pigeon() {
  const g = new THREE.Group();
  const body = blob(0.22, 0x8a93a8, 1.35, 0.9, 0.85, 0.014); g.add(body);
  const neck = blob(0.12, 0x6d7a9a, 1, 1.1, 1, 0.012); neck.position.set(0.2, 0.15, 0); g.add(neck);
  const sheen = blob(0.1, 0x5aa58a, 1, 0.6, 1.05, 0.0); sheen.position.set(0.21, 0.12, 0); g.add(sheen);
  const head = blob(0.1, 0x7d87a0, 1, 1, 1, 0.012); head.position.set(0.3, 0.28, 0); g.add(head);
  const beak = inked(new THREE.ConeGeometry(0.03, 0.09, 10), toon(0xe9a23b), 0.008); beak.rotation.z = -Math.PI / 2; beak.position.set(0.42, 0.27, 0); g.add(beak);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), flat(0xff8a2a)); eye.position.set(0.34, 0.31, s * 0.085); eye.rotation.y = s * 1.2; g.add(eye);
    const pup = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), flat(0x111111)); pup.position.set(0.345, 0.31, s * 0.088); pup.rotation.y = s * 1.2; g.add(pup);
    const wing = blob(0.18, 0x9aa3b8, 1.3, 0.55, 0.4, 0.012); wing.position.set(-0.05, 0.03, s * 0.15); g.add(wing);
    const leg = inked(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), toon(0xe06a6a), 0.006); leg.position.set(0.02, -0.24, s * 0.06); g.add(leg);
  }
  const tail = blob(0.12, 0x6a7388, 1.5, 0.35, 0.8, 0.012); tail.position.set(-0.32, 0.02, 0); g.add(tail);
  return g;
}
function labelBox(h, text, { bg = '#ffffff', fg = '#1a1420', barcode = true, stamp = null } = {}) {
  const box = h.userData.box; if (!box) return;
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), toon(0xffffff, { map: canvasTex(420, 280, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = '#1a1420'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    g.fillStyle = fg; g.font = '44px Anton'; g.textAlign = 'left'; g.fillText(text, 22, 64);
    if (barcode) for (let x = 22; x < W - 22; x += 6) { const bw = 2 + Math.floor(R() * 4); g.fillRect(x, 110, bw, 120); }
  }) }));
  lab.position.set(-0.22, 0.0, 0.252); box.add(lab);
  if (stamp) {
    const st = sign(stamp, 0.7, 0.22, { bg: 'rgba(0,0,0,0)', fg: '#d8262c', border: '#d8262c' });
    st.material.transparent = true; st.position.set(0.12, 0.02, 0.256); st.rotation.z = -0.12; box.add(st);
  }
}
function wind(n, spread, color = 0xffffff) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const y = (R() - 0.5) * spread, z = (R() - 0.5) * spread * 0.5, x0 = (R() - 0.5) * spread;
    const t = tube([[x0, y, z], [x0 + 0.5, y + 0.12, z], [x0 + 1.0, y - 0.05, z], [x0 + 1.3, y + 0.15, z]], 0.012, color);
    t.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.75; } }); g.add(t);
  }
  return g;
}
function asphaltTex() {
  return canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = '#4b4f63'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 300; i++) { g.fillStyle = R() < 0.5 ? '#454a5c' : '#53586c'; g.fillRect(R() * W, R() * H, 3 + R() * 8, 3 + R() * 8); }
    g.fillStyle = '#f2e6b0'; for (let y = 0; y < H; y += 96) g.fillRect(W / 2 - 7, y, 14, 56);
    g.fillStyle = '#f4f4ee'; for (let x = 40; x < W - 40; x += 52) g.fillRect(x, H - 110, 30, 90);   // crosswalk
  });
}
// extra props for the 60 s cut

function robotVac() {
  const g = new THREE.Group();
  g.add(inked(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 32), toon(0x34363f), 0.014));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.012, 32), toon(0x4a4d5a)); top.position.y = 0.056; g.add(top);
  const btn = blob(0.04, 0x58c8ff, 1, 0.4, 1, 0.006); btn.position.set(0, 0.07, 0.08); g.add(btn);
  const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.05, 32, 1, true, -0.9, 1.8), toon(0xb0b4c0)); g.add(bump);
  return g;
}
function sodaMachine() {
  const g = new THREE.Group();
  g.add(rbox(1.0, 2.0, 0.8, 0xd8262c, 0.06, 0.025));
  const pane = sign('SODA', 0.7, 0.36, { bg: '#ffffff', fg: '#d8262c', border: null }); pane.position.set(-0.05, 0.7, 0.402); g.add(pane);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), toon(0x9fd6ee)); win.position.set(-0.08, 0.0, 0.402); g.add(win);
  const cols = [0xffd23a, 0x5dc06a, 0x3b7bff, 0xff8a2a];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const can = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), toon(cols[(r + c) % 4])); can.rotation.x = Math.PI / 2; can.position.set(-0.3 + c * 0.15, 0.25 - r * 0.25, 0.42); g.add(can); }
  const slot = rbox(0.6, 0.18, 0.06, 0x1a1420, 0.02, 0.01); slot.position.set(-0.05, -0.75, 0.4); g.add(slot);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), flat(0xeeeeee)); b.position.set(0.38, 0.3 - i * 0.12, 0.403); g.add(b); }
  return g;
}
function cart() {
  const g = new THREE.Group();
  g.add(rbox(1.3, 0.1, 0.75, 0xff8a2a, 0.03, 0.016));
  const handle = tube([[-0.62, 0.05, -0.3], [-0.68, 0.95, -0.3], [-0.68, 0.95, 0.3], [-0.62, 0.05, 0.3]], 0.035, 0x3a3f4c); g.add(handle);
  for (const [x, z] of [[-0.5, 0.3], [0.5, 0.3], [-0.5, -0.3], [0.5, -0.3]]) {
    const w = inked(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), toon(0x2b2b33), 0.012); w.rotation.x = Math.PI / 2; w.position.set(x, -0.14, z); g.add(w);
  }
  const bx = rbox(0.5, 0.4, 0.45, 0xc89c62, 0.03, 0.014); bx.position.set(0.25, 0.26, 0); bx.rotation.y = 0.2; g.add(bx);
  const bx2 = rbox(0.35, 0.3, 0.35, 0xb98a52, 0.03, 0.014); bx2.position.set(0.2, 0.62, 0.05); bx2.rotation.y = -0.3; g.add(bx2);
  return g;
}
const hero = (outfitOpts = {}) => { const h = makeHero(outfitOpts); return h; };

// =====================================================================
export const SETS = {
  // HOOK — pileup: standing calm in a multi-car pileup, cars flying overhead, cone dropping onto his cap
  pileup: { build() {
    seed = 11;
    const { scene, camera } = base(42, 0xffd9a8, [-4, 7, 3]);
    scene.add(sky(0x6f86d6, 0xf4c59a, 0xffd9a0));
    const tex = asphaltTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 6);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(30, 60), toon(0xffffff, { map: tex })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
    // sidewalks + buildings (background)
    for (const s of [-1, 1]) { const sw = rbox(4, 0.25, 60, 0xd9cdb8, 0.05, 0.02); sw.position.set(s * 8, 0.12, 0); scene.add(sw); }
    [[-9, -14, 5, 10, 0xe8b47a], [-3, -18, 6, 14, 0xd9786a], [4, -16, 5, 11, 0x7fbfb0], [10, -13, 5, 9, 0xf0d48a], [-11, -6, 4, 8, 0x9aa7d8], [11, -6, 4, 10, 0xe39b8a]]
      .forEach(([x, z, w, hh, c]) => { const b = BG(building(w, hh, c)); b.position.set(x, hh / 2, z); scene.add(b); });
    // crashed cars around him
    const c1 = car(0xe2483a); c1.position.set(-2.6, 0, -2.2); c1.rotation.set(0, 0.7, 0.08); scene.add(c1);
    const c2 = car(0x3fa7d6); c2.position.set(2.8, 0.2, -3.5); c2.rotation.set(0.25, -0.5, Math.PI * 0.92); scene.add(c2);   // upside down
    const c3 = BG(car(0xf2c14e)); c3.position.set(0.5, 0, -9); c3.rotation.y = 1.4; scene.add(c3);
    // car flying overhead
    const fly = car(0x6cc04a); fly.scale.setScalar(0.75); fly.position.set(0.9, 3.55, -2.0); fly.rotation.set(0.35, 0.5, -0.4); scene.add(fly);
    // smoke + dust puffs
    const sm1 = puff(7, 0.8, 0xb9aec9, 0x6d6280, 1.2); sm1.position.set(2.8, 1.6, -3.8); scene.add(sm1);
    const sm2 = puff(5, 0.6, 0xe8dccf, 0x9a8b7a, 1.2); sm2.position.set(-2.2, 0.6, -1.4); scene.add(sm2);
    const ex = puff(6, 0.5, 0xffb347, 0xc2501e, 1); ex.position.set(2.2, 0.9, -2.8); scene.add(ex);
    // hero, center, unbothered; cone falling onto his cap
    const h = hero(); scene.add(h); h.rotation.y = 0.1;
    setFace(h, { lid: 0.5, gx: 0.45, gy: 0.2 });
    pose(h, { head: [-0.12, 0.08, 0] });
    labelBox(h, 'PRIORITY');
    const k = cone(); k.position.set(0.1, 2.55, 0.05); k.rotation.set(0.25, 0, -0.3); scene.add(k);
    // motion lines under the cone
    const ml = wind(3, 0.4); ml.rotation.z = Math.PI / 2; ml.position.set(0.1, 2.9, 0.1); ml.scale.setScalar(0.5); scene.add(ml);
    camera.position.set(0.6, 0.9, 5.6); camera.lookAt(0.15, 2.0, 0);
    return { P: { fly, c1, c2, c3, k, ml, sm1, sm2, ex }, scene, camera, h, caption: 'LUCKIEST', capColor: '#7bea5a', bgBlur: 4, grade: 'rgba(255,185,120,0.32)' };
  } },

  // SET 1 — security gate: van rams the gate off its hinges, wind slaps his label onto the scanner (green light)
  gate: { build() {
    seed = 21;
    const { scene, camera } = base(38, 0xfff0d6, [3, 7, 5]);
    scene.add(sky(0x7fb6ea, 0xcfe6f2, 0xeef3e6));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon(0xb7b2a6)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.2), flat(0xf2e6b0)); lot.rotation.x = -Math.PI / 2; lot.position.set(0, 0.01, 1.5); scene.add(lot);
    // fence + pillars (background), warehouse
    const wh = BG(building(14, 6, 0xc9d2dc, 0x6d8aa8)); wh.position.set(0, 3, -12); scene.add(wh);
    const whs = BG(sign('LOADING DOCK', 5, 0.8, { bg: '#2f4f7a', fg: '#ffffff', border: null })); whs.position.set(0, 5.2, -10.98); scene.add(whs);
    for (const x of [-2.0, 2.0]) { const p = rbox(0.6, 2.6, 0.6, 0x9b9a96, 0.05, 0.02); p.position.set(x, 1.3, -2.5); scene.add(p);
      const lamp = blob(0.12, 0xffd23a, 1, 1, 1, 0.01); lamp.position.set(x, 2.7, -2.5); scene.add(lamp); }
    for (let x = -12; x <= 12; x += 0.5) { if (Math.abs(x) < 3) continue; const bar = BG(inked(new THREE.CylinderGeometry(0.03, 0.03, 2, 6), toon(0x5a6070), 0.01)); bar.position.set(x, 1, -2.6); scene.add(bar); }
    // the gate, blown off its hinges mid-air
    const gate = new THREE.Group();
    const frame = rbox(4.6, 0.12, 0.12, 0xf2c14e, 0.03, 0.015); frame.position.y = 1.9; gate.add(frame);
    const frame2 = frame.clone(); frame2.position.y = 0.2; gate.add(frame2);
    for (let x = -2.2; x <= 2.21; x += 0.4) { const b = inked(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 8), toon(0x5a6070), 0.012); b.position.set(x, 1.05, 0); gate.add(b); }
    const stripe = sign('NO ENTRY', 1.6, 0.4, { bg: '#d8262c', fg: '#ffffff', border: '#1a1420' }); stripe.position.set(0, 1.1, 0.07); gate.add(stripe);
    gate.scale.setScalar(0.7); gate.position.set(1.3, 3.0, -3.8); gate.rotation.set(-0.35, -0.6, 0.6); scene.add(gate);
    // armored van crashed into the right pillar
    const van = car(0x4c5d4a, { stripe: 0xf2c14e }); van.scale.set(1.15, 1.25, 1.1); van.position.set(2.3, 0, -5.5); van.rotation.set(0, Math.PI * 0.82, 0.05); scene.add(van);
    const vs = sign('SECURE', 1.3, 0.35, { bg: '#f2c14e', fg: '#1a1420', border: null }); vs.position.set(0, 1.05, 0.81); van.add(vs);
    const crash = puff(7, 0.7, 0xe8dccf, 0x8a7f74, 1.3); crash.position.set(1.7, 1.3, -4.2); scene.add(crash);
    // runaway drone tumbling away, with a spark puff
    const d = drone(); d.position.set(-0.8, 3.45, -1.5); d.rotation.set(0.6, 0.3, -0.7); scene.add(d);
    const sp = puff(4, 0.22, 0xffd766, 0xe0782a, 1); sp.position.set(-0.45, 3.2, -1.4); scene.add(sp);
    // scanner post with green light; his label flying onto it
    const post = rbox(0.32, 1.5, 0.3, 0x3a3f4c, 0.05, 0.015); post.position.set(-0.8, 0.75, 0.5); scene.add(post);
    const scr = rbox(0.5, 0.42, 0.14, 0x2a2e38, 0.05, 0.015); scr.position.set(-0.8, 1.62, 0.55); scr.rotation.x = -0.25; scene.add(scr);
    const ok = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), flat(0x5dff7a)); ok.position.set(-0.8, 1.64, 0.63); ok.rotation.x = -0.25; scene.add(ok);
    const okg = glow(0x5dff7a, 0.35, 0.3); okg.position.set(-0.8, 1.64, 0.7); scene.add(okg);
    const lab = sign('|||| |||', 0.3, 0.2, { bg: '#ffffff', fg: '#1a1420' }); lab.position.set(-0.77, 1.66, 0.66); lab.rotation.set(-0.25, 0, 0.2); scene.add(lab);
    const wl = wind(5, 1.0); wl.position.set(-0.2, 1.8, 0.7); wl.rotation.y = Math.PI; scene.add(wl);
    const h = hero(); scene.add(h); h.position.set(0.4, 0, 0.6); h.rotation.y = -0.35;
    setFace(h, { lid: 0.5, gx: -0.6 });
    pose(h, { head: [0, -0.3, 0] });
    labelBox(h, 'PARCEL');
    camera.position.set(0.3, 1.75, 7.4); camera.lookAt(0.15, 1.75, -1.2);
    return { P: { gate, van, crash, d, sp, ok, okg, lab, wl, scr, post }, scene, camera, h, caption: 'NO HANDS', bgBlur: 3, grade: 'rgba(255,205,150,0.25)' };
  } },

  // SET 2 — lobby: broken elevator, tipped mop bucket, he surfs a sheet of soap up the stair rail to floor 3
  stairs: { build() {
    seed = 31;
    const { scene, camera } = base(40, 0xfff0d6, [-2, 6, 5], 0xfff6e8, 0x9a86b8);
    // room
    const floorTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#efe4cf'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9c9ab'; g.fillRect(0, 0, W / 2, H / 2); g.fillRect(W / 2, H / 2, W / 2, H / 2); });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(8, 8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), toon(0xffffff, { map: floorTex })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const wall = BG(new THREE.Mesh(new THREE.PlaneGeometry(20, 9), toon(0xf1d9b5))); wall.position.set(0, 4.5, -3); scene.add(wall);
    const wain = BG(new THREE.Mesh(new THREE.PlaneGeometry(20, 1.2), toon(0x6fa89a))); wain.position.set(0, 0.6, -2.99); scene.add(wain);
    // elevator: steel doors + OUT OF ORDER sign
    const el = new THREE.Group(); BG(el); scene.add(el);
    const surround = rbox(2.4, 3.1, 0.2, 0x8a7a66, 0.04, 0.02); surround.position.set(-2.2, 1.55, -2.9); el.add(surround);
    for (const s of [-1, 1]) { const dr = rbox(0.98, 2.7, 0.1, 0xb9c2cc, 0.03, 0.015); dr.position.set(-2.2 + s * 0.5, 1.4, -2.76); el.add(dr); }
    const oo = sign('OUT OF\nORDER', 1.1, 0.7, { bg: '#ffe14a', fg: '#1a1420' }); oo.position.set(-2.2, 1.6, -2.69); oo.rotation.z = 0.08; el.add(oo);
    const ind = sign('▼ ▲', 0.6, 0.25, { bg: '#2a2e38', fg: '#ff5a4a', border: null }); ind.position.set(-2.2, 3.25, -2.78); el.add(ind);
    // staircase + rail climbing to the right
    const stairs = new THREE.Group(); scene.add(stairs);
    for (let i = 0; i < 12; i++) { const st = rbox(2.2, 0.26, 0.5, 0xc98f5e, 0.03, 0.015); st.position.set(1.6 + i * 0.42, 0.13 + i * 0.26, -1.6); stairs.add(st); }
    const rail = tube([[0.9, 1.15, -0.95], [6.2, 4.4, -0.95]], 0.06, 0x7a4a2a); stairs.add(rail);
    for (let i = 0; i < 6; i++) { const p = inked(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), toon(0x7a4a2a), 0.01); p.position.set(1.2 + i * 0.95, 0.75 + i * 0.585, -0.95); stairs.add(p); }
    const fl3 = sign('3', 0.8, 0.9, { bg: '#2f4f7a', fg: '#ffffff' }); fl3.position.set(5.2, 4.8, -2.95); scene.add(fl3);
    // tipped mop bucket + soap flood
    const bucket = inked(new THREE.CylinderGeometry(0.38, 0.3, 0.6, 24, 1, true), toon(0xffd23a, { side: THREE.DoubleSide }), 0.02);
    bucket.rotation.z = Math.PI / 2 - 0.15; bucket.position.set(-1.4, 0.32, 0.4); scene.add(bucket);
    const mop = tube([[-1.9, 0.05, 0.9], [-0.9, 1.8, 0.2]], 0.035, 0xb07a4a); scene.add(mop);
    const head = puff(5, 0.16, 0xf4f1ea, INK, 1, 0.012); head.position.set(-1.95, 0.1, 0.95); scene.add(head);
    const soap = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshToonMaterial({ color: 0xbfe8f5, transparent: true, opacity: 0.85 }));
    soap.rotation.x = -Math.PI / 2; soap.scale.set(1.6, 0.8, 1); soap.position.set(-0.2, 0.012, 0.6); scene.add(soap);
    const BUB = [];
    for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + R() * 0.09, 12, 8), new THREE.MeshToonMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.8 }));
      b.position.set(-1.2 + R() * 3.6, 0.1 + R() * 2.4, 0.2 + R() * 1.0); scene.add(b); BUB.push(b); }
    const wet = sign('CAUTION\nWET FLOOR', 0.6, 0.8, { bg: '#ffe14a', fg: '#1a1420' }); wet.position.set(-0.4, 0.45, 1.6); wet.rotation.set(0, 0.4, 0.9); scene.add(wet);
    // hero surfing a soap sheet up the rail, one foot forward
    const board = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshToonMaterial({ color: 0xdff4fb, transparent: true, opacity: 0.9 }));
    const h = hero(); h.position.set(1.9, 1.32, -0.95); h.rotation.set(0, -1.2, 0.0); scene.add(h);
    h.rotation.z = 0.0; h.rotateX(0);
    board.rotation.x = -Math.PI / 2; board.scale.set(1.4, 0.7, 1); board.position.set(1.9, 1.3, -0.95); scene.add(board);
    setFace(h, { lid: 0.52, gx: 0.6 });
    pose(h, { head: [0.0, 0.9, 0], legL: [[-0.35, 0, 0.12], [0.4, 0, 0]], legR: [[0.3, 0, -0.1], [0.2, 0, 0]] });
    labelBox(h, 'PARCEL');
    const trail = wind(5, 0.7, 0xe8fbff); trail.position.set(0.6, 1.0, -0.8); trail.rotation.z = 0.55; scene.add(trail);
    camera.position.set(0.6, 2.2, 6.6); camera.lookAt(1.4, 1.9, -1);
    return { P: { bucket, mop, head, soap, board, trail, wet, BUB, el }, scene, camera, h, caption: 'EXPRESS', capColor: '#ffe14a', bgBlur: 2, grade: 'rgba(255,200,140,0.28)' };
  } },

  // SET 3 — hallway 4B: nobody home; pigeon signs the clipboard, sprinkler stamps RECEIVED, the door swings open
  door4b: { build() {
    seed = 41;
    const { scene, camera } = base(36, 0xfff1dc, [2, 6, 5], 0xfff6e8, 0x8f86b0);
    const carpetTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#7a3b4a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a8606e'; g.lineWidth = 6;
      for (let i = -W; i < W * 2; i += 48) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke(); } });
    carpetTex.wrapS = carpetTex.wrapT = THREE.RepeatWrapping; carpetTex.repeat.set(6, 6);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon(0xffffff, { map: carpetTex })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), toon(0xa9cfa8)); wall.position.set(0, 3, -1.6); scene.add(wall);
    const trim = rbox(14, 0.2, 0.08, 0xf3ead6, 0.02, 0.012); trim.position.set(0, 0.1, -1.55); scene.add(trim);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), toon(0xf6efe0)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.9, 1); scene.add(ceil);
    // door 4B, swung open (hinge on the left)
    const frame = rbox(1.5, 2.75, 0.14, 0xf3ead6, 0.03, 0.015); frame.position.set(-0.4, 1.37, -1.55); scene.add(frame);
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.55), flat(0x3a2f45)); dark.position.set(-0.4, 1.3, -1.47); scene.add(dark);
    const hinge = new THREE.Group(); hinge.position.set(-1.02, 0, -1.45); hinge.rotation.y = 1.0; scene.add(hinge);
    const door = rbox(1.24, 2.55, 0.08, 0xb5703f, 0.03, 0.016); door.position.set(0.62, 1.29, 0); hinge.add(door);
    for (const y of [0.75, 1.85]) { const pnl = rbox(0.9, 0.8, 0.03, 0xa3602f, 0.02, 0.01); pnl.position.set(0.62, y, 0.05); hinge.add(pnl); }
    const plate = sign('4B', 0.34, 0.22, { bg: '#e8c25a', fg: '#1a1420' }); plate.position.set(0.62, 2.25, 0.065); hinge.add(plate);
    const knob = blob(0.06, 0xe8c25a, 1, 1, 1, 0.01); knob.position.set(1.1, 1.2, 0.08); hinge.add(knob);
    // doormat + the outer box sleeve sliding onto it
    const mat = rbox(1.3, 0.04, 0.7, 0x8a6a3a, 0.02, 0.012); mat.position.set(-0.4, 0.02, -0.8); mat.rotation.y = 0.12; scene.add(mat);
    const welcome = sign('WELCOME', 1.1, 0.4, { bg: '#8a6a3a', fg: '#f3ead6', border: null }); welcome.rotation.x = -Math.PI / 2; welcome.position.set(-0.4, 0.045, -0.8); welcome.rotation.z = 0.12; scene.add(welcome);
    // pigeon on the clipboard, pen in beak
    const clip = rbox(0.5, 0.03, 0.65, 0x9a6a3a, 0.02, 0.01); clip.position.set(-0.75, 0.02, 0.35); clip.rotation.y = 0.3; scene.add(clip);
    const paper = sign('RECEIVED', 0.42, 0.55, { bg: '#ffffff', fg: '#d8262c', border: '#d8262c', size: 0.25 }); paper.rotation.set(-Math.PI / 2, 0, 0.3); paper.position.set(-0.75, 0.04, 0.35); scene.add(paper);
    const pg = pigeon(); pg.position.set(-0.85, 0.24, 0.45); pg.rotation.y = 0.5; pg.scale.setScalar(0.7); scene.add(pg);
    const pen = inked(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), toon(0x2f5fd6), 0.006); pen.rotation.set(0.4, 0, 1.2); pen.position.set(-0.55, 0.52, 0.32); scene.add(pen);
    // ceiling sprinkler popping, water spray
    const spr = inked(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 12), toon(0xc9ccd4), 0.01); spr.position.set(-0.6, 3.84, 0.2); scene.add(spr);
    const DROPS = [];
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 0.2 + R() * 0.6;
      const dr = blob(0.035, 0x9fd8f2, 0.8, 1.6, 0.8, 0.006); dr.position.set(-0.6 + Math.cos(a) * r, 3.6 - R() * 1.6, 0.2 + Math.sin(a) * r * 0.6); scene.add(dr); DROPS.push(dr); }
    // draft lines through the door
    const dw = wind(4, 0.9); dw.position.set(-0.9, 1.0, -1.2); scene.add(dw);
    const vac = robotVac(); vac.position.set(0.15, 0.07, -0.25); vac.rotation.y = 0.6; scene.add(vac);
    const vw = wind(3, 0.25, 0xffffff); vw.scale.setScalar(0.6); vw.position.set(0.55, 0.15, -0.05); scene.add(vw);
    const h = hero(); scene.add(h); h.position.set(0.55, 0, 0.4); h.rotation.y = -0.45;
    setFace(h, { lid: 0.5, gx: -0.75, gy: -0.35 });
    pose(h, { head: [0.2, -0.3, 0] });
    labelBox(h, 'APT 4B');
    camera.position.set(0.0, 1.9, 7.0); camera.lookAt(-0.1, 1.55, -0.4);
    return { P: { hinge, pg, pen, paper, spr, DROPS, vac, vw, mat, welcome, dw, clip }, scene, camera, h, caption: 'SIGNED', capColor: '#ffe14a', bgBlur: 0, grade: 'rgba(255,205,150,0.25)' };
  } },

  // SET 4 — curb at dusk: sleeve blows off, a RETURN TO SENDER box is stuck to his palms, sirens, five stars
  curb: { build() {
    seed = 51;
    const { scene, camera } = base(40, 0xffb98a, [-5, 4, 3], 0xffd9c4, 0x6a5a9a);
    scene.add(sky(0x3e4fa0, 0xd98aa8, 0xffb98a));
    const tex = asphaltTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 6);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(30, 60), toon(0xffffff, { map: tex })); road.rotation.x = -Math.PI / 2; road.position.z = -6; road.receiveShadow = true; scene.add(road);
    const walk = rbox(30, 0.28, 6, 0xcfc3ae, 0.05, 0.02); walk.position.set(0, 0.14, 1.5); scene.add(walk);
    const curbE = rbox(30, 0.3, 0.3, 0xe6dccb, 0.05, 0.02); curbE.position.set(0, 0.15, -1.5); scene.add(curbE);
    // apartment building behind the camera (must stay clear of it: z > 6.6, or its outline hides the street)
    const apt = BG(building(8, 12, 0xd99a7a, 0x8ec9e6)); apt.position.set(-2, 6, 9.5); scene.add(apt);
    [[6, -14, 5, 9, 0x8f9ad0], [-7, -14, 5, 10, 0xe3b47a], [0, -18, 6, 13, 0x7fbfb0]].forEach(([x, z, w, hh, c]) => { const b = BG(building(w, hh, c)); b.position.set(x, hh / 2, z); scene.add(b); });
    // police car arriving, sirens
    const cop = car(0xf4f4f4, { siren: true, stripe: 0x2f5fd6 }); cop.position.set(-2.0, 0, -5.0); cop.rotation.y = 0.5; scene.add(cop);
    const cop2 = BG(car(0xf4f4f4, { siren: true, stripe: 0x2f5fd6 })); cop2.position.set(4.5, 0, -9); cop2.rotation.y = -0.8; scene.add(cop2);
    // torn outer sleeve flying away in the wind
    const sleeve = new THREE.Group();
    const s1 = rbox(1.0, 0.04, 0.5, 0xc89c62, 0.01, 0.012); sleeve.add(s1);
    const s2 = rbox(1.0, 0.04, 0.5, 0xc89c62, 0.01, 0.012); s2.position.set(0, 0.25, -0.25); s2.rotation.x = Math.PI / 2; sleeve.add(s2);
    sleeve.position.set(1.8, 3.0, -0.6); sleeve.rotation.set(0.6, 0.8, 0.9); scene.add(sleeve);
    const wd = wind(7, 1.6); wd.position.set(0.4, 2.4, -0.2); scene.add(wd);
    // five gold stars (rating) floating above
    const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.07 : 0.17, a = Math.PI / 2 + i * Math.PI / 5; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new THREE.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 });
    const STARS = [];
    for (let i = 0; i < 5; i++) { const st = inked(sg, toon(0xffd23a), 0.012); st.position.set(-0.85 + i * 0.42, 3.15 + Math.sin(i) * 0.04, 0.4); st.rotation.z = (i - 2) * 0.08; scene.add(st); STARS.push(st); }
    const h = hero(); scene.add(h); h.position.set(0, 0.28, 0.6); h.rotation.y = 0.15;
    setFace(h, { lid: 0.5, gx: -0.2, gy: -0.6 });
    pose(h, { head: [0.28, 0, 0] });
    labelBox(h, 'RETURN', { stamp: 'RETURN TO SENDER', barcode: true });
    camera.position.set(0.5, 1.75, 5.6); camera.lookAt(0.1, 1.75, -0.4);
    return { P: { sleeve, wd, STARS, cop, cop2 }, scene, camera, h, caption: 'ONE MORE', bgBlur: 4, grade: 'rgba(255,160,140,0.32)' };
  } },
  // SET 2b — floor 3: he rides the soap sheet up a plank ramp; a tipped soda machine wedges the fire door open
  floor3: { build() {
    seed = 61;
    const { scene, camera } = base(40, 0xfff0d6, [-3, 6, 5], 0xf2f4ff, 0x8a86b8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), toon(0xcfd3dc)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), toon(0xc8dbe8)); wall.position.set(0, 4, -2); scene.add(wall);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(20, 0.25), toon(0x2f4f7a)); stripe.position.set(0, 1.1, -1.99); scene.add(stripe);
    const fl3 = sign('3', 0.7, 0.8, { bg: '#2f4f7a', fg: '#ffffff' }); fl3.position.set(-1.6, 2.4, -1.98); scene.add(fl3);
    // fire door (hinged right), opened wide
    const fr = rbox(1.5, 2.6, 0.14, 0x8a8f9a, 0.03, 0.015); fr.position.set(0.9, 1.3, -1.95); scene.add(fr);
    const dk = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.4), flat(0x2d3a4e)); dk.position.set(0.9, 1.22, -1.87); scene.add(dk);
    const ex = sign('FIRE EXIT', 1.0, 0.3, { bg: '#2fa84f', fg: '#ffffff', border: null }); ex.position.set(0.9, 2.85, -1.96); scene.add(ex);
    const hg = new THREE.Group(); hg.position.set(1.52, 0, -1.85); hg.rotation.y = -0.85; scene.add(hg);
    const door = rbox(1.22, 2.4, 0.08, 0xd8262c, 0.03, 0.016); door.position.set(-0.61, 1.2, 0); hg.add(door);
    const bar = rbox(0.9, 0.08, 0.08, 0xd9dce2, 0.03, 0.01); bar.position.set(-0.6, 1.1, 0.07); hg.add(bar);
    // soda machine tipped over, wedged against the door
    const sm = sodaMachine(); sm.position.set(1.25, 0.42, -0.95); sm.rotation.set(0, -0.15, Math.PI / 2 - 0.1); scene.add(sm);
    const CANS = [];
    for (let i = 0; i < 6; i++) { const can = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), toon([0xffd23a, 0x5dc06a, 0x3b7bff][i % 3]), 0.01); can.position.set(0.9 + R() * 1.2, 0.05, -0.1 + R() * 0.9); can.rotation.set(Math.PI / 2, R() * 3, 0); scene.add(can); CANS.push(can); }
    const dust = puff(5, 0.35, 0xe8e2d6, 0x9a8f86, 1.2); dust.position.set(1.4, 0.5, -0.6); scene.add(dust);
    // plank ramp up from the stair rail (left) to the landing
    const ramp = rbox(2.4, 0.08, 0.7, 0xc98f5e, 0.02, 0.016); ramp.position.set(-1.45, 0.38, 0.4); ramp.rotation.z = 0.32; scene.add(ramp);
    const railEnd = tube([[-3.2, -0.2, 0.4], [-2.5, 0.1, 0.4]], 0.06, 0x7a4a2a); scene.add(railEnd);
    // Arthur airborne off the ramp top on his soap sheet, gliding to the door
    const h = hero(); h.position.set(-0.2, 0.75, 0.4); h.rotation.set(0, 0.6, 0.06); scene.add(h);
    const board = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshToonMaterial({ color: 0xdff4fb, transparent: true, opacity: 0.9 }));
    board.rotation.x = -Math.PI / 2; board.scale.set(1.4, 0.7, 1); board.position.set(-0.2, 0.73, 0.4); scene.add(board);
    setFace(h, { lid: 0.5, gx: 0.6, gy: 0 });
    pose(h, { head: [0, 0.3, 0], legL: [[-0.3, 0, 0.1], [0.35, 0, 0]], legR: [[0.25, 0, -0.1], [0.2, 0, 0]] });
    labelBox(h, 'PARCEL');
    const BUB = [];
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04 + R() * 0.07, 12, 8), new THREE.MeshToonMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.8 })); b.position.set(-1.8 + R() * 1.4, 0.3 + R() * 1.5, 0.1 + R() * 0.6); scene.add(b); BUB.push(b); }
    const tr = wind(4, 0.6, 0xe8fbff); tr.position.set(-1.9, 0.9, 0.3); tr.rotation.z = 0.3; scene.add(tr);
    camera.position.set(0.0, 1.9, 8.2); camera.lookAt(0.0, 1.35, -0.6);
    return { P: { hg, sm, dust, CANS, board, tr, BUB, ramp }, scene, camera, h, caption: 'VIP', capColor: '#ffe14a', bgBlur: 0, grade: 'rgba(255,200,150,0.22)' };
  } },

  // SET 4b — a stray delivery cart takes out his legs and launches him backward toward the pileup
  launch: { build() {
    seed = 71;
    const { scene, camera } = base(40, 0xffb98a, [-5, 4, 3], 0xffd9c4, 0x6a5a9a);
    scene.add(sky(0x3e4fa0, 0xd98aa8, 0xffb98a));
    const tex = asphaltTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 6);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(30, 60), toon(0xffffff, { map: tex })); road.rotation.x = -Math.PI / 2; road.position.z = -6; road.receiveShadow = true; scene.add(road);
    const walk = rbox(30, 0.28, 6, 0xcfc3ae, 0.05, 0.02); walk.position.set(0, 0.14, 1.5); scene.add(walk);
    [[6, -14, 5, 9, 0x8f9ad0], [-7, -14, 5, 10, 0xe3b47a], [0, -18, 6, 13, 0x7fbfb0]].forEach(([x, z, w, hh, c]) => { const b = BG(building(w, hh, c)); b.position.set(x, hh / 2, z); scene.add(b); });
    const cop = BG(car(0xf4f4f4, { siren: true, stripe: 0x2f5fd6 })); cop.position.set(2.5, 0, -6); cop.rotation.y = -0.6; scene.add(cop);
    // the cart, rolling in from the right
    const c = cart(); c.position.set(1.25, 0.42, 1.1); c.rotation.set(0, -0.25, 0.08); scene.add(c);
    const cw = wind(4, 0.5); cw.position.set(1.8, 0.5, 1.1); scene.add(cw);
    // Arthur launched backward, feet up, still deadpan, RETURN box glued on
    const h = hero(); h.position.set(0.55, 0.85, 0.6); h.rotation.set(-0.1, 0.3, 0.72); scene.add(h);
    setFace(h, { lid: 0.52, gx: 0.3, gy: 0.4 });
    pose(h, { head: [-0.1, 0, 0], legL: [[-0.9, 0, 0.1], [0.5, 0, 0]], legR: [[-0.6, 0, -0.1], [0.3, 0, 0]] });
    labelBox(h, 'RETURN', { stamp: 'RETURN TO SENDER', barcode: true });
    const ml = wind(6, 1.2); ml.position.set(0.4, 2.0, 0.5); scene.add(ml);
    const pf = puff(5, 0.25, 0xe8dccf, 0x9a8b7a, 1.2); pf.position.set(0.8, 0.4, 0.9); scene.add(pf);
    camera.position.set(0.1, 1.7, 8.6); camera.lookAt(0.05, 1.6, -0.3);
    return { P: { c, cw, ml, pf, cop }, scene, camera, h, caption: 'SAME TIME', bgBlur: 4, grade: 'rgba(255,160,140,0.32)' };
  } },
};
export { labelBox, sign, wind, puff, glow, canvasTex, rbox };
