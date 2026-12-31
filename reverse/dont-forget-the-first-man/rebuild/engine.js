// Engine: pit, sky, ground, ink-outlined figures drawn as instanced capsules, cloth, glow, motion blur, grade.
// Everything depends only on the time passed in. No clock, no unseeded randomness.
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
THREE.ColorManagement.enabled = false;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, t) => clamp((t - a) / (b - a));
export const ease = { lin: k => k, io: k => k * k * (3 - 2 * k), io5: k => k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2, out: k => 1 - (1 - k) ** 3, in: k => k ** 3, in2: k => k * k, out2: k => 1 - (1 - k) ** 2, back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
export const S = (a, b, t, e = 'io') => ease[e](inv(a, b, t));
export const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
export function lerpDeep(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') return mix(a, b, k);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerpDeep(v, b[i], k));
  if (a && b && typeof a === 'object') { const o = { ...b }; for (const n in a) o[n] = n in b ? lerpDeep(a[n], b[n], k) : a[n]; return o; }
  return k < .5 ? a : b;
}
export function key(t, ks) { // [[time, value, ease into it], ...]
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerpDeep(ks[i - 1][1], ks[i][1], ease[ks[i][2] || 'io'](inv(ks[i - 1][0], ks[i][0], t)));
  return ks[ks.length - 1][1];
}
const flat = v => typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : Object.keys(v).sort().flatMap(k => flat(v[k])), unflat = (v, a) => typeof v === 'number' ? a.shift() : Array.isArray(v) ? v.map(x => unflat(x, a)) : Object.fromEntries(Object.keys(v).sort().map(k => [k, unflat(v[k], a)]));
export function curve(t, ks) { // [[time, value], ...]
  const n = ks.length; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1]; const F = ks.map(k => flat(k[1])), T = ks.map(k => k[0]); let i = 0; while (t > T[i + 1]) i++;
  const h = T[i + 1] - T[i], x = (t - T[i]) / h, out = F[0].map((_, c) => { const d = j => (F[j + 1][c] - F[j][c]) / (T[j + 1] - T[j]), m = j => { if (j === 0) return d(0) * .6; if (j === n - 1) return d(n - 2) * .6; const a = d(j - 1), b = d(j); if (a * b <= 0) return 0; const h0 = T[j] - T[j - 1], h1 = T[j + 1] - T[j], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / b); }; const x2 = x * x, x3 = x2 * x; return F[i][c] * (2 * x3 - 3 * x2 + 1) + F[i + 1][c] * (3 * x2 - 2 * x3) + h * (m(i) * (x3 - 2 * x2 + x) + m(i + 1) * (x3 - x2)); });
  return unflat(ks[0][1], out);
}
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

