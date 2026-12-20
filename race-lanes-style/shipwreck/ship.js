// "HOW LONG COULD YOU SURVIVE INSIDE A FROZEN SHIPWRECK?" — full-screen 9:16 story engine (stills + video).
// Painted Canvas2D cards on planes at different depths, viewed by a perspective camera, then a post shader
// (selective bloom from additive cards, grade, vignette, flash). HUD canvas on top for titles, day cards and frost.
import * as THREE from 'three';
import { P, inkShape, linear, radial, glow, rng, drawRig, PZ, cycle, mixPose } from './paint.js';

export const W = 1080, H = 1920;
const FOV = 18, CAMZ = 40, VH0 = 2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const INK = '#04060a';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false; renderer.outputColorSpace = THREE.SRGBColorSpace;
const hud = document.getElementById('hud').getContext('2d');

const POST_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const POST_FS = `precision highp float; varying vec2 vUv; uniform sampler2D t,tE; uniform vec2 res,focus; uniform vec3 tint; uniform vec4 flash;
  uniform float tintAmt,vig,bloom,sat,lift,expo;
  void main(){
    vec3 c=texture2D(t,vUv).rgb*expo; vec3 b=vec3(0.); float n=0.;
    for(int r=1;r<=4;r++){ float rad=float(r*r)*11.; for(int k=0;k<12;k++){ float a=6.2831*float(k)/12.+float(r); b+=texture2D(tE,vUv+vec2(cos(a),sin(a))*rad/res).rgb/float(r); n+=1./float(r);} }
    c+=b/n*bloom*1.4;
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat);
    c=mix(c,c*tint,tintAmt*2.); c=c*(1.-lift)+lift;
    vec2 asp=vec2(res.x/res.y,1.); float d=distance(vUv*asp,focus*asp)/asp.x; c*=1.-vig*smoothstep(.15,.95,d*1.1);
    c=mix(c,flash.rgb,flash.a);
    gl_FragColor=vec4(c,1.);
  }`;

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

class View {
  constructor() {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 500); this.cam.position.set(0, 0, CAMZ);
    this.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    this.rtE = new THREE.WebGLRenderTarget(W / 2, H / 2, { colorSpace: THREE.SRGBColorSpace });
    this.post = new THREE.ShaderMaterial({ vertexShader: POST_VS, fragmentShader: POST_FS, depthTest: false, depthWrite: false, uniforms: {
      t: { value: this.rt.texture }, tE: { value: this.rtE.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: new THREE.Vector2(.5, .5) },
      tint: { value: new THREE.Vector3(1, 1, 1) }, flash: { value: new THREE.Vector4(0, 0, 0, 0) }, tintAmt: { value: 0 }, vig: { value: .4 }, bloom: { value: 1 }, sat: { value: 1 }, lift: { value: 0 }, expo: { value: 1 } } });
    this.pscene = new THREE.Scene(); this.pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post)); this.pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.layers = {};
  }
  // a card: canvas + mesh at depth z, scaled so it fills the frame at z (with margin for camera moves)
  layer(name, z, add = false, order = 0, margin = 1.15) {
    const [c, x] = makeCanvas(Math.round(W * margin), Math.round(H * margin)); const t = tex(c);
    const vh = VH0 * (CAMZ - z) / CAMZ * margin;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(vh * W / H, vh), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.position.z = z; m.renderOrder = order; if (add) m.layers.enable(1); this.scene.add(m);
    const L = { c, x, t, m, z, margin, ox: (c.width - W) / 2, oy: (c.height - H) / 2 };
    this.layers[name] = L; return L;
  }
  // paint into a layer in frame coordinates (0..W, 0..H at camera rest)
  paint(name, fn) { const L = this.layers[name]; L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.clearRect(0, 0, L.c.width, L.c.height); L.x.translate(L.ox, L.oy); fn(L.x); L.t.needsUpdate = true; }
  setPost(p) { const u = this.post.uniforms; u.tint.value.set(...p.tint); u.tintAmt.value = p.tintAmt; u.vig.value = p.vig; u.focus.value.set(...(p.focus || [.5, .5])); u.bloom.value = p.bloom; u.sat.value = p.sat; u.lift.value = p.lift || 0; u.expo.value = p.expo || 1; }
  draw(cam = { x: 0, y: 0, zoom: 1 }, flash = [0, 0, 0, 0]) {
    this.cam.position.set(cam.x * VH0 / H, -cam.y * VH0 / H, CAMZ / (cam.zoom || 1));
    this.post.uniforms.flash.value.set(...flash);
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0, 1); renderer.clear(); this.cam.layers.set(0); renderer.render(this.scene, this.cam);
    renderer.setRenderTarget(this.rtE); renderer.clear(); this.cam.layers.set(1); renderer.render(this.scene, this.cam); this.cam.layers.set(0);
    renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear(); renderer.render(this.pscene, this.pcam);
  }
}

