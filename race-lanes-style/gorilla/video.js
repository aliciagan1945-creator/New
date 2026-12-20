import * as THREE from 'three';
import { linear, glow, drawRig, cycle, PZ, mixPose, P, inkShape, rng } from './paint.js';
import { drawGorilla, gorFist, GOR_EYE } from './gorilla.js';
import { ENVS, WS } from './envs.js';
import * as PR from './props.js';
import { FILM } from './film.js';

const W = 1080, H = 1920, S = 2, FPS = FILM.fps;
const FOV = 18, CAMZ = 40, VH0 = 2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const PANEL = { x: 90, w: 900, h: 264, tops: [300, 576, 852, 1128] };
const HOOK = { y: 333, w: 1080, h: 1137 };
const PXM = 9; // play-layer pixels scrolled per metre
const OGRE_S = 0.62, STICK_H = 39;
const lightning = (t) => { let a = 0; for (const L of (FILM.storm || [])) { const u = t - L; if (u >= 0 && u < 0.5) a = Math.max(a, u < 0.06 ? 0.55 : u < 0.12 ? 0.1 : u < 0.18 ? 0.45 : 0.45 * (1 - (u - 0.18) / 0.32)); } return a; };

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false; renderer.outputColorSpace = THREE.SRGBColorSpace;
const hud = document.getElementById('hud').getContext('2d');
const out = document.getElementById('out').getContext('2d');

// ------------------------------------------------------------------ helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
function interp(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) { const u = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]); return keys[i][1] + (keys[i + 1][1] - keys[i][1]) * ease(u); } return keys[keys.length - 1][1]; }
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const x = c.getContext('2d'); x.scale(S, S); return [c, x]; }
function tex(c, rep = false) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = THREE.RepeatWrapping; } return t; }

const POST_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const POST_FS = `precision highp float; varying vec2 vUv; uniform sampler2D t,tE; uniform vec2 res,focus; uniform vec3 tint; uniform vec4 flash;
  uniform float tintAmt,vig,bloom,sat,lift,fadeB,fadeT,expo,dim;
  void main(){
    vec3 c=texture2D(t,vUv).rgb*expo; vec3 b=vec3(0.); float n=0.;
    for(int r=1;r<=4;r++){ float rad=float(r*r)*9.; for(int k=0;k<12;k++){ float a=6.2831*float(k)/12.+float(r); b+=texture2D(tE,vUv+vec2(cos(a),sin(a))*rad/res).rgb/float(r); n+=1./float(r);} }
    c+=b/n*bloom*1.3;
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat);
    c=mix(c,c*tint,tintAmt*2.); c=c*(1.-lift)+lift;
    vec2 asp=vec2(res.x/res.y,1.); float d=distance(vUv*asp,focus*asp)/asp.x; c*=1.-vig*smoothstep(.2,.9,d*1.2);
    c=mix(c,flash.rgb,flash.a); c*=dim;
    if(fadeB>0.) c*=smoothstep(0.,fadeB,vUv.y); if(fadeT>0.) c*=smoothstep(1.,1.-fadeT,vUv.y);
    gl_FragColor=vec4(c,1.);
  }`;

