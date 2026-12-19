import * as THREE from 'three';
import { toon, flat, inked, blob, capsule, tube, rnd, INK } from './toon.js';
import { makeHero, setFace, pose } from './hero.js';
import { SETS } from './sets.js';
import { MOVE_SCENES } from './moves.js';

const toBG = (o) => { o.traverse(c => c.layers.set(1)); return o; };
function base(fov = 32) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.05, 400);
  const hemi = new THREE.HemisphereLight(0xfff1dd, 0x8a6fb0, 1.25); hemi.layers.enableAll(); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe2b8, 2.3); key.position.set(-3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = key.shadow.camera.bottom = -6; key.shadow.camera.right = key.shadow.camera.top = 6;
  key.shadow.bias = -0.0005; key.layers.enableAll(); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc9e8, 0.9); rim.position.set(3, 2, -4); rim.layers.enableAll(); scene.add(rim);
  return { scene, camera, key, hemi };
}
function skyDome(top, mid, bot) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(bot) } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b,c; varying vec3 p; void main(){ float h=p.y; vec3 col = h>0.05? mix(b,a,smoothstep(0.05,0.6,h)) : mix(c,b,smoothstep(-0.3,0.05,h)); gl_FragColor=vec4(col,1.); }' });
  return toBG(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), m));
}
function puff(n, r, color, ink, spread = 1, w = 0.05) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = r * (0.55 + rnd() * 0.6);
    const b = blob(s, color, 1, 0.9, 1, w, ink);
    b.position.set((rnd() - 0.5) * 2 * r * spread, (rnd() - 0.3) * r * spread, (rnd() - 0.5) * r * spread); g.add(b);
  }
  return g;
}
function explosion(r) {
  const g = new THREE.Group();
  g.add(puff(9, r, 0xffa83a, 0xc2501e, 1.1, 0.06));
  const inner = puff(6, r * 0.7, 0xffd766, 0xe0782a, 0.8, 0.04); inner.position.z = r * 0.5; g.add(inner);
  const smoke = puff(5, r * 0.8, 0x8b7f9c, 0x4b3f5c, 1, 0.05); smoke.position.set(0, r * 1.1, -r * 0.4); g.add(smoke);
  return g;
}

function handShot(i) {
  const { scene, camera } = base(26);
  scene.add(skyDome(0xc9c3d8, 0xe9dfe8, 0xd8cfe0));
  const h = makeHero(); scene.add(h); setFace(h, { lid: 0.5, gx: 0.5 });
  pose(h, { armR: [[-0.55, 0, 0.3], [-1.2, 0.4, 0]], armL: [[0.05, 0, -0.1], [-0.25, 0, 0]] });
  h.updateMatrixWorld(true);
  const w = new THREE.Vector3(); h.userData.arms[i].wrist.getWorldPosition(w); w.y -= 0.07;
  camera.position.set(w.x + (i ? 0.15 : -0.15), w.y + 0.08, w.z + 0.75); camera.lookAt(w);
  return { scene, camera, caption: '', bgBlur: 0 };
}