// ------------------------------------------------------------------ painters: shared bits
const R0 = rng;
function stars(c, n, seed, y1 = 900) { const R = rng(seed); c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { c.globalAlpha = 0.3 + R() * 0.7; c.beginPath(); c.arc(R() * W, R() * y1, 0.8 + R() * 1.8, 0, 7); c.fill(); } c.globalAlpha = 1; }
function aurora(c, t, a = 1) { // additive ribbons
  c.save(); c.globalAlpha = a;
  const bands = [['#3aff9a', 300, 0.0, 160], ['#2ad8ff', 420, 1.3, 120], ['#b45aff', 230, 2.4, 90]];
  for (const [col, y0, ph, hh] of bands) {
    for (let x = -40; x < W + 40; x += 8) {
      const y = y0 + 70 * Math.sin(x * 0.006 + ph + t * 0.3) + 30 * Math.sin(x * 0.017 + ph * 2 + t * 0.5);
      const g = c.createLinearGradient(0, y - hh, 0, y + 30); g.addColorStop(0, col + '00'); g.addColorStop(0.75, col + '55'); g.addColorStop(1, col + '00');
      c.fillStyle = g; c.fillRect(x, y - hh, 9, hh + 30);
    }
  }
  c.restore();
}
function snowfall(c, t, seed, n = 160, s = 1) { const R = rng(seed); c.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const x0 = R() * W, sp = 40 + R() * 60, r = (1 + R() * 2.5) * s; const y = (R() * H + t * sp) % H, x = x0 + 14 * Math.sin(t * 1.3 + i); c.globalAlpha = 0.5 + R() * 0.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
function icicles(c, x0, x1, y, seed, maxL = 60, col = '#cfefff') {
  const R = rng(seed); for (let x = x0; x < x1; x += 12 + R() * 20) { const l = 12 + R() * maxL;
    inkShape(c, P([['M', x - 5, y], ['L', x + 5, y], ['L', x + 0.5, y + l], ['Z']]), { fill: linear(c, 0, y, 0, y + l, [[0, '#ffffff'], [1, col]]), ink: INK, inkW: 1.8 }); }
}
function frostPatch(c, x, y, r, seed, a = 0.7) { // feathery frost crystals on a wall
  const R = rng(seed); c.save(); c.globalAlpha = a; c.strokeStyle = '#e8f8ff'; c.lineWidth = 1.4;
  const branch = (x0, y0, ang, len, d) => { if (d > 3 || len < 4) return; const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    for (let k = 1; k <= 3; k++) { const u = k / 4, bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u; branch(bx, by, ang + 0.8, len * 0.35, d + 1); branch(bx, by, ang - 0.8, len * 0.35, d + 1); } };
  for (let i = 0; i < 7; i++) branch(x, y, R() * 6.28, r * (0.5 + R() * 0.5), 0);
  c.fillStyle = radial(c, x, y, r, [[0, 'rgba(230,248,255,.35)'], [1, 'rgba(230,248,255,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
// winter outfit on top of the rig: red knit beanie + striped scarf (new outfit for this character)
function outfit(c, J, Hd, flip = false, opts = {}) {
  const [hx, hy] = J.head, r = Hd / 2, f = flip ? -1 : 1, iw = Math.max(2.5, Hd * 0.09);
  const sleeve = (a, b, col) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Hd * 0.42 + iw * 2; c.beginPath(); c.moveTo(...J.neck); c.lineTo(...J[a]); c.lineTo(...J[b]); c.stroke(); c.strokeStyle = col; c.lineWidth = Hd * 0.42; c.stroke();
    c.strokeStyle = 'rgba(120,40,0,.45)'; c.lineWidth = Hd * 0.05; const m = [(J.neck[0] + J[a][0]) / 2, (J.neck[1] + J[a][1]) / 2]; c.beginPath(); c.arc(m[0], m[1], Hd * 0.12, 0, 3); c.stroke(); c.restore(); };
  const mitten = (k, col) => { c.save(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = iw; c.beginPath(); c.ellipse(J[k][0], J[k][1], Hd * 0.26, Hd * 0.22, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(J[k][0] + f * Hd * 0.18, J[k][1] - Hd * 0.12, Hd * 0.1, Hd * 0.08, 0.5, 0, 7); c.fill(); c.stroke(); c.restore(); };
  const boot = (k) => { c.save(); c.fillStyle = '#3a2618'; c.strokeStyle = INK; c.lineWidth = iw; c.beginPath(); c.ellipse(J[k][0] + f * Hd * 0.12, J[k][1] - Hd * 0.02, Hd * 0.34, Hd * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8e0d4'; c.fillRect(J[k][0] - Hd * 0.2, J[k][1] - Hd * 0.32, Hd * 0.4, Hd * 0.12); c.strokeRect(J[k][0] - Hd * 0.2, J[k][1] - Hd * 0.32, Hd * 0.4, Hd * 0.12); c.restore(); };
  if (!opts.noBody) {
    if (!opts.noLegs) { boot('fB'); boot('fF'); }
    sleeve('eB', 'hB', '#b8541c'); if (!opts.noMittens) mitten('hB', '#7a1a22');
    // puffy bean-shaped parka from neck to hip
    const nx = J.neck[0], ny = J.neck[1], px = J.hip[0], py = J.hip[1], dx = px - nx, dy = py - ny, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, vx = -uy, vy = ux, wB = Hd * 0.74;
    const pt = (u, v) => [nx + ux * L * (0.1 + u * 0.92) + vx * v, ny + uy * L * (0.1 + u * 0.92) + vy * v];
    const body = P([['M', ...pt(-0.05, -wB * 0.7)], ['C', ...pt(0.3, -wB * 1.15), ...pt(0.9, -wB * 1.15), ...pt(1.12, -wB * 0.8)], ['C', ...pt(1.22, -wB * 0.2), ...pt(1.22, wB * 0.2), ...pt(1.12, wB * 0.8)], ['C', ...pt(0.9, wB * 1.15), ...pt(0.3, wB * 1.15), ...pt(-0.05, wB * 0.7)], ['C', ...pt(-0.12, wB * 0.2), ...pt(-0.12, -wB * 0.2), ...pt(-0.05, -wB * 0.7)], ['Z']]);
    inkShape(c, body, { fill: linear(c, nx - wB, ny, nx + wB, ny, [[0, '#c0581e'], [0.45, '#f08a34'], [1, '#c0581e']]), rim: opts.rim || '#ffd8a8', light: opts.light || [0.6, -0.8], rimW: Math.max(2, Hd * 0.06), ink: INK, inkW: iw, innerW: Math.max(1, Hd * 0.03), detail: (k) => {
      k.strokeStyle = 'rgba(110,40,0,.5)'; k.lineWidth = Math.max(1.5, Hd * 0.05); for (const u of [0.3, 0.55, 0.8]) { k.beginPath(); k.moveTo(...pt(u, -wB * 1.2)); k.quadraticCurveTo(...pt(u + 0.06, 0), ...pt(u, wB * 1.2)); k.stroke(); }
      k.strokeStyle = 'rgba(60,20,0,.7)'; k.lineWidth = Math.max(1.5, Hd * 0.04); k.beginPath(); k.moveTo(...pt(0.05, wB * 0.1 * f)); k.lineTo(...pt(1.15, wB * 0.1 * f)); k.stroke();
      k.fillStyle = 'rgba(255,255,255,.18)'; k.beginPath(); k.ellipse(...pt(0.35, -wB * 0.45), wB * 0.18, L * 0.22, Math.atan2(uy, ux), 0, 7); k.fill(); } });
    // fur-trim hood collar
    c.save(); c.fillStyle = '#efe6da'; c.strokeStyle = INK; c.lineWidth = iw * 0.8; for (let i = -3; i <= 3; i++) { const q = pt(-0.04, i * wB * 0.2); c.beginPath(); c.arc(q[0], q[1], Hd * 0.1, 0, 7); c.fill(); c.stroke(); } c.restore();
    sleeve('eF', 'hF', '#e47a2c');
    if (!opts.noMittens) mitten('hF', '#a8242e');
  }
  // scarf
  c.save(); c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = Hd * 0.28; c.beginPath(); c.moveTo(J.neck[0] - r * 0.7, J.neck[1] + r * 0.12); c.lineTo(J.neck[0] + r * 0.7, J.neck[1] + r * 0.18); c.stroke();
  c.strokeStyle = '#2a8ad8'; c.lineWidth = Hd * 0.2; c.stroke();
  c.strokeStyle = INK; c.lineWidth = Hd * 0.3; c.beginPath(); c.moveTo(J.neck[0] - f * r * 0.4, J.neck[1] + r * 0.2); c.quadraticCurveTo(J.neck[0] - f * r * 1.4, J.neck[1] + r * 1.0, J.neck[0] - f * r * 1.9, J.neck[1] + r * 0.8); c.stroke();
  c.strokeStyle = '#2a8ad8'; c.lineWidth = Hd * 0.2; c.stroke();
  c.strokeStyle = '#f2f2f2'; c.lineWidth = Hd * 0.06; for (const k of [-0.3, 0.2]) { c.beginPath(); c.moveTo(J.neck[0] + k * r, J.neck[1] + r * 0.02); c.lineTo(J.neck[0] + k * r + 2, J.neck[1] + r * 0.28); c.stroke(); }
  c.restore();
  // beanie
  const hat = P([['M', hx - r * 0.98, hy - r * 0.42], ['C', hx - r * 1.0, hy - r * 1.4, hx + r * 1.0, hy - r * 1.4, hx + r * 0.98, hy - r * 0.42], ['Z']]);
  inkShape(c, hat, { fill: linear(c, 0, hy - r * 1.2, 0, hy, [[0, '#e8484a'], [1, '#a82028']]), ink: INK, inkW: Math.max(2, Hd * 0.07), detail: (k) => { k.strokeStyle = 'rgba(80,0,10,.45)'; k.lineWidth = Hd * 0.04; for (let i = -3; i <= 3; i++) { k.beginPath(); k.moveTo(hx + i * r * 0.28, hy - r * 0.5); k.lineTo(hx + i * r * 0.22, hy - r * 1.1); k.stroke(); } } });
  inkShape(c, P([['M', hx - r * 1.06, hy - r * 0.62], ['L', hx + r * 1.06, hy - r * 0.62], ['L', hx + r * 1.06, hy - r * 0.34], ['L', hx - r * 1.06, hy - r * 0.34], ['Z']]), { fill: '#f0e8e0', ink: INK, inkW: Math.max(2, Hd * 0.07) });
  c.fillStyle = '#f0e8e0'; c.strokeStyle = INK; c.lineWidth = Math.max(2, Hd * 0.06); c.beginPath(); c.arc(hx, hy - r * 1.22, r * 0.28, 0, 7); c.fill(); c.stroke();
}
function breath(c, x, y, t, s = 1, a = 0.7) { c.save(); for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; c.globalAlpha = a * (1 - ph); c.fillStyle = '#eef8ff'; c.beginPath(); c.arc(x + ph * 50 * s, y - ph * 24 * s, (6 + ph * 16) * s, 0, 7); c.fill(); } c.restore(); }
function face(c, J, Hd, kind, flip = false) { // simple eyes on the white head
  const [hx, hy] = J.head, r = Hd / 2, f = flip ? -1 : 1; c.save(); c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, Hd * 0.05);
  if (kind === 'worried') { for (const dx of [0.15, 0.5]) { c.beginPath(); c.arc(hx + f * dx * r, hy + r * 0.05, r * 0.09, 0, 7); c.fill(); } c.beginPath(); c.moveTo(hx + f * 0.05 * r, hy - r * 0.2); c.lineTo(hx + f * 0.28 * r, hy - r * 0.28); c.moveTo(hx + f * 0.4 * r, hy - r * 0.28); c.lineTo(hx + f * 0.62 * r, hy - r * 0.2); c.stroke(); c.beginPath(); c.arc(hx + f * 0.35 * r, hy + r * 0.5, r * 0.14, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  if (kind === 'frozen') { for (const dx of [0.15, 0.5]) { c.beginPath(); c.moveTo(hx + f * (dx - 0.1) * r, hy); c.lineTo(hx + f * (dx + 0.1) * r, hy); c.stroke(); } c.beginPath(); c.moveTo(hx + f * 0.12 * r, hy + r * 0.42); for (let i = 0; i <= 6; i++) c.lineTo(hx + f * (0.12 + i * 0.07) * r, hy + r * (0.42 + (i % 2 ? 0.07 : 0))); c.stroke(); }
  if (kind === 'calm') { for (const dx of [0.15, 0.5]) { c.beginPath(); c.arc(hx + f * dx * r, hy + r * 0.05, r * 0.09, 0, 7); c.fill(); } }
  if (kind === 'hope') { for (const dx of [0.15, 0.5]) { c.beginPath(); c.arc(hx + f * dx * r, hy, r * 0.11, 0, 7); c.fill(); } c.beginPath(); c.arc(hx + f * 0.33 * r, hy + r * 0.3, r * 0.2, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ the ship (exterior), tilted and locked in ice
function shipExterior(c, cx, cy, s, rim) {
  c.save(); c.translate(cx, cy); c.rotate(-0.12); c.scale(s, s);
  const L = [0.4, -0.92];
  // rigging ropes (behind)
  c.save(); c.strokeStyle = '#1a140e'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, -600); c.lineTo(560, -262); c.moveTo(-18, -600); c.lineTo(-370, -170); c.moveTo(-14, -560); c.lineTo(-300, -175); c.moveTo(-14, -560); c.lineTo(300, -205); c.stroke();
  c.strokeStyle = 'rgba(230,245,255,.7)'; c.lineWidth = 1.2; c.stroke(); c.restore();
  // bowsprit
  inkShape(c, P([['M', 420, -186], ['L', 566, -268], ['L', 572, -256], ['L', 430, -170], ['Z']]), { fill: '#4a3624', rim, light: L, rimW: 3, ink: INK, inkW: 3.5, innerW: 1 });
  // stern cabin (raised, left)
  inkShape(c, P([['M', -380, -160], ['L', -372, -250], ['L', -160, -262], ['L', -150, -175], ['Z']]), { fill: linear(c, 0, -262, 0, -160, [[0, '#7a5638'], [1, '#4a3220']]), rim, light: L, rimW: 5, ink: INK, inkW: 4, innerW: 1.5, detail: (k) => {
    for (const x of [-340, -290, -240, -190]) { k.fillStyle = '#121a24'; k.fillRect(x, -236, 30, 26); k.strokeStyle = '#a08050'; k.lineWidth = 3; k.strokeRect(x, -236, 30, 26); k.beginPath(); k.moveTo(x + 15, -236); k.lineTo(x + 15, -210); k.stroke(); } } });
  inkShape(c, P([['M', -386, -250], ['C', -300, -272, -200, -276, -150, -266], ['L', -152, -254], ['C', -220, -262, -300, -258, -380, -240], ['Z']]), { fill: '#f4faff', ink: INK, inkW: 3 });
  icicles(c, -380, -150, -250, 13, 26);
  // broken mast + yard + torn sail
  inkShape(c, P([['M', -30, -150], ['L', -18, -620], ['L', -4, -600], ['L', -8, -150], ['Z']]), { fill: linear(c, -30, 0, 0, 0, [[0, '#2a2018'], [1, '#5a4430']]), rim, light: L, rimW: 4, ink: INK, inkW: 4, innerW: 1.5 });
  inkShape(c, P([['M', -130, -520], ['L', 120, -540], ['L', 122, -528], ['L', -128, -508], ['Z']]), { fill: '#4a3624', ink: INK, inkW: 3.5 });
  // crow's nest
  inkShape(c, P([['M', -56, -600], ['L', 32, -606], ['L', 24, -570], ['L', -48, -566], ['Z']]), { fill: linear(c, 0, -606, 0, -566, [[0, '#7a5638'], [1, '#3a2616']]), rim, light: L, rimW: 3, ink: INK, inkW: 3.5, innerW: 1 });
  inkShape(c, P([['M', -60, -606], ['C', -20, -626, 10, -626, 36, -612], ['L', 34, -604], ['L', -58, -598], ['Z']]), { fill: '#f4faff', ink: INK, inkW: 2.5 });
  inkShape(c, P([['M', -110, -510], ['C', -60, -470, 30, -470, 100, -525], ['L', 70, -380], ['L', 40, -410], ['L', 10, -360], ['L', -30, -400], ['L', -70, -350], ['Z']]), { fill: linear(c, 0, -520, 0, -350, [[0, '#d8dcd8'], [1, '#8a9a9e']]), rim, light: L, rimW: 4, ink: INK, inkW: 3.5, innerW: 1.5 });
  // hull
  const hull = P([['M', -380, -160], ['L', 330, -200], ['C', 400, -200, 430, -180, 450, -150], ['C', 420, -40, 330, 40, 200, 60], ['L', -300, 70], ['C', -360, 40, -390, -60, -380, -160], ['Z']]);
  inkShape(c, hull, { fill: linear(c, 0, -200, 0, 70, [[0, '#6a4a30'], [0.5, '#4a3220'], [1, '#2a1c12']]), rim, light: L, rimW: 6, ink: INK, inkW: 4.5, innerW: 2, detail: (k) => {
    k.strokeStyle = 'rgba(20,10,4,.6)'; k.lineWidth = 3; for (let y = -150; y < 60; y += 26) { k.beginPath(); k.moveTo(-400, y + 10); k.quadraticCurveTo(0, y - 20, 460, y - 30); k.stroke(); }
    k.fillStyle = 'rgba(220,240,255,.5)'; for (const [x, y, r] of [[-250, -120, 60], [100, -150, 80], [300, -120, 50]]) { k.beginPath(); k.ellipse(x, y, r, r * 0.35, 0, 0, 7); k.fill(); }
    // breach in the hull, dark
    k.fillStyle = '#0a0806'; k.beginPath(); k.moveTo(-60, -60); k.lineTo(-10, -100); k.lineTo(40, -70); k.lineTo(20, -20); k.lineTo(-40, -10); k.closePath(); k.fill();
    // portholes
    for (const x of [-220, 160, 260]) { k.fillStyle = '#1a2430'; k.beginPath(); k.arc(x, -90, 16, 0, 7); k.fill(); k.strokeStyle = '#8a7050'; k.lineWidth = 5; k.stroke(); k.fillStyle = 'rgba(200,235,255,.35)'; k.beginPath(); k.arc(x - 5, -95, 6, 0, 7); k.fill(); }
    // plank highlights + frost streaks running down
    k.strokeStyle = 'rgba(255,220,180,.18)'; k.lineWidth = 2; for (let y = -140; y < 60; y += 26) { k.beginPath(); k.moveTo(-400, y + 14); k.quadraticCurveTo(0, y - 16, 460, y - 26); k.stroke(); }
    k.strokeStyle = 'rgba(230,248,255,.5)'; k.lineWidth = 4; for (const x of [-320, -120, 60, 220, 380]) { k.beginPath(); k.moveTo(x, -170); k.lineTo(x + 6, -110 + (x % 7) * 4); k.stroke(); }
    // name board on the bow
    k.fillStyle = '#2a1c10'; k.fillRect(250, -150, 150, 30); k.strokeStyle = '#c8a050'; k.lineWidth = 3; k.strokeRect(250, -150, 150, 30);
    k.fillStyle = '#d8b060'; k.font = '700 22px Oswald'; k.fillText('NORTHWIND', 262, -127);
  } });
  // deck rail + snow cap
  inkShape(c, P([['M', -380, -160], ['C', -100, -190, 200, -205, 330, -200], ['C', 380, -205, 430, -190, 452, -152], ['L', 440, -140], ['C', 300, -175, 0, -170, -376, -144], ['Z']]), { fill: '#f4faff', rim: '#ffffff', light: L, rimW: 3, ink: INK, inkW: 3.5, innerW: 1 });
  icicles(c, -360, 420, -150, 7, 50);
  // frozen anchor chain hanging from the bow
  c.save(); c.strokeStyle = '#2a2a30'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(410 - i * 3, -150 + i * 18, 6, 10, 0.2, 0, 7); c.stroke(); } c.restore();
  inkShape(c, P([['M', 380, -20], ['L', 410, -40], ['L', 400, -10], ['L', 420, 0], ['L', 380, 4], ['Z']]), { fill: '#3a3a44', ink: INK, inkW: 3 });
  const ridge = P([['M', -520, 120], ['L', -470, 20], ['L', -420, 40], ['L', -380, -30], ['L', -320, 10], ['L', -240, -10], ['L', -160, 30], ['L', -60, 0], ['L', 40, 30], ['L', 140, -20], ['L', 240, 20], ['L', 330, -40], ['L', 400, -10], ['L', 470, -60], ['L', 530, 10], ['L', 600, 120], ['Z']]);
  inkShape(c, ridge, { fill: linear(c, 0, -60, 0, 120, [[0, '#f4fbff'], [0.5, '#bcdcee'], [1, '#7aa4c0']]), rim: '#ffffff', light: [0.4, -0.92], rimW: 4, ink: INK, inkW: 4, innerW: 1.5, detail: (k) => { k.strokeStyle = 'rgba(80,130,170,.6)'; k.lineWidth = 3; for (const x of [-400, -200, 0, 200, 420]) { k.beginPath(); k.moveTo(x, 10); k.lineTo(x + 30, 100); k.stroke(); } } });
  c.restore();
}
function iceField(c, y0, seed) {
  const g = P([['M', 0, y0], ['C', 300, y0 - 30, 700, y0 + 20, W, y0 - 10], ['L', W, H], ['L', 0, H], ['Z']]);
  inkShape(c, g, { fill: linear(c, 0, y0, 0, H, [[0, '#cfe6f2'], [0.4, '#8ab0c8'], [1, '#3a5a74']]), rim: '#ffffff', light: [0.4, -0.92], rimW: 4, ink: INK, inkW: 4, innerW: 1.5, detail: (k) => {
    const R = rng(seed); k.strokeStyle = 'rgba(40,80,110,.55)'; k.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) { let x = R() * W, y = y0 + 40 + R() * (H - y0 - 60); k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (R() - .5) * 120; y += (R() - .3) * 40; k.lineTo(x, y); } k.stroke(); }
    k.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) { k.beginPath(); k.ellipse(R() * W, y0 + 30 + R() * 500, 30 + R() * 60, 5, 0, 0, 7); k.fill(); }
  } });
}

// ------------------------------------------------------------------ the hull interior (tilted cabin)
function hullInterior(c, opts) {
  const { wall = ['#5a3e28', '#2a1c12'], frost = 0.3, seed = 3, holeGlow = true } = opts;
  c.save(); c.translate(W / 2, H / 2); c.rotate(0.06); c.translate(-W / 2, -H / 2);
  c.fillStyle = linear(c, 0, 0, 0, H, [[0, wall[1]], [0.5, wall[0]], [1, wall[1]]]); c.fillRect(-100, -100, W + 200, H + 200);
  // planks
  c.strokeStyle = 'rgba(10,6,2,.7)'; c.lineWidth = 3; for (let y = -60; y < H + 60; y += 46) { c.beginPath(); c.moveTo(-100, y); c.lineTo(W + 100, y + 18); c.stroke(); }
  const R = rng(seed); c.strokeStyle = 'rgba(10,6,2,.35)'; c.lineWidth = 2; for (let i = 0; i < 80; i++) { const x = R() * W, y = Math.floor(R() * 44) * 46; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + 44); c.stroke(); }
  // hole in the hull (upper right) showing the aurora night
  c.save(); const hole = P([['M', 640, 360], ['L', 760, 300], ['L', 900, 340], ['L', 940, 470], ['L', 880, 600], ['L', 740, 620], ['L', 650, 540], ['Z']]);
  c.clip(hole); c.fillStyle = linear(c, 0, 300, 0, 620, [[0, '#06121e'], [1, '#123a44']]); c.fillRect(600, 280, 380, 360);
  if (holeGlow) { c.globalAlpha = 0.9; for (let x = 620; x < 960; x += 6) { const y = 430 + 40 * Math.sin(x * 0.02); const g = c.createLinearGradient(0, y - 90, 0, y + 20); g.addColorStop(0, '#3aff9a00'); g.addColorStop(0.7, '#3aff9a66'); g.addColorStop(1, '#3aff9a00'); c.fillStyle = g; c.fillRect(x, y - 90, 7, 110); } c.globalAlpha = 1; }
  stars(c, 30, 9, 640); c.restore();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke(hole);
  c.strokeStyle = '#8a6040'; c.lineWidth = 10; for (const [x, y, a] of [[640, 360, -0.5], [940, 470, 0.4], [740, 620, 2.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -10); c.lineTo(30, 6); c.stroke(); c.restore(); }
  // ribs of the hull (curved beams)
  for (const x of [120, 470, 1000]) inkShape(c, P([['M', x - 30, -100], ['C', x - 60, 600, x - 40, 1400, x + 10, 2050], ['L', x + 60, 2050], ['C', x + 10, 1400, x - 10, 600, x + 30, -100], ['Z']]), { fill: linear(c, x - 40, 0, x + 40, 0, [[0, '#3a2414'], [0.6, '#7a5434'], [1, '#3a2414']]), rim: '#ffc890', light: [-0.6, -0.8], rimW: 4, ink: INK, inkW: 4, innerW: 1.5 });
  // ceiling beam with icicles
  inkShape(c, P([['M', -100, 150], ['L', W + 100, 190], ['L', W + 100, 250], ['L', -100, 210], ['Z']]), { fill: linear(c, 0, 150, 0, 250, [[0, '#7a5434'], [1, '#3a2414']]), ink: INK, inkW: 4 });
  icicles(c, -60, W + 60, 224, seed + 11, 40 + 90 * frost);
  // frost patches growing with `frost`
  const F = rng(seed + 5); for (let i = 0; i < 3 + 8 * frost; i++) { const side = i % 2 ? F() * 170 : W - F() * 170; frostPatch(c, side, 280 + F() * 1150, 16 + 30 * frost * F(), seed + i, 0.25 + 0.35 * frost); }
  for (let i = 0; i < 6 * frost; i++) frostPatch(c, 200 + F() * 680, 250 + F() * 40, 18 + 30 * frost, seed + 40 + i, 0.3 + 0.4 * frost);
  // floor (tilted deck) with snow drift
  inkShape(c, P([['M', -100, 1520], ['L', W + 100, 1460], ['L', W + 100, H + 100], ['L', -100, H + 100], ['Z']]), { fill: linear(c, 0, 1460, 0, H, [[0, '#7a5838'], [0.5, '#4a3220'], [1, '#2a1a10']]), ink: INK, inkW: 4, detail: (k) => {     k.strokeStyle = '#3a2a1a'; k.lineWidth = 7; k.beginPath(); k.moveTo(60, 1640); k.bezierCurveTo(200, 1600, 260, 1760, 420, 1720); k.bezierCurveTo(520, 1700, 560, 1780, 640, 1760); k.stroke(); k.strokeStyle = '#a07a4a'; k.lineWidth = 4; k.stroke(); k.strokeStyle = 'rgba(0,0,0,.4)'; k.lineWidth = 3; for (let x = -60; x < W + 60; x += 90) { k.beginPath(); k.moveTo(x, 1500); k.lineTo(x - 60, H); k.stroke(); } } });
  inkShape(c, P([['M', 560, 1480], ['C', 700, 1420, 900, 1400, W + 100, 1430], ['L', W + 100, 1560], ['L', 560, 1560], ['Z']]), { fill: linear(c, 0, 1400, 0, 1560, [[0, '#f4fbff'], [1, '#a8c8dc']]), ink: INK, inkW: 3 });
  c.restore();
}
function crate(c, x, y, s = 1, broken = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  inkShape(c, P([['M', -70, 0], ['L', -70, -120], ['L', 70, -120], ['L', 70, 0], ['Z']]), { fill: linear(c, 0, -120, 0, 0, [[0, '#a07a4a'], [1, '#5a3e22']]), rim: '#ffc890', light: [-0.6, -0.8], rimW: 3, ink: INK, inkW: 4, innerW: 1.5, detail: (k) => {
    k.strokeStyle = 'rgba(30,16,6,.6)'; k.lineWidth = 3; for (const yy of [-80, -40]) { k.beginPath(); k.moveTo(-70, yy); k.lineTo(70, yy); k.stroke(); } k.beginPath(); k.moveTo(-70, -120); k.lineTo(70, 0); k.stroke();
    if (broken) { k.fillStyle = '#1a0e06'; k.beginPath(); k.moveTo(-20, -120); k.lineTo(40, -120); k.lineTo(10, -70); k.closePath(); k.fill(); } } });
  c.restore();
}
function lantern(c, x, y, s = 1, lit = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, -46, 12, Math.PI, 0); c.stroke();
  inkShape(c, P([['M', -18, -40], ['L', 18, -40], ['L', 14, 0], ['L', -14, 0], ['Z']]), { fill: lit ? '#ffd890' : '#3a4a58', ink: INK, inkW: 3 });
  c.fillStyle = '#3a2a1a'; c.fillRect(-22, -46, 44, 8); c.fillRect(-18, -2, 36, 8); c.strokeRect(-22, -46, 44, 8); c.strokeRect(-18, -2, 36, 8);
  if (lit) { c.fillStyle = '#fff4c8'; c.beginPath(); c.moveTo(-5, -8); c.quadraticCurveTo(0, -34, 5, -8); c.fill(); }
  c.restore();
}
function barrel(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  inkShape(c, P([['M', -70, 0], ['C', -84, -60, -84, -120, -70, -170], ['L', 70, -170], ['C', 84, -120, 84, -60, 70, 0], ['Z']]), { fill: linear(c, -80, 0, 80, 0, [[0, '#2a2a30'], [0.5, '#6a6a74'], [1, '#2a2a30']]), rim: '#ffb060', light: [0, -1], rimW: 4, ink: INK, inkW: 4, innerW: 1.5,
    detail: (k) => { k.strokeStyle = '#1a1a20'; k.lineWidth = 6; for (const yy of [-30, -140]) { k.beginPath(); k.moveTo(-84, yy); k.lineTo(84, yy); k.stroke(); } k.fillStyle = 'rgba(120,40,10,.5)'; k.beginPath(); k.ellipse(30, -80, 20, 34, 0, 0, 7); k.fill(); } });
  c.restore();
}
function fire(c, x, y, t, s = 1, amt = 1) {
  c.save(); c.translate(x, y); c.scale(s * amt, s * amt);
  const fl = (w, h, col, ph) => { const k = 1 + 0.12 * Math.sin(t * 13 + ph); c.fillStyle = col; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * 0.9, -h * 0.5 * k, 0, -h * k); c.quadraticCurveTo(w * 0.9, -h * 0.5 * k, w, 0); c.closePath(); c.fill(); };
  fl(70, 170, '#ff5a1a', 0); fl(52, 130, '#ff9a2a', 1); fl(30, 84, '#ffe07a', 2);
  for (const [dx, h, ph] of [[-40, 90, 3], [44, 100, 4]]) { c.save(); c.translate(dx, 0); fl(18, h, '#ff7a22', ph); c.restore(); }
  c.restore();
}
function sail(c, J, Hd) { // sailcloth wrapped around the seated body
  const [nx, ny] = J.neck, r = Hd / 2;
  const p = P([['M', nx - r * 1.3, ny - r * 0.1], ['C', nx - r * 2.6, ny + r * 2.0, nx - r * 2.2, ny + r * 4.4, nx - r * 1.2, ny + r * 4.8], ['L', nx + r * 2.6, ny + r * 4.7], ['C', nx + r * 2.8, ny + r * 3.0, nx + r * 2.2, ny + r * 1.0, nx + r * 1.2, ny - r * 0.2], ['C', nx + r * 0.4, ny + r * 0.3, nx - r * 0.6, ny + r * 0.3, nx - r * 1.3, ny - r * 0.1], ['Z']]);
  inkShape(c, p, { fill: linear(c, 0, ny, 0, ny + r * 4.8, [[0, '#e8e4d8'], [1, '#a8a090']]), rim: '#ffb060', light: [0.7, -0.7], rimW: 5, ink: INK, inkW: Math.max(3, Hd * 0.08), innerW: 1.5, detail: (k) => {
    k.strokeStyle = 'rgba(80,70,50,.45)'; k.lineWidth = 3; for (let i = 0; i < 5; i++) { k.beginPath(); k.moveTo(nx - r * 1.5 + i * r * 0.8, ny + r * 0.6); k.quadraticCurveTo(nx - r * 1.2 + i * r * 0.9, ny + r * 2.5, nx - r * 1.4 + i * r * 0.95, ny + r * 4.6); k.stroke(); }
    k.strokeStyle = 'rgba(160,40,30,.6)'; k.lineWidth = 6; k.beginPath(); k.moveTo(nx - r * 2.2, ny + r * 3.6); k.lineTo(nx + r * 2.6, ny + r * 3.5); k.stroke(); } });
}
function portrait(c, x, y, frozen) { // the old captain's portrait (gag: he's frosted too)
  inkShape(c, P([['M', x - 90, y - 120], ['L', x + 90, y - 120], ['L', x + 90, y + 120], ['L', x - 90, y + 120], ['Z']]), { fill: '#c8a040', ink: INK, inkW: 4 });
  inkShape(c, P([['M', x - 72, y - 102], ['L', x + 72, y - 102], ['L', x + 72, y + 102], ['L', x - 72, y + 102], ['Z']]), { fill: linear(c, 0, y - 100, 0, y + 100, [[0, '#3a4a4a'], [1, '#1a2424']]), ink: INK, inkW: 3, detail: (k) => {
    k.fillStyle = '#f0e8d8'; k.beginPath(); k.arc(x, y - 20, 34, 0, 7); k.fill(); k.strokeStyle = INK; k.lineWidth = 3; k.stroke();
    k.fillStyle = '#1a2a4a'; k.beginPath(); k.moveTo(x - 60, y + 102); k.quadraticCurveTo(x, y + 10, x + 60, y + 102); k.fill();
    k.fillStyle = '#1a1a2a'; k.beginPath(); k.moveTo(x - 40, y - 46); k.lineTo(x + 40, y - 46); k.lineTo(x + 30, y - 70); k.lineTo(x - 30, y - 70); k.closePath(); k.fill(); // captain hat
    k.fillStyle = '#e8e8e8'; k.beginPath(); k.moveTo(x - 30, y - 4); k.quadraticCurveTo(x, y + 50, x + 30, y - 4); k.quadraticCurveTo(x, y + 10, x - 30, y - 4); k.fill(); // beard
    k.fillStyle = INK; k.beginPath(); k.arc(x - 11, y - 24, 3.5, 0, 7); k.arc(x + 11, y - 24, 3.5, 0, 7); k.fill();
    if (frozen) { icicles(k, x - 30, x + 30, y + 30, 21, 30); k.fillStyle = 'rgba(220,245,255,.35)'; k.fillRect(x - 72, y - 102, 144, 204); frostPatch(k, x + 50, y - 80, 60, 77, 0.9); }
  } });
}
function bearShadow(c, x, y, s = 1) { // silhouette of a polar bear passing outside the hole
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(6,14,20,.92)';
  c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-130, -70, -60, -90); c.quadraticCurveTo(20, -110, 80, -80); c.quadraticCurveTo(110, -100, 130, -96); c.quadraticCurveTo(160, -90, 166, -70); c.lineTo(150, -60); c.quadraticCurveTo(120, -50, 110, -30);
  c.lineTo(100, 0); c.lineTo(80, 0); c.lineTo(70, -30); c.lineTo(-40, -30); c.lineTo(-50, 0); c.lineTo(-70, 0); c.lineTo(-80, -30); c.lineTo(-100, -20); c.closePath(); c.fill();
  c.fillStyle = '#ff3a2a'; c.beginPath(); c.arc(146, -80, 3, 0, 7); c.fill();
  c.restore();
}
function helicopter(c, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#0a0e14'; c.strokeStyle = '#0a0e14';
  c.beginPath(); c.ellipse(0, 0, 60, 26, 0, 0, 7); c.fill(); c.fillRect(40, -6, 90, 10); c.fillRect(124, -24, 8, 30);
  c.lineWidth = 4; c.beginPath(); c.moveTo(-90 * Math.cos(t * 40), -34); c.lineTo(90 * Math.cos(t * 40), -34); c.stroke(); c.beginPath(); c.moveTo(0, -26); c.lineTo(0, -34); c.stroke();
  c.beginPath(); c.moveTo(-40, 30); c.lineTo(40, 30); c.stroke();
  c.fillStyle = '#ff3030'; c.beginPath(); c.arc(-50, 4, 4, 0, 7); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ HUD: titles, day cards, frost vignette
function oswald(px) { return `700 ${px}px Oswald`; }
function titleCard(lines, y0, size, accentWords = [], a = 1) {
  const c = hud; c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = oswald(size); c.lineJoin = 'round';
  lines.forEach((ln, i) => { const y = y0 + i * size * 1.12; const parts = ln.split('|'); let total = c.measureText(parts.join('')).width, x = W / 2 - total / 2; c.textAlign = 'left';
    parts.forEach((p, k) => { c.lineWidth = size * 0.14; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(p, x, y); c.fillStyle = k % 2 ? '#7ae8ff' : '#ffffff'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12; c.fillText(p, x, y); c.shadowBlur = 0; x += c.measureText(p).width; }); });
  c.restore();
}
function dayCard(n, a = 1, sub = '') {
  const c = hud; c.save(); c.globalAlpha = a; c.textAlign = 'center';
  c.font = oswald(54); c.letterSpacing = '14px'; c.fillStyle = 'rgba(200,235,255,.9)'; c.fillText('— DAY —', W / 2 + 7, 300); c.letterSpacing = '0px';
  c.font = oswald(220); c.lineWidth = 16; c.strokeStyle = 'rgba(0,10,20,.8)'; c.strokeText(String(n), W / 2, 520);
  c.shadowColor = '#8ad8ff'; c.shadowBlur = 40; c.fillStyle = linear(c, 0, 340, 0, 520, [[0, '#ffffff'], [1, '#a8e4ff']]); c.fillText(String(n), W / 2, 520);
  if (sub) { c.shadowBlur = 0; c.font = oswald(40); c.fillStyle = '#d8f2ff'; c.fillText(sub, W / 2, 590); }
  c.restore();
}
function frostVignette(amt, seed = 5) {
  if (amt <= 0) return; const c = hud; c.save();
  const g = c.createRadialGradient(W / 2, H / 2, H * (0.55 - 0.3 * amt), W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(210,240,255,0)'); g.addColorStop(1, `rgba(210,240,255,${0.75 * amt})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R = rng(seed); c.strokeStyle = `rgba(240,250,255,${0.8 * amt})`; c.lineWidth = 2;
  const corner = (x, y, ang) => { const br = (x0, y0, a, len, d) => { if (d > 4 || len < 6) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); for (let k = 1; k <= 3; k++) { const u = k / 4; br(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, a + 0.7 + (R() - .5) * .3, len * 0.38, d + 1); br(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, a - 0.7 + (R() - .5) * .3, len * 0.38, d + 1); } };
    for (let i = 0; i < 5; i++) br(x, y, ang + (i - 2) * 0.3, 260 * amt * (0.6 + R() * 0.6), 0); };
  corner(0, 0, 0.78); corner(W, 0, 2.36); corner(0, H, -0.78); corner(W, H, -2.36);
  c.restore();
}

// ------------------------------------------------------------------ timeline (40 s)
export const FPS = 30, DUR = 40;
export const T = { hook: [0, 4.2], day1: [4.2, 12.4], day3: [12.4, 21.2], day7: [21.2, 30.4], rescue: [30.4, 37.2], end: [37.2, 40] };
const ease = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;

const view = new View();
view.layer('sky', -80, false, 10, 1.3); view.layer('skyAdd', -78, true, 15, 1.3); view.layer('far', -45, false, 20, 1.25); view.layer('mid', -15, false, 30, 1.18);
view.layer('play', 0, false, 500, 1.15); view.layer('add', 2, true, 850, 1.15); view.layer('fg', 8, false, 700, 1.15);
const blank = (n) => view.paint(n, () => {});

function wrapped(c, J, Hd) { outfit(c, J, Hd, false, { noMittens: true }); sail(c, J, Hd); outfit(c, J, Hd, false, { noBody: true }); }
function holeShaft(c, col, a) { c.save(); c.globalAlpha = a; c.fillStyle = linear(c, 0, 400, 0, 1600, [[0, col], [1, col + '00']]); c.beginPath(); c.moveTo(680, 360); c.lineTo(930, 420); c.lineTo(700, 1600); c.lineTo(260, 1600); c.closePath(); c.fill(); c.restore(); }

const SHOTS = {
  hook: {
    static() {
      view.paint('sky', (c) => { c.fillStyle = linear(c, 0, -200, 0, H, [[0, '#02060e'], [0.45, '#0a1a2e'], [0.7, '#14324a'], [1, '#1a3a50']]); c.fillRect(-300, -400, W + 600, H + 800); stars(c, 260, 1); });
      view.paint('skyAdd', (c) => { aurora(c, 0, 1); glow(c, 820, 200, 90, '#e8f4ff', 0.5); });
      view.paint('far', (c) => { const R = rng(4); c.fillStyle = '#2a4a64'; c.beginPath(); c.moveTo(-200, 1160); for (let x = -200; x <= W + 200; x += 70) c.lineTo(x, 1000 - R() * 220); c.lineTo(W + 200, 1160); c.fill();
        c.fillStyle = '#e8f6ff'; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(-200, 1160); for (let x = -200; x <= W + 200; x += 70) c.lineTo(x, 1060 - R() * 80); c.lineTo(W + 200, 1160); c.fill(); c.globalAlpha = 1; });
      view.paint('mid', (c) => { iceField(c, 1120, 3); shipExterior(c, 560, 1180, 1.0, '#7affc8'); });
      view.setPost({ expo: 1.08, tint: [0.86, 0.98, 1.06], tintAmt: 0.12, vig: 0.5, focus: [0.5, 0.55], bloom: 1.2, sat: 1.05, lift: 0.01 });
    },
    frame(t, u) {
      view.paint('play', (c) => {
        for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(40,70,100,.5)'; c.beginPath(); c.ellipse(220 + i * 26 + t * 14, 1640 - i * 22 + (i % 2) * 8, 7, 3, -0.6, 0, 7); c.fill(); }
        const x = 400 + t * 22, J = drawRig(c, { x, ground: 1470 - t * 10, H: 30, pose: cycle('walk', t * 6), tint: '#f6fbff' }); outfit(c, J, 30); breath(c, J.head[0] + 18, J.head[1] + 4, t, 0.5, 0.6);
      });
      view.paint('add', (c) => { glow(c, 520, 1060, 260, '#3aff9a', 0.16 + 0.05 * Math.sin(t * 2)); });
      view.paint('fg', (c) => { snowfall(c, t, 11, 140, 1.2); c.fillStyle = 'rgba(240,250,255,.9)'; c.beginPath(); c.moveTo(-200, H + 200); c.quadraticCurveTo(200, 1720, 520, 1800); c.quadraticCurveTo(800, 1880, W + 200, 1760); c.lineTo(W + 200, H + 200); c.fill(); });
      view.draw({ x: 0, y: -40 * ease(u), zoom: 1 + 0.1 * ease(u) });
      hud.clearRect(0, 0, W, H);
      const a = clamp(t / 0.25, 0, 1); titleCard(['HOW LONG COULD', 'YOU SURVIVE INSIDE', 'A |FROZEN SHIPWRECK|?'], 240, 82, [], a);
    },
  },
  day1: {
    static() {
      view.paint('sky', (c) => { hullInterior(c, { frost: 0.25, seed: 3 }); });
      view.paint('skyAdd', (c) => holeShaft(c, '#7affd0', 0.09)); blank('far');
      view.paint('mid', (c) => { crate(c, 180, 1520, 1.3); crate(c, 330, 1530, 1.0, true); crate(c, 220, 1370, 0.9); });
      view.setPost({ expo: 1.18, tint: [0.9, 0.96, 1.05], tintAmt: 0.12, vig: 0.58, focus: [0.58, 0.6], bloom: 1.15, sat: 1.0, lift: 0.0 });
    },
    frame(t, u) {
      const Hd = 62, walkEnd = 3.2, w = clamp(t / walkEnd, 0, 1), x = lerp(-80, 640, ease(w) * 0.85 + w * 0.15);
      let lan;
      view.paint('play', (c) => {
        const walking = t < walkEnd;
        let pose = walking ? cycle('walk', t * 7) : { ...PZ.stand, lean: 0.05 };
        pose = { ...pose, aF: 1.7 + (walking ? 0.1 * Math.sin(t * 7) : 0), bF: 2.6 };
        const look = !walking && t > 4.6 && t < 6.6; // looks back over the shoulder at the dark
        const J = drawRig(c, { x, ground: 1500, H: Hd, pose, tint: '#f6fbff', flip: look && t > 5.2 && t < 6.2 });
        outfit(c, J, Hd, look && t > 5.2 && t < 6.2); face(c, J, Hd, 'worried', look && t > 5.2 && t < 6.2);
        const sw = 0.15 * Math.sin(t * 3.2); lan = [J.hF[0] + 6 + sw * 40, J.hF[1] + 60];
        lantern(c, lan[0], lan[1], 1.4); breath(c, J.head[0] + 44, J.head[1] + 10, t, 1.2, 0.75);
      });
      const fl = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29);
      view.paint('add', (c) => { glow(c, lan[0], lan[1] - 30, 420 * fl, '#ff9a3a', 0.55); glow(c, lan[0], lan[1] - 30, 70, '#fff2c0', 0.9); glow(c, 800, 460, 160, '#3aff9a', 0.2); });
      view.paint('fg', (c) => { snowfall(c, t, 12, 60, 0.9); });
      view.draw({ x: lerp(-60, 30, ease(u)), y: 0, zoom: 1.04 + 0.05 * ease(u) });
      hud.clearRect(0, 0, W, H); dayStamp(1, 'FOUND SHELTER', t); frostVignette(0.15);
    },
  },
  day3: {
    static() {
      view.paint('sky', (c) => { hullInterior(c, { frost: 0.5, seed: 3, wall: ['#4a3020', '#1e140c'] }); }); blank('skyAdd'); blank('far');
      view.paint('mid', (c) => { crate(c, 150, 1530, 1.1, true); c.strokeStyle = INK; c.lineWidth = 4; for (const [x, a] of [[880, 0.4], [940, -0.3], [990, 0.2]]) { c.save(); c.translate(x, 1520); c.rotate(a); c.fillStyle = '#7a5434'; c.fillRect(-60, -8, 120, 16); c.strokeRect(-60, -8, 120, 16); c.restore(); } barrel(c, 600, 1540, 1.15); });
      view.setPost({ expo: 1.15, tint: [1.05, 0.9, 0.8], tintAmt: 0.12, vig: 0.62, focus: [0.5, 0.68], bloom: 1.25, sat: 1.05, lift: 0.0 });
    },
    frame(t, u) {
      const Hd = 62, toss = 4.6, tu = t - toss; // tosses a plank into the fire
      const boost = tu > 0.45 && tu < 2 ? 1 + 0.45 * Math.exp(-(tu - 0.45) * 2.2) : 1;
      view.paint('play', (c) => {
        let pose = { ...PZ.sit, aF: 1.3 + 0.05 * Math.sin(t * 2), bF: 1.6, aB: 1.1, bB: 1.5 };
        if (tu > -0.4 && tu < 0.6) { const k = tu < 0 ? ease((tu + 0.4) / 0.4) : 1 - ease(tu / 0.6); pose = { ...pose, aF: lerp(pose.aF, 2.4, k), bF: lerp(pose.bF, 2.2, k) }; }
        const J = drawRig(c, { x: 330, hipY: 1450, H: Hd, pose, tint: '#f6fbff' });
        wrapped(c, J, Hd); face(c, J, Hd, 'calm'); breath(c, J.head[0] + 40, J.head[1] + 8, t, 1, 0.45);
        if (tu >= 0 && tu < 0.5) { const k = tu / 0.5, px = lerp(J.hF[0], 600, k), py = lerp(J.hF[1], 1360, k) - 160 * k * (1 - k) * 4 * 0.5; c.save(); c.translate(px, py); c.rotate(k * 6); c.fillStyle = '#7a5434'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-50, -7, 100, 14); c.strokeRect(-50, -7, 100, 14); c.restore(); }
        else if (tu < 0) { /* plank in hand */ c.save(); c.translate(J.hF[0], J.hF[1]); c.rotate(-0.6); c.fillStyle = '#7a5434'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-10, -7, 100, 14); c.strokeRect(-10, -7, 100, 14); c.restore(); }
        fire(c, 600, 1345, t, 1, boost);
        c.save(); c.globalAlpha = 0.55; for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; c.fillStyle = '#3a3438'; c.beginPath(); c.arc(600 - 20 + ph * 40, 1150 - ph * 300, 20 + ph * 40, 0, 7); c.fill(); } c.restore();
      });
      const fl = (1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 31)) * boost;
      view.paint('add', (c) => { glow(c, 600, 1280, 560 * fl, '#ff7a2a', 0.6); glow(c, 600, 1300, 160 * fl, '#ffd080', 0.8);
        const n = boost > 1.05 ? 34 : 14; for (let i = 0; i < n; i++) { const ph = (t * 0.8 + i / n) % 1; glow(c, 600 + 70 * Math.sin(i * 7 + t), 1300 - ph * 520, 6, '#ffb040', 1 - ph); } });
      blank('fg');
      view.draw({ x: 20 * Math.sin(t * 0.3), y: 30 * ease(u), zoom: 1.02 + 0.08 * ease(u) });
      hud.clearRect(0, 0, W, H); dayStamp(3, 'BURNING THE CRATES', t); frostVignette(0.25 + 0.15 * u);
    },
  },
  day7: {
    static() {
      blank('skyAdd');
      view.paint('mid', (c) => { portrait(c, 260, 820, true); barrel(c, 640, 1540, 1.15); c.fillStyle = 'rgba(240,250,255,.8)'; c.beginPath(); c.ellipse(640, 1350, 70, 14, 0, 0, 7); c.fill(); });
      view.setPost({ expo: 1.12, tint: [0.8, 0.92, 1.1], tintAmt: 0.2, vig: 0.66, focus: [0.45, 0.68], bloom: 1.0, sat: 0.7, lift: 0.02 });
      this.wall = document.createElement('canvas'); this.wall.width = Math.round(W * 1.3); this.wall.height = Math.round(H * 1.3);
      const wx = this.wall.getContext('2d'); wx.translate((this.wall.width - W) / 2, (this.wall.height - H) / 2); hullInterior(wx, { frost: 1.0, seed: 3, wall: ['#2a2a34', '#0e1018'] });
    },
    frame(t, u) {
      const Hd = 62, bear = clamp((t - 3.0) / 3.4, 0, 1), sweep = t - 8.1; // bear passes 3.0–6.4 s, searchlight from 8.1 s
      view.paint('sky', (c) => {
        c.drawImage(this.wall, -(this.wall.width - W) / 2, -(this.wall.height - H) / 2);
        if (bear > 0 && bear < 1) { c.save(); c.translate(W / 2, H / 2); c.rotate(0.06); c.translate(-W / 2, -H / 2); const hole = P([['M', 640, 360], ['L', 760, 300], ['L', 900, 340], ['L', 940, 470], ['L', 880, 600], ['L', 740, 620], ['L', 650, 540], ['Z']]); c.clip(hole); bearShadow(c, lerp(520, 1120, bear), 600 + 6 * Math.sin(bear * 40), 0.9); c.restore(); }
      });
      view.paint('far', (c) => { if (sweep > 0) { const k = clamp(sweep / 1.2, 0, 1); c.save(); c.globalAlpha = 0.5 * Math.sin(k * Math.PI); c.fillStyle = linear(c, 0, 300, 0, 1600, [[0, '#ffffff'], [1, 'rgba(255,255,255,0)']]); const x = lerp(1100, 100, k); c.beginPath(); c.moveTo(800, 400); c.lineTo(860, 420); c.lineTo(x + 200, 1700); c.lineTo(x - 100, 1700); c.closePath(); c.fill(); c.restore(); } });
      view.paint('play', (c) => {
        const scared = bear > 0.1 && bear < 0.99, hope = sweep > 0.3, sh = (hope ? 0.5 : 1) * Math.sin(t * 60) * 2.2;
        const pose = { ...PZ.sit, lean: hope ? 0.0 : 0.35, aF: 0.9, bF: 2.0, aB: 0.7, bB: 1.8, tF: 1.9, sF: -0.3, tB: 1.8, sB: -0.35 };
        const J = drawRig(c, { x: 360 + sh, hipY: 1460, H: Hd, pose, tint: '#e4f2ff' });
        wrapped(c, J, Hd); face(c, J, Hd, hope ? 'hope' : scared ? 'worried' : 'frozen'); icicles(c, J.head[0] - 20, J.head[0] + 30, J.head[1] - Hd * 0.48, 31, 16);
        if (!hope) { c.strokeStyle = '#e8f6ff'; c.lineWidth = 3; for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { const x = J.head[0] + s2 * (Hd * 0.9 + k * 10); c.beginPath(); c.moveTo(x, J.head[1] - 18 + k * 4); c.lineTo(x + s2 * 6, J.head[1] - 4 + k * 4); c.lineTo(x, J.head[1] + 10 + k * 4); c.stroke(); } }
        if (scared) { c.fillStyle = '#fff'; c.font = '700 70px Oswald'; c.fillText('!', J.head[0] + 46, J.head[1] - 40); }
        c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#8a9aa8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, 1350); for (let i = 1; i < 8; i++) c.quadraticCurveTo(640 + 30 * Math.sin(i + t * 2), 1350 - i * 40 + 20, 640 + 20 * Math.sin(i * 1.3 + t * 2), 1350 - i * 40); c.stroke(); c.restore();
      });
      view.paint('add', (c) => { glow(c, 640, 1360, 40, '#ff6a2a', 0.4 * (1 - u)); glow(c, 800, 460, 220, '#6ab8ff', 0.3); });
      view.paint('fg', (c) => { snowfall(c, t, 14, 120, 1.0); });
      const shake = bear > 0.3 && bear < 0.7 ? 3 * Math.sin(t * 50) : 0;
      view.draw({ x: -20 + shake, y: 10, zoom: 1.03 + 0.07 * ease(u) });
      hud.clearRect(0, 0, W, H); dayStamp(7, 'THE FIRE IS OUT', t); frostVignette(0.45 + 0.5 * clamp(t / 7.5, 0, 1) - (sweep > 0 ? 0.3 * clamp(sweep, 0, 1) : 0));
    },
  },
  rescue: {
    static() {
      view.paint('sky', (c) => { c.fillStyle = linear(c, 0, -200, 0, H, [[0, '#02060e'], [0.5, '#0a1a2e'], [1, '#1a3a50']]); c.fillRect(-300, -400, W + 600, H + 800); stars(c, 200, 2); });
      view.paint('mid', (c) => { iceField(c, 1260, 5); shipExterior(c, 480, 1500, 1.25, '#9ad8ff'); });
      view.setPost({ expo: 1.12, tint: [1.0, 0.94, 0.96], tintAmt: 0.12, vig: 0.5, focus: [0.55, 0.4], bloom: 1.3, sat: 1.1, lift: 0.0 });
    },
    frame(t, u) {
      const fire_t = 1.4, ft = t - fire_t, burst = 1.0, red = ft > burst ? clamp((ft - burst) / 0.5, 0, 1) : 0, flY = ft < 0 ? 1220 : lerp(1220, 480, ease(clamp(ft / burst, 0, 1)));
      const heli = [lerp(1250, 760, ease(clamp(t / 4.5, 0, 1))), lerp(160, 300, ease(clamp(t / 4.5, 0, 1)))], found = t > 4.4;
      view.paint('skyAdd', (c) => { aurora(c, t, 0.8 - 0.3 * red);
        c.save(); c.globalAlpha = 0.3; c.fillStyle = linear(c, 0, heli[1], 0, 1500, [[0, '#ffffff'], [1, 'rgba(255,255,255,0)']]); const tx = found ? 640 : lerp(1000, 300, clamp(t / 4.4, 0, 1)) ;
        c.beginPath(); c.moveTo(heli[0] - 10, heli[1] + 10); c.lineTo(heli[0] + 20, heli[1] + 14); c.lineTo(tx + 140, 1500); c.lineTo(tx - 140, 1500); c.closePath(); c.fill(); c.restore(); });
      view.paint('far', (c) => { helicopter(c, heli[0], heli[1], 1.4, t); });
      view.paint('play', (c) => {
        const Hd = 54, run = clamp(t / 1.2, 0, 1), x = lerp(420, 640, ease(run));
        const pose = t < 1.2 ? cycle('run', t * 14) : found ? cycle('dance', t * 9) : { ...PZ.cheer, aF: 2.9, bF: 3.05, aB: -1.4, bB: -1.0 };
        const J = drawRig(c, { x, ground: 1320, H: Hd, pose, tint: '#fff4f0' });
        outfit(c, J, Hd, false, { rim: '#ffb0a0', light: [0.2, -0.98] }); face(c, J, Hd, 'hope');
        if (t > 1.0 && !found) { c.fillStyle = '#d82a2a'; c.strokeStyle = INK; c.lineWidth = 3; c.save(); c.translate(J.hF[0], J.hF[1]); c.rotate(-0.1); c.fillRect(-8, -40, 16, 44); c.strokeRect(-8, -40, 16, 44); c.restore(); }
        if (ft > 0) { c.save(); c.strokeStyle = 'rgba(255,210,190,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(J.hF[0], J.hF[1] - 40); c.quadraticCurveTo(J.hF[0] + 10, (J.hF[1] + flY) / 2, J.hF[0] + 20, flY); c.stroke(); c.restore(); }
        this._fl = [J.hF[0] + 20, flY];
      });
      view.paint('add', (c) => { if (ft > 0) { const [x, y] = this._fl; glow(c, x, y, 120 + 600 * red, '#ff2a2a', 0.35 + 0.25 * red); glow(c, x, y, 50 + 80 * red, '#ff8a6a', 0.9); glow(c, x, y, 18 + 10 * red, '#ffffff', 1); glow(c, 640, 1250, 260 * red, '#ff4a3a', 0.35); }
        if (found) glow(c, 640, 1250, 220, '#ffffff', 0.25); });
      view.paint('fg', (c) => { snowfall(c, t, 15, 120, 1.2); });
      view.setPost({ expo: 1.12, tint: [1.0 + 0.08 * red, 0.94 - 0.08 * red, 0.96 - 0.1 * red], tintAmt: 0.14, vig: 0.5, focus: [0.55, 0.4], bloom: 1.3, sat: 1.1, lift: 0.0 });
      const fla = ft > burst && ft < burst + 0.25 ? 0.45 * (1 - (ft - burst) / 0.25) : 0;
      view.draw({ x: 0, y: lerp(60, -40, ease(u)), zoom: 1.0 + 0.06 * ease(u) }, [1, 0.6, 0.55, fla]);
      hud.clearRect(0, 0, W, H); frostVignette(0.25 * (1 - red));
    },
  },
};
SHOTS.end = { static() { SHOTS.rescue.static(); }, frame(t, u) { SHOTS.rescue.frame(6.8 + t, 1); hud.fillStyle = `rgba(0,0,0,${0.45 * clamp(t / 0.4, 0, 1)})`; hud.fillRect(0, 0, W, H); endCard(t); } };

