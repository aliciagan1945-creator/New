// The 3D field: shader sky, baked cracked earth, projected soft shadows, instanced grass, and a tree grown branch by branch.
import * as THREE from 'three';
import { clamp, lerp, sine, rng, canvas, tex, backOut, seg } from './util.js';
import { K, CW, CH, GROUND, HIPX } from './chars.js';

export const TREE = { x: -0.2, z: -0.32, H: 4.25 };
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`;
const U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
const v3 = () => new THREE.Vector3(1, 1, 1);

// ---------- sky ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: U({ cTop: v3(), cMid: v3(), cHor: v3(), cSun: v3(), cCloud: v3(), uHor: 0.4, uAsp: 1, uT: 0, uCloud: 0.5, uRays: 0.5, uSunR: 0.05, uStars: 0, uSun: new THREE.Vector2(0.7, 0.7), uScale: 1 }),
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,.999,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform vec3 cTop,cMid,cHor,cSun,cCloud;uniform float uHor,uAsp,uT,uCloud,uRays,uSunR,uStars,uScale;uniform vec2 uSun;${NOISE}
    void main(){
      float h=clamp((vUv.y-uHor)/(1.-uHor),0.,1.);vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y-uHor)*uScale;vec2 s=vec2((uSun.x-.5)*uAsp,uSun.y-uHor)*uScale;
      vec3 c=mix(cHor,cMid,smoothstep(0.,.46,h));c=mix(c,cTop,smoothstep(.3,1.,h));
      vec2 d=p-s;float r=length(d);float ang=atan(d.y,d.x);
      float ray=smoothstep(.42,.8,vn(vec2(ang*5.,uT*.16))*.6+vn(vec2(ang*11.+4.,-uT*.11))*.45);
      c+=cSun*(exp(-r*2.8)*.27+exp(-r*9.)*.36)*step(.001,uSunR);
      c+=cSun*ray*uRays*exp(-r*1.5)*.5;
      vec2 q=vec2(p.x*2.1+uT*.035,p.y*6.2);float w=fbm(q*.8+3.);float n=fbm(q+w*1.4+vec2(uT*.02,0.));
      float cl=smoothstep(.5,.72,n)*uCloud*smoothstep(.02,.16,h)*(1.-smoothstep(.72,1.,h)*.5);
      float lit=smoothstep(.0,.16,n-fbm(q+w*1.4+vec2(uT*.02,0.)+normalize(s-p+.001)*vec2(.2,.35)));
      c=mix(c,mix(cCloud*.72,cCloud+cSun*.32,lit),cl);
      c=mix(c,vec3(1.,.985,.9)*max(cSun,vec3(.55)),smoothstep(uSunR,uSunR-.008,r));
      if(uStars>.01){vec2 g=floor(p*46.);float k=h21(g);vec2 o=fract(p*46.)-.5-(vec2(h21(g+3.),h21(g+7.))-.5)*.6;c+=uStars*step(.93,k)*smoothstep(.13,.0,length(o))*(.55+.45*sin(uT*3.+k*90.))*h;}
      c+=(h21(gl_FragCoord.xy*.37+uT)-.5)*.012;gl_FragColor=vec4(c,1.);}`,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
}

