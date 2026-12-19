import * as THREE from 'three';
import { lane1, lane2, lane3, lane4, hook } from './sets.js';

const W = 1080, H = 1920, S = 2; // output size, texture supersampling
const FOV = 18, CAMZ = 40;
const PANEL = { x: 90, w: 900, h: 264, tops: [300, 576, 852, 1128] };
const HOOK = { y: 333, h: 1137 };
const TITLE = { a: 'WHO CAN ESCAPE', b: 'THE |CROCODILE| FIRST?', accent: '#9BDB4D' };

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ---------- one lane = painted card layers in a perspective scene, rendered to a target, then graded
function buildView(def, w, h) {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(FOV, w / h, 0.1, 500); cam.position.set(0, 0, CAMZ);
  const sorted = [...def.layers].map((l, i) => ({ ...l, i })).sort((a, b) => (a.blend === 'add') - (b.blend === 'add') || a.z - b.z);
  for (const L of sorted) {
    const cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S;
    const ctx = cv.getContext('2d'); ctx.scale(S, S); L.paint(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const d = CAMZ - L.z, vh = 2 * d * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
      blending: L.blend === 'add' ? THREE.AdditiveBlending : THREE.NormalBlending });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(vh * w / h, vh), mat);
    mesh.position.z = L.z; if (L.blend === 'add') mesh.layers.enable(1); mesh.renderOrder = L.blend === 'add' ? 100 + L.i : L.z + 1000; scene.add(mesh);
  }
  const rt = new THREE.WebGLRenderTarget(w * S, h * S, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const rtE = new THREE.WebGLRenderTarget(w, h, { colorSpace: THREE.SRGBColorSpace });
  const p = def.post;
  const post = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: rt.texture }, tE: { value: rtE.texture }, expo: { value: p.expo || 1.0 }, res: { value: new THREE.Vector2(w * S, h * S) }, tint: { value: new THREE.Vector3(...p.tint) }, tintAmt: { value: p.tintAmt },
      vig: { value: p.vig }, focus: { value: new THREE.Vector2(...p.focus) }, bloom: { value: p.bloom }, thr: { value: p.thr }, sat: { value: p.sat }, lift: { value: p.lift || 0 },
      fadeB: { value: (p.fadeBottom || 0) / h }, fadeT: { value: (p.fadeTop || 0) / h }, flash: { value: new THREE.Vector4(0, 0, 0, 0) },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D t,tE; uniform float expo; uniform vec2 res,focus; uniform vec3 tint; uniform vec4 flash;
      uniform float tintAmt,vig,bloom,thr,sat,lift,fadeB,fadeT;
      vec3 bright(vec2 uv){ return texture2D(tE,uv).rgb; }
      void main(){
        vec3 c=texture2D(t,vUv).rgb*expo;
        // selective-ish bloom: 3 rings x 12 taps of the bright pass
        vec3 b=vec3(0.); float n=0.;
        for(int r=1;r<=4;r++){ float rad=float(r*r)*9.; for(int k=0;k<12;k++){ float a=6.2831*float(k)/12.+float(r); b+=bright(vUv+vec2(cos(a),sin(a))*rad/res)/float(r); n+=1./float(r);} }
        c+=b/n*bloom*1.3;
        float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat);
        c=mix(c,c*tint,tintAmt*2.); c=c*(1.-lift)+lift;
        vec2 asp=vec2(res.x/res.y,1.); float d=distance(vUv*asp,focus*asp)/asp.x;
        c*=1.-vig*smoothstep(.2,.9,d*1.2);
        c=mix(c,flash.rgb,flash.a);
        if(fadeB>0.) c*=smoothstep(0.,fadeB,vUv.y);
        if(fadeT>0.) c*=smoothstep(1.,1.-fadeT,vUv.y);
        gl_FragColor=vec4(c,1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const pscene = new THREE.Scene(); pscene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { scene, cam, rt, rtE, pscene, pcam, post, w, h };
}

function drawView(v, x, top) {
  renderer.setRenderTarget(v.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); v.cam.layers.set(0); renderer.render(v.scene, v.cam);
  renderer.setRenderTarget(v.rtE); renderer.clear(); v.cam.layers.set(1); renderer.render(v.scene, v.cam); v.cam.layers.set(0);
  renderer.setRenderTarget(null);
  const y = H - top - v.h;
  renderer.setViewport(x, y, v.w, v.h); renderer.setScissor(x, y, v.w, v.h); renderer.setScissorTest(true);
  renderer.render(v.pscene, v.pcam); renderer.setScissorTest(false);
}

