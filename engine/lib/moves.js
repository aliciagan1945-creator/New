// Natural movement library for the hero: contrapposto weight shifts, breathing, spine/neck motion,
// a full walk cycle, gag poses, and "head life" (a new head look every 2.5 s, eyes lead, ease + settle).
import * as THREE from 'three';
import { makeHero, setFace, pose } from './hero.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const add = (a, b) => a.map((v, i) => v + (b[i] || 0));

// ---- head life: every 2.5 s the head moves to the next look; eyes arrive 0.12 s early ----
const LOOKS = [   // neck [nod, turn, tilt] + eyes [gx, gy]
  { n: [0.00, 0.00, 0.00], g: [0.00, 0.00] },
  { n: [0.04, 0.22, 0.07], g: [0.55, -0.05] },    // turn right, soft tilt
  { n: [-0.10, -0.12, -0.04], g: [-0.35, 0.55] }, // look up-left
  { n: [0.08, 0.05, -0.10], g: [0.10, -0.45] },   // chin down, tilt left
  { n: [0.00, -0.25, 0.05], g: [-0.65, 0.00] },   // side-eye left
  { n: [-0.04, 0.10, 0.11], g: [0.25, 0.20] },    // curious tilt
];
export function headLife(t, period = 2.5, offset = 0, looks = LOOKS) {
  const k = Math.floor((t + offset) / period), u = ((t + offset) % period) / period * period;   // seconds into this beat
  const A = looks[((k - 1) % looks.length + looks.length) % looks.length], B = looks[k % looks.length];
  const m = ease(u / 0.5);                                            // 0.5 s head move
  const over = u > 0.5 ? Math.exp(-(u - 0.5) * 7) * Math.sin((u - 0.5) * 12) * 0.12 : 0;   // settle
  const ge = ease((u + 0.12) / 0.35);                                  // eyes lead
  const neck = A.n.map((v, i) => lerp(v, B.n[i], m) + (B.n[i] - A.n[i]) * over);
  const drift = [Math.sin(t * 0.9) * 0.012, Math.sin(t * 0.6 + 1) * 0.02, Math.sin(t * 0.75 + 2) * 0.01];   // never fully still
  return { neck: add(neck, drift), gx: lerp(A.g[0], B.g[0], ge), gy: lerp(A.g[1], B.g[1], ge) };
}