function dayStamp(n, sub, t) { // big card at the start, then a small corner stamp
  const big = t < 2.6 ? (t < 0.2 ? t / 0.2 : t > 2.2 ? 1 - (t - 2.2) / 0.4 : 1) : 0;
  if (big > 0) dayCard(n, big, sub);
  if (t > 2.4) { const a = clamp((t - 2.4) / 0.3, 0, 1); const c = hud; c.save(); c.globalAlpha = a; c.font = oswald(46); c.lineWidth = 8; c.strokeStyle = 'rgba(0,10,20,.8)'; c.strokeText('DAY ' + n, 60, 140); c.fillStyle = '#d8f2ff'; c.fillText('DAY ' + n, 60, 140); c.restore(); }
}
function endCard(t) {
  const c = hud, a = clamp(t / 0.3, 0, 1); c.save(); c.textAlign = 'center'; c.globalAlpha = a;
  c.font = oswald(70); c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText('WOULD YOU LAST', W / 2, 700); c.fillStyle = '#fff'; c.fillText('WOULD YOU LAST', W / 2, 700);
  if (t > 0.6) { const v = (t - 0.6) * FPS, sc = v < 5 ? 1.15 * v / 5 : v < 8 ? 1.15 - 0.15 * (v - 5) / 3 : 1; c.translate(W / 2, 900); c.scale(sc, sc); c.font = oswald(190);
    c.lineWidth = 18; c.strokeText('7 DAYS?', 0, 0); c.shadowColor = '#8ad8ff'; c.shadowBlur = 40; c.fillStyle = linear(c, 0, -170, 0, 0, [[0, '#ffffff'], [1, '#8ad8ff']]); c.fillText('7 DAYS?', 0, 0); }
  c.restore();
}