// ---------- HUD / typography overlay (2D canvas over the WebGL canvas)
const hud = document.getElementById('hud').getContext('2d');
function richLine(ctx, text, x, y, align, base, red) {
  const parts = text.split('|');
  const total = parts.reduce((s, p) => s + ctx.measureText(p).width, 0);
  let cx = align === 'center' ? x - total / 2 : x;
  parts.forEach((p, i) => {
    ctx.fillStyle = i % 2 ? red : base;
    ctx.strokeText(p, cx, y); ctx.fillText(p, cx, y); cx += ctx.measureText(p).width;
  });
}
function title(ctx, mode) {
  ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const big = mode === 'hook', fs = big ? 66 : 38, y1 = big ? 300 : 222, y2 = big ? 378 : 266;
  ctx.font = `700 ${fs}px Oswald`; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = big ? 8 : 5;
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 10;
  richLine(ctx, TITLE.a, W / 2, y1, 'center', '#fff', TITLE.accent);
  richLine(ctx, TITLE.b, W / 2, y2, 'center', '#fff', TITLE.accent);
  ctx.restore();
}
function laneHud(ctx, L, top) {
  const x = PANEL.x;
  ctx.save();
  // border
  ctx.strokeStyle = 'rgba(97,80,70,.85)'; ctx.lineWidth = 3; roundRect(ctx, x + 1.5, top + 1.5, PANEL.w - 3, PANEL.h - 3, 8); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  // label
  ctx.fillStyle = L.color; ctx.beginPath(); ctx.arc(x + 28, top + 20, 4.5, 0, 7); ctx.fill();
  ctx.font = '700 16px Oswald'; ctx.letterSpacing = '1.5px'; ctx.fillStyle = L.labelRed ? '#E8424E' : '#fff'; ctx.fillText(L.label, x + 38, top + 26);
  ctx.letterSpacing = '0px';
  // counter
  ctx.font = '700 36px Oswald'; ctx.fillStyle = '#fff'; const num = String(L.value); ctx.fillText(num, x + 22, top + 64);
  ctx.font = '700 36px Oswald'; const nw = ctx.measureText(num).width; ctx.font = '700 17px Oswald'; ctx.fillText('m', x + 25 + nw, top + 64);
  // bar
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  const bx = x + 22, by = top + 78, bw = 205;
  ctx.fillStyle = 'rgba(58,51,46,.75)'; ctx.fillRect(bx, by - 2, bw, 4);
  const f = Math.max(6, bw * L.value / L.goal);
  ctx.lineCap = 'round'; ctx.strokeStyle = L.color; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx + 3, by); ctx.lineTo(bx + f, by); ctx.stroke();
  ctx.strokeStyle = L.hi; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + 3, by - 2.5); ctx.lineTo(bx + f, by - 2.5); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx + bw + 2, by - 12); ctx.lineTo(bx + bw + 10, by + 2); ctx.lineTo(bx + bw - 6, by + 2); ctx.closePath(); ctx.fill();
  // ghost text
  if (L.ghost) {
    ctx.save(); ctx.font = '700 24px Oswald'; ctx.fillStyle = 'rgba(255,255,255,.28)';
    [[420, 70, -0.1], [560, 52, 0.08], [380, 130, 0.12], [690, 170, -0.06], [470, 175, 0.05], [300, 100, 0.1]].forEach(([gx, gy, r]) => { ctx.save(); ctx.translate(x + gx - 90, top + gy); ctx.rotate(r); ctx.fillText(L.ghost, 0, 0); ctx.restore(); });
    ctx.restore();
  }
  // speech
  ctx.font = '700 38px Oswald'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 6;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
  const sx = x + PANEL.w * L.sayX;
  L.say.forEach((line, i) => richLine(ctx, line, sx, top + 70 + i * 42, 'left', '#fff', '#E8424E'));
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------- frames
window.renderStill = async (mode) => {
  await document.fonts.load('700 40px Oswald');
  renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.setClearColor(0x000000, 1); renderer.clear();
  hud.clearRect(0, 0, W, H);
  if (mode === 'hook') {
    drawView(buildView(hook, hook.w, hook.h), 0, HOOK.y);
    title(hud, 'hook');
  } else {
    [lane1, lane2, lane3, lane4].forEach((L, i) => drawView(buildView(L, PANEL.w, PANEL.h), PANEL.x, PANEL.tops[i]));
    title(hud, 'lanes');
    [lane1, lane2, lane3, lane4].forEach((L, i) => laneHud(hud, L, PANEL.tops[i]));
  }
  return true;
};
window.ready = true;