// ---- body poses (all return pose() params; feet stay planted) ----
export function idle(t, w = 1, o = {}) {           // w: weight side (+1 / -1), contrapposto + breathing
  const br = Math.sin(t * 2.2) * 0.014, sway = Math.sin(t * 0.8) * 0.15;
  const ww = clamp(w + sway, -1.2, 1.2);
  const sup = ww > 0 ? 1 : 0, rel = 1 - sup;
  const legs = [[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]];
  legs[sup] = [[0.03, 0, -0.13 * ww], [0.03, 0, 0]];
  legs[rel] = [[-0.2 * Math.abs(ww), 0, -0.05 * ww], [0.48 * Math.abs(ww), 0, 0]];
  return { body: [0, 0, 0.07 * ww], pelvis: [0.1 * ww, -0.04 * Math.abs(ww), 0],
    torso: [br + (o.lean || 0), 0.1 * ww + (o.twist || 0), -0.13 * ww], neck: [0, 0, 0.07 * ww],
    box: [0.5 + br * 2 + (o.boxUp || 0), 0.62, 0.06, 0, -0.05 * ww], legL: legs[0], legR: legs[1] };
}
export function walk(phase, amp = 1) {             // one cycle per 2π; pelvis bob, counter twist, lean
  const s = Math.sin(phase), c = Math.cos(phase);
  return { body: [0, 0, 0.03 * s * amp], pelvis: [0.03 * s * amp, (0.045 * Math.abs(c) - 0.02) * amp, 0],
    torso: [0.08 * amp + 0.02 * Math.abs(s), -0.13 * s * amp, -0.04 * s * amp], box: [0.56 + 0.03 * Math.abs(c) * amp, 0.64, 0.05, 0, 0.04 * s * amp],
    neck: [-0.04 * amp, 0.07 * s * amp, 0.02 * s * amp],
    legL: [[-0.5 * s * amp, 0, 0.02], [(0.1 + 0.75 * Math.max(0, c)) * amp, 0, 0]],
    legR: [[0.5 * s * amp, 0, -0.02], [(0.1 + 0.75 * Math.max(0, -c)) * amp, 0, 0]] };
}
export const POSES = {
  idleL: (t) => ({ p: idle(t, 1), f: { gx: 0.3 } }),
  idleR: (t) => ({ p: idle(t, -1), f: { gx: -0.3 } }),
  tilt: (t) => ({ p: { ...idle(t, 0.8), neck: [0.02, 0.12, 0.2] }, f: { gx: 0.35, gy: 0.15 } }),
  sideEye: (t) => ({ p: { ...idle(t, -0.7, { twist: -0.12 }), neck: [0.03, -0.38, 0.05] }, f: { gx: -0.9, gy: -0.05 } }),
  lookUp: (t) => ({ p: { ...idle(t, 0.6, { lean: -0.07 }), neck: [-0.32, 0.05, 0.03] }, f: { gx: 0.1, gy: 0.8, lid: 0.45 } }),
  lookDown: (t) => ({ p: { ...idle(t, -0.5, { lean: 0.12 }), neck: [0.34, 0, -0.04] }, f: { gx: 0, gy: -0.85, lid: 0.55 } }),
  shrug: (t) => ({ p: { ...idle(t, 0.4), torso: [-0.08, 0.08, 0.08], neck: [0.1, 0.12, 0.22], pelvis: [0.02, 0.04, 0], box: [0.78, 0.6, -0.1, 0, 0.08] }, f: { gx: 0.25, brow: 0.28, mouth: 'flat' } }),
  leanBack: (t) => ({ p: { ...idle(t, 1, { lean: -0.16 }), neck: [0.1, 0.1, 0.07] }, f: { gx: 0.5, lid: 0.62 } }),
  tug: (t) => ({ p: { body: [0, 0, 0], pelvis: [0, -0.1, -0.06], torso: [0.32, -0.12, 0.06], box: [0.5, 0.78, 0.2, 0, 0.1], neck: [0.12, -0.1, 0], legL: [[-0.25, 0, 0.05], [0.35, 0, 0]], legR: [[0.3, 0, -0.05], [0.25, 0, 0]] }, f: { gx: 0, gy: -0.8, mouth: 'flat' } }),
  walkContact: () => ({ p: walk(Math.PI / 2), f: { gx: 0.2 } }),
  walkDown: () => ({ p: walk(Math.PI * 0.85), f: { gx: 0.2 } }),
  walkPassing: () => ({ p: walk(Math.PI), f: { gx: 0.2 } }),
  walkUp: () => ({ p: walk(Math.PI * 1.25), f: { gx: 0.2 } }),
  surf: () => ({ p: { body: [0, 0, 0], pelvis: [0, -0.22, 0], torso: [0.22, -0.45, -0.1], box: [0.6, 0.66, 0, 0, -0.12], neck: [-0.05, 0.4, 0.06], legL: [[-0.55, 0, 0.22], [0.9, 0, 0]], legR: [[0.1, 0, -0.25], [0.7, 0, 0]] }, f: { gx: 0.4, lid: 0.5 } }),
  land: () => ({ p: { body: [0, 0, 0], pelvis: [0, -0.28, 0], torso: [0.3, 0, 0], neck: [-0.15, 0, 0], legL: [[-0.75, 0, 0.15], [1.35, 0, 0]], legR: [[-0.7, 0, -0.15], [1.3, 0, 0]] }, f: { gx: 0, gy: 0.2 }, squash: 0.12 }),
  fly: () => ({ p: { body: [0, 0, 0], pelvis: [0, 0, 0], torso: [-0.2, 0.1, 0.12], neck: [-0.1, 0.25, 0.1], legL: [[-1.0, 0, 0.25], [0.6, 0, 0]], legR: [[-0.55, 0, -0.2], [1.0, 0, 0]] }, f: { gx: 0.4, gy: 0.2 }, rz: 0.9 }),
  smugNod: (t) => ({ p: { ...idle(t, 1), neck: [0.2, 0.08, 0.1] }, f: { lid: 0.92, low: 0.3, mouth: 'smirk' } }),
  // ---- reactions (deadpan scale: small, readable, never panicked) ----
  doubleTake: (t) => ({ p: { ...idle(t, -0.6, { lean: -0.05 }), neck: [-0.06, -0.42, -0.06] }, f: { lid: 0.3, gx: -0.85, brow: 0.28 } }),
  browRaise: (t) => ({ p: { ...idle(t, 0.7), neck: [0.02, 0.06, 0.16] }, f: { lid: 0.47, gx: 0.3, brow: 0.32, mouth: 'flat' } }),
  slowBlink: (t) => ({ p: { ...idle(t, 0.8), neck: [0.05, 0.04, 0.04] }, f: { lid: 1.0 } }),
  sigh: (t) => ({ p: { ...idle(t, -0.9, { lean: 0.1 }), neck: [0.16, 0, -0.06], box: [0.42, 0.62, 0.1, 0, 0.05] }, f: { lid: 0.72, gy: -0.3, brow: -0.1, mouth: 'flat' } }),
  unimpressed: (t) => ({ p: { ...idle(t, 1, { lean: -0.06 }), neck: [-0.03, 0.12, 0.05] }, f: { lid: 0.66, gx: 0.35, mouth: 'flat' } }),
  surprise: (t) => ({ p: { ...idle(t, 0.3, { lean: -0.1, boxUp: 0.08 }), neck: [-0.12, 0, 0] }, f: { lid: 0.2, brow: 0.32, mouth: 'open' } }),
  smirkCam: (t) => ({ p: { ...idle(t, 1, { twist: 0.1 }), neck: [0.04, 0.14, 0.12] }, f: { lid: 0.55, gx: 0.05, mouth: 'smirk', brow: 0.08 } }),
};
export const POSE_LABELS = {
  idleL: 'IDLE · WEIGHT LEFT', idleR: 'IDLE · WEIGHT RIGHT', tilt: 'HEAD TILT', sideEye: 'SIDE-EYE TURN', lookUp: 'LOOK UP',
  lookDown: 'LOOK AT BOX', shrug: 'SHRUG', leanBack: 'LEAN BACK', tug: 'TUG AT BOX', walkContact: 'WALK · CONTACT',
  walkDown: 'WALK · DOWN', walkPassing: 'WALK · PASSING', walkUp: 'WALK · UP', surf: 'SOAP SURF', land: 'LANDING SQUASH',
  fly: 'LAUNCHED', smugNod: 'SMUG NOD', doubleTake: 'DOUBLE-TAKE', browRaise: 'BROW RAISE · HM', slowBlink: 'SLOW BLINK',
  sigh: 'SIGH', unimpressed: 'UNIMPRESSED', surprise: 'MILD SURPRISE', smirkCam: 'SMIRK AT CAMERA',
};