// A View = perspective scene of cards + render targets + post quad
class View {
  constructor(w, h) {
    this.w = w; this.h = h; this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(FOV, w / h, 0.1, 500); this.cam.position.set(0, 0, CAMZ);
    this.rt = new THREE.WebGLRenderTarget(w * S, h * S, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    this.rtE = new THREE.WebGLRenderTarget(w, h, { colorSpace: THREE.SRGBColorSpace });
    this.post = new THREE.ShaderMaterial({ vertexShader: POST_VS, fragmentShader: POST_FS, depthTest: false, depthWrite: false, uniforms: {
      t: { value: this.rt.texture }, tE: { value: this.rtE.texture }, res: { value: new THREE.Vector2(w * S, h * S) }, focus: { value: new THREE.Vector2(.6, .5) },
      tint: { value: new THREE.Vector3(1, 1, 1) }, flash: { value: new THREE.Vector4(0, 0, 0, 0) }, tintAmt: { value: 0 }, vig: { value: .4 }, bloom: { value: 1 }, sat: { value: 1 },
      lift: { value: 0 }, fadeB: { value: 0 }, fadeT: { value: 0 }, expo: { value: 1 }, dim: { value: 1 } } });
    this.pscene = new THREE.Scene(); this.pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
    this.pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  card(texture, z, add = false, order = 0) {
    const vh = VH0 * (CAMZ - z) / CAMZ;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(vh * this.w / this.h, vh), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.position.z = z; m.renderOrder = order; if (add) m.layers.enable(1); this.scene.add(m); return m;
  }
  setPost(p) { const u = this.post.uniforms; u.tint.value.set(...p.tint); u.tintAmt.value = p.tintAmt; u.vig.value = p.vig; u.focus.value.set(...p.focus); u.bloom.value = p.bloom; u.sat.value = p.sat; u.lift.value = p.lift || 0; u.expo.value = p.expo || 1; u.fadeB.value = (p.fadeBottom || 0) / this.h; u.fadeT.value = (p.fadeTop || 0) / this.h; }
  draw(x, top, shake = [0, 0]) {
    this.cam.position.x = shake[0] * VH0 / this.h; this.cam.position.y = -shake[1] * VH0 / this.h;
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0, 1); renderer.clear(); this.cam.layers.set(0); renderer.render(this.scene, this.cam);
    renderer.setRenderTarget(this.rtE); renderer.clear(); this.cam.layers.set(1); renderer.render(this.scene, this.cam); this.cam.layers.set(0);
    renderer.setRenderTarget(null); const y = H - top - this.h;
    renderer.setViewport(x, y, this.w, this.h); renderer.setScissor(x, y, this.w, this.h); renderer.setScissorTest(true); renderer.render(this.pscene, this.pcam); renderer.setScissorTest(false);
  }
}

// ------------------------------------------------------------------ lane state from beats
function laneState(L, t) {
  const st = { env: 'forest', act: 'stand', actT: 0, prevAct: 'stand', sx: 525, sxFrom: 525, sxT: 0, tw: 0.4, hipY: null, rot: 0, spin: 0, spinT: 0, arc: null, arcT: 0, flip: false, face: null,
    headMark: false, bandage: false, glow: null, fx: null, props: [], propsT: 0, say: null, sayT: 0, label: L.label, color: L.color, hi: L.hi, border: null, ghost: false,
    ogre: { x: 120, xFrom: 120, xT: 0, expr: 'angry', swingT: -9, roarT: -9, tripT: -9, dance: false, stir: false, hold: false }, flashes: [], envT: 0 };
  for (const b of L.beats) {
    if (b.t > t) break;
    if (b.env && b.env !== st.env) { st.env = b.env; st.envT = b.t; }
    if (b.env && b.t === L.beats[0].t) st.envT = -9;
    if (b.act) { st.prevAct = st.act; st.act = b.act; st.actT = b.t; }
    if (b.sx != null) { st.sxFrom = curSx(st, b.t); st.sx = b.sx; st.sxT = b.t; st.tw = b.tw ?? 0.4; }
    for (const k of ['hipY', 'rot', 'flip', 'face', 'headMark', 'bandage', 'glow', 'fx', 'label', 'color', 'hi', 'border', 'ghost']) if (b[k] !== undefined) st[k] = b[k];
    if (b.spin !== undefined) { st.spin = b.spin; st.spinT = b.t; }
    if (b.arc) { st.arc = b.arc; st.arcT = b.t; } else if (b.act) st.arc = null;
    if (b.props) { st.props = b.props; st.propsT = b.t; }
    if (b.say !== undefined) { st.say = b.say; st.sayT = b.t; }
    if (b.flash) st.flashes.push({ ...b.flash, t: b.t });
    if (b.ogre) { const o = b.ogre, g = st.ogre;
      if (o.x != null) { g.xFrom = curOx(g, b.t); g.x = o.x; g.xT = b.t; }
      if (o.expr) g.expr = o.expr; if (o.swing) g.swingT = b.t; if (o.roar) g.roarT = b.t; if (o.trip) g.tripT = b.t;
      if (o.dance !== undefined) g.dance = o.dance; if (o.stir !== undefined) g.stir = o.stir; if (o.hold !== undefined) g.hold = o.hold; }
  }
  return st;
}
function curSx(st, t) { const u = st.tw <= 0.02 ? 1 : ease((t - st.sxT) / st.tw); return st.sxFrom + (st.sx - st.sxFrom) * u; }
function curOx(g, t) { const u = ease((t - g.xT) / 0.6); return g.xFrom + (g.x - g.xFrom) * u; }
function actPose(act, t, st) {
  if (act === 'run') return cycle('run', t * 15);
  if (act === 'tangled') return PZ.dangle;
  if (act === 'swing') return { ...PZ.cheer, aF: 2.7, bF: 2.8, aB: 2.4, bB: 2.6, tF: .7 + .3 * Math.sin(t * 5), sF: .2, tB: .2, sB: -.2 };
  if (act === 'pound') return { ...PZ.stand, lean: -.1, aF: 1.0 + .5 * Math.abs(Math.sin(t * 22)), bF: -1.4, aB: -1.0 - .5 * Math.abs(Math.cos(t * 22)), bB: 1.4 };
  if (act === 'walk') return cycle('walk', t * 8);
  if (['flail', 'dance', 'flex'].includes(act)) return cycle(act, t * (act === 'flex' ? 6 : 12));
  return PZ[act] || PZ.stand;
}

// ------------------------------------------------------------------ Lane
class Lane {
  constructor(L, i) {
    this.L = L; this.i = i; this.v = new View(PANEL.w, PANEL.h); this.envs = {};
    [this.playC, this.play] = makeCanvas(PANEL.w, PANEL.h); [this.fxC, this.fx] = makeCanvas(PANEL.w, PANEL.h);
    this.playT = tex(this.playC); this.fxT = tex(this.fxC);
    this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
  }
  env(name) {
    if (this.envs[name]) return this.envs[name];
    const E = ENVS[name], w = PANEL.w, h = PANEL.h, g = { E, meshes: [] };
    const stat = (fn, z, add, ord) => { const [c, x] = makeCanvas(w, h); fn.call(E, x, w, h); const m = this.v.card(tex(c), z, add, ord); g.meshes.push(m); return m; };
    const strip = (fn, z, add, ord, k) => { const [c, x] = makeCanvas(WS, h); fn.call(E, x, WS, h); const t = tex(c, true); t.repeat.x = w / WS; const m = this.v.card(t, z, add, ord); m.userData.k = k; g.meshes.push(m); return m; };
    stat(E.sky, -70, false, 10); strip(E.far, -60, false, 20, 0.15); strip(E.mid, -20, false, 30, 0.5);
    if (E.midAdd) strip(E.midAdd, -19, true, 800, 0.5);
    stat(E.add, 4, true, 850); strip(E.fg, 6, false, 700, 1.4);
    this.envs[name] = g; return g;
  }
  frame(t) {
    const L = this.L, st = laneState(L, t), E = ENVS[st.env], w = PANEL.w, h = PANEL.h;
    const value = interp(L.progress, t), scroll = value * PXM;
    const g = this.env(st.env);
    for (const k in this.envs) for (const m of this.envs[k].meshes) m.visible = k === st.env;
    for (const m of g.meshes) if (m.userData.k != null) m.material.map.offset.x = (scroll * m.userData.k) / WS;
    this.v.setPost(E.post);
    // ---- play layer
    const c = this.play, f = this.fx; c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
    E.ground(c, w, h, scroll);
    const gy = E.groundY;
    const scrollAt = (tt) => interp(L.progress, tt) * PXM;
    const propX = (p) => p.at ? p.at[1] + (scrollAt(p.at[0]) - scroll) : p.move ? p.x - (scroll - scrollAt(st.propsT)) : p.x;
    // props behind characters
    for (const p of st.props) {
      const x = propX(p);
      if (p.k === 'station') { PR.station(c, x, gy + 2); PR.stationGlow(f, x, gy); }
      if (p.k === 'bunch') PR.bananaBunch(c, x, gy - 2);
      if (p.k === 'peels') { PR.banana(c, x, gy - 2, 0.3); PR.banana(c, x + 20, gy, -0.5); }
    }
    // ---- gorilla
    const og = st.ogre, ox = curOx(og, t);
    if (ox > -200) {
      let arm = 3.0 + 0.08 * Math.sin(t * 3 + this.i), armB = 3.45, expr = og.expr, hd = { dx: 0, dy: 2 * Math.sin(t * 5 + this.i), rot: 0.04 * Math.sin(t * 2.3 + this.i) }, dy = -Math.abs(Math.sin(t * 6 + this.i)) * 3;
      const sw = t - og.swingT, SL = 2.7;
      if (sw >= 0 && sw < 1.0) { arm = sw < 0.22 ? 3.0 - 2.7 * ease(sw / 0.22) : sw < 0.36 ? 0.3 + (SL - 0.3) * ease((sw - 0.22) / 0.14) : sw < 0.65 ? SL : SL + 0.3 * ease((sw - 0.65) / 0.35); expr = sw < 0.75 ? 'roar' : expr; dy += sw > 0.36 && sw < 0.5 ? 6 : 0; }
      const pu = t - og.roarT; let pounding = false;
      if (pu >= 0 && pu < 1.0) { expr = 'roar'; hd.rot = -0.15; pounding = true; arm = 1.9 + 0.45 * Math.abs(Math.sin(pu * 26)); armB = 1.7 + 0.45 * Math.abs(Math.cos(pu * 26)); dy -= 6; }
      if (t - og.tripT >= 0 && t - og.tripT < 0.9) { hd.rot = 0.3; dy += 16 * Math.sin((t - og.tripT) / 0.9 * Math.PI); }
      if (og.dance) { hd.rot = 0.18 * Math.sin(t * 8); arm = 1.0 + 0.8 * (0.5 + 0.5 * Math.sin(t * 8)); dy = -Math.abs(Math.sin(t * 8)) * 8; }
      if (og.stir) { arm = 2.0 + 0.2 * Math.sin(t * 6); expr = 'happy'; }
      if (og.hold) arm = 0.85;
      if (expr === 'angry' && (t % 3.1) < 0.1) expr = 'blink';
      const oy = gy + 8 + dy;
      drawGorilla(c, { x: ox, y: oy, s: OGRE_S, arm, armB, expr, head: hd, rim: E.rim, light: E.light, inkW: 3, rimW: 6, look: [3, 1] });
      if (expr === 'angry' || expr === 'roar') { const e = [ox + (GOR_EYE[0] + hd.dx) * OGRE_S, oy + (GOR_EYE[1] + hd.dy) * OGRE_S]; glow(f, e[0], e[1], 16, '#ff2020', 0.9); glow(f, e[0], e[1], 4, '#ffd0c0', 0.9); }
      if (expr === 'sleep') PR.zzz(c, ox + 60, gy - 190, t);
      if (pounding) PR.poundRings(f, ox + 70 * OGRE_S + 20, oy - 160 * OGRE_S, pu);
      if (og.stir) PR.heart(f, ox + 120, gy - 190 - ((t * 30) % 30), 1, 0.9);
      if (sw >= 0.36 && sw < 0.76) { const fp = gorFist(SL), k = (sw - 0.36) / 0.4, ix = ox + fp[0] * OGRE_S, iy = Math.min(oy + fp[1] * OGRE_S + 10, gy - 4);
        PR.starburst(f, ix + 10, iy, 30 + 40 * k, 1 - k); PR.debris(c, ix + 10, gy - 4, k, 7 + this.i, 1, '#3a2a1a'); PR.leafBurst(c, ix, iy - 20, k, 9 + this.i); }
    }
    // ---- stickman
    const sx = curSx(st, t);
    const blend = clamp((t - st.actT) / 0.15, 0, 1);
    let pose = actPose(st.act, t, st); if (blend < 1) pose = mixPose(actPose(st.prevAct, t, st), pose, ease(blend));
    let dy = 0, rot = st.rot || 0;
    if (st.arc) { const u = clamp((t - st.arcT) / st.arc.d, 0, 1); dy = -4 * st.arc.h * u * (1 - u); }
    if (st.spin) rot += (t - st.spinT) * st.spin;
    let hipY = st.hipY;
    if (st.act === 'sit') hipY = gy - 6;
    if (st.act === 'lie') hipY = gy - STICK_H * 0.35, rot = -Math.PI / 2;
    if (st.act === 'frozen') rot = 0;
    if (st.act === 'tangled') { rot = Math.PI + 0.12 * Math.sin(t * 2.5); }
    const tint = E.tint;
    if (st.act === 'inPot') { // pot back already drawn; stickman then the pot front
      drawRig(c, { x: sx, H: STICK_H, pose, hipY, rot, flip: st.flip, tint, face: st.face, glow: st.glow });
      PR.potFront(c, sx, gy + 2);
    } else {
      const J = drawRig(c, { x: sx, ground: gy, H: STICK_H, pose, hipY, rot, dy, flip: st.flip, tint, face: st.face, headMark: st.headMark, bandage: st.bandage, glow: st.glow, injured: st.headMark ? ['kB'] : [] });
      for (const p of st.props) {
        if (p.k === 'banana' && p.hand) PR.banana(c, J.hF[0] + (st.flip ? -6 : 6), J.hF[1] - 2, st.flip ? 2.6 : -0.4, 1.1);
        if (p.k === 'heart') PR.heart(f, J.head[0] + 14, J.head[1] - 26 - ((t * 25) % 20), 1.1, 0.9);
        if (p.k === 'turnip' && p.hand) PR.turnip(c, J.hF[0] + (st.flip ? -6 : 6), J.hF[1] - 4, 0.9);
        if (p.k === 'zzz') PR.zzz(c, J.head[0] + 10, J.head[1] - 10, t);
      }
      if (st.fx === 'fire') { PR.flames(f, J.head[0], J.head[1] - 14, t, 1); PR.smoke(c, J.head[0] - 6, J.head[1] - 30, t); glow(f, J.head[0], J.head[1] - 20, 40, '#ff7a2a', 0.6); }
      if (st.fx === 'gold') { glow(f, J.head[0], J.head[1] + 60, 90, '#ffc24a', 0.45); if (st.act === 'run') PR.speedLines(f, J.hip[0] - 30, J.hip[1] - 30, 5, 90, 'rgba(255,214,110,.8)'); }
      if (st.act === 'run' && !st.fx) PR.speedLines(c, sx - 55, gy - 120, 3, 30, 'rgba(255,255,255,.35)');
      if (st.act === 'tangled') PR.vineTangle(c, J.fF[0], J.fF[1], t);
      if (st.act === 'dangle' && st.ogre.hold) { // gorilla arm gripping the ankles, drawn on top so it reads
        const og2 = st.ogre, ox2 = curOx(og2, t), shx = ox2 + 40 * OGRE_S, shy = gy + 8 - 200 * OGRE_S, fx2 = (J.fF[0] + J.fB[0]) / 2, fy2 = Math.min(J.fF[1], J.fB[1]) + 4;
        c.save(); c.lineCap = 'round'; c.strokeStyle = '#050304'; c.lineWidth = 26; c.beginPath(); c.moveTo(shx, shy); c.quadraticCurveTo((shx + fx2) / 2, fy2 - 30, fx2, fy2); c.stroke();
        c.strokeStyle = '#3a3640'; c.lineWidth = 20; c.stroke(); c.strokeStyle = E.rim; c.lineWidth = 3; c.globalAlpha = 0.8; c.beginPath(); c.moveTo(shx + 4, shy - 9); c.quadraticCurveTo((shx + fx2) / 2, fy2 - 40, fx2, fy2 - 9); c.stroke(); c.restore();
        inkShape(c, P([['M', fx2 - 14, fy2 + 2], ['C', fx2 - 16, fy2 - 16, fx2 + 14, fy2 - 18, fx2 + 14, fy2], ['C', fx2 + 14, fy2 + 12, fx2 - 12, fy2 + 14, fx2 - 14, fy2 + 2], ['Z']]), { fill: '#5e5458', rim: E.rim, light: E.light, rimW: 2, ink: '#050304', inkW: 2.5, innerW: 1 });
      }
      if (st.act === 'swing') PR.swingVine(c, sx + 70, 0, J.hF[0], J.hF[1]);
    }
    // ---- fg props
    this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
    // ---- flash + shake
    let fl = [0, 0, 0, 0];
    for (const F of st.flashes) { const u = t - F.t; if (u >= 0 && u < F.dur + 0.07) { const a = u < 0.07 ? F.a * u / 0.07 : F.a * (1 - (u - 0.07) / F.dur); if (a > fl[3]) fl = [...F.color, a]; } }
    const ue = t - st.envT; if (ue >= 0 && ue < 0.2) { const a = 0.35 * (1 - ue / 0.2); if (a > fl[3]) fl = [1, 1, 1, a]; }
    if (st.env !== 'ranger') { const la = lightning(t + this.i * 0.03); if (la > fl[3]) fl = [0.85, 0.92, 1, la]; }
    this.v.post.uniforms.flash.value.set(...fl);
    let shake = [0, 0]; const sw = t - og.swingT; if (sw > 0.35 && sw < 0.55) { const a = 8 * (1 - (sw - 0.35) / 0.2); shake = [Math.sin(t * 90) * a, Math.cos(t * 77) * a]; }
    this.v.post.uniforms.dim.value = t > FILM.endB ? 1 - 0.3 * clamp((t - FILM.endB) / 0.3, 0, 1) : 1;
    this.v.draw(PANEL.x, PANEL.tops[this.i], shake);
    return { st, value };
  }
}

// ------------------------------------------------------------------ Hook (0 – 1.8 s): storm, red eyes in the dark, the charge and the slam
class Hook {
  constructor() {
    const w = HOOK.w, h = HOOK.h; this.v = new View(w, h);
    const stat = (fn, z, add, ord) => { const [c, x] = makeCanvas(w, h); fn(x, w, h); return this.v.card(tex(c), z, add, ord); };
    stat((c) => {
      c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#080e14'], [0.5, '#122028'], [1, '#0e1812']]); c.fillRect(0, 0, w, h);
      c.fillStyle = '#16242a'; for (const [x, y, r] of [[200, 120, 160], [460, 80, 200], [800, 130, 180], [1000, 90, 150]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      const R = rng(31); for (let x = -20; x < w + 40; x += 70 + R() * 60) { c.fillStyle = '#14221e'; c.fillRect(x, 300, 22 + R() * 14, 800); c.beginPath(); c.arc(x + 14, 320, 90 + R() * 40, 0, 7); c.fill(); }
    }, -60, false, 10);
    stat((c) => { const R = rng(32); for (let x = 260; x < w + 80; x += 200 + R() * 180) { c.fillStyle = '#0a120e'; c.strokeStyle = '#030605'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 30, 1100); c.lineTo(x - 20, 0); c.lineTo(x + 24, 0); c.lineTo(x + 34, 1100); c.fill(); c.stroke();
      c.strokeStyle = '#0e2a16'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 60, 0); c.quadraticCurveTo(x + 80, 300, x + 64, 520 + R() * 200); c.stroke(); } }, -20, false, 30);
    this.boltM = stat((c) => { // lightning bolt + sky glow, only visible during strikes
      glow(c, 760, 120, 520, '#8ab0ff', 0.55);
      c.strokeStyle = '#eef4ff'; c.lineWidth = 7; c.lineJoin = 'miter'; c.beginPath(); let x = 800, y = 0; c.moveTo(x, y); const R = rng(33); while (y < 520) { x += (R() - .55) * 70; y += 40 + R() * 30; c.lineTo(x, y); } c.stroke();
      c.lineWidth = 3; c.stroke();
    }, -40, true, 840);
    stat((c, ww, hh) => { c.fillStyle = linear(c, 0, 760, 0, 1000, [[0, 'rgba(120,150,160,0)'], [0.6, 'rgba(120,150,160,.2)'], [1, 'rgba(120,150,160,0)']]); c.fillRect(0, 760, w, 260); }, 4, true, 850);
    this.rainM = []; for (let k = 0; k < 3; k++) this.rainM.push(stat((c) => { const R = rng(40 + k); c.strokeStyle = 'rgba(190,215,235,.4)'; c.lineWidth = 2.5; for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 12, y + 40); c.stroke(); } }, 5, false, 690));
    stat((c) => { const R = rng(34); for (let x = -40; x < w + 40; x += 60 + R() * 60) { c.fillStyle = '#020504'; c.save(); c.translate(x, h + 30); for (let f = -2; f <= 2; f++) { c.save(); c.rotate(f * 0.35); c.beginPath(); c.ellipse(0, -120, 20, 130, 0, 0, 7); c.fill(); c.restore(); } c.restore(); } }, 6, false, 700);
    [this.playC, this.play] = makeCanvas(w, h); [this.fxC, this.fx] = makeCanvas(w, h);
    this.playT = tex(this.playC); this.fxT = tex(this.fxC); this.v.card(this.playT, 0, false, 500); this.v.card(this.fxT, 0.5, true, 900);
    this.v.setPost({ expo: 1.25, tint: [0.82, 0.92, 1.0], tintAmt: 0.16, vig: 0.6, focus: [0.5, 0.55], bloom: 1.1, sat: 0.85, lift: 0.0, fadeBottom: 200, fadeTop: 30 });
  }
  frame(t) {
    const c = this.play, f = this.fx, w = HOOK.w, h = HOOK.h, gy = 1070, smash = FILM.hook.smash;
    c.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
    const strike = [0.12, smash + 0.02]; let la = 0; for (const s0 of strike) { const u = t - s0; if (u >= 0 && u < 0.35) la = Math.max(la, u < 0.05 ? 1 : u < 0.1 ? 0.2 : 0.8 * (1 - (u - 0.1) / 0.25)); }
    this.boltM.visible = la > 0.3; this.rainM.forEach((m, k) => { m.visible = Math.floor(t * 30) % 3 === k; });
    const ground = P([['M', 0, gy - 10], ['C', 300, gy - 20, 700, gy, w, gy - 8], ['L', w, h], ['L', 0, h], ['Z']]);
    inkShape(c, ground, { fill: linear(c, 0, gy - 20, 0, h, [[0, '#2e281c'], [1, '#0a0806']]), rim: '#9ac8e8', light: [0.4, -0.9], rimW: 5, ink: '#050604', inkW: 6, innerW: 2.5 });
    // gorilla charges in from the left, raises its fist, slams
    const os = 2.5, ox = -260 + 520 * ease(Math.min(1, t / (smash - 0.1))), oy = gy + 40 + (t < smash ? -Math.abs(Math.sin(t * 9)) * 18 : 0);
    let arm; if (t < smash - 0.18) arm = 3.0 - 2.8 * ease(t / (smash - 0.18)); else arm = 0.2 + 2.5 * ease((t - (smash - 0.18)) / 0.18);
    const expr = t < smash + 0.5 ? 'roar' : 'angry', hd = { dx: 0, dy: 4 * Math.sin(t * 6), rot: t < smash ? -0.14 : 0.06 };
    drawGorilla(c, { x: ox, y: oy, s: os, arm, armB: 3.3, expr, head: hd, rim: '#cfe2ff', light: [0.35, -0.94], inkW: 8, rimW: 9 + 10 * la, look: [4, 1] });
    const e = [ox + (GOR_EYE[0] + hd.dx) * os, oy + (GOR_EYE[1] + hd.dy) * os]; glow(f, e[0], e[1], 50, '#ff1a1a', 0.95); glow(f, e[0], e[1], 12, '#ffd8c8', 0.9);
    const fp = gorFist(2.7), ix = ox + fp[0] * os, iy = gy - 6;
    // stickman
    if (t < smash) drawRig(c, { x: 800 + t * 40, ground: gy - 4, H: 105, pose: cycle('run', t * 15), tint: '#f2f4f6' });
    else { const u = t - smash; drawRig(c, { x: 840 + u * 80, hipY: gy - 220 - 600 * u + 700 * u * u, H: 105, pose: cycle('flail', t * 14), rot: u * 6, tint: '#f2f4f6', headMark: true, injured: ['eF'] }); }
    if (t >= smash) { const k = clamp((t - smash) / 0.5, 0, 1); PR.starburst(f, ix + 30, iy - 20, 90 + 140 * k, 1 - k); PR.debris(c, ix + 30, iy, k * 1.4, 3, 2.6, '#3a2a1a'); PR.leafBurst(c, ix + 30, iy - 80, k, 5);
      for (let i = 0; i < 8; i++) { const a = -0.3 - i * 0.3; c.fillStyle = '#b81822'; c.beginPath(); c.arc(900 + Math.cos(a) * 160 * k * (1 + i % 3), gy - 240 + Math.sin(a) * 120 * k + 300 * k * k, 6 + i % 3 * 3, 0, 7); c.fill(); } }
    this.playT.needsUpdate = true; this.fxT.needsUpdate = true;
    const u = t - smash; let fl = [0.8, 0.88, 1, la * 0.45];
    if (u >= 0 && u < 0.3) { const a = u < 0.07 ? 0.6 * u / 0.07 : 0.6 * (1 - (u - 0.07) / 0.23); if (a > fl[3]) fl = [0.5, 0.04, 0.04, a]; }
    this.v.post.uniforms.flash.value.set(...fl);
    const shake = u > 0 && u < 0.22 ? [Math.sin(t * 90) * 16 * (1 - u / 0.22), Math.cos(t * 70) * 16 * (1 - u / 0.22)] : [0, 0];
    this.v.draw(0, HOOK.y, shake);
  }
}
function ENVpine(c, x, base, hh, col, ink) {
  c.save(); c.fillStyle = col; c.strokeStyle = ink || col; c.lineWidth = 5; c.fillRect(x - hh * 0.03, base - hh * 0.25, hh * 0.06, hh * 0.25);
  for (let i = 0; i < 4; i++) { const y0 = base - hh * (0.18 + i * 0.2), ww = hh * (0.32 - i * 0.065), top = y0 - hh * 0.32;
    const p = P([['M', x - ww, y0], ['L', x - ww * 0.35, y0 - hh * 0.08], ['L', x - ww * 0.55, y0 - hh * 0.1], ['L', x, top], ['L', x + ww * 0.55, y0 - hh * 0.1], ['L', x + ww * 0.35, y0 - hh * 0.08], ['L', x + ww, y0], ['Z']]); c.fill(p); if (ink) c.stroke(p); }
  c.restore();
}

