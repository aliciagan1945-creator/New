// WALANG PRENO: one continuous first-person bike run. Everything on screen is a pure function of t.
import { THREE, rng, clamp, lerp, ss, curve, group, mesh, add, INK, canvas } from './kit.js';
import { buildWorld, buildSky } from './world.js'; import { makeBike, makeChicken } from './cast.js'; import { OB } from './props.js';
export const DUR = 30.4;
// [measured] HUD ticks (150 BPM grid: 1.6 s or 0.8 s apart) and dodge directions
export const T = [1.7, 3.3, 4.9, 6.5, 8.1, 8.9, 9.7, 11.3, 12.9, 13.7, 15.3, 16.9, 18.5, 20.1, 21.7, 23.3, 24.1, 24.9, 25.7, 27.5];
export const DIR = 'R L D U L R D U L D R L D R L R D L R L'.split(' ');
export const VFOV = 71.2, PITCH = 3.33, EYE = 1.35; // [measured from horizon and keystone]
const K = { // offsets in seconds from the tick
  roll: [[-.5, 0], [-.4, 9.3], [-.3, 12], [-.2, 10], [-.1, 7], [0, 6.2], [.1, 1], [.2, -2.6], [.3, -3.8], [.4, -1.5], [.5, 0]],     // [measured] degrees
  bar: [[-.55, 0], [-.4, 14], [-.28, 32], [-.15, 20], [0, 5], [.1, -7], [.22, -14], [.32, -12], [.45, 0]],                               // [measured] degrees
  x: [[-.64, 0], [-.48, .52], [-.34, 1.08], [-.15, 1.32], [.02, 1.15], [.18, .4], [.32, -.06], [.5, 0]],
  duckY: [[-.5, 0], [-.4, -.07], [-.3, -.19], [-.2, -.28], [0, -.29], [.1, -.24], [.2, -.14], [.3, -.05], [.42, .012], [.55, 0]],        // [measured px -> m]
  rigU: [[-1.35, 0], [-1.1, -.18], [-.6, -.19], [-.45, -.15], [-.3, .0], [-.12, .1], [0, .165], [.1, .15], [.2, .09], [.35, 0]],         // [measured px -> m]
  jump: [[-.55, 0], [-.42, .3], [-.25, .72], [-.1, .5], [.02, .05], [.1, -.05], [.25, 0]],
};
const vel = t => 13 + 2 * ss(5.9, 6.9, t) + 2 * ss(21.1, 22.1, t) - 3 * ss(27.1, 28.2, t), DT = 1 / 240, S = [0]; for (let i = 1; i < 36 / DT; i++) S.push(S[i - 1] + DT * vel(i * DT));
export const dist = t => { const u = Math.max(0, t) / DT, i = Math.min(S.length - 2, u | 0); return t < 0 ? t * 13 : lerp(S[i], S[i + 1], u - i); };
// fake-outs: seconds before the tick at which obstacle and arrow change sides [measured 1.15-1.35]; the last one (hard mode jeepney) does it twice
export const SW = { 10: [1.25], 11: [1.25], 13: [1.25], 14: [1.25], 19: [1.38, .9] };
const swq = (i, t) => (SW[i] || []).map(b => ss(T[i] - b, T[i] - b + .22, t)), sideOf = (i, t) => { const q = swq(i, t); return q.reduce((m, v) => m * lerp(-1, 1, v), 1); };
const X_OB = .72, X_RING = 1.32, sgn = d => d === 'R' ? 1 : d === 'L' ? -1 : 0;
// ---------- scene ----------
const W = 720, H = 1280, qs = new URLSearchParams(location.search), Q = +(qs.get('scale') || 1), w = Math.round(W * Q), h = Math.round(H * Q);
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setSize(w, h, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = true;
INK.res.value.set(W, H);
const scene = new THREE.Scene(), FOG = .033; scene.fog = new THREE.FogExp2('#f2e3c6', FOG); INK.fogC.value = scene.fog.color; INK.fogD.value = FOG;
const cam = new THREE.PerspectiveCamera(VFOV, W / H, .08, 700); scene.add(cam);
const world = buildWorld(scene), sky = buildSky(scene);
const sun = new THREE.DirectionalLight('#ffd7a0', 4.2), dome = new THREE.DirectionalLight('#b9ceff', 2.7), hemi = new THREE.HemisphereLight('#bcd0f2', '#c39c70', 1.45);
for (const [l, n] of [[sun, 2048], [dome, 1024]]) { l.castShadow = true; l.shadow.mapSize.set(n, n); const c = l.shadow.camera; c.left = -21; c.right = 21; c.top = 21; c.bottom = -21; c.near = 1; c.far = 90; l.shadow.normalBias = .035; l.shadow.bias = -.0004; scene.add(l, l.target); } scene.add(hemi);
const un = group(cam), bike = makeBike(); un.add(bike.root); const fill = new THREE.PointLight('#ffe2b8', .62, 2.2, 1.6); fill.position.set(-.35, .28, -.35); un.add(fill);
// ---------- red signal rings, arrows, road chevrons ----------
const RED = new THREE.Color(1.9, .035, .02), HOT = new THREE.Color(3.4, .10, .06), basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true, ...o });
function signal() {
  const g = group(scene), m = basic(HOT.clone()), m2 = basic(RED.clone(), { blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), flat = o => (o.castShadow = o.receiveShadow = false, o);
  add(g, flat(mesh(new THREE.TorusGeometry(.52, .021, 10, 60), m))); add(g, flat(mesh(new THREE.TorusGeometry(.52, .05, 8, 60), basic(RED.clone()))), 0, 0, -.03);
  const dashes = group(g); for (let i = 0; i < 9; i++) add(dashes, flat(mesh(new THREE.TorusGeometry(.62 + (i % 2) * .035, .017, 6, 14, .42), m2)), 0, 0, 0, 0, 0, i * .698);
  const disc = add(g, flat(mesh(new THREE.CircleGeometry(.6, 48), basic(new THREE.Color(.20, .012, .01), { opacity: .55, side: THREE.DoubleSide, depthWrite: false }))), 0, 0, -.05);
  const ar = group(g), s = new THREE.Shape(), P = [[-.27, -.034], [.13, -.034], [.0, -.165], [.05, -.21], [.27, 0], [.05, .21], [.0, .165], [.13, .034], [-.27, .034]]; P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); add(ar, flat(mesh(new THREE.ShapeGeometry(s), basic(HOT.clone(), { side: THREE.DoubleSide }))), 0, 0, .02); const a2 = add(ar, flat(mesh(new THREE.ShapeGeometry(s), basic(RED.clone(), { side: THREE.DoubleSide }))), 0, 0, 0); a2.scale.setScalar(1.17);
  return { g, ar, dashes, disc };
}
const chevG = (() => { const s = new THREE.Shape(); [[-.42, 0], [0, .16], [.42, 0], [.42, .055], [0, .215], [-.42, .055]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return new THREE.ShapeGeometry(s); })();
const obs = OB.map((f, i) => make(f, i)); obs.push(make(OB[0], 0, DUR)); // obstacle 1 again: the loop point
function make(f, i, shift = 0) {
  const o = f(), t = T[i] + shift, d = DIR[i], sd = sgn(d), g = group(scene); g.add(o.ob); const side = -sd * (o.xo ?? X_OB); // obstacle blocks the side opposite the arrow
  if (o.npc) { g.add(o.npc); o.npc.position.set((o.nx || 0), 0, o.nz || 0); }
  // one arrow and one obstacle at a time: the next pair appears only after the one before is dodged
  const prev = i > 0 ? T[i - 1] : shift ? T[19] : -9, showOb = prev - .14, showRing = prev - .06;
  const pass = o.pass ?? (sd ? .16 : d === 'D' ? .1 : .2), z0 = -dist(t - pass); g.position.z = z0; const sg = signal(); sg.g.position.z = -dist(t + .0);
  const ch = group(scene); for (let k = 0; k < 4; k++) { const c = mesh(chevG, basic(new THREE.Color(2.2, .05, .03), { side: THREE.DoubleSide, opacity: .9 })); c.castShadow = false; c.rotation.x = -Math.PI / 2; c.position.set(0, .025, 1.5 + k * 1.5); ch.add(c); } ch.position.z = -dist(t - .42);
  return { ...o, z0, pass, g, sg, ch, t, d, sd, side, i, showOb, showRing };
}
// burst shards when a ring is passed, drifting leaves
const shardM = [basic(new THREE.Color(2.6, .12, .09), { side: THREE.DoubleSide }), basic(new THREE.Color(2.2, .7, .55), { side: THREE.DoubleSide })], shards = []; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.075, .035), shardM[i % 2]); shards.push(m); scene.add(m); }
const bits = [], bm = ['#c98a2a', '#6f9a2f', '#e0b23a', '#4d7f2b'].map(c => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .8 })), bg = new THREE.CircleGeometry(.05, 7); bg.scale(1, .5, 1); for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(bg, bm[i % 4]); m.castShadow = true; bits.push(m); scene.add(m); }
// ---------- pose everything for time t ----------
const near = t => { let i = 0; while (i < 20 && t > T[i] + .42) i++; return i; };
// light smoothing of the measured keys so speed and acceleration have no corners
const SK = [-3, -2, -1, 0, 1, 2, 3].map(k => [k * .016, Math.exp(-k * k / 4.5)]), SKW = SK.reduce((a, k) => a + k[1], 0);
function state(t) { const o = { x: 0, roll: 0, bar: 0, y: 0, rig: 0 }; for (const [d, g] of SK) { const s = state0(t + d); for (const k in o) o[k] += s[k] * g / SKW; } return o; }
export { state };
function state0(t) {
  let x = 0, roll = 0, bar = 0, y = 0, rig = 0; for (let i = 0; i <= 20; i++) { const ti = i < 20 ? T[i] : T[0] + DUR, d = i < 20 ? DIR[i] : 'R', u = t - ti; if (u < -1.5 || u > .7) continue; const s = sgn(d);
    if (s) { x += s * curve(K.x, u); roll += s * curve(K.roll, u); bar += s * curve(K.bar, u); } else if (d === 'D') y += curve(K.duckY, u); else { y += curve(K.jump, u); rig += curve(K.rigU, u); } }
  return { x, roll, bar, y, rig };
}
function pose(t) {
  const s = state(t), z = -dist(t), b = Math.sin(t * Math.PI * 2 * 2.05), b2 = Math.sin(t * 13.7) * .5 + Math.sin(t * 21.3) * .5; // [measured] 2.05 Hz bob
  cam.position.set(s.x, EYE + s.y + b * .006 + b2 * .0025, z); cam.rotation.set(-PITCH * Math.PI / 180, 0, -(s.roll + .22 * b) * Math.PI / 180, 'ZXY'); cam.updateMatrixWorld();
  un.rotation.x = PITCH * Math.PI / 180;
  const sb = s.bar * Math.PI / 180; const duck = T.reduce((a, q, i) => DIR[i] === 'D' ? Math.max(a, clamp(-curve(K.duckY, t - q) / .29)) : a, 0), air = T.reduce((a, q, i) => DIR[i] === 'U' ? Math.max(a, clamp(curve(K.jump, t - q) / .72)) : a, 0);
  bike.root.position.set(.1 * Math.sin(sb) * 1.6, -.36 + s.rig - (DIR.includes('D') ? 0 : 0) + duck * .255 - b * .0085, -.935 + duck * .02); bike.root.rotation.z = -sb * .62 + .018 * b2; bike.steer.rotation.y = -sb * .5; bike.wheel.rotation.x = -dist(t) / .3;
  // cat: looks where the next arrow points
  const n = near(t), c = bike.cat; const look = q => { const i = near(q), o = i < 20 ? DIR[i] : 'R', tt = i < 20 ? T[i] : T[0] + DUR, sw = i < 20 && SW[i] && SW[i].filter(b => q < tt - b + .1).length % 2; let k = sgn(o); if (sw) k = -k; let v = k ? (k > 0 ? 1.42 : 4.86) : 3.3; if (q > 22.25 && q < 24.6) v = .28 + .25 * Math.sin(q * 5); if (q > 27.75 && q < 29.95) v = .12; return v; };
  let yaw = 0; for (let k = 0; k < 64; k++) yaw += look(t + .05 - k * .0068) * (1 - Math.cos((k + .5) / 64 * 6.28318)) / 64; c.head.rotation.set(-.06 - air * .2, yaw, .05 * b2 + sb * .25 * Math.cos(yaw), 'YXZ');
  c.body.scale.set(1 + duck * .12, 1 - duck * .38, 1); c.head.position.y = .245 - duck * .085 + b * .004; c.root.position.y = -.082 + air * .055; c.root.rotation.y = yaw < 1.2 ? Math.PI * clamp(1 - yaw / 1.2) * .92 : 0; if (yaw < 1.2) c.head.rotation.y = yaw - c.root.rotation.y; c.root.rotation.z = sb * .3;
  const scared = t > 21.7 && t < 27.5; c.face(t > 27.75 && t < 29.95 ? 'happy' : duck > .5 ? 'shut' : scared ? 'wide' : ((t + 34) % 3.4) < .12 ? 'shut' : 'open');
  world.cull(z); world.wave(t); sky.position.copy(cam.position);
  for (const o of obs) { const u = o.t - t, vis = u < 4.2 && u > -.7; o.g.visible = vis && t >= o.showOb; o.ch.visible = vis && t >= o.showRing; o.sg.g.visible = vis && u > .02 && t >= o.showRing; const pop = ss(o.showRing, o.showRing + .14, t), rise = ss(o.showOb, o.showOb + .24, t); if (!vis) continue; const sq = o.t < DUR ? swq(o.i, t) : [], m = o.t < DUR ? sideOf(o.i, t) : 1; if (o.drive) { o.drive(t, u, m, o.side * (sideOf(o.i, t + .04) - sideOf(o.i, t - .04)) / .08); o.g.position.z = o.z0 - o.rush * Math.max(0, u - o.pass); }
    o.g.position.x = o.side * m; if (o.npc && o.nx) { o.npc.position.y = .05 * Math.abs(Math.sin(t * 7 + o.i)); o.npc.rotation.z = .05 * Math.sin(t * 7 + o.i); const c = o.npc.userData.card; if (c) { const dx = cam.position.x - o.g.position.x - o.npc.position.x, dz = Math.max(.6, cam.position.z - o.g.position.z - o.npc.position.z); c.rotation.set(0, clamp(Math.atan2(dx, dz), -.8, .8), .045 * Math.sin(t * 9 + o.i)); } }
    o.sg.g.position.set(o.sd * X_RING * m, o.d === 'D' ? .92 : o.d === 'U' ? 1.75 : EYE, o.sg.g.position.z); const base = o.d === 'R' ? 0 : o.d === 'L' ? Math.PI : o.d === 'U' ? Math.PI / 2 : -Math.PI / 2; o.sg.ar.rotation.z = base + sq.reduce((a, q) => a + (1 - q) * Math.PI, 0); o.sg.dashes.rotation.z = -t * 3; const near1 = ss(.03, .17, u); o.sg.g.traverse(e => { if (e.material) e.material.opacity = (e.material.userData.op ??= e.material.opacity) * near1; }); // fades as it reaches the camera, so it never fills the screen red
    o.sg.g.scale.setScalar(Math.max(.01, pop + .35 * Math.sin(pop * Math.PI)) * (1 + .04 * Math.sin(t * Math.PI * 5))); o.g.scale.setScalar(Math.max(.01, rise)); o.ch.position.x = o.sd * X_RING * .8 * m; o.ch.children.forEach((c, i) => c.material.opacity = .35 + .6 * (.5 + .5 * Math.sin(t * 12 + i * 1.4)));
    o.ob.traverse(e => { if (e.userData.wave) e.rotation.x = .07 * Math.sin(t * 6 + e.position.x); }); }
  chickens(t);
  const lp = T.findLastIndex(q => q <= t), v = lp >= 0 ? t - T[lp] : 9; shards.forEach((m, i) => { m.visible = v < .5; if (!m.visible) return; const r = rng(lp * 100 + i), a = r() * 6.28, q = .35 + r() * .35, sp = 1.2 + r() * 2.6; m.position.set(sgn(DIR[lp]) * X_RING + Math.cos(a) * (q + sp * v), (DIR[lp] === 'D' ? .92 : DIR[lp] === 'U' ? 1.7 : EYE) + Math.sin(a) * (q + sp * v) - 3 * v * v, -dist(T[lp]) - 1.2 - (11 + r() * 5) * v - r()); m.rotation.set(r() * 6 + v * 9, r() * 6 + v * 7, r() * 6); m.scale.setScalar((1 - v / .5) * 1.3); });
  bits.forEach((m, i) => { const r = rng(900 + i), span = 26, z0 = r() * span, k = ((z0 - dist(t) * .93) % span + span) % span; m.position.set((r() - .5) * 4.4 + Math.sin(t * 1.4 + i) * .3, .25 + r() * 3 + Math.sin(t * 2 + i) * .15, z - span + (span - k) - .6 > z - 1.3 ? z - 1.4 - r() * 3 : z - 1.6 - k); m.rotation.set(t * 3 + i, t * 2.3 + i, i); });
}
// chickens flush across the street: [time in mid street, from side, metres ahead of the camera, peak height, colour]
const CK = [{ body: '#f6efe2', wing: '#fffaf0', tail: '#efe4cf' }, { body: '#b5501e', wing: '#d9782c', tail: '#17362c' }, { body: '#3a2a26', wing: '#5a3d32', tail: '#1b4a3c' }, { body: '#e0a441', wing: '#f1c56c', tail: '#8a4a1e' }];
const FLY = [[.95, -1, 6.5, 2.35, 1], [2.05, 1, 7.5, 2.5, 0], [2.3, 1, 5.2, 2.1, 3], [3.75, -1, 6, 2.9, 2], [5.55, 1, 6.2, 2.3, 1], [5.8, 1, 7.6, 2.8, 0], [7.2, -1, 5.4, 2.4, 3], [10.35, 1, 5.6, 2.2, 1], [10.6, -1, 7.4, 2.7, 0], [12.05, 1, 5.2, 2.55, 2], [14.5, -1, 5.6, 2.6, 0], [16.05, 1, 6, 2.7, 1], [17.55, -1, 6.4, 2.6, 3], [19.15, 1, 5.4, 2.5, 0], [20.95, -1, 5, 2.4, 1], [22.4, 1, 5, 2.3, 0], [22.55, -1, 6.4, 2.7, 1], [22.75, 1, 7.6, 2.9, 3], [24.9, -1, 5.4, 2.5, 2], [26.5, 1, 5.6, 2.5, 0], [28.3, -1, 6.5, 2.5, 1], [28.75, 1, 5, 2.2, 0]];
const birds = FLY.map(f => { const b = makeChicken(CK[f[4]]); scene.add(b.root); return b; }), fm = CK.map(c => new THREE.MeshStandardMaterial({ color: c.wing, side: THREE.DoubleSide, roughness: .8 })), fgz = new THREE.CircleGeometry(.05, 8); fgz.scale(.45, 1.3, 1);
const feathers = FLY.map((f, n) => Array.from({ length: 9 }, () => { const m = new THREE.Mesh(fgz, fm[f[4]]); m.castShadow = true; scene.add(m); return m; }));
function chickens(t) {
  FLY.forEach(([c, side, ahead, top, k], n) => { const u = (t - c) / .75, b = birds[n].root, on = Math.abs(u) < 1.15; b.visible = on; const z0 = -dist(c) - ahead, X = v => side * -2.5 * v, Y = v => .55 + (top - .55) * (1 - .62 * v * v);
    if (on) { b.position.set(X(u), Y(u) + .05 * Math.sin(t * 53), z0 - (t - c) * vel(c) * .8); b.rotation.set(-.35 + .5 * u, -side * Math.PI / 2 + side * .75, side * .18, 'YXZ'); b.scale.setScalar(1.15); birds[n].flap(t + n * .13); }
    feathers[n].forEach((m, i) => { const r = rng(n * 50 + i), v0 = -.9 + r() * 1.5, age = (u - v0) * .75; m.visible = age > 0 && age < .9; if (!m.visible) return; const cz = z0 - v0 * .75 * vel(c) * .8 - age * 5; m.position.set(X(v0) + (r() - .5) * .5 + Math.sin(age * 9 + i) * .14, Y(v0) - age * .7 + r() * .3, cz); m.rotation.set(age * 6 + i, age * 4 + i * 2, r() * 6); m.scale.setScalar(1.25); }); });
}
// ---------- accumulation renderer: motion blur + soft sun + sky occlusion + anti-aliasing ----------
const RT = (a, b, o = {}) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
const one = RT(w, h, { depthBuffer: true }), acc = RT(w, h), b1 = RT(w >> 2, h >> 2), b2 = RT(w >> 2, h >> 2), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsS = new THREE.Scene(); fsS.add(fsq); fsq.frustumCulled = false;
const V = `varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }`, sm = (f, un, o = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u; uniform sampler2D a; ' + f, uniforms: { a: { value: null }, ...un }, depthTest: false, depthWrite: false, ...o });
const mAdd = sm(`uniform float k; void main(){ gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(12.))*k,1.); }`, { k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
const mBlur = sm(`uniform vec2 d; uniform float th; void main(){ vec3 s=vec3(0.); float W=0.; for(int i=-10;i<=10;i++){ float g=exp(-float(i*i)/40.); vec3 c=texture2D(a,u+d*float(i)).rgb; s+=max(c-th,0.)*g; W+=g; } gl_FragColor=vec4(s/W,1.); }`, { d: { value: new THREE.Vector2() }, th: { value: 0 } });
const mFin = sm(`uniform sampler2D b; uniform float t,sp; uniform vec2 px; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 tm(vec3 x){ x*=.82; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
 void main(){ vec2 c=vec2(.5,.54), q=u-c; float r=length(q*vec2(.62,1.)); vec3 s=vec3(0.); float e=smoothstep(.30,.62,r)*(.010+.02*sp); for(int i=0;i<7;i++) s+=texture2D(a,u-q*e*(float(i)-3.)).rgb; s/=7.; vec3 l=vec3(0.); l+=texture2D(a,u+px*vec2(1,0)).rgb+texture2D(a,u-px*vec2(1,0)).rgb+texture2D(a,u+px*vec2(0,1)).rgb+texture2D(a,u-px*vec2(0,1)).rgb; s=max(s+(1.-smoothstep(.25,.4,r))*(texture2D(a,u).rgb*4.-l)*.18,0.);
  s+=texture2D(b,u).rgb*.38; s*=1.-.34*smoothstep(.34,.80,r); s=tm(s); float Y=dot(s,vec3(.2126,.7152,.0722)); s=mix(vec3(Y),s,.94); s=mix(s,s*s*(3.-2.*s),.22);
  float an=atan(q.y,q.x*.62)*26.; float id=floor(an); float ln=step(.86,h(vec2(id,floor(t*15.))))*smoothstep(.10,.0,abs(fract(an)-.5))*smoothstep(.34,.62,r); s=mix(s,vec3(1.),ln*sp*.6);
  s=mix(s*12.92,1.055*pow(max(s,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),s)); s+=(h(u*vec2(720.,1280.)+t)-.5)*.012; gl_FragColor=vec4(s,1.); }`, { b: { value: null }, t: { value: 0 }, sp: { value: 0 }, px: { value: new THREE.Vector2(1 / w, 1 / h) } });
const quad = (m, src, dst) => { fsq.material = m; m.uniforms.a.value = src; R.setRenderTarget(dst); R.render(fsS, ocam); };
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const SHUTTER = .62 / 30; // [estimated] shutter from smear length
export function renderAt(t, N = 24, rate = 1) {
  R.autoClear = true; R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear();
  for (let j = 0; j < N; j++) {
    const k = j + 1, tj = t + SHUTTER * rate * ((j + .5) / N - .5); pose(tj);
    cam.setViewOffset(w, h, hal(k, 2) - .5, hal(k, 3) - .5, w, h);
    const C = new THREE.Vector3(0, 0, cam.position.z - 15), jx = (hal(k, 5) - .5) * .07, jz = (hal(k, 7) - .5) * .07; sun.target.position.copy(C); sun.position.copy(C).add(new THREE.Vector3(-.74 + jx, 1.05, .30 + jz).normalize().multiplyScalar(45));
    const a = 6.2832 * hal(k, 2), r = Math.sqrt(hal(k, 3)) * .93; dome.target.position.copy(C); dome.position.copy(C).add(new THREE.Vector3(Math.cos(a) * r, Math.sqrt(1 - r * r) + .05, Math.sin(a) * r).multiplyScalar(45)); sun.target.updateMatrixWorld(); dome.target.updateMatrixWorld();
    R.autoClear = true; R.setRenderTarget(one); R.render(scene, cam); R.autoClear = false; mAdd.uniforms.k.value = 1 / N; quad(mAdd, one.texture, acc);
  }
  cam.clearViewOffset(); R.autoClear = true; mBlur.uniforms.th.value = 1.05; mBlur.uniforms.d.value.set(1.2 / (w >> 2), 0); quad(mBlur, acc.texture, b1); mBlur.uniforms.th.value = 0; mBlur.uniforms.d.value.set(0, 1.2 / (h >> 2)); quad(mBlur, b1.texture, b2);
  mFin.uniforms.b.value = b2.texture; mFin.uniforms.t.value = t; const s = state(t); mFin.uniforms.sp.value = clamp(Math.abs(s.roll) / 14 + Math.abs(s.y) * .9 + (t > 21.7 && t < 27.5 ? .35 : 0)); quad(mFin, acc.texture, null);
}
// ---------- score counter, as measured in the reference (no captions) ----------
const out = document.getElementById('out'); out.width = w; out.height = h; const g2 = out.getContext('2d');
export function compose(t, hud) {
  g2.drawImage(R.domElement, 0, 0); if (!hud) return; let n = 1 + T.filter(q => q <= t).length; if (t > 27.5) { if (t < 29.95) return; n = 1; } n = Math.min(n, 20); const since = t - (T[n - 2] ?? -9), pop = since < .06 ? clamp(since / .06) : clamp(1 - (since - .06) / .25), k = Math.max(0, 1 - Math.abs(t - (T[n - 2] ?? -9) - .06) / .14);
  g2.save(); g2.scale(Q, Q); g2.translate(360, 191); g2.scale(1 + .12 * k, 1 + .12 * k); g2.fillStyle = 'rgba(28,26,40,.92)'; g2.beginPath(); g2.roundRect(-65, -24, 130, 48, 24); g2.fill(); g2.fillStyle = '#fff6e4'; g2.font = '31px Lilita'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(`${n} / 20`, 0, 2); g2.restore(); g2.save(); g2.scale(Q, Q); for (let i = 0; i < 20; i++) { g2.beginPath(); g2.arc(163 + i * 20.7, 238, 6.2 * (i === n - 1 ? 1 + .4 * pop : 1), 0, 7); g2.fillStyle = i < n ? '#ffc52e' : 'rgba(235,235,240,.75)'; g2.fill(); g2.lineWidth = 2.6; g2.strokeStyle = '#2a2836'; g2.stroke(); } g2.restore();
}
window.clearance = () => obs.map(o => { const a = state(o.t - o.pass), b = state(o.t - o.pass - .07); return [o.i + 1, o.d, a.x, b.x, a.y, b.y, o.g.position.z - o.z0]; });
window.motion = ts => ts.map(t => { pose(t); const s = state(t); return [t, s.roll, cam.position.x, cam.position.y, cam.position.z, bike.root.rotation.z, bike.root.position.y, bike.cat.head.rotation.y + bike.cat.root.rotation.y]; });
window.shoot = (t, N, hud, rate = 1) => { renderAt(t, N, rate); compose(t, hud); return out.toDataURL('image/png'); };
await document.fonts.load('30px Lilita'); window.ready = true;