let cur = null;
const out = document.getElementById('out').getContext('2d');
window.renderFrame = async (f, fmt = 'jpeg') => {
  await document.fonts.load('700 40px Oswald');
  const t = f / FPS; let name = 'end'; for (const k in T) if (t >= T[k][0] && t < T[k][1]) { name = k; break; }
  const [a, b] = T[name], lt = t - a, u = (t - a) / (b - a);
  if (cur !== name) { SHOTS[name].static.call(SHOTS[name]); cur = name; }
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.clear();
  SHOTS[name].frame.call(SHOTS[name], lt, u);
  out.clearRect(0, 0, W, H); out.drawImage(document.getElementById('gl'), 0, 0); out.drawImage(document.getElementById('hud'), 0, 0);
  // cuts: dip to black around each shot change, white whoosh into the rescue
  const cuts = [4.2, 12.4, 21.2]; let blk = 0; for (const ct of cuts) { const d = Math.abs(t - ct); if (d < 0.25) blk = Math.max(blk, 1 - d / 0.25); }
  if (t < 0.3) blk = Math.max(blk, 1 - t / 0.3);
  if (blk > 0) { out.fillStyle = `rgba(0,0,0,${blk})`; out.fillRect(0, 0, W, H); }
  const wd = Math.abs(t - 30.4); if (wd < 0.2) { out.fillStyle = `rgba(255,255,255,${0.8 * (1 - wd / 0.2)})`; out.fillRect(0, 0, W, H); }
  if (t > DUR - 0.4) { out.fillStyle = `rgba(0,0,0,${(t - (DUR - 0.4)) / 0.4})`; out.fillRect(0, 0, W, H); }
  return fmt === 'none' ? true : document.getElementById('out').toDataURL('image/jpeg', 0.92);
};
window.ready = true; window.ok = true;