// ---- studio scene for the movement sheet:  index.html?shot=move&pose=<name>  or  &head=<t> for head life ----
function studio() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 200);
  const hemi = new THREE.HemisphereLight(0xfff1dd, 0x8a6fb0, 1.25); hemi.layers.enableAll(); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe2b8, 2.3); key.position.set(-3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); key.shadow.bias = -0.0005; key.layers.enableAll(); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc9e8, 0.8); rim.position.set(3, 2, -4); rim.layers.enableAll(); scene.add(rim);
  const bg = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ color: 0xf3e3cc, side: THREE.BackSide }));
  bg.layers.set(1); scene.add(bg);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshToonMaterial({ color: 0xe9d3b4 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  return { scene, camera };
}
export const MOVE_SCENES = {
  move: { build() {
    const q = new URLSearchParams(location.search);
    const { scene, camera } = studio();
    const h = makeHero(); scene.add(h); h.rotation.order = 'ZYX';
    const name = q.get('pose'), ht = q.get('head');
    if (ht !== null) {                          // head-life strip: MCU at time ht
      const t = +ht, L = headLife(t), base = idle(t, 0.6);
      pose(h, { ...base, neck: L.neck }); setFace(h, { lid: 0.5, gx: L.gx, gy: L.gy });
      h.rotation.y = 0.15; h.updateMatrixWorld(true);
      const hp = h.userData.head.getWorldPosition(new THREE.Vector3());
      camera.position.set(hp.x + 0.35, hp.y + 0.05, hp.z + 3.0); camera.lookAt(hp.x, hp.y - 0.12, hp.z);
    } else {
      const P = POSES[name](1.3);
      h.rotation.y = name.startsWith('walk') ? 1.15 : 0.35; h.rotation.z = P.rz || 0;
      if (P.squash) h.scale.set(0.55 * (1 + P.squash * 0.5), 0.55 * (1 - P.squash), 0.55 * (1 + P.squash * 0.5));
      if (P.rz) h.position.set(1.0, 0.7, 0);
      pose(h, P.p); setFace(h, { lid: 0.5, ...P.f });
      if (q.get('cu') === '1') { h.updateMatrixWorld(true); const hp = h.userData.head.getWorldPosition(new THREE.Vector3()); camera.position.set(hp.x + 0.5, hp.y - 0.05, hp.z + 3.3); camera.lookAt(hp.x, hp.y - 0.3, hp.z); }
      else { camera.position.set(0.9, 1.35, 6.6); camera.lookAt(0, 1.2, 0); }
    }
    return { scene, camera, h, bgBlur: 0, grade: 'rgba(255,200,150,0.22)', glow: 0.16 };
  } },
};