export const SCENES = {
  ...SETS,
  ...MOVE_SCENES,
  // face check: neutral grey bg
  test: { build() {
    const { scene, camera } = base(22);
    scene.add(skyDome(0xc9c3d8, 0xe9dfe8, 0xd8cfe0));
    const h = makeHero(); scene.add(h); setFace(h, { lid: 0.5, gx: 0.5 });
    pose(h, { armR: [[-0.55, 0, 0.3], [-1.2, 0.4, 0]], armL: [[0.05, 0, -0.1], [-0.25, 0, 0]] });
    camera.position.set(0.3, 1.3, 7.4); camera.lookAt(0, 1.2, 0);
    return { scene, camera, caption: '', bgBlur: 0 };
  } },

  // 3/4 full body (body type check)
  side: { build() {
    const { scene, camera } = base(22);
    scene.add(skyDome(0xc9c3d8, 0xe9dfe8, 0xd8cfe0));
    const h = makeHero(); scene.add(h); h.rotation.y = -0.6; setFace(h, { lid: 0.5, gx: 0.6 });
    pose(h, { head: [0, 0.35, 0], armR: [[-0.55, 0, 0.3], [-1.2, 0.4, 0]], armL: [[0.05, 0, -0.1], [-0.25, 0, 0]] });
    camera.position.set(0.3, 1.3, 7.4); camera.lookAt(0, 1.2, 0);
    return { scene, camera, caption: '', bgBlur: 0 };
  } },
  // hand close-ups (hand construction check): handR = gripping the sandwich, handL = relaxed
  handR: { build() { return handShot(1); } },
  handL: { build() { return handShot(0); } },

  // head profile check (cap)
  profile: { build() {
    const { scene, camera } = base(24);
    scene.add(skyDome(0xc9c3d8, 0xe9dfe8, 0xd8cfe0));
    const h = makeHero(); scene.add(h); h.rotation.y = -1.2; setFace(h, { lid: 0.5, gx: 0.3 });
    pose(h, {});
    camera.position.set(0, 2.1, 2.4); camera.lookAt(0, 1.95, 0);
    return { scene, camera, caption: '', bgBlur: 0 };
  } },

  // HOOK — MCU, falling through a sunset sky, explosion behind, sipping calmly
  hook: { build() {
    const { scene, camera, key } = base(30);
    key.position.set(-2, 4, 5);
    scene.add(skyDome(0x8d7fc7, 0xf4b98a, 0xffd89a));
    const ex = toBG(explosion(1.6)); ex.position.set(1.6, 2.6, -2.5); scene.add(ex);
    const ex2 = toBG(explosion(1.0)); ex2.position.set(-2.1, 0.4, -3.5); scene.add(ex2);
    for (const [x, y, z, s] of [[-2.6, 3.4, -6, 1.2], [2.8, 0.2, -7, 1.5], [-1, -1, -5, 1]]) {
      const c = toBG(puff(7, s, 0xf3e6f2, 0xa88fb8, 1.6, 0.05)); c.position.set(x, y, z); scene.add(c);
    }
    const h = makeHero(); scene.add(h);
    h.rotation.set(0.15, -0.35, 0.12);
    setFace(h, { lid: 0.5, gx: -0.6 });
    pose(h, { head: [0.05, 0.15, -0.06], armR: [[-0.7, 0.2, 0.3], [-1.2, 0.4, 0]], armL: [[-0.2, 0, 0.9], [-0.6, 0, 0.3]],
      legL: [[-1.2, 0, 0.1], [1.3, 0, 0]], legR: [[-0.9, 0, -0.15], [0.9, 0, 0]] });
    camera.position.set(0.0, 1.85, 2.75); camera.lookAt(-0.05, 1.68, 0);
    return { scene, camera, h, ex, ex2, caption: 'THE', bgBlur: 5, grade: 'rgba(255,175,110,0.4)' };
  } },

  // ECU crash-zoom on the eyes — pupils slide to the side under heavy lids
  eyes: { build() {
    const { scene, camera } = base(18);
    scene.add(skyDome(0xd9b7a0, 0xe9c9a7, 0xd9b7a0));
    const h = makeHero(); scene.add(h); setFace(h, { lid: 0.5, gx: 0.7, browTilt: 0.04 });
    pose(h, { armR: [[-0.2, 0, 0.2], [-0.4, 0, 0]] });
    camera.position.set(0.0, 2.0, 1.5); camera.lookAt(0, 2.0, 0);
    return { scene, camera, caption: 'NAPKIN', capColor: '#ffe14a', bgBlur: 0, glow: 0.25 };
  } },

  // KITCHEN — MS, cook's galley: tiled wall, hanging pans, checker floor
  kitchen: { build() {
    const { scene, camera, key } = base(34);
    key.position.set(2, 5, 4);
    const room = new THREE.Group(); toBG(room); scene.add(room);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), toon(0xf2d9a6)); wall.position.set(0, 3, -2.4); room.add(wall);
    // tile band (mint tiles with grout lines)
    const tc = document.createElement('canvas'); tc.width = tc.height = 256; const g = tc.getContext('2d');
    g.fillStyle = '#7fc4a8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#4e8f78'; g.lineWidth = 6;
    for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    const tt = new THREE.CanvasTexture(tc); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(10, 2); tt.colorSpace = THREE.SRGBColorSpace;
    const tiles = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), toon(0xffffff, { map: tt })); tiles.position.set(0, 0.8, -2.39); room.add(tiles);
    // checker floor
    const fc = document.createElement('canvas'); fc.width = fc.height = 128; const f = fc.getContext('2d');
    f.fillStyle = '#f4ead6'; f.fillRect(0, 0, 128, 128); f.fillStyle = '#d9653f'; f.fillRect(0, 0, 64, 64); f.fillRect(64, 64, 64, 64);
    const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(7, 7); ft.magFilter = THREE.NearestFilter; ft.colorSpace = THREE.SRGBColorSpace;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon(0xffffff, { map: ft })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor); // floor stays sharp (layer 0) for contact shadow
    // pan rail + hanging pans (copper / steel)
    const rail = inked(new THREE.CylinderGeometry(0.03, 0.03, 5, 10), toon(0x6b4a3a), 0.015); rail.rotation.z = Math.PI / 2; rail.position.set(0, 3.25, -2.1); room.add(rail);
    [-2, -1.2, -0.4, 0.4, 1.2, 2].forEach((x, i) => {
      const r = 0.28 + (i % 3) * 0.06; const col = i % 2 ? 0xd8743a : 0x9aa0ab;
      const pan = inked(new THREE.CylinderGeometry(r, r * 0.85, 0.08, 28), toon(col), 0.02); pan.rotation.x = Math.PI / 2; pan.position.set(x, 3.0 - r, -2.15); room.add(pan);
      const hd = inked(new THREE.BoxGeometry(0.06, 0.32, 0.04), toon(0x4a3328), 0.012); hd.position.set(x, 3.08, -2.15); room.add(hd);
    });
    // shelf with jars
    const shelf = inked(new THREE.BoxGeometry(2.2, 0.06, 0.3), toon(0x8a5a3c), 0.015); shelf.position.set(-1.9, 2.0, -2.25); room.add(shelf);
    [0xe2533c, 0xf0c04a, 0x5aa0d8, 0xe2533c, 0x8bc36a].forEach((c, i) => {
      const j = inked(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 18), toon(c), 0.014); j.position.set(-2.7 + i * 0.4, 2.16, -2.25); room.add(j);
    });
    // stove + pot (subject-adjacent, layer 0)
    const stove = inked(new THREE.BoxGeometry(1.4, 0.9, 0.9), toon(0x56606e), 0.025); stove.position.set(1.35, 0.45, -0.9); scene.add(stove);
    const pot = inked(new THREE.CylinderGeometry(0.42, 0.36, 0.5, 30), toon(0x3b3f4a), 0.025); pot.position.set(1.35, 1.15, -0.9); scene.add(pot);
    const soup = new THREE.Mesh(new THREE.CircleGeometry(0.4, 30), toon(0xe58a3a)); soup.rotation.x = -Math.PI / 2; soup.position.set(1.35, 1.38, -0.9); scene.add(soup);
    const h = makeHero(); scene.add(h); h.rotation.y = 0.25; h.position.x = -0.15;
    // chef hat
    const hat = new THREE.Group();
    hat.add(inked(new THREE.CylinderGeometry(0.44, 0.44, 0.32, 30), toon(0xf8f5ec), 0.02));
    const top = puff(5, 0.26, 0xf8f5ec, INK, 1.2, 0.02); top.position.y = 0.32; hat.add(top);
    hat.position.set(0, 0.42, -0.02); hat.rotation.x = -0.12; h.userData.head.add(hat);
    h.userData.hair.children.forEach((c, i) => { if (c.position && c.position.y > 0.25 && c.position.z < 0.2) c.visible = false; });
    setFace(h, { lid: 0.5, gx: 0.55 });
    pose(h, { head: [0, 0.2, 0.04], armR: [[-0.6, 0.15, 0.25], [-1.25, 0.4, 0]], armL: [[0.05, 0, 0.18], [-0.25, 0, 0]] });
    camera.position.set(0.3, 1.45, 5.4); camera.lookAt(0.2, 1.15, 0);
    return { scene, camera, caption: 'COOK', bgBlur: 3, grade: 'rgba(255,200,130,0.3)' };
  } },

  // SEA — WS high angle, drifting in a cooking pot on teal cartoon water at dusk
  sea: { build() {
    const { scene, camera, key } = base(36);
    key.color.set(0xffd2a8); key.position.set(-4, 6, 2);
    scene.add(skyDome(0x3e4fa0, 0xc79ac6, 0xf2b59a));
    // water: teal plane with hand-drawn white swirl lines
    const wc = document.createElement('canvas'); wc.width = wc.height = 1024; const w = wc.getContext('2d');
    w.fillStyle = '#2fa7b5'; w.fillRect(0, 0, 1024, 1024);
    w.fillStyle = '#2593a6'; for (let i = 0; i < 40; i++) { w.beginPath(); w.ellipse(rnd() * 1024, rnd() * 1024, 60 + rnd() * 120, 20 + rnd() * 40, rnd() * 3, 0, 7); w.fill(); }
    w.strokeStyle = 'rgba(235,255,255,0.9)'; w.lineCap = 'round';
    for (let i = 0; i < 26; i++) { w.lineWidth = 3 + rnd() * 5; w.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; w.moveTo(x, y);
      for (let k = 0; k < 4; k++) { w.quadraticCurveTo(x + (rnd() - 0.5) * 200, y + (rnd() - 0.5) * 120, x += (rnd() - 0.3) * 160, y += (rnd() - 0.5) * 80); } w.stroke(); }
    const wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 6); wt.colorSpace = THREE.SRGBColorSpace;
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon(0xffffff, { map: wt })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; scene.add(sea);
    // distant toon clouds + floating ice chunks
    for (const [x, z, s] of [[-14, -40, 4], [12, -46, 5], [0, -60, 6]]) { const c = toBG(puff(8, s, 0xf6e7f0, 0x9b84b4, 1.6, 0.12)); c.position.set(x, 6 + s, z); scene.add(c); }
    for (let i = 0; i < 9; i++) { const ice = inked(new THREE.BoxGeometry(0.4, 0.3, 0.4), toon(0xf4fbff), 0.02); ice.position.set((rnd() - 0.5) * 7, 0.08, -rnd() * 6 + 1); ice.rotation.set(rnd(), rnd(), rnd()); scene.add(ice); }
    // orange cooking pot (boat)
    const pot = new THREE.Group(); scene.add(pot);
    const shell = inked(new THREE.CylinderGeometry(0.95, 0.8, 0.7, 40, 1, true), toon(0xe5672f, { side: THREE.DoubleSide }), 0.035);
    pot.add(shell);
    const lip = inked(new THREE.TorusGeometry(0.95, 0.06, 10, 48), toon(0xf08a4a), 0.02); lip.rotation.x = Math.PI / 2; lip.position.y = 0.35; pot.add(lip);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.025, 6, 48), flat(0xf6c247)); band.rotation.x = Math.PI / 2; band.position.y = 0.12; pot.add(band);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), toon(0xc9552a)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -0.34; pot.add(bottom);
    for (const s of [-1, 1]) { const hd = inked(new THREE.TorusGeometry(0.14, 0.04, 8, 16, Math.PI), toon(0xe5672f), 0.015); hd.position.set(s * 1.0, 0.25, 0); hd.rotation.z = s * -Math.PI / 2; pot.add(hd); }
    pot.position.y = 0.15; pot.rotation.z = 0.06;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.25, 48), flat(0xe9fbff, { transparent: true, opacity: 0.7 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; scene.add(ring);
    const h = makeHero(); pot.add(h); h.position.set(0, -0.55, 0); h.rotation.y = 0.35;
    setFace(h, { lid: 0.52, gx: -0.45 });
    pose(h, { head: [-0.12, -0.1, 0.05], legL: [[-1.5, 0, 0.15], [1.4, 0, 0]], legR: [[-1.5, 0, -0.15], [1.4, 0, 0]],
      armR: [[-1.0, 0.2, 0.3], [-1.4, 0.35, 0]], armL: [[0.3, 0, 1.1], [-0.2, 0, 0]] });
    camera.position.set(2.2, 3.6, 4.6); camera.lookAt(0, 0.9, 0);
    return { scene, camera, caption: 'DRIFTS', capColor: '#ffffff', bgBlur: 2, grade: 'rgba(255,170,150,0.28)' };
  } },

  // TEST CLIP (6 s): pupil glance -> slow blink -> glance back -> content bite -> smirk at camera
  clip: { build() {
    const B = SCENES.hook.build();
    const { scene, camera, h, ex, ex2 } = B;
    const clouds = scene.children.filter(c => c.type === 'Group' && c !== h && c !== ex && c !== ex2);
    const sm = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    const lerp = (a, b, k) => a + (b - a) * k;
    const lerpV = (A, Bv, k) => A.map((v, i) => lerp(v, Bv[i], k));
    const armRest = [[-0.55, 0.15, 0.3], [-1.2, 0.4, 0], [0, 0, 0]];
    const armBite = [[-1.9, -1.0, 0.1], [-1.1, -0.4, 0], [0.25, 0, 0]];
    const caps = [[0, 'WHAT IF'], [0.5, 'THE'], [0.85, 'LUCKIEST', '#7bea5a'], [1.5, 'MAN'], [1.9, 'ALIVE'], [2.5, 'WAS IN'],
                  [3.1, 'WORLD'], [3.6, 'WAR TWO?', '#ffe14a'], [4.4, "HE'S"], [4.9, 'UNBOTHERED', '#7bea5a']];
    const cam0 = camera.position.clone();
    return { ...B, duration: 6, update(t) {
      // gaze
      let gx = 0.55;
      gx = lerp(gx, -0.6, sm(0.9, 1.3, t));
      gx = lerp(gx, 0.2, sm(2.9, 3.3, t));
      gx = lerp(gx, 0.0, sm(4.9, 5.3, t));
      // slow blink at 2.3 s: 3 frames down, 2 hold, 4 up
      let lid = 0.5, low = 0, mouth = 'smirk';
      const b0 = 2.3; if (t >= b0 && t < b0 + 0.3) {
        if (t < b0 + 0.1) lid = lerp(0.5, 1, (t - b0) / 0.1);
        else if (t < b0 + 0.167) lid = 1;
        else lid = lerp(1, 0.5, (t - b0 - 0.167) / 0.133);
      }
      // bite: raise sandwich, eyes close content, chew, lower
      const up = sm(3.5, 4.05, t) * (1 - sm(4.85, 5.35, t));
      const content = sm(3.85, 4.05, t) * (1 - sm(4.9, 5.1, t));
      lid = Math.max(lid, lerp(0.5, 0.97, content)); low = 0.35 * content;
      if (t > 4.12 && t < 5.0) mouth = 'chew';
      const chew = (t > 4.12 && t < 4.95) ? Math.sin((t - 4.12) * 22) * 0.03 : 0;
      setFace(h, { lid, low, gx, mouth, brow: content * -0.15 });
      const arm = [0, 1, 2].map(i => lerpV(armRest[i], armBite[i], up));
      // gentle falling float + sway
      const bob = Math.sin(t * 1.6) * 0.03;
      h.position.y = bob; h.rotation.z = 0.12 + Math.sin(t * 1.1) * 0.03;
      pose(h, { head: [0.05 + chew + up * 0.12, 0.15 - up * 0.1, -0.06], armR: arm, armL: [[-0.2, 0, 0.9], [-0.6, 0, 0.3]],
        legL: [[-1.2, 0, 0.1], [1.3 + Math.sin(t * 2) * 0.05, 0, 0]], legR: [[-0.9, 0, -0.15], [0.9, 0, 0]] });
      // world rushes upward (he's falling); explosions billow
      clouds.forEach((c, i) => { c.userData.y0 ??= c.position.y; c.position.y = c.userData.y0 + t * (0.35 + i * 0.12); });
      ex.scale.setScalar(1 + t * 0.05 + Math.sin(t * 3) * 0.02); ex2.scale.setScalar(1 + Math.sin(t * 2.4 + 1) * 0.03);
      // slow push-in (~3 %/s)
      h.updateMatrixWorld(true);
      const hp = new THREE.Vector3(); h.userData.head.getWorldPosition(hp);
      camera.position.set(hp.x + 0.15, hp.y - 0.05, hp.z + 3.0 - t * 0.08);
      camera.lookAt(hp.x + 0.05, hp.y - 0.32, hp.z);
      // caption chunk + pop-in 70% -> 100% over 3 frames
      let ci = 0; for (let i = 0; i < caps.length; i++) if (t >= caps[i][0]) ci = i;
      const c = caps[ci]; const k = Math.min(1, (t - c[0]) / 0.1);
      return { caption: c[1], capColor: c[2] || '#ffffff', capScale: 0.7 + 0.3 * k };
    } };
  } },
};