// ------------------------------------------------------------------ HUD
function rich(ctx, text, x, y, align, base, red, maxWords = 999) {
  // reveal up to maxWords words; |...| toggles red
  const parts = text.split('|'); const segs = []; let wc = 0;
  parts.forEach((p, i) => { for (const word of p.split(/(\s+)/)) { if (!word) continue; const isSpace = /^\s+$/.test(word); if (!isSpace) wc++; if (wc > maxWords) return; segs.push([word, i % 2 ? red : base]); } });
  const full = parts.join(''); const total = ctx.measureText(full).width;
  let cx = align === 'center' ? x - total / 2 : x;
  for (const [s, col] of segs) { ctx.fillStyle = col; ctx.strokeText(s, cx, y); ctx.fillText(s, cx, y); cx += ctx.measureText(s).width; }
  return wc;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawTitle(t, mode) {
  const ctx = hud; ctx.save(); ctx.lineJoin = 'round';
  if (mode === 'end') {
    const u = t - FILM.endA; ctx.font = '700 30px Oswald'; ctx.letterSpacing = '5px'; ctx.textAlign = 'center';
    const txt = 'WHICH ONE ARE'; const n = Math.min(txt.length, Math.floor(u * 30 / 6 * txt.length / 4) + 1);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText(txt.slice(0, n), W / 2, 150); ctx.letterSpacing = '0px';
    if (t >= FILM.endB) {
      const v = (t - FILM.endB) * FPS, sc = v < 5 ? 1.15 * v / 5 : v < 8 ? 1.15 - 0.15 * (v - 5) / 3 : 1;
      ctx.translate(W / 2, 285); ctx.scale(sc, sc); ctx.font = '700 110px Oswald';
      ctx.shadowColor = '#FF2A2A'; ctx.shadowBlur = 30; ctx.fillStyle = linear(ctx, 0, -90, 0, 0, [[0, '#FF8A7A'], [1, '#D8202A']]); ctx.fillText('YOU?', 0, 0);
      ctx.shadowBlur = 60; ctx.globalAlpha = 0.5; ctx.fillText('YOU?', 0, 0);
    }
    ctx.restore(); return;
  }
  const big = mode === 'hook', fs = big ? 66 : 38, y1 = big ? 300 : 222, y2 = big ? 378 : 266;
  ctx.globalAlpha = mode === 'lanes' ? clamp(0.4 + (t - FILM.lanesAt) / 0.2 * 0.6, 0.4, 1) : 1;
  ctx.font = `700 ${fs}px Oswald`; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = big ? 8 : 5; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 10;
  rich(ctx, FILM.title[0], W / 2, y1, 'center', '#fff', FILM.accent); rich(ctx, FILM.title[1], W / 2, y2, 'center', '#fff', FILM.accent);
  ctx.restore();
}
function drawLaneHud(t, lane, res) {
  const ctx = hud, { st, value } = res, x = PANEL.x, top = PANEL.tops[lane.i];
  ctx.save();
  if (st.border) { ctx.shadowColor = st.border; ctx.shadowBlur = 18; ctx.strokeStyle = st.border; ctx.lineWidth = 5; } else { ctx.strokeStyle = 'rgba(97,80,70,.85)'; ctx.lineWidth = 3; }
  rr(ctx, x + 1.5, top + 1.5, PANEL.w - 3, PANEL.h - 3, 8); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  ctx.fillStyle = st.color; ctx.beginPath(); ctx.arc(x + 28, top + 20, 4.5, 0, 7); ctx.fill();
  ctx.font = '700 16px Oswald'; ctx.letterSpacing = '1.5px'; ctx.fillStyle = lane.L.labelRed ? '#E8424E' : (st.border ? st.color : '#fff'); ctx.fillText(st.label, x + 38, top + 26); ctx.letterSpacing = '0px';
  const num = String(Math.round(value)); ctx.font = '700 36px Oswald'; ctx.fillStyle = '#fff'; ctx.fillText(num, x + 22, top + 64);
  const nw = ctx.measureText(num).width; ctx.font = '700 17px Oswald'; ctx.fillText('m', x + 25 + nw, top + 64);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  const bx = x + 22, by = top + 78, bw = 205, fw = Math.max(6, bw * value / FILM.goal);
  ctx.fillStyle = 'rgba(58,51,46,.75)'; ctx.fillRect(bx, by - 2, bw, 4);
  ctx.lineCap = 'round'; ctx.strokeStyle = st.color; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx + 3, by); ctx.lineTo(bx + fw, by); ctx.stroke();
  ctx.strokeStyle = st.hi; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + 3, by - 2.5); ctx.lineTo(bx + fw, by - 2.5); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx + bw + 2, by - 12); ctx.lineTo(bx + bw + 10, by + 2); ctx.lineTo(bx + bw - 6, by + 2); ctx.closePath(); ctx.fill();
  if (st.ghost) {
    ctx.font = '700 24px Oswald';
    [[330, 70, -0.1], [470, 52, 0.08], [300, 140, 0.12], [610, 175, -0.06], [400, 185, 0.05], [250, 105, 0.1]].forEach(([gx, gy, r], k) => {
      const a = 0.18 + 0.15 * Math.sin(t * 3 + k * 1.3); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.translate(x + gx, top + gy); ctx.rotate(r); ctx.fillText('DAY 1', 0, 0); ctx.restore(); });
  }
  if (st.say) {
    const words = Math.floor((t - st.sayT) * FPS / 5) + 1;
    ctx.font = '700 38px Oswald'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 6; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
    const lines = splitLines(st.say); let used = 0; const sx = x + PANEL.w * 0.67;
    lines.forEach((ln, k) => { if (words - used <= 0) return; used += rich(ctx, ln, sx, top + 72 + k * 42, 'left', '#fff', '#E8424E', words - used); });
  }
  ctx.restore();
}
function splitLines(s) { // <= 13 visible chars per line, red spans stay balanced across lines
  const toks = s.split(' '), lines = []; let cur = [], len = 0, red = false, startRed = false;
  for (const tk of toks) {
    const plain = tk.replace(/\|/g, '');
    if (cur.length && len + 1 + plain.length > 13) { lines.push((startRed ? '|' : '') + cur.join(' ') + (red ? '|' : '')); cur = []; len = 0; startRed = red; }
    len += (cur.length ? 1 : 0) + plain.length; cur.push(tk); if ((tk.match(/\|/g) || []).length % 2) red = !red;
  }
  if (cur.length) lines.push((startRed ? '|' : '') + cur.join(' '));
  return lines.slice(0, 2);
}