// ------------------------------------------------------------------ shared shader text
const NOISE = `float h1(float n){return fract(sin(n*127.1+1.3)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
const FOG = `uniform vec3 uFogC; uniform vec2 uFog; vec3 fog(vec3 c,float d){return mix(c,uFogC,uFog.y*(1.-exp(-max(0.,d-uFog.x)*.06)));}`;
const U = {
  uCam: { value: V3() }, uR: { value: 9 }, uH: { value: 18 }, uCx: { value: -8.4 }, uRow: { value: 1.6 }, uNB: { value: 17 },
  uSun: { value: V3(1, .3, 0) }, uFogC: { value: V3() }, uFog: { value: new THREE.Vector2(10, 0) },
  uWallA: { value: V3() }, uWallB: { value: V3() }, uWarm: { value: V3() }, uWarmK: { value: 0 }, uDeep: { value: .5 },
  uFloorC: { value: V3() }, uSlabA: { value: V3() }, uSlabB: { value: V3() }, uSunC: { value: V3() }, uShadeC: { value: V3() },
  uUp: { value: V3() }, uDown: { value: V3() }, uKeyD: { value: V3(0, 1, 0) }, uKeyC: { value: V3() }, uRimC: { value: V3() }, uRimD: { value: V3() }, uInk: { value: V3() },
  uZen: { value: V3() }, uMid: { value: V3() }, uHor: { value: V3() }, uCl: { value: V3() }, uClS: { value: V3() }, uClP: { value: new THREE.Vector4(.5, .16, 0, 0) }, uGlowC: { value: V3() }, uHalo: { value: new THREE.Vector4(1, .7, .6, 0) }, uHaloW: { value: .6 }, uGrad: { value: new THREE.Vector4(0, .26, .16, .62) }, uClK: { value: .1 }, uGlow: { value: new THREE.Vector4(1, 1, 0, 0) },
  uSpot: { value: new THREE.Vector4(0, 0, 0, 0) }, uSpotC: { value: V3() },
  tConc: { value: null }, tRock: { value: null }, tFloor: { value: null }, tCloud: { value: null }, tShadow: { value: null }, uShM: { value: new THREE.Vector4(0, 0, 10, 0) }, uSoft: { value: 0 }, uCapeL: { value: 0 }, uBump: { value: 1 },
  uPx: { value: .001 }, uInkW: { value: 1 },
};
const pick = (...n) => Object.fromEntries(n.map(k => [k, U[k]]));

// ------------------------------------------------------------------ renderer
export let W = 720, HT = 1280, renderer, scene, camera, rt, shRT, acc = [];
let MAXC = 14000, capsMain, capsInk, capsLo, capsLoInk, capsShade, capsLoShade, blobMesh, sprMesh, wall, floor, ground, skyM, capes = [], post, quadScene, quadCam;

function capsuleGeo(seg, ring) { // unit capsule: position on the unit sphere, attribute e = which end
  const p = [], e = [], ix = [];
  for (let r = 0; r <= ring * 2 + 1; r++) {
    const top = r > ring, k = top ? (r - ring - 1) / ring : r / ring, a = top ? k * Math.PI / 2 : (k - 1) * Math.PI / 2;
    for (let s = 0; s <= seg; s++) { const b = s / seg * Math.PI * 2; p.push(Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)); e.push(top ? 1 : 0); }
  }
  const w = seg + 1; for (let r = 0; r < ring * 2 + 1; r++) for (let s = 0; s < seg; s++) { const a = r * w + s; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(ix); return g;
}
function bentGeo(seg, ring, body) { const p = [], e = [], ix = []; const row = (c, z, k) => { for (let s = 0; s <= seg; s++) { const b = s / seg * Math.PI * 2; p.push(c * Math.cos(b), c * Math.sin(b), z); e.push(k); } }; let n = 0; for (let r = 0; r < ring; r++, n++) { const a = (r / ring - 1) * Math.PI / 2; row(Math.cos(a), Math.sin(a), 0); } for (let r = 0; r <= body; r++, n++) row(1, 0, r / body); for (let r = 1; r <= ring; r++, n++) { const a = r / ring * Math.PI / 2; row(Math.cos(a), Math.sin(a), 1); } const w = seg + 1; for (let r = 0; r < n - 1; r++) for (let s = 0; s < seg; s++) { const a = r * w + s; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(ix); return g; }
const BENTV = `attribute float e; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iM;
void capsule(float grow,out vec3 P,out vec3 N){ vec3 a=iA.xyz,m=iM.xyz,b=iB.xyz; float f=1.-e; vec3 c=a*f*f+m*2.*f*e+b*e*e; vec3 d=normalize((m-a)*f+(b-m)*e); vec3 ch=normalize(b-a);
 vec3 u=normalize(cross(d,abs(ch.y)<.80?vec3(0.,1.,0.):(abs(ch.x)<.55?vec3(1.,0.,0.):vec3(0.,0.,1.)))); vec3 v=cross(d,u); float r=mix(iA.w,iB.w,e)-iM.w*sin(3.1416*e);
 N=u*position.x+v*position.y+d*position.z; P=c+N*(r+grow); }`;
const CAPV = `attribute float e; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC;
void capsule(float grow,out vec3 P,out vec3 N){ vec3 d=iB.xyz-iA.xyz; float L=length(d); d=L>1e-5?d/L:vec3(0.,1.,0.);
 vec3 u=normalize(cross(d,abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.))); vec3 v=cross(d,u); float r=mix(iA.w,iB.w,e);
 N=u*position.x+v*position.y+d*position.z; P=mix(iA.xyz,iB.xyz,e)+N*(r+grow); }`;
function capMats(CAPV0) {
  const body = new THREE.ShaderMaterial({
    uniforms: pick('uUp', 'uDown', 'uKeyD', 'uKeyC', 'uRimC', 'uRimD', 'uFogC', 'uFog', 'uSpot', 'uSpotC'),
    vertexShader: CAPV0 + `varying vec3 vN,vP,vV; varying vec4 vC; void main(){ vec3 P,N; capsule(0.,P,N); vN=N; vP=P; vC=iC; vec4 m=viewMatrix*vec4(P,1.); vV=cameraPosition-P; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec3 vN,vP,vV; varying vec4 vC; uniform vec3 uUp,uDown,uKeyD,uKeyC,uRimC,uRimD,uSpotC; uniform vec4 uSpot; ${FOG}
    void main(){ vec3 N=normalize(vN),V=normalize(vV); float h=N.y*.5+.5; float nv=clamp(dot(N,V),0.,1.);
      vec3 L=mix(uDown,uUp,smoothstep(.02,.92,h)); float k=smoothstep(-.12,.85,dot(N,uKeyD)); L+=uKeyC*k; L*=mix(.70,1.,smoothstep(0.,.62,nv));
      vec3 c=vC.rgb*L*vC.a; float r=pow(1.-nv,2.6)*smoothstep(-.25,.8,dot(N,uRimD)); c+=uRimC*r;
      float sd=length(uSpot.xyz-vP); c+=uSpotC*vC.rgb*uSpot.w*exp(-sd*sd*3.2);
      gl_FragColor=vec4(fog(c,length(vV)),1.); }`
  });
  const ink = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: pick('uInk', 'uPx', 'uInkW', 'uFogC', 'uFog'),
    vertexShader: CAPV0 + `uniform float uPx,uInkW; varying float vD; void main(){ vec3 P,N; capsule(0.,P,N); float z=-(viewMatrix*vec4(P,1.)).z; float w=(min(.0056,iA.w*.2)+z*uPx)*uInkW; P+=N*w; vD=length(cameraPosition-P); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`,
    fragmentShader: `uniform vec3 uInk; varying float vD; ${FOG} void main(){ gl_FragColor=vec4(fog(uInk,vD),1.);} `
  });
  const shade = new THREE.ShaderMaterial({ // every capsule projected along the sun onto the ground plane
    side: THREE.DoubleSide, depthTest: false, uniforms: pick('uSun', 'uH', 'uShM'),
    vertexShader: CAPV0 + `uniform vec3 uSun; uniform float uH; uniform vec4 uShM; varying float vH; void main(){ vec3 P,N; capsule(0.,P,N); vH=P.y-uH; vec2 g=P.xz-uSun.xz*max(0.,P.y-uH)/uSun.y; gl_Position=vec4((g-uShM.xy)/uShM.z,0.,1.); }`,
    fragmentShader: `varying float vH; void main(){ if(vH<-.03) discard; gl_FragColor=vec4(1.); }` // parts below the ground cast nothing
  });
  return [body, ink, shade];
}
class Batch {
  constructor(seg, ring, max, body) { this.bent = body;
    this.a = new Float32Array(max * 4); this.b = new Float32Array(max * 4); this.c = new Float32Array(max * 4); this.m = new Float32Array(body ? max * 4 : 4); this.n = 0; this.max = max;
    const g = this.g = body ? bentGeo(seg, ring, body) : capsuleGeo(seg, ring); this.at = [['iA', this.a], ['iB', this.b], ['iC', this.c], ...(body ? [['iM', this.m]] : [])].map(([n, d]) => { const q = new THREE.InstancedBufferAttribute(d, 4); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); return q; });
    this.meshes = capMats(body ? BENTV : CAPV).map((m, i) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; });
  }
  push(A, ra, B, rb, c, k = 1) { const i = this.n * 4; if (this.n >= this.max) return; this.n++; const { a, b, c: q } = this; a[i] = A[0]; a[i + 1] = A[1]; a[i + 2] = A[2]; a[i + 3] = ra; b[i] = B[0]; b[i + 1] = B[1]; b[i + 2] = B[2]; b[i + 3] = rb; q[i] = c[0]; q[i + 1] = c[1]; q[i + 2] = c[2]; q[i + 3] = k; }
  bend(A, ra, M, w, B, rb, c, k = 1) { const i = this.n * 4; this.push(A, ra, B, rb, c, k); this.m[i] = M[0]; this.m[i + 1] = M[1]; this.m[i + 2] = M[2]; this.m[i + 3] = w; }
  flush() { this.g.instanceCount = this.n; for (const q of this.at) { q.clearUpdateRanges(); q.addUpdateRange(0, this.n * 4); q.needsUpdate = true; } }
}
export let hi, lo, tb;

export async function init(w, h) {
  W = w; HT = h;
  renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.setPixelRatio(1); renderer.setSize(W, HT); renderer.autoClear = false; document.body.appendChild(renderer.domElement);
  const L = new THREE.TextureLoader(), T = async (n, aniso = 4) => { const t = await L.loadAsync('tex/' + n + '.png'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; return t; };
  [U.tConc.value, U.tRock.value, U.tFloor.value, U.tCloud.value] = await Promise.all([T('concrete'), T('rock'), T('floor'), T('cloud', 1)]);
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(50, W / HT, .05, 600); scene.matrixAutoUpdate = false;
  rt = new THREE.WebGLRenderTarget(W, HT, { type: THREE.HalfFloatType, samples: 4 });
  shRT = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }); U.tShadow.value = shRT.texture;
  hi = new Batch(30, 8, 2500); lo = new Batch(11, 3, MAXC); tb = new Batch(20, 4, 300, 10);

  // sky
  skyM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: { ...pick('uZen', 'uMid', 'uHor', 'uCl', 'uClS', 'uClP', 'uHalo', 'uHaloW', 'uGrad', 'uClK', 'uGlowC', 'uGlow', 'uSun', 'tCloud'), uIV: { value: new THREE.Matrix4() }, uIP: { value: new THREE.Matrix4() } },
    vertexShader: `varying vec3 vD; uniform mat4 uIV,uIP; void main(){ vec4 q=uIP*vec4(position.xy,1.,1.); vD=(uIV*vec4(q.xyz/q.w,0.)).xyz; gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uZen,uMid,uHor,uCl,uClS,uGlowC,uSun; uniform vec4 uClP,uGlow,uHalo; uniform vec4 uGrad; uniform float uHaloW,uClK; uniform sampler2D tCloud;
     void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uHor,uMid,smoothstep(uGrad.x,uGrad.y,y)); c=mix(c,uZen,smoothstep(uGrad.z,uGrad.w,y));
      vec2 q=d.xz/(y+.16)*uClK+uClP.zw; vec4 t=texture2D(tCloud,q),t2=texture2D(tCloud,q*2.7+.31); vec4 t4=texture2D(tCloud,q*6.1+.7); float n=t.r*.60+t2.r*.25+t.b*.22+(t4.r-.5)*.12-.05; float m=smoothstep(uClP.x,uClP.x+uClP.y,n)*smoothstep(.0,.08,y+.02);
      float n2=texture2D(tCloud,q+normalize(uSun.xz+1e-4)*.008).r*.60+t2.r*.25+t.b*.22+(t4.r-.5)*.12-.05; float lit=clamp(.62+(n-n2)*5.,0.,1.); c=mix(c,mix(uClS,uCl,lit),m*.94);
      vec3 s=normalize(uSun*vec3(1.,uGlow.z,1.)); float a=acos(clamp(dot(d,s),-1.,1.)); c=mix(c,uHalo.rgb*mix(.85,1.08,m*lit),uHalo.a*exp(-a*a/(uHaloW*uHaloW))); c=mix(c,uGlowC,uGlow.x*exp(-a*a/(uGlow.y*uGlow.y))); c+=uGlowC*uGlow.w*exp(-a*a*28.);
      gl_FragColor=vec4(c,1.);} `
  })); skyM.frustumCulled = false; skyM.renderOrder = -10; scene.add(skyM);

  // pit wall: big stone blocks laid in rings
  const wg = new THREE.CylinderGeometry(1, 1, 1, 220, 1, true);
  wall = new THREE.Mesh(wg, new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: pick('uR', 'uH', 'uCx', 'uRow', 'uNB', 'uSun', 'uWallA', 'uWallB', 'uWarm', 'uWarmK', 'uDeep', 'uFogC', 'uFog', 'tConc', 'uSpot', 'uSpotC'),
    vertexShader: `uniform float uR,uH,uCx; varying vec3 vP; void main(){ vP=vec3(position.x*uR+uCx,(position.y+.5)*uH,position.z*uR); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `varying vec3 vP; uniform float uR,uH,uCx,uRow,uNB,uWarmK,uDeep; uniform vec3 uSun,uWallA,uWallB,uWarm,uSpotC; uniform vec4 uSpot; uniform sampler2D tConc; ${NOISE} ${FOG}
     void main(){ vec2 q=vec2(vP.x-uCx,vP.z); float th=atan(q.y,q.x); float u=th*uR, v=uH-vP.y; float L=6.2831853*uR/uNB;
      float row=floor(v/uRow), fy=v/uRow-row; float s=u/L+uNB*.5+h1(row+3.)*.9+mod(row,2.)*.5; float id=floor(s);
      float j0=(h2(vec2(mod(id,uNB),row))-.5)*.34, j1=(h2(vec2(mod(id+1.,uNB),row))-.5)*.34; float dh=min(abs(s-id-j0),abs(id+1.+j1-s))*L; float dv=min(fy,1.-fy)*uRow;
      float bl=s-id<j0?id-1.:(s-id>1.+j1?id+1.:id); vec2 dist=vP.xz-cameraPosition.xz; float D=length(vP-cameraPosition);
      float pu=length(vec2(dFdx(q.x),dFdy(q.x)))+length(vec2(dFdx(q.y),dFdy(q.y))), pv=length(vec2(dFdx(v),dFdy(v)));
      float w=.034; float mh=(1.-smoothstep(w*.45,w+.035+pu,dh))*min(1.,(w+.02)/(pu+1e-4)); float mv=(1.-smoothstep(w*.45,w+.035+pv,dv))*min(1.,(w+.02)/(pv+1e-4)); float J=max(mh,mv);
      vec2 o=vec2(h2(vec2(bl,row)),h2(vec2(row,bl+7.))); vec2 uv=vec2(u,v)/3.1+o; vec4 t=texture2D(tConc,uv); float up=texture2D(tConc,uv-vec2(0.,.006)).r;
      vec4 t3=texture2D(tConc,uv*3.7+.3); float nr=smoothstep(16.,3.,D); float tone=.80+.24*t.r+(t.r-up)*.35*nr; float st=smoothstep(.45,.95,texture2D(tConc,vec2(uv.x*1.15,uv.y*.55+.2)).g)*(.35+.65*(1.-fy)); tone*=1.-.24*st; tone+=((t.b-.47)*.22+(t3.b-.47)*.12)*nr; tone*=.90+.20*h2(vec2(bl+2.,row+5.));
      float edge=.80+.20*smoothstep(0.,.16,min(dh,dv)); tone*=edge;
      float hgt=clamp(vP.y/uH,0.,1.); float deep=mix(1.-uDeep,1.,smoothstep(0.,.95,hgt)); vec3 c=mix(uWallA,uWallB,clamp(tone-.42,0.,1.))*tone*deep;
      vec2 sd=normalize(uSun.xz); float b=dot(q,sd); float ex=-b+sqrt(max(0.,b*b+uR*uR-dot(q,q)+1e-3)); float rise=vP.y+ex*uSun.y/length(uSun.xz)-uH; float sunlit=smoothstep(-.1,.25,rise)*clamp(dot(normalize(-q),sd)*1.6,0.,1.); c+=uWarm*uWarmK*sunlit*tone;
      float ao=mix(.55,1.,smoothstep(0.,.55,vP.y)); c*=ao; c=mix(c,vec3(.030,.034,.050),J*.95);
      float hl=smoothstep(w+.012,w+.03,fy*uRow)*(1.-smoothstep(w+.03,w+.075,fy*uRow)); c+=c*hl*.22*(1.-smoothstep(4.,14.,D));
      float sp=length(uSpot.xyz-vP); c+=uSpotC*tone*uSpot.w*exp(-sp*sp*.55)*(1.-J*.8);
      gl_FragColor=vec4(fog(c,D),1.);} `
  })); wall.frustumCulled = false; scene.add(wall);

  // pit floor
  floor = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.ShaderMaterial({
    uniforms: pick('uR', 'uCx', 'uFloorC', 'uFogC', 'uFog', 'tFloor', 'uSpot', 'uSpotC'),
    vertexShader: `uniform float uR,uCx; varying vec3 vP; void main(){ vP=vec3(position.x*uR+uCx,0.,-position.y*uR); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);} `,
    fragmentShader: `varying vec3 vP; uniform float uR,uCx; uniform vec3 uFloorC,uSpotC; uniform vec4 uSpot; uniform sampler2D tFloor; ${FOG}
     void main(){ vec2 q=vP.xz/6.2+vec2(.13,.42); vec4 t=texture2D(tFloor,q),t2=texture2D(tFloor,q*2.3+.4),a=texture2D(tFloor,q+vec2(.003,.0)); float tone=.62+.42*t.r+.22*(t2.r-.5)+(t.r-a.r)*1.3+(t.b-.5)*.40+(t2.b-.5)*.2; float D=length(cameraPosition-vP);
      float r=uR-length(vec2(vP.x-uCx,vP.z)); float ao=mix(.42,1.,smoothstep(0.,.7,r)); float pool=mix(.80,1.08,smoothstep(0.,uR*.8,r)); vec3 c=uFloorC*tone*ao*pool; c=mix(c,c*.30,t.g*.72*smoothstep(22.,3.,D));
      float sp=length(uSpot.xyz-vP); c+=uSpotC*tone*uSpot.w*exp(-sp*sp*.4)*.6; gl_FragColor=vec4(fog(c,D),1.);} `
  })); floor.frustumCulled = false; scene.add(floor);

  // ground around the pit: big rock slabs out to the horizon
  ground = new THREE.Mesh(new THREE.RingGeometry(1, 2, 220, 1), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: pick('uR', 'uH', 'uCx', 'uSlabA', 'uSlabB', 'uSunC', 'uShadeC', 'uSun', 'uFogC', 'uFog', 'tRock', 'tShadow', 'uShM', 'uSoft', 'uBump'),
    vertexShader: `uniform float uR,uH,uCx; varying vec3 vP; void main(){ float r=length(position.xy); vec2 d=position.xy/r; r=r>1.5?500.:uR; vP=vec3(d.x*r+uCx,uH,-d.y*r); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);} `,
    fragmentShader: `varying vec3 vP; uniform float uR,uCx; uniform vec3 uSlabA,uSlabB,uSunC,uShadeC,uSun; uniform vec4 uShM; uniform sampler2D tRock,tShadow; uniform float uSoft,uBump; ${NOISE} ${FOG}
     void main(){ vec2 p=vP.xz+vec2(1.02,.55); vec2 G=vec2(2.9,2.3); float r0=floor(p.x/G.x); p.y+=h1(r0+9.)*G.y; vec2 id=vec2(r0,floor(p.y/G.y)), f=fract(p/G); float D=length(cameraPosition-vP); vec3 V=normalize(cameraPosition-vP);
      vec2 pd=fwidth(p); vec2 ds=min(f,1.-f)*G; float w=.030; float J=max((1.-smoothstep(w*.5,w+.03+pd.x,ds.x))*min(1.,(w+.02)/(pd.x+1e-4)),(1.-smoothstep(w*.5,w+.03+pd.y,ds.y))*min(1.,(w+.02)/(pd.y+1e-4)));
      vec2 uv=vP.xz/2.2+vec2(h2(id),h2(id+4.)); vec4 t=texture2D(tRock,uv,uSoft); float e=.010+.006*uSoft; float hx=texture2D(tRock,uv+vec2(e,0.),uSoft).g-t.g, hz=texture2D(tRock,uv+vec2(0.,e),uSoft).g-t.g; float fade=1./(1.+D*.10);
      vec3 N=normalize(vec3(-hx*1.9*uBump*fade,1.,-hz*1.9*uBump*fade)); vec3 Su=normalize(uSun); float nl=clamp(dot(N,Su)/max(.05,Su.y)*.62,0.,2.2);
      vec2 su=(vP.xz-uShM.xy)/uShM.z*.5+.5; float sh=0.; if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.){ sh=(texture2D(tShadow,su,1.).r+texture2D(tShadow,su+vec2(.0025,0.),1.5).r+texture2D(tShadow,su+vec2(0.,.0025),1.5).r+texture2D(tShadow,su-vec2(.0025,.0025),1.5).r)*.25; }
      sh=max(sh,uShM.w*smoothstep(.35,.62,texture2D(tRock,vP.xz*.02+.2).r)); float lit=1.-sh*.92; float tone=mix(.96,.74+.40*t.r+(t.b-.5)*.30,.3+.7*uBump);
      vec3 c=mix(uSlabA,uSlabB,clamp(mix(.5,t.r,.3+.7*uBump)*.7+h2(id+2.)*.4,0.,1.))*tone; vec3 shade=uShadeC*tone*(.8+.4*mix(.5,t.g,.3+.7*uBump)); c=mix(shade,c*(.35+.75*nl)*1.05,lit);
      vec3 Hv=normalize(V+Su); float sp=pow(clamp(dot(N,Hv),0.,1.),60.); float gr=pow(1.-clamp(V.y,0.,1.),3.5)*pow(clamp(dot(normalize(-V.xz),normalize(Su.xz)),0.,1.),3.); c+=uSunC*(sp*.55+gr*.42*(.35+1.1*t.g))*lit;
      c=mix(c,vec3(.055,.045,.050),J*.93); float r=length(vec2(vP.x-uCx,vP.z))-uR; float bev=(1.-smoothstep(.022,.04+fwidth(r),r)); c=mix(c,vec3(.95,.88,.84)*mix(.55,1.,lit),bev*.72*smoothstep(.15,.5,h1(floor(atan(vP.z,vP.x-uCx)*uR*.7))+.35));
      gl_FragColor=vec4(fog(c,D),1.);} `
  })); ground.frustumCulled = false; scene.add(ground);

  hi.meshes.concat(lo.meshes, tb.meshes).forEach((m, i) => { if (i % 3 < 2) scene.add(m); });
  capsShade = new THREE.Scene(); capsShade.add(hi.meshes[2], lo.meshes[2], tb.meshes[2]);

  // soft contact shadows and billboards
  const quad = (max, attrs) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.userData = {}; for (const [n, k] of attrs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); } g.userData.n = 0; return g; };
  blobMesh = new THREE.Mesh(quad(600, [['iP', 4], ['iQ', 4]]), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 iP,iQ; varying vec2 vU; varying float vK; void main(){ vU=position.xy; vK=iQ.w; float c=cos(iQ.z),s=sin(iQ.z); vec2 q=position.xy*iQ.xy; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*viewMatrix*vec4(iP.x+q.x,iP.y+.006,iP.z+q.y,1.);} `,
    fragmentShader: `varying vec2 vU; varying float vK; void main(){ float r=length(vU); float a=1.-smoothstep(.0,1.,r); gl_FragColor=vec4(.02,.022,.035,a*a*(3.-2.*a)*vK);} `
  })); blobMesh.frustumCulled = false; blobMesh.renderOrder = 5; scene.add(blobMesh);
  sprMesh = new THREE.Mesh(quad(900, [['iP', 4], ['iQ', 4], ['iR', 4]]), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: pick('tCloud'),
    vertexShader: `attribute vec4 iP,iQ,iR; varying vec2 vU; varying vec4 vC; varying vec4 vR; void main(){ vU=position.xy; vC=iQ; vR=iR; vec4 m=viewMatrix*vec4(iP.xyz,1.); float c=cos(iR.y),s=sin(iR.y); vec2 q=position.xy*vec2(iP.w,iP.w*iR.z); m.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*m;} `,
    fragmentShader: `varying vec2 vU; varying vec4 vC,vR; uniform sampler2D tCloud; void main(){ float r=length(vU); float a=1.-smoothstep(0.,1.,r); a=a*a; if(vR.x>.5){ float n=texture2D(tCloud,vU*.09+vR.w).r; a*=smoothstep(.15,.75,n+.25*(1.-r)); } a*=vC.a; gl_FragColor=vec4(vC.rgb*a,vR.x>.5?a:0.);} `
  })); sprMesh.frustumCulled = false; sprMesh.renderOrder = 8; scene.add(sprMesh);

  // two cape cloths (only shown when used)
  for (let i = 0; i < 2; i++) {
    const g = new THREE.BufferGeometry(), nx = CX * 2 - 1, ny = CY * 2 - 1, ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nx * ny * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nx * ny * 3), 3));
    for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const a = y * nx + x; ix.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); } g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { ...pick('uUp', 'uDown', 'uKeyD', 'uKeyC', 'uRimC', 'uFogC', 'uFog', 'uCapeL'), uRed: { value: V3(.93, .035, .07) } },
      vertexShader: `varying vec3 vN,vV; void main(){ vN=normal; vV=cameraPosition-position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);} `,
      fragmentShader: `varying vec3 vN,vV; uniform vec3 uUp,uDown,uKeyD,uKeyC,uRimC,uRed; uniform float uCapeL; ${FOG} void main(){ vec3 N=normalize(vN),V=normalize(vV); if(dot(N,V)<0.) N=-N; float nv=dot(N,V); float k=smoothstep(.0,.95,N.y*.35+.55+.35*dot(N,uKeyD)); float l=mix(mix(.66,1.08,k)*mix(.74,1.,smoothstep(.05,.7,nv)),1.04,uCapeL); vec3 c=uRed*l; c=mix(c*vec3(.72,.45,.75),c,smoothstep(.5,.95,l)); gl_FragColor=vec4(fog(c,length(vV)*.6),1.);} `
    })); m.frustumCulled = false; m.visible = false; scene.add(m); capes.push(m);
  }

  // post
  quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quadScene = new THREE.Scene();
  const FS = (fs, un, o = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: un, vertexShader: `varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);} `, fragmentShader: `varying vec2 u; ` + fs, ...o });
  const RT = (w, h, t = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { type: t, depthBuffer: false });
  post = {
    q: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), acc: RT(W, HT), b1: RT(W >> 2, HT >> 2), b2: RT(W >> 2, HT >> 2),
    add: FS(`uniform sampler2D t; uniform float k; void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,k);} `, { t: { value: null }, k: { value: 1 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }),
    bright: FS(`uniform sampler2D t; uniform float th; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px; c+=min(texture2D(t,u+o).rgb,vec3(2.));} c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.35,l),1.);} `, { t: { value: null }, th: { value: .8 }, px: { value: new THREE.Vector2(1 / W, 1 / HT) } }),
    blur: FS(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.16; float s=.16; for(int i=1;i<=9;i++){ float f=float(i); float w=.16*exp(-f*f/34.); c+=(texture2D(t,u+d*f).rgb+texture2D(t,u-d*f).rgb)*w; s+=2.*w;} gl_FragColor=vec4(c/s,1.);} `, { t: { value: null }, d: { value: new THREE.Vector2() } }),
    fin: FS(`uniform sampler2D t,b; uniform vec4 g; uniform vec3 tint,sh; uniform float vig,bk,fr,flash; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+fr*.37)*43758.5453);} 
      void main(){ vec3 c=texture2D(t,u).rgb; c+=texture2D(b,u).rgb*bk; c*=g.x*tint; c=(c-.42)*g.y+.42; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,g.z); c+=sh*(1.-smoothstep(0.,.5,l)); vec2 q=(u-.5)*vec2(1.05,1.12); float r=dot(q,q); c*=mix(1.,1.-smoothstep(.10,.62,r),vig); c=mix(c,vec3(1.,.97,.9),flash); c+=(h(gl_FragCoord.xy)-.5)*.018; c=c/(1.+max(vec3(0.),c-.86)*.62); gl_FragColor=vec4(clamp(c,0.,1.),1.);} `,
      { t: { value: null }, b: { value: null }, g: { value: new THREE.Vector4(1, 1, 1, 0) }, tint: { value: V3(1, 1, 1) }, sh: { value: V3() }, vig: { value: .5 }, bk: { value: .4 }, fr: { value: 0 }, flash: { value: 0 } })
  }; quadScene.add(post.q);
}