// ---------- cracked earth: tileable two-scale voronoi, baked once ----------
let crackT = null;
function crackTex() {
  if (crackT) return crackT;
  const S = 1024, c = canvas(S, S), x = c.getContext('2d'), id = x.createImageData(S, S), D = id.data;
  const layer = (n, seed) => { const R = rng(seed), pts = []; for (let i = 0; i < n * n; i++) pts.push([R() * 0.86 + 0.07, R() * 0.86 + 0.07, R()]); return (u, v) => { const X = u * n, Y = v * n, ix = Math.floor(X), iy = Math.floor(Y); let a = 9, b = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = pts[((iy + j + n) % n) * n + (ix + i + n) % n], dx = ix + i + p[0] - X, dy = iy + j + p[1] - Y, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; id = p[2]; } else if (d < b) b = d; } return [b - a, id]; }; };
  const A = layer(7, 5), B = layer(19, 9), tn = [layer(5, 21), layer(43, 23)];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, wx = Math.sin((v * 6 + u * 2) * Math.PI * 2) * 0.006 + Math.sin((v * 17) * Math.PI * 2) * 0.0025, wy = Math.cos((u * 7 + v) * Math.PI * 2) * 0.006 + Math.cos((u * 19) * Math.PI * 2) * 0.0025;
    const a = A((u + wx + 1) % 1, (v + wy + 1) % 1), b = B((u + wx * 0.7 + 1) % 1, (v + wy * 0.7 + 1) % 1), k = (j * S + i) * 4, g = tn[1](u, v);
    D[k] = clamp(a[0] / 0.5) * 255; D[k + 1] = clamp(b[0] / 0.5) * 255; D[k + 2] = (a[1] * 0.6 + b[1] * 0.25 + g[1] * 0.15) * 255; D[k + 3] = 255;
  }
  x.putImageData(id, 0, 0); crackT = tex(c, true); return crackT;
}
export const SH = { x0: -7, x1: 7, z0: -9, z1: 3.2 }; // ground area covered by the shadow map
export function makeGround(shadowTex) {
  const m = new THREE.ShaderMaterial({
    uniforms: U({ tC: crackTex(), tS: shadowTex, cA: v3(), cB: v3(), cCrack: v3(), cHaze: v3(), cLight: v3(), cGrass: v3(), cGrass2: v3(), uGreen: 0, uWet: 0, uShadow: 0.5, uL: new THREE.Vector2(0.5, -0.5), uTree: new THREE.Vector2(TREE.x, TREE.z), uCrack: 1, uGlow: 0, uHazeN: 9 }),
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vW;uniform sampler2D tC,tS;uniform vec3 cA,cB,cCrack,cHaze,cLight,cGrass,cGrass2;uniform float uGreen,uWet,uShadow,uCrack,uGlow,uHazeN;uniform vec2 uL,uTree;${NOISE}
    float sh(vec2 w){vec2 u=vec2((w.x-(${SH.x0.toFixed(1)}))/${(SH.x1 - SH.x0).toFixed(1)},(w.y-(${SH.z0.toFixed(1)}))/${(SH.z1 - SH.z0).toFixed(1)});if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(tS,u).r;}
    void main(){
      vec2 w=vW.xz,u=w*.23+.31;vec3 k=texture2D(tC,u).rgb;float dist=length(vW-cameraPosition);
      vec3 e=texture2D(tC,u+normalize(uL)*.0045).rgb;
      float n=fbm(w*1.3);float wd=uCrack*(.8+.5*n);
      float big=smoothstep(.13*wd,.02*wd,k.r),sm=smoothstep(.12*wd,.02,k.g)*.62;
      float bev=clamp((k.r-e.r)*2.6+(k.g-e.g)*1.1,-1.,1.);
      vec3 c=mix(cB,cA,clamp(k.b*.65+n*.55,0.,1.));c*=1.-bev*.34*smoothstep(26.,5.,dist);
      c=mix(c,cCrack,max(big,sm)*clamp(uCrack*1.2,0.,1.));
      float dt=length((w-uTree)*vec2(1.,1.25));
      float wet=smoothstep(uWet,uWet*.55,dt+n*.25)*step(.01,uWet);c=mix(c,c*vec3(.42,.38,.4),wet*.8);
      float g=smoothstep(uGreen,uGreen-.9,dt+(n-.5)*1.4)*step(.01,uGreen);
      vec3 gc=mix(cGrass2,cGrass,smoothstep(.25,.75,fbm(w*vec2(2.2,3.4))+.1*k.b));c=mix(c,gc,g*.96);
      float s=0.;for(int i=0;i<8;i++){float a=float(i)*2.399;float r=.016+.013*float(i)*.55;s+=sh(w+vec2(cos(a),sin(a))*r);}s/=8.;
      c*=1.-s*uShadow*vec3(.92,.82,.66);
      c+=uGlow*vec3(1.,.72,.3)*exp(-dt*1.7)*.8;
      c*=cLight;c=mix(c,cHaze,1.-exp(-max(dist-6.5,0.)/uHazeN));gl_FragColor=vec4(c,1.);}`,
  });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(260, 130), m); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, -49); g.renderOrder = -50; return g;
}

// ---------- cutouts (characters, props, hills). Same texture casts the shadow ----------
const WIND = `vec3 windy(vec3 p){float k=max(p.y,0.);p.x+=uWind*(.03*k*k*(.6+sin(uT*1.5+k*.7)*.5+sin(uT*3.7+p.x*2.)*.18));return p;}`;
const SHADOWPOS = `vec4 shadowClip(vec3 p){vec3 g=p-uSunDir*(max(p.y,0.)/uSunDir.y);return vec4((g.x-(${SH.x0.toFixed(1)}))/${(SH.x1 - SH.x0).toFixed(1)}*2.-1.,(g.z-(${SH.z0.toFixed(1)}))/${(SH.z1 - SH.z0).toFixed(1)}*2.-1.,0.,1.);}`;
export function cutout(w, h, map, o = {}) {
  const uniforms = U({ map, uTint: v3(), uHaze: v3(), uHz: 0, uOp: 1, uT: 0, uShimmer: 0, uSunDir: new THREE.Vector3(0.5, 0.9, -0.5) });
  const fs = `varying vec2 vUv;uniform sampler2D map;uniform vec3 uTint,uHaze;uniform float uHz,uOp,uT,uShimmer;void main(){vec2 u=vUv;u.x+=uShimmer*sin(u.y*60.+uT*7.)*.0012;vec4 c=texture2D(map,u);if(c.a<.004)discard;gl_FragColor=vec4(mix(c.rgb*uTint,uHaze,uHz),c.a*uOp);}`;
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, depthTest: o.depthTest !== false, side: THREE.DoubleSide, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: fs });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.renderOrder = o.order ?? 0; mesh.frustumCulled = false;
  if (o.shadow) mesh.userData.shadow = new THREE.ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `varying vec2 vUv;uniform vec3 uSunDir;${SHADOWPOS}void main(){vUv=uv;gl_Position=shadowClip((modelMatrix*vec4(position,1.)).xyz);}`, fragmentShader: `varying vec2 vUv;uniform sampler2D map;uniform float uOp;void main(){float a=texture2D(map,vUv).a*uOp;gl_FragColor=vec4(vec3(1.),smoothstep(.45,.9,a));}` });
  return mesh;
}

// ---------- the tree ----------
const LEAFN = 1500, BLOOMN = 420, FRUITN = 46;
const skeletonTree = (() => {
  const R = rng(4242), br = [];
  const add = (parent, at, dir, len, r, depth, birth, dur) => { const b = { parent, at, dir, len, r, depth, birth, dur, bend: [(R() - 0.5) * 0.5, 0.25 + R() * 0.25, (R() - 0.5) * 0.5] }; br.push(b); return br.length - 1; };
  const trunk = add(-1, 0, [0.05, 1, 0], 2.05, 0.2, 0, 0, 0.55);
  const mains = [[-0.95, 0.62, 0.12], [0.98, 0.6, -0.1], [-0.42, 1, -0.55], [0.48, 1, 0.5], [0.04, 1.2, 0.05], [-0.7, 0.85, 0.6], [0.74, 0.8, -0.6]];
  mains.forEach((d, i) => {
    const a = add(trunk, [0.8, 0.86, 0.94, 0.98, 1, 0.9, 0.95][i], d, 1.28 + R() * 0.22, 0.095, 1, 0.12 + i * 0.025, 0.5);
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, dd = [d[0] + s * 0.55 * (0.6 + R()), d[1] * 0.8 + 0.2 * R(), d[2] + (R() - 0.5) * 1.3];
      const b = add(a, 0.4 + k * 0.19, dd, 0.66 + R() * 0.28, 0.044, 2, 0.26 + R() * 0.2, 0.4);
      for (let j = 0; j < 3; j++) add(b, 0.45 + j * 0.26, [dd[0] + (R() - 0.5) * 1.6, dd[1] + R() * 0.6, dd[2] + (R() - 0.5) * 1.6], 0.32 + R() * 0.18, 0.02, 3, 0.42 + R() * 0.22, 0.34);
    }
  });
  br.forEach(b => { const n = Math.hypot(...b.dir); b.dir = b.dir.map(v => v / n); });
  return br;
})();
const SEGS = b => [7, 6, 4, 3][b.depth];
const NSEG = skeletonTree.reduce((a, b) => a + SEGS(b), 0) + 5; // + roots
const foliage = (() => { // anchor every leaf cluster to a branch
  const R = rng(99), W = [0, 0.25, 1, 1.5], cand = skeletonTree.map((b, i) => [i, W[b.depth] * b.len]).filter(c => c[1] > 0), sum = cand.reduce((a, c) => a + c[1], 0);
  const pick = () => { let k = R() * sum; for (const c of cand) { k -= c[1]; if (k <= 0) return c[0]; } return cand.at(-1)[0]; };
  const mk = (n, spread) => Array.from({ length: n }, () => { const b = pick(), a = R() * 6.283, e = Math.acos(2 * R() - 1), q = Math.cbrt(R()) * spread; return { b, s: 0.35 + R() * 0.65, off: [Math.sin(e) * Math.cos(a) * q, Math.cos(e) * q, Math.sin(e) * Math.sin(a) * q], rnd: R(), rot: R() * 6.283, size: 0.75 + R() * 0.5 }; });
  return { leaves: mk(LEAFN, 0.34), blooms: mk(BLOOMN, 0.44), fruits: mk(FRUITN, 0.36) };
})();
function leafAtlas() { // 0 leaf cluster, 1 blossom, 2 fruit
  const c = canvas(768, 256), x = c.getContext('2d'), R = rng(6);
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + R() * 0.4, d = i < 5 ? 26 : 62 + R() * 16; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(a + (R() - 0.5) * 1.2); const k = 0.72 + R() * 0.28; x.fillStyle = `rgb(${255 * k | 0},${255 * k | 0},${255 * k | 0})`; x.beginPath(); x.moveTo(-36, 0); x.quadraticCurveTo(-4, -27, 42, 0); x.quadraticCurveTo(-4, 27, -36, 0); x.fill(); x.strokeStyle = `rgba(0,0,0,0.16)`; x.lineWidth = 3; x.beginPath(); x.moveTo(-30, 0); x.lineTo(32, 0); x.stroke(); x.restore(); }
  x.save(); x.translate(384, 128); for (let i = 0; i < 5; i++) { x.save(); x.rotate(i / 5 * 6.283); const g = x.createLinearGradient(0, 0, 0, -108); g.addColorStop(0, '#ff8fb4'); g.addColorStop(0.5, '#ffd3e0'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-66, -36, -50, -112, -8, -100); x.lineTo(0, -88); x.lineTo(8, -100); x.bezierCurveTo(50, -112, 66, -36, 0, 0); x.fill(); x.restore(); } x.fillStyle = '#ffd34f'; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fill(); x.fillStyle = '#e88a2a'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(Math.cos(i * 0.9) * 26, Math.sin(i * 0.9) * 26, 5, 0, 7); x.fill(); } x.restore();
  x.save(); x.translate(640, 140); const g = x.createRadialGradient(-30, -34, 6, 0, 0, 96); g.addColorStop(0, '#fff3b4'); g.addColorStop(0.35, '#ffb63e'); g.addColorStop(1, '#dc431c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.fill(); x.strokeStyle = '#5c3a1c'; x.lineWidth = 12; x.beginPath(); x.moveTo(0, -80); x.lineTo(6, -118); x.stroke(); x.restore();
  return tex(c);
}
let atlas = null;
export function makeTree() {
  atlas = atlas || leafAtlas();
  const shared = U({ uT: 0, uWind: 1, uTint: v3(), uSunDir: new THREE.Vector3(0.5, 0.9, -0.5), uGlow: 0, uCenter: new THREE.Vector3(TREE.x, 3, TREE.z), uAut: 0 });
  // wood
  const wg = new THREE.InstancedBufferGeometry(), cyl = new THREE.CylinderGeometry(1, 1, 1, 9, 1, true); wg.index = cyl.index; wg.setAttribute('position', cyl.attributes.position);
  const wa = Object.fromEntries([['iA', 3], ['iB', 3], ['iR', 2]].map(([k, n]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(NSEG * n), n); a.setUsage(THREE.DynamicDrawUsage); wg.setAttribute(k, a); return [k, a]; }));
  const wv = body => `attribute vec3 iA,iB;attribute vec2 iR;varying vec3 vN;varying vec3 vP;uniform float uT,uWind;uniform vec3 uSunDir;${WIND}${SHADOWPOS}void main(){vec3 a=windy(iA),b=windy(iB);vec3 d=b-a;float l=max(length(d),1e-5);d/=l;vec3 u=normalize(cross(d,vec3(.01,.02,1.)));vec3 v=cross(d,u);float k=position.y+.5;vec3 n=u*position.x+v*position.z;vec3 p=mix(a-d*iR.x*.25,b+d*iR.y*.25,k)+n*mix(iR.x,iR.y,k);vN=n;vP=p;${body}}`;
  const wood = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: shared, vertexShader: wv('gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);'), side: THREE.DoubleSide, fragmentShader: `varying vec3 vN,vP;uniform vec3 uTint,uSunDir;uniform float uGlow;${NOISE}void main(){vec3 n=normalize(vN);float l=dot(n,normalize(uSunDir*vec3(1.,.6,.4)+vec3(0.,0.,.35)));vec3 c=mix(vec3(.27,.155,.09),vec3(.56,.35,.2),smoothstep(-.15,.25,l));c=mix(c,vec3(.86,.6,.36),smoothstep(.55,.85,l));float s=vn(vec2(atan(n.z,n.x)*5.,vP.y*3.5));c*=mix(.8,1.06,smoothstep(.35,.6,s));c=c*uTint+uGlow*vec3(1.,.7,.25)*(.35+.65*(1.-abs(n.z)));gl_FragColor=vec4(c,1.);}` }));
  wood.userData.shadow = new THREE.ShaderMaterial({ uniforms: shared, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: wv('gl_Position=shadowClip(p);'), fragmentShader: `void main(){gl_FragColor=vec4(1.);}` });
  // leaves, blossoms, fruit in one instanced billboard mesh
  const N = LEAFN + BLOOMN + FRUITN, lg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); lg.index = pl.index; lg.setAttribute('position', pl.attributes.position); lg.setAttribute('uv', pl.attributes.uv);
  const la = Object.fromEntries([['iC', 4], ['iD', 4]].map(([k, n]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * n), n); a.setUsage(THREE.DynamicDrawUsage); lg.setAttribute(k, a); return [k, a]; }));
  const lv = body => `attribute vec4 iC,iD;varying vec2 vU;varying float vK,vT,vL;varying vec2 vO;uniform float uT,uWind;uniform vec3 uSunDir,uCenter;${WIND}${SHADOWPOS}void main(){float r=iD.x+sin(uT*2.6+iD.y*40.)*.16*uWind;vec2 o=position.xy*iC.w;o=vec2(o.x*cos(r)-o.y*sin(r),o.x*sin(r)+o.y*cos(r));vec3 c=windy(iC.xyz);vec3 p=c+vec3(o,0.);vU=vec2((uv.x+iD.z)/3.,uv.y);vK=iD.z;vT=iD.y;vO=o/max(iC.w,1e-4);vec3 nn=normalize((iC.xyz-uCenter)*vec3(.75,1.,1.));vL=dot(nn,normalize(uSunDir+vec3(0.,.25,.45)));${body}}`;
  const leaves = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: { ...shared, map: { value: atlas } }, alphaToCoverage: true, side: THREE.DoubleSide, vertexShader: lv('vec4 mv=viewMatrix*vec4(p,1.);mv.z+=vK>.5?.42:0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(vK>.5){vec4 q=projectionMatrix*mv;gl_Position.z=q.z/q.w*gl_Position.w;}'), fragmentShader: `varying vec2 vU,vO;varying float vK,vT,vL;uniform sampler2D map;uniform vec3 uTint;uniform float uGlow,uAut;void main(){vec4 m=texture2D(map,vU);if(m.a<.35)discard;vec3 c;if(vK<.5){float l=vL*.62+(vT-.5)*.5+vO.y*.42;c=mix(vec3(.055,.25,.16),vec3(.13,.46,.2),smoothstep(-.5,-.1,l));c=mix(c,vec3(.36,.7,.24),smoothstep(-.02,.3,l));c=mix(c,vec3(.74,.9,.34),smoothstep(.42,.72,l));c=mix(c,c*vec3(1.35,.95,.6),uAut);c*=m.rgb;}else{c=m.rgb*mix(.86,1.05,smoothstep(-.6,.5,vL));if(vK>1.5)c+=vec3(.12,.05,0.);}c=c*uTint+uGlow*vec3(1.,.8,.4)*.5;gl_FragColor=vec4(c,smoothstep(.35,.62,m.a));}` }));
  leaves.userData.shadow = new THREE.ShaderMaterial({ uniforms: { ...shared, map: { value: atlas } }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: lv('gl_Position=shadowClip(p);'), fragmentShader: `varying vec2 vU;uniform sampler2D map;varying vec2 vO;varying float vK,vT,vL;void main(){if(texture2D(map,vU).a<.4)discard;gl_FragColor=vec4(1.);}` });
  for (const m of [wood, leaves]) { m.frustumCulled = false; }
  wood.renderOrder = 10; leaves.renderOrder = 11;
  // G: growth 0..1 (height fraction), leaf: foliage density 0..1, bloom, fruit
  const grow = (G, leaf, bloom, fruit, t) => {
    const vis = G > 0.004; wood.visible = leaves.visible = vis; if (!vis) return;
    const S = G, polys = []; let k = 0;
    const put = (a, b, r0, r1) => { wa.iA.setXYZ(k, a[0] + TREE.x, a[1], a[2] + TREE.z); wa.iB.setXYZ(k, b[0] + TREE.x, b[1], b[2] + TREE.z); wa.iR.setXY(k, r0, r1); k++; };
    const rs = Math.pow(S, 1.12);
    for (const b of skeletonTree) {
      const g = b.depth === 0 ? 1 : backOut(seg(G, b.birth * 0.9, b.birth * 0.9 + b.dur * 0.8), 1.2), n = SEGS(b), len = b.len * S * g;
      let p; if (b.parent < 0) p = [0, -0.02, 0]; else { const pp = polys[b.parent], u = b.at * (pp.length - 1), i = Math.min(Math.floor(u), pp.length - 2), f = u - i; p = pp[i].map((v, j) => lerp(v, pp[i + 1][j], f)); }
      const poly = [p], pr = b.r * rs * (0.35 + 0.65 * g);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = b.depth === 0 ? 0.11 * Math.sin(u * 5) : 0.42; const d = [b.dir[0] + b.bend[0] * w * u * 2, b.dir[1] + b.bend[1] * u, b.dir[2] + b.bend[2] * w * u * 2], m = Math.hypot(...d); p = p.map((v, j) => v + d[j] / m * len / n); poly.push(p); const fl = b.depth === 0 ? 1 + 0.75 * Math.pow(1 - i / n, 5) : 1, fl2 = b.depth === 0 ? 1 + 0.75 * Math.pow(1 - (i + 1) / n, 5) : 1; const tp = b.depth === 0 ? 0.42 : 0.72; put(poly[i], p, pr * fl * (1 - tp * i / n), pr * fl2 * (1 - tp * (i + 1) / n)); }
      polys.push(poly); b._g = g;
    }
    for (let i = 0; i < 5; i++) { const a = [-2.7, -0.4, 0.5, 1.6, 2.9][i], r = 0.52 * S * (0.8 + 0.2 * (i % 2)); put([Math.cos(a) * 0.08 * rs, 0.17 * S, Math.sin(a) * 0.08 * rs], [Math.cos(a) * r, -0.03 * S, Math.sin(a) * r], 0.105 * rs, 0.016 * rs); }
    wa.iA.needsUpdate = wa.iB.needsUpdate = wa.iR.needsUpdate = true;
    let c = 0; const LS = 0.43 * lerp(0.5, 1, Math.pow(S, 0.75)); let top = 0;
    const lay = (list, kind, amt, size) => list.forEach((f, i) => {
      const br = skeletonTree[f.b], pp = polys[f.b], q = br.depth === 1 ? 0.7 + f.s * 0.3 : f.s, u = q * (pp.length - 1), a = Math.min(Math.floor(u), pp.length - 2), fr = u - a, p = pp[a].map((v, j) => lerp(v, pp[a + 1][j], fr) + f.off[j] * lerp(0.3, 1, S));
      const born = (i / list.length) * 0.9, e = backOut(seg(amt, born, born + 0.1), 2.2) * clamp(br._g * 1.4), s = size * f.size * e; if (e > 0.5) top = Math.max(top, p[1]);
      la.iC.setXYZW(c, p[0] + TREE.x, p[1], p[2] + TREE.z, Math.max(s, 0)); la.iD.setXYZW(c, kind === 2 ? Math.sin(t * 1.8 + i) * 0.12 : f.rot, f.rnd, kind, 0); c++;
    });
    lay(foliage.leaves, 0, leaf, LS); lay(foliage.blooms, 1, bloom, LS * 0.44); lay(foliage.fruits, 2, fruit, LS * 0.5);
    la.iC.needsUpdate = la.iD.needsUpdate = true; shared.uCenter.value.set(TREE.x, 2.85 * S, TREE.z); return top;
  };
  return { wood, leaves, u: shared, grow };
}

// ---------- grass + flowers ----------
export function makeGrass(n = 22000) {
  const R = rng(17), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.75, 0.5, 0, 0.75, 0.5, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const a = new Float32Array(n * 4), b = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const z = i % 5 < 2 ? 1.5 + R() * 8 : 2.6 - Math.pow(R(), 1.7) * 12, w = 2.7 + Math.max(0, 6 - z) * 0.42; a.set([(R() - 0.5) * 2 * w, z, 0.09 + Math.pow(R(), 2) * 0.17, R()], i * 4); b.set([(R() - 0.5) * 0.9, 0.011 + R() * 0.012], i * 2); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: U({ uFront: 0, uT: 0, uWind: 1, uGreen: 0, uTint: v3(), uHaze: v3(), uTree: new THREE.Vector2(TREE.x, TREE.z), cA: new THREE.Vector3(0.09, 0.34, 0.14), cB: new THREE.Vector3(0.62, 0.86, 0.3) }),
    vertexShader: `attribute vec4 iA;attribute vec2 iB;uniform float uT,uWind,uGreen,uFront;uniform vec2 uTree;varying float vY,vR,vD;void main(){float d=length((iA.xy-uTree)*vec2(1.,1.25))+iA.w*.7;float k=clamp((uGreen-d)/.7,0.,1.);k=k*(1.+.55*sin(k*3.14159));float y=position.y,h=iA.z*k;float bend=iB.x*.5+uWind*(sin(uT*2.2+iA.x*1.7+iA.y)*.22+.18);vec3 p=vec3(iA.x+position.x*iB.y*(.4+.6*min(k,1.))+bend*y*y*h,y*h,iA.y);if(k<.01||(uFront>.5)!=(iA.y>.1))p=vec3(0.,-5.,0.);vY=y;vR=iA.w;vec4 mv=viewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying float vY,vR,vD;uniform vec3 uTint,uHaze,cA,cB;void main(){vec3 c=mix(cA,cB,vY*(.55+.45*vR));c=mix(c,c*vec3(1.2,1.05,.6),step(.8,vR)*.5);gl_FragColor=vec4(mix(c*uTint,uHaze,1.-exp(-max(vD-7.,0.)/14.)),1.);}`,
  })); m.frustumCulled = false; m.renderOrder = -10; return m;
}
export function makeFlowers(n = 250) {
  const R = rng(55), c = canvas(384, 128), x = c.getContext('2d'); // three little flowers with stems
  [['#ffffff', '#ffc93c'], ['#ff7fa8', '#fff0a0'], ['#ffd23f', '#d9701c']].forEach(([p, m], i) => { x.save(); x.translate(64 + i * 128, 0); x.strokeStyle = '#3d8a35'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 126); x.quadraticCurveTo(8, 90, 0, 50); x.stroke(); x.fillStyle = '#4ea33f'; x.beginPath(); x.ellipse(16, 98, 17, 6, -0.5, 0, 7); x.fill(); x.fillStyle = p; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; x.beginPath(); x.ellipse(Math.cos(a) * 21, 44 + Math.sin(a) * 19, 16, 12, a, 0, 7); x.fill(); } x.fillStyle = m; x.beginPath(); x.arc(0, 44, 11, 0, 7); x.fill(); x.restore(); });
  const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const z = i % 5 < 2 ? 1.2 + R() * 6 : 1.9 - Math.pow(R(), 1.5) * 7.5; a.set([(R() - 0.5) * 2 * (2.4 + Math.max(0, 6 - z) * 0.35), z, 0.17 + R() * 0.12, Math.floor(R() * 3) + R() * 0.99], i * 4); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ alphaToCoverage: true, side: THREE.DoubleSide, uniforms: U({ uFront: 0, map: tex(c), uT: 0, uWind: 1, uGreen: 0, uTint: v3(), uTree: new THREE.Vector2(TREE.x, TREE.z) }), vertexShader: `attribute vec4 iA;varying vec2 vU;uniform float uT,uWind,uGreen,uFront;uniform vec2 uTree;void main(){float d=length((iA.xy-uTree)*vec2(1.,1.25))+fract(iA.w)*.8+.35;float k=clamp((uGreen-d)/.6,0.,1.);k*=1.+.8*sin(k*3.14159);vU=vec2((uv.x+floor(iA.w))/3.,uv.y);float y=uv.y;vec3 p=vec3(iA.x+position.x*iA.z*k+uWind*y*y*.05*sin(uT*2.+iA.x*3.),y*iA.z*k,iA.y);if((uFront>.5)!=(iA.y>.1))p=vec3(0.,-5.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 vU;uniform sampler2D map;uniform vec3 uTint;void main(){vec4 c=texture2D(map,vU);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*uTint,smoothstep(.4,.7,c.a));}` }));
  m.frustumCulled = false; m.renderOrder = -9; return m;
}

// ---------- weather veil: blowing sand in front of the set ----------
export function makeVeil() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: U({ uT: 0, uStorm: 0, uAsp: 1, cDust: v3(), uLow: 0 }), vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uStorm,uAsp,uLow;uniform vec3 cDust;${NOISE}void main(){vec2 p=vec2(vUv.x*uAsp,vUv.y);float a=fbm(vec2(p.x*1.5-uT*1.9,p.y*4.2-p.x*.5));float b=vn(vec2(p.x*3.-uT*5.2,p.y*46.-p.x*5.));float e=smoothstep(.36,.78,a)*.66+smoothstep(.72,.98,b)*.3;float al=e*uStorm*(1.-.35*vUv.y);al=max(al,uLow*smoothstep(.45,.1,vUv.y)*smoothstep(.35,.75,fbm(vec2(p.x*1.8-uT*.25,p.y*5.))));gl_FragColor=vec4(cDust*(.85+.3*a),clamp(al,0.,.88));}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 60; return q;
}

// ---------- painted set pieces ----------
function silhouette(w, h, fn) { const c = canvas(w, h), x = c.getContext('2d'); fn(x); return tex(c); }
export const mountains = seed => silhouette(2048, 300, x => { const R = rng(seed); x.filter = 'blur(2px)'; for (const [base, amp, k] of [[120, 90, 0.86], [190, 60, 1]]) { x.fillStyle = `rgb(${255 * k | 0},${255 * k | 0},${255 * k | 0})`; x.beginPath(); x.moveTo(0, 300); let y = base; for (let i = 0; i <= 2048; i += 46) { y = base + Math.sin(i / 170 + seed) * amp * 0.5 + (R() - 0.5) * amp * 0.7; x.lineTo(i, y); } x.lineTo(2048, 300); x.fill(); } });
export const mesas = seed => silhouette(2048, 300, x => { const R = rng(seed); x.filter = 'blur(1.5px)'; let i = 0; x.fillStyle = '#fff'; x.fillRect(0, 262, 2048, 40); while (i < 2048) { const w = 130 + R() * 240, h = 90 + R() * 130; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(i, 300); x.lineTo(i + w * 0.13, 300 - h * 0.55); x.lineTo(i + w * 0.19, 300 - h); x.lineTo(i + w * 0.8, 300 - h * 0.96); x.lineTo(i + w * 0.87, 300 - h * 0.5); x.lineTo(i + w, 300); x.fill(); x.fillStyle = 'rgba(0,0,0,0.17)'; for (let k = 0; k < 3; k++) x.fillRect(i + w * 0.17, 300 - h * (0.85 - k * 0.2), w * 0.66, 5); i += w * (0.9 + R() * 1.3); } });
export const deadTree = seed => silhouette(400, 500, x => { const R = rng(seed); x.strokeStyle = '#6b5240'; x.lineCap = 'round'; const b = (px, py, a, l, w, d) => { const ex = px + Math.sin(a) * l, ey = py - Math.cos(a) * l; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.sin(a + 0.35) * l * 0.5, py - Math.cos(a + 0.35) * l * 0.5, ex, ey); x.stroke(); if (d) for (let i = 0; i < 2 + (R() > 0.5); i++) b(ex, ey, a + (R() - 0.5) * 1.7, l * (0.55 + R() * 0.25), w * 0.6, d - 1); }; b(200, 495, 0.05, 160, 24, 4); });
export const fence = () => silhouette(1400, 200, x => { const R = rng(12); for (let i = 0; i < 9; i++) { const px = 20 + i * 165, a = (R() - 0.5) * 0.16; x.save(); x.translate(px, 200); x.rotate(a); const g = x.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#5a3c26'); g.addColorStop(1, '#a5774c'); x.fillStyle = g; x.fillRect(-11, -165 - R() * 14, 22, 180); x.restore(); } x.lineCap = 'round'; for (const y of [70, 125]) for (let i = 0; i < 8; i++) { if (i === 5 && y === 70) continue; x.strokeStyle = '#8b6240'; x.lineWidth = 13; x.beginPath(); x.moveTo(12 + i * 165, y + (R() - 0.5) * 16); x.lineTo(190 + i * 165, y + (R() - 0.5) * 16); x.stroke(); x.strokeStyle = 'rgba(255,220,170,0.28)'; x.lineWidth = 3; x.beginPath(); x.moveTo(16 + i * 165, y - 4); x.lineTo(180 + i * 165, y - 4); x.stroke(); } });
export const windTower = () => silhouette(260, 640, x => { x.strokeStyle = '#6d5846'; x.lineWidth = 9; x.lineCap = 'round'; const l = (...a) => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[2], a[3]); x.stroke(); }; l(130, 40, 30, 636); l(130, 40, 230, 636); x.lineWidth = 6; for (let k = 0; k < 5; k++) { const y0 = 130 + k * 100, y1 = y0 + 100, w = y => (y - 40) / 596 * 100; l(130 - w(y0), y0, 130 + w(y1), y1); l(130 + w(y0), y0, 130 - w(y1), y1); l(130 - w(y0), y0, 130 + w(y0), y0); } });
export const windWheel = () => silhouette(320, 320, x => { x.translate(160, 160); for (let i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * 6.283); x.fillStyle = i % 2 ? '#b9a48c' : '#8f7a66'; x.beginPath(); x.moveTo(-8, -34); x.lineTo(-24, -148); x.lineTo(20, -140); x.lineTo(9, -34); x.fill(); x.restore(); } x.fillStyle = '#5c4a3a'; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); });
export const well = () => silhouette(760, 1000, x => { // roofed stone well, sun from the upper right
  const R = rng(31); const wood = (a, b, c, d) => { const g = x.createLinearGradient(a, 0, a + c, 0); g.addColorStop(0, '#5f3d25'); g.addColorStop(0.6, '#8f6039'); g.addColorStop(1, '#c08a54'); x.fillStyle = g; x.fillRect(a, b, c, d); };
  x.fillStyle = '#241a17'; x.beginPath(); x.ellipse(380, 640, 215, 52, 0, 0, 7); x.fill();
  wood(152, 250, 34, 420); wood(574, 250, 34, 420); wood(140, 330, 480, 24); x.fillStyle = '#a8733f'; x.beginPath(); x.roundRect(300, 318, 160, 48, 20); x.fill(); x.strokeStyle = 'rgba(70,40,20,0.6)'; x.lineWidth = 4; for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(312 + k * 19, 320); x.lineTo(318 + k * 19, 364); x.stroke(); }
  x.strokeStyle = '#59616b'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(620, 342); x.lineTo(668, 342); x.lineTo(668, 408); x.lineTo(706, 408); x.stroke();
  x.fillStyle = '#7a3f26'; x.beginPath(); x.moveTo(60, 270); x.lineTo(380, 60); x.lineTo(700, 270); x.closePath(); x.fill(); x.save(); x.clip(); for (let r = 0; r < 6; r++) for (let i = 0; i < 17; i++) { x.fillStyle = `hsl(${16 + R() * 8},${48 + R() * 12}%,${27 + R() * 12 + i * 0.9}%)`; x.beginPath(); x.roundRect(40 + i * 42 + (r % 2) * 21, 60 + r * 37, 39, 50, 8); x.fill(); } x.restore(); x.strokeStyle = '#4b2817'; x.lineWidth = 15; x.beginPath(); x.moveTo(52, 276); x.lineTo(380, 60); x.lineTo(708, 276); x.stroke();
  x.save(); x.beginPath(); x.moveTo(165, 640); x.lineTo(165, 940); x.ellipse(380, 940, 215, 52, 0, Math.PI, 0, true); x.lineTo(595, 640); x.ellipse(380, 640, 215, 52, 0, 0, Math.PI); x.closePath(); x.fillStyle = '#5b514b'; x.fill(); x.clip();
  for (let r = 0; r < 6; r++) { let i = 150 - R() * 50; while (i < 610) { const w = 54 + R() * 42, u = (i + w / 2 - 165) / 430, dip = 52 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 2 - 1, 2))), l = 34 + u * 30 + R() * 9; x.fillStyle = `hsl(28,${10 + R() * 8}%,${l}%)`; x.beginPath(); x.roundRect(i, 645 + r * 51 + dip, w - 6, 45, 13); x.fill(); x.fillStyle = 'rgba(255,240,215,0.16)'; x.beginPath(); x.roundRect(i + 6, 649 + r * 51 + dip, w - 18, 11, 6); x.fill(); i += w; } } x.restore();
  x.strokeStyle = '#a69a8c'; x.lineWidth = 27; x.beginPath(); x.ellipse(380, 640, 215, 52, 0, 0, Math.PI); x.stroke(); x.strokeStyle = '#7a7067'; x.beginPath(); x.ellipse(380, 640, 215, 52, 0, Math.PI, 7); x.stroke(); x.strokeStyle = 'rgba(60,50,44,0.5)'; x.lineWidth = 4; for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a); x.beginPath(); x.moveTo(380 + c * 202, 640 + s * 42); x.lineTo(380 + c * 229, 640 + s * 64); x.stroke(); } });
export const rock = seed => silhouette(200, 130, x => { const R = rng(seed), p = []; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = 0.8 + R() * 0.2; p.push([100 + Math.cos(a) * 88 * r, 126 + Math.sin(a) * 100 * r]); } x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); const g = x.createLinearGradient(10, 0, 190, 0); g.addColorStop(0, '#6b4a38'); g.addColorStop(0.6, '#a87a5a'); g.addColorStop(1, '#dcae84'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(255,225,180,0.35)'; x.beginPath(); x.moveTo(...p[4]); x.lineTo(...p[6]); x.lineTo(132, 74); x.fill(); x.fillStyle = 'rgba(40,20,14,0.28)'; x.beginPath(); x.moveTo(...p[0]); x.lineTo(...p[2]); x.lineTo(72, 126); x.fill(); x.restore(); });
export const tuft = seed => silhouette(200, 200, x => { const R = rng(seed); x.lineCap = 'round'; for (let i = 0; i < 17; i++) { const a = (R() - 0.5) * 1.9, l = 80 + R() * 100; x.strokeStyle = ['#b78a4a', '#8e6532', '#d9b06a'][i % 3]; x.lineWidth = 3 + R() * 3; x.beginPath(); x.moveTo(100 + (R() - 0.5) * 24, 198); x.quadraticCurveTo(100 + Math.sin(a) * l * 0.4, 198 - l * 0.7, 100 + Math.sin(a) * l, 198 - Math.cos(a) * l); x.stroke(); } });

// character sheet: a canvas standing at z, feet on the ground
export function charPlane(order) { const c = canvas(CW, CH), t = tex(c); t.generateMipmaps = true; const m = cutout(CW / K, CH / K, t, { order, shadow: true, depthTest: false }); const g = new THREE.Group(); m.position.y = (GROUND - CH / 2) / K; m.position.x = (CW / 2 - HIPX) / K; g.add(m); return { c, x: c.getContext('2d'), t, m, g }; }

// same instances again, drawn after the cast: only the blades and flowers standing in front of them
export function frontHalf(m, order) { const mat = m.material.clone(); mat.uniforms.uFront.value = 1; const f = new THREE.Mesh(m.geometry, mat); f.frustumCulled = false; f.renderOrder = order; return f; }