// ------------------------------------------------------------------ frame
let lanes = null, hook = null;
window.renderFrame = async (f, fmt = 'jpeg') => {
  if (!lanes) { await document.fonts.load('700 40px Oswald'); lanes = FILM.lanes.map((L, i) => new Lane(L, i)); hook = new Hook(); }
  const t = f / FPS;
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.setClearColor(0, 1); renderer.clear(); hud.clearRect(0, 0, W, H);
  if (t < FILM.lanesAt) {
    hook.frame(t); drawTitle(t, 'hook');
    if (t >= FILM.hook.skull) { const v = (t - FILM.hook.skull) * FPS, sc = v < 3 ? 1.2 * v / 3 : v < 5 ? 1.2 - 0.2 * (v - 3) / 2 : 1; PR.skull(hud, 960, 470, sc * 1.1); }
  } else {
    const rs = lanes.map((ln) => ln.frame(t));
    drawTitle(t, t >= FILM.endA ? 'end' : 'lanes');
    lanes.forEach((ln, i) => drawLaneHud(t, ln, rs[i]));
    if (t >= FILM.endB && t < FILM.endB + 0.2) { hud.fillStyle = `rgba(140,140,140,${0.25 * (1 - (t - FILM.endB) / 0.2)})`; hud.fillRect(0, 0, W, H); }
  }
  out.drawImage(document.getElementById('gl'), 0, 0); out.drawImage(document.getElementById('hud'), 0, 0);
  return fmt === 'none' ? true : document.getElementById('out').toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.93);
};
window.ready = true;