// ------------------------------------------------------------------ per frame drawing lists
let nb = 0, ns = 0;
export function begin() { hi.n = lo.n = tb.n = 0; nb = ns = 0; capes.forEach(c => c.visible = false); }
export function blob(x, y, z, sx, sz, rot, k) { if (nb >= 600) return; const g = blobMesh.geometry; g.attributes.iP.array.set([x, y, z, 0], nb * 4); g.attributes.iQ.array.set([sx, sz, rot, k], nb * 4); nb++; }
// glow (additive) or puff (soft dust that covers)
export function glow(p, size, col, a) { spr(p, size, col, a, 0, 0, 1, 0); }
export function puff(p, size, col, a, seed = 0, rot = 0, asp = 1) { spr(p, size, col, a, 1, rot, asp, seed); }
function spr(p, s, c, a, type, rot, asp, seed) { if (ns >= 900 || a <= .001) return; const g = sprMesh.geometry; g.attributes.iP.array.set([p[0], p[1], p[2], s], ns * 4); g.attributes.iQ.array.set([c[0], c[1], c[2], a], ns * 4); g.attributes.iR.array.set([type, rot, asp, seed], ns * 4); ns++; }
export const ball = (p, r, c, k = 1) => hi.push(p, r, [p[0], p[1] + 1e-4, p[2]], r, c, k);

// ------------------------------------------------------------------ cloth and ribbons (verlet, fixed steps from the start of the shot)
export const CX = 9, CY = 13;
const STEP = 1 / 180;
export class Sim { // anchors(t) -> {top:[CX points], left dir..., body:[[A,B,r]...], belt:[knot, dir]}
  constructor(o) { this.o = o; this.reset(); }
  reset() {
    const o = this.o, t0 = this.t0 = o.t0 - (o.pre ?? 1.2); this.n = 0; const A = o.anchor(t0); this.P = []; this.Q = []; this.rest = [];
    const wTop = o.wTop ?? .30, wBot = o.wBot ?? .66, len = o.len ?? .98; this.len = len; const dir = o.dir ?? [0, -1, 0];
    if (o.cape !== false) for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) { const a = A.top[x], k = y / (CY - 1), s = (x / (CX - 1) - .5); const w = mix(wTop, wBot, k); const side = A.side; const p = [mix(a[0], A.c[0] + side[0] * s * w, .0) + side[0] * s * (w - wTop) + dir[0] * len * k, a[1] + side[1] * s * (w - wTop) + dir[1] * len * k, a[2] + side[2] * s * (w - wTop) + dir[2] * len * k]; this.P.push(p); this.Q.push([...p]); }
    this.con = []; const id = (x, y) => y * CX + x; const L = (a, b, st) => { const w = y => mix(wTop, wBot, y / (CY - 1)) / (CX - 1), h = len / (CY - 1); const ya = Math.floor(a / CX), yb = Math.floor(b / CX), xa = a % CX, xb = b % CX; const dx = (xb - (CX - 1) / 2) * w(yb) - (xa - (CX - 1) / 2) * w(ya), dy = (yb - ya) * h; this.con.push([a, b, Math.hypot(dx, dy), st]); };
    if (this.P.length) for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) { if (x + 1 < CX) L(id(x, y), id(x + 1, y), 1); if (y + 1 < CY) L(id(x, y), id(x, y + 1), 1); if (x + 1 < CX && y + 1 < CY) { L(id(x, y), id(x + 1, y + 1), .5); L(id(x + 1, y), id(x, y + 1), .5); } if (x + 2 < CX) L(id(x, y), id(x + 2, y), .12); if (y + 2 < CY) L(id(x, y), id(x, y + 2), .12); }
    this.rb = []; if (o.belt !== false && A.knot) for (let r = 0; r < 2; r++) { const p = []; for (let i = 0; i < 5; i++) p.push([A.knot[0] + (r ? .02 : -.02) * A.side[0], A.knot[1] - .07 * i, A.knot[2]]); this.rb.push({ p, q: p.map(v => [...v]) }); }
    this.ref = null;
  }
  step() {
    const o = this.o, t = this.t0 + (this.n + 1) * STEP, A = o.anchor(t), dt2 = STEP * STEP, W = o.wind(t), P = this.P, Q = this.Q; this.n++;
    const kc = o.carry ? (typeof o.carry === 'function' ? o.carry(t) : o.carry) : 0, ref = A.c || A.knot; if (kc && this.ref) { const m = [0, 1, 2].map(k => (ref[k] - this.ref[k]) * kc); for (const L of [P, Q, ...this.rb.flatMap(r => [r.p, r.q])]) for (const v of L) for (let k = 0; k < 3; k++) v[k] += m[k]; } this.ref = [...ref];
    const damp = o.damp ?? .986, id = (x, y) => y * CX + x;
    if (P.length) {
      const F = P.map(() => [0, -9.8 * (o.grav ?? .55), 0]);
      for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) {
        const i = id(x, y), a = P[id(Math.max(0, x - 1), y)], b = P[id(Math.min(CX - 1, x + 1), y)], c = P[id(x, Math.max(0, y - 1))], d = P[id(x, Math.min(CY - 1, y + 1))];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const g = 1 + .55 * Math.sin(t * 9.1 + y * .62 + x * .35) + .35 * Math.sin(t * 15.7 - y * .9 + x * .8), wx = W[0] * g - (P[i][0] - Q[i][0]) / STEP, wy = W[1] * g + .5 * Math.sin(t * 7.3 + x * .9 - y * .5) * Math.hypot(...W) * .5 - (P[i][1] - Q[i][1]) / STEP, wz = W[2] * g + Math.sin(t * 8.3 + y * .8) * Math.hypot(...W) * .28 - (P[i][2] - Q[i][2]) / STEP; const dn = (wx * nx + wy * ny + wz * nz) * (o.aero ?? 5.2); F[i][0] += dn * nx + wx * .5; F[i][1] += dn * ny + wy * .5; F[i][2] += dn * nz + wz * .5;
      }
      for (let i = CX; i < P.length; i++) for (let k = 0; k < 3; k++) { const v = clamp((P[i][k] - Q[i][k]) * damp, -.06, .06); Q[i][k] = P[i][k]; P[i][k] += v + F[i][k] * dt2; }
      const top = A.top; for (let x = 0; x < CX; x++) { Q[x] = P[x]; P[x] = [...top[x]]; }
      const pins = A.pins || [];
      for (let it = 0; it < 7; it++) {
        for (const [a, b, r, st] of this.con) { const p = P[a], q = P[b], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || 1e-6, fa = a < CX ? 0 : 1, fb = b < CX ? 0 : 1; if (!fa && !fb) continue; const k = (l - r) / l * (l < r ? st * (o.fold ?? .10) : st) / (fa + fb); if (fa) { p[0] += dx * k; p[1] += dy * k; p[2] += dz * k; } if (fb) { q[0] -= dx * k; q[1] -= dy * k; q[2] -= dz * k; } }
        for (const [i, w] of pins) P[i] = [...w];
        if (A.body) for (let i = CX; i < P.length; i++) this.out(P[i], A.body);
      }
      if (o.floorY != null) for (const p of P) if (p[1] < o.floorY + .03) p[1] = o.floorY + .03;
    }
    if (this.rb.length) this.rb.forEach((R, r) => {
      const { p, q } = R; q[0] = [...p[0]]; const k0 = A.knot, s = A.side, w = o.beltWind ? o.beltWind(t) : W; for (let i = 1; i < 5; i++) for (let k = 0; k < 3; k++) { const v = clamp((p[i][k] - q[i][k]) * .975, -.05, .05); q[i][k] = p[i][k]; p[i][k] += v + ((k === 1 ? -9.8 * .9 : 0) + (w[k] * 1.4 + Math.sin(t * 8 + r * 2 + i + k) * Math.hypot(...w) * .5)) * dt2; }
      const L = [0, .085, .085, .08, .075]; for (let it = 0; it < 8; it++) { p[0] = [k0[0] + s[0] * (r ? .022 : -.022), k0[1] + s[1] * (r ? .022 : -.022) - .015, k0[2] + s[2] * (r ? .022 : -.022)]; for (let i = 1; i < 5; i++) { const a = p[i - 1], b = p[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1e-6, e = (l - L[i]) / l, fa = i === 1 ? 0 : .5; for (let k = 0; k < 3; k++) { a[k] += d[k] * e * fa; b[k] -= d[k] * e * (1 - fa); } } if (A.legs) for (let i = 1; i < 5; i++) this.out(p[i], A.legs); if (o.floorY != null && !P.length) for (let i = 1; i < 5; i++) p[i][1] = Math.max(p[i][1], o.floorY + .03); }
    });
  }
  out(p, body) { for (const [a, b, r] of body) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9, k = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l2), c = [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k], e = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], l = Math.hypot(...e); if (l < r && l > 1e-6) for (let j = 0; j < 3; j++) p[j] = c[j] + e[j] / l * r; } }
  at(t) {
    const x = (t - this.t0) / STEP, n = Math.floor(x); if (n < this.n) this.reset();
    while (this.n < n) this.step();
    const f = x - n, L = (p, q) => p.map((v, i) => [v[0] + (v[0] - q[i][0]) * f, v[1] + (v[1] - q[i][1]) * f, v[2] + (v[2] - q[i][2]) * f]); return { cloth: this.P.length ? L(this.P, this.Q) : null, rb: this.rb.map(r => L(r.p, r.q)) };
  }
}
const cr = (a, b, c, d) => [0, 1, 2].map(k => (-a[k] + 9 * b[k] + 9 * c[k] - d[k]) / 16);
const YEL = [1.0, .70, .06], BLU = [.05, .27, 1.0];
export function drawCape(P, i = 0, hem = .021, top = null) {
  const nx = CX * 2 - 1, ny = CY * 2 - 1, G = []; const at = (x, y) => P[clamp(y, 0, CY - 1) * CX + clamp(x, 0, CX - 1)];
  const row = []; for (let y = 0; y < CY; y++) { const r = []; for (let x = 0; x < CX; x++) { r.push(at(x, y)); if (x < CX - 1) r.push(cr(at(x - 1, y), at(x, y), at(x + 1, y), at(x + 2, y))); } row.push(r); }
  for (let y = 0; y < CY; y++) { G.push(row[y]); if (y < CY - 1) G.push(row[y].map((_, x) => cr(row[Math.max(0, y - 1)][x], row[y][x], row[y + 1][x], row[Math.min(CY - 1, y + 2)][x]))); }
  const m = capes[i], pa = m.geometry.attributes.position.array, na = m.geometry.attributes.normal.array; let o = 0;
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const p = G[y][x], a = G[y][Math.max(0, x - 1)], b = G[y][Math.min(nx - 1, x + 1)], c = G[Math.max(0, y - 1)][x], d = G[Math.min(ny - 1, y + 1)][x], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
    pa[o] = p[0]; pa[o + 1] = p[1]; pa[o + 2] = p[2]; na[o] = n[0] / l; na[o + 1] = n[1] / l; na[o + 2] = n[2] / l; o += 3;
  }
  m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true; m.visible = true;
  const e = []; for (let y = 0; y < ny; y++) e.push(G[y][0]); for (let x = 1; x < nx; x++) e.push(G[ny - 1][x]); for (let y = ny - 2; y >= 0; y--) e.push(G[y][nx - 1]); for (let x = nx - 2; x >= 0; x--) e.push(G[0][x]);
  for (let k = 0; k + 1 < e.length; k++) hi.push(e[k], hem, e[k + 1], hem, YEL);
}
export function drawBelt(J, rb, facing) { // ring round the hips, a knot, two tails
  const n = 14, pts = []; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, c = Math.cos(a) * .099, s = Math.sin(a) * .112; pts.push([0, 1, 2].map(i => J.waist[i] + J.fwd[i] * c + J.right[i] * s + J.up[i] * .018 * Math.cos(a))); }
  for (let k = 0; k < n; k++) hi.push(pts[k], .033, pts[k + 1], .033, BLU);
  const K = J.knot; hi.push([0, 1, 2].map(i => K[i] - J.up[i] * .012 - J.right[i] * .012), .042, [0, 1, 2].map(i => K[i] + J.up[i] * .010 + J.right[i] * .012), .042, BLU);
  rb.forEach((p, r) => { const o = rb[1 - r] || p, m = i => [0, 1, 2].map(k => p[i][k] * .76 + o[i][k] * .24); for (let i = 0; i < 4; i++) hi.push(m(i), .027 + .002 * i, m(i + 1), .029 + .002 * i, BLU); }); // the two tails hang close together
}

// ------------------------------------------------------------------ environment + camera + render
export const ENV = {};
export function setEnv(e) {
  const v = (k, c) => U[k].value.set(c[0], c[1], c[2]);
  for (const k of ['uWallA', 'uWallB', 'uWarm', 'uFloorC', 'uSlabA', 'uSlabB', 'uSunC', 'uShadeC', 'uUp', 'uDown', 'uKeyC', 'uRimC', 'uInk', 'uZen', 'uMid', 'uHor', 'uCl', 'uClS', 'uGlowC', 'uFogC']) v(k, e[k]);
  U.uSun.value.set(...e.uSun).normalize(); U.uKeyD.value.set(...e.uKeyD).normalize(); U.uRimD.value.set(...e.uRimD).normalize();
  U.uWarmK.value = e.uWarmK; U.uDeep.value = e.uDeep; U.uFog.value.set(...e.uFog); U.uClP.value.set(...e.uClP); U.uGlow.value.set(...e.uGlow); U.uHalo.value.set(...(e.halo ?? [1, .7, .6]), e.haloK ?? 0); U.uHaloW.value = e.haloW ?? .6; U.uGrad.value.set(...(e.grad ?? [0, .26, .16, .62])); U.uClK.value = e.clK ?? .1; U.uR.value = e.R; U.uH.value = e.H; U.uCx.value = .50 - e.R; U.uNB.value = Math.round(2 * Math.PI * e.R / 3.35); U.uRow.value = e.row ?? 1.6;
  const s = e.spot ?? [0, 0, 0, 0]; U.uSpot.value.set(...s); v('uSpotC', e.spotC ?? [1, .72, .4]); U.uShM.value.set(...(e.shadow ?? [4, 0, 14, 0])); U.uInkW.value = e.ink ?? 1; U.uSoft.value = e.soft ?? .5; U.uCapeL.value = e.capeL ?? 0; U.uBump.value = e.bump ?? 1;
  const p = post.fin.uniforms; p.g.value.set(e.exp ?? 1, e.con ?? 1, e.sat ?? 1, 0); p.tint.value.set(...(e.tint ?? [1, 1, 1])); p.sh.value.set(...(e.sh ?? [0, 0, 0])); p.vig.value = e.vig ?? .6; p.bk.value = e.bloom ?? .4; post.bright.uniforms.th.value = e.bth ?? .82; p.flash.value = e.flash ?? 0;
}
export function setCam(c) { // p, l (look at), fov, roll in degrees
  camera.fov = c.fov; camera.position.set(...c.p); camera.up.set(0, 1, 0); camera.lookAt(...c.l); camera.rotateZ((c.roll || 0) * Math.PI / 180); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  U.uPx.value = 1.05 * 2 * Math.tan(c.fov * Math.PI / 360) / 1280; skyM.material.uniforms.uIV.value.copy(camera.matrixWorld); skyM.material.uniforms.uIP.value.copy(camera.projectionMatrixInverse);
}
export function drawPass(target, top) {
  hi.flush(); lo.flush(); tb.flush(); for (const [m, n] of [[blobMesh, nb], [sprMesh, ns]]) { m.geometry.instanceCount = n; for (const k of ['iP', 'iQ', 'iR']) if (m.geometry.attributes[k]) m.geometry.attributes[k].needsUpdate = true; m.visible = n > 0; }
  if (top) { renderer.setRenderTarget(shRT); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(capsShade, camera); }
  ground.visible = true; renderer.setRenderTarget(target); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
}
const full = (m, t, clear = true) => { post.q.material = m; renderer.setRenderTarget(t); if (clear) { renderer.setClearColor(0, 0); renderer.clear(); } renderer.render(quadScene, quadCam); };
export function clearAcc() { renderer.setRenderTarget(post.acc); renderer.setClearColor(0, 0); renderer.clear(); }
export function addAcc(k) { post.add.uniforms.t.value = rt.texture; post.add.uniforms.k.value = k; full(post.add, post.acc, false); }
export function finish(frame) {
  post.bright.uniforms.t.value = post.acc.texture; full(post.bright, post.b1);
  for (const s of [1.3, 2.9]) { post.blur.uniforms.t.value = post.b1.texture; post.blur.uniforms.d.value.set(s * 4 / W, 0); full(post.blur, post.b2); post.blur.uniforms.t.value = post.b2.texture; post.blur.uniforms.d.value.set(0, s * 4 / HT); full(post.blur, post.b1); }
  const u = post.fin.uniforms; u.t.value = post.acc.texture; u.b.value = post.b1.texture; u.fr.value = frame % 97; full(post.fin, null);
}
