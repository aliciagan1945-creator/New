// The mountain: a sheared world (y rises with x), a ridge trail, painted peaks and one real 3D stone. The street lives in street.js. Sky, veil and cast sheets come from the tree episode.
import * as THREE from 'three';
import * as WD from '../tree/world.js';
import { clamp, lerp, rng, canvas, tex } from '../tree/util.js';
export const { makeVeil, cutout, charPlane, frontHalf, deadTree, rock, SH } = WD;
export function makeSky() { const q = WD.makeSky(), m = q.material; m.fragmentShader = m.fragmentShader.replace('vn(vec2(ang*5.,uT*.16))*.6+vn(vec2(ang*11.+4.,-uT*.11))*.45', 'vn(vec2(cos(ang),sin(ang))*4.6+vec2(uT*.16,9.))*.6+vn(vec2(cos(ang),sin(ang))*9.8+vec2(23.,-uT*.11))*.45'); return q; } // rays without a seam
const U = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }])), v3 = () => new THREE.Vector3(1, 1, 1);
export const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`;
const EDGE = `float edge(float x){return -4.7+.55*sin(x*.8)+.3*sin(x*2.1+1.);}`;
const SHADOWPOS = `vec4 shadowClip(vec3 p){vec3 g=p-uSunDir*(max(p.y,0.)/uSunDir.y);return vec4((g.x-(${SH.x0.toFixed(1)}))/${(SH.x1 - SH.x0).toFixed(1)}*2.-1.,(g.z-(${SH.z0.toFixed(1)}))/${(SH.z1 - SH.z0).toFixed(1)}*2.-1.,0.,1.);}`;
let crackT = null;
export function makeGround(shadowTex) {
  crackT = crackT || WD.makeGround(shadowTex).material.uniforms.tC.value;
  const m = new THREE.ShaderMaterial({
    uniforms: U({ tC: crackT, tS: shadowTex, cA: v3(), cB: v3(), cHaze: v3(), cLight: v3(), cGrass: v3(), cGrass2: v3(), uGrass: 0, uSnow: 0, uShadow: 0.5, uL: new THREE.Vector2(0.5, -0.5), uGlow: 0, uGlowX: 0, uScroll: 0, uHazeN: 9, uWet: 0 }),
    vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vW;uniform sampler2D tC,tS;uniform vec3 cA,cB,cHaze,cLight,cGrass,cGrass2;uniform float uGrass,uSnow,uShadow,uGlow,uGlowX,uScroll,uHazeN,uWet;uniform vec2 uL;${NOISE}${EDGE}
    float sh(vec2 w){vec2 u=vec2((w.x-(${SH.x0.toFixed(1)}))/${(SH.x1 - SH.x0).toFixed(1)},(w.y-(${SH.z0.toFixed(1)}))/${(SH.z1 - SH.z0).toFixed(1)});if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(tS,u).r;}
    void main(){
      vec2 w=vec2(vW.x+uScroll,vW.z);float eg=edge(w.x);if(vW.z<eg)discard;
      vec2 u=w*.33+.31;vec3 k=texture2D(tC,u).rgb,e=texture2D(tC,u+normalize(uL)*.006).rgb;float n=fbm(w*1.3),fine=fbm(w*vec2(5.,7.));
      float dist=length(vW-cameraPosition);
      // rocky earth with a trodden trail
      float bev=clamp((k.r-e.r)*2.4+(k.g-e.g)*1.2,-1.,1.);
      vec3 c=mix(cB,cA,clamp(k.b*.55+n*.6,0.,1.));c*=1.-bev*.3;c*=.86+.28*fine;c*=1.-.5*smoothstep(.09,.0,k.r);
      float trail=1.-smoothstep(.34,.62,abs(vW.z-.05+.16*sin(w.x*1.3))+(n-.5)*.35);
      vec3 tc=mix(cA*1.12,cB*1.25,fine);tc*=.9+.2*vn(w*vec2(9.,22.));c=mix(c,tc,trail*.85);
      // pebbles
      vec2 pg=floor(w*vec2(5.,8.)),pf=fract(w*vec2(5.,8.))-.5;float ph=h21(pg);vec2 po=pf-(vec2(h21(pg+3.),h21(pg+7.))-.5)*.5;float pr=.1+.16*h21(pg+11.);float pb=step(.72,ph)*smoothstep(pr,pr-.05,length(po*vec2(1.,1.5)));c=mix(c,mix(cB*.75,cA*1.45,smoothstep(-.2,.2,dot(po,normalize(uL)))),pb*.9);
      float gk=uGrass*1.25-trail*1.1+(n-.5)*1.1;float g=smoothstep(.12,.55,gk)*step(.01,uGrass);
      vec3 gc=mix(cGrass2,cGrass,smoothstep(.25,.75,fbm(w*vec2(2.2,3.4))+.1*k.b));c=mix(c,gc,g*.96);
      float s=0.;for(int i=0;i<8;i++){float a=float(i)*2.399;float r=.016+.007*float(i);s+=sh(vW.xz+vec2(cos(a),sin(a))*r);}s/=8.;
      float sn=smoothstep(.95-uSnow*1.05,1.12-uSnow*.85,n*.75+.35*fine+.12-trail*.16)*step(.01,uSnow);vec3 sc=mix(vec3(.66,.76,.93),vec3(1.,.99,.97),smoothstep(.2,.75,fbm(w*vec2(1.6,3.2))+bev*.5));c=mix(c,sc,sn);
      c*=1.-uWet*.35;c*=1.-s*uShadow*mix(vec3(.92,.82,.66),vec3(.75,.6,.4),sn);
      float dt=length((vW.xz-vec2(uGlowX,0.))*vec2(1.,1.25));c+=uGlow*vec3(1.,.72,.3)*exp(-dt*1.5)*.8;
      c+=.16*cLight*smoothstep(.35,.0,vW.z-eg);
      c*=cLight;c=mix(c,cHaze,1.-exp(-max(dist-6.5,0.)/uHazeN));gl_FragColor=vec4(c,1.);}`,
  });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), m); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, 3); g.renderOrder = -50; return g;
}

// ---------- the stone: a chiselled solid, words carved on the face that looks at us ----------
const stoneGeo = seed => {
  const R = rng(seed), g = new THREE.IcosahedronGeometry(1, 34), P = g.attributes.position, pl = [];
  for (let i = 0; i < 46; i++) { const z = 1 - 2 * (i + 0.5) / 46, a = i * 2.39996 + R() * 0.5, q = Math.sqrt(1 - z * z); pl.push([Math.cos(a) * q, Math.sin(a) * q, z, 0.86 + R() * 0.12]); }
  pl.push([0, 0, 1, 0.84]); // one broad face for the words
  for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], m = Math.hypot(...v); let r = 1.02; for (const p of pl) { const d = (v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) / m; if (d > 0.2) { const q = p[3] / d; const h = clamp(0.5 + (r - q) / 0.08); r = lerp(r, q, h) - 0.02 * h * (1 - h); } } P.setXYZ(i, v[0] / m * r, v[1] / m * r, v[2] / m * r); }
  // smooth normals over shared positions
  const map = new Map(), nA = new Float32Array(P.count * 3), A = new THREE.Vector3(), Bv = new THREE.Vector3(), C = new THREE.Vector3(), key = i => `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`;
  for (let i = 0; i < P.count; i += 3) { A.fromBufferAttribute(P, i); Bv.fromBufferAttribute(P, i + 1).sub(A); C.fromBufferAttribute(P, i + 2).sub(A); Bv.cross(C); for (let j = 0; j < 3; j++) { const k = key(i + j), o = map.get(k) || [0, 0, 0]; o[0] += Bv.x; o[1] += Bv.y; o[2] += Bv.z; map.set(k, o); } }
  for (let i = 0; i < P.count; i++) { const o = map.get(key(i)), m = Math.hypot(...o) || 1; nA.set([o[0] / m, o[1] / m, o[2] / m], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(nA, 3)); return g;
};
const geos = {};
export function makeStone(seed, order) {
  crackT = crackT || WD.makeGround(null).material.uniforms.tC.value;
  const c = canvas(1024, 1024), t = tex(c), g = geos[seed] || (geos[seed] = stoneGeo(seed));
  const uniforms = U({ uC: new THREE.Vector3(), uR: 1, uRot: 0, uS: 0, uSunDir: new THREE.Vector3(0.5, 0.9, -0.5), uTint: v3(), uHaze: v3(), uSnow: 0, uWet: 0, uGlow: 0, uSpread: 0, uPalm: new THREE.Vector2(-1, 0), uFlash: 0, uTilt: 0, uOp: 1, tD: t, tC: crackT });
  const pos = `uniform vec3 uC;uniform float uR,uRot,uS;vec3 place(vec3 v){float c=cos(uRot),s=sin(uRot);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}vec3 at(vec3 v){vec3 q=place(v)*uR;return uC+vec3(q.x,q.y-uS*q.x,q.z);}`;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: `varying vec3 vN,vL,vQ;${pos}void main(){vN=place(normal);vL=position;vQ=place(position);gl_Position=projectionMatrix*viewMatrix*vec4(at(position),1.);}`,
    fragmentShader: `varying vec3 vN,vL,vQ;uniform sampler2D tD,tC;uniform vec3 uSunDir,uTint,uHaze;uniform vec2 uPalm;uniform float uSnow,uWet,uGlow,uSpread,uFlash,uTilt,uOp;${NOISE}void main(){
      vec3 n=normalize(vN);float l=dot(n,normalize(vec3(uSunDir.x*.9,uSunDir.y*.75,.42)));float g=fbm(vL.xy*5.+vL.z*3.),g2=fbm(vL.yx*17.+vL.z*9.);
      l+=(g-.5)*.3+(g2-.5)*.22;
      vec3 c=mix(vec3(.17,.155,.235),vec3(.36,.335,.41),smoothstep(-.25,.2,l));c=mix(c,vec3(.585,.55,.575),smoothstep(.18,.55,l));c=mix(c,vec3(.89,.83,.77),smoothstep(.62,1.,l));
      float ed=1.-abs(n.z);c+=vec3(.5,.42,.34)*pow(ed,3.)*smoothstep(.0,.8,n.x*sign(uSunDir.x)+n.y*.7)*.55;c*=1.-.42*smoothstep(-.1,-.95,vQ.y);
      vec3 k=texture2D(tC,vL.xy*.42+vL.z*.21+.5).rgb;c*=1.-.45*smoothstep(.07,.0,k.r);
      c=mix(c,vec3(.95,.97,1.),uSnow*smoothstep(.45,.75,n.y+(g-.5)*.5));
      float ct=cos(uTilt),st=sin(uTilt);vec2 dq=vec2(vQ.x*ct+vQ.y*st,-vQ.x*st+vQ.y*ct);vec4 d=texture2D(tD,dq*.5+.5);float f=smoothstep(.12,.3,vL.z);c=mix(c,d.rgb*(.74+.36*clamp(l,0.,1.)),d.a*f);c*=uTint;c+=uWet*vec3(.4,.5,.65)*pow(max(dot(n,normalize(vec3(-.3,.7,.6))),0.),14.)*.6;
      vec3 q=texture2D(tC,vL.xy*.31+.13).rgb;float cr=smoothstep(.11,.0,q.r)+.45*smoothstep(.07,.0,q.g);float dp=length(vQ.xy-uPalm);float a=smoothstep(uSpread,uSpread-.35,dp+(g-.5)*.35);
      c+=vec3(1.,.83,.42)*cr*a*uGlow*1.6+vec3(1.,.7,.3)*exp(-dp*2.6)*uGlow*.7;c=mix(c,vec3(1.,.97,.86),uFlash);gl_FragColor=vec4(c,1.);}` }));
  m.userData.shadow = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `uniform vec3 uSunDir;${pos}${SHADOWPOS}void main(){vec3 q=place(position)*uR;gl_Position=shadowClip(uC+q);}`, fragmentShader: `void main(){gl_FragColor=vec4(1.);}` });
  m.frustumCulled = false; m.renderOrder = order; return { m, x: c.getContext('2d'), t, u: uniforms, sig: '' };
}
// words: [text, x, y, width, tilt, alpha] in stone radii
export function carve(s, words) {
  const sig = JSON.stringify(words.map(w => w.map(v => typeof v === 'number' ? +v.toFixed(3) : v))); if (sig === s.sig) return; s.sig = sig; const x = s.x; x.clearRect(0, 0, 1024, 1024);
  for (const [w, px, py, wd, rot, a] of words) { if (a <= 0.01) continue; x.save(); x.globalAlpha = a; x.translate(512 + px * 512, 512 - py * 512); x.rotate(rot); x.font = '200px Anton'; const k = wd * 512 / x.measureText(w).width; x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#17121f'; x.lineWidth = 46; x.strokeText(w, 0, 8); x.fillStyle = '#fff1cf'; x.fillText(w, 0, 0); x.restore(); }
  s.t.needsUpdate = true;
}

// ---------- grass, flowers: the field wraps as the trail scrolls by ----------
const WRAP = `float wrapx(float x){return mod(x-uScroll+9.,18.)-9.;}`;
export function makeGrass(n = 26000) {
  const R = rng(17), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.75, 0.5, 0, 0.75, 0.5, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const a = new Float32Array(n * 4), b = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const z = i % 2 ? 0.75 + Math.pow(R(), 1.7) * 10 : -0.55 - Math.pow(R(), 1.3) * 4.6; a.set([R() * 18, z, 0.08 + Math.pow(R(), 2) * 0.17, R()], i * 4); b.set([(R() - 0.5) * 0.9, 0.011 + R() * 0.012], i * 2); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U({ uFront: 0, uT: 0, uWind: 1, uGrass: 0, uSnow: 0, uDry: 0, uScroll: 0, uTint: v3(), uHaze: v3() }),
    vertexShader: `attribute vec4 iA;attribute vec2 iB;uniform float uT,uWind,uGrass,uFront,uScroll;varying float vY,vR,vD;${EDGE}${WRAP}void main(){float X=wrapx(iA.x);float k=clamp((uGrass*1.15-iA.w)*5.,0.,1.);k=k*(1.+.4*sin(k*3.14159));float y=position.y,h=iA.z*k;float bend=iB.x*.5+uWind*(sin(uT*2.2+iA.x*1.7+iA.y)*.22+.18);vec3 p=vec3(X+position.x*iB.y*(.4+.6*min(k,1.))+bend*y*y*h,y*h,iA.y);if(k<.01||(uFront>.5)!=(iA.y>.1)||iA.y<edge(X+uScroll)+.03)p=vec3(0.,-9.,0.);vY=y;vR=iA.w;vec4 mv=viewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying float vY,vR,vD;uniform float uSnow,uDry;uniform vec3 uTint,uHaze;void main(){vec3 c=mix(vec3(.09,.34,.14),vec3(.62,.86,.3),vY*(.55+.45*vR));c=mix(c,c*vec3(1.2,1.05,.6),step(.8,vR)*.5);c=mix(c,mix(vec3(.3,.19,.1),vec3(.8,.62,.34),vY),uDry);c=mix(c,vec3(.93,.96,1.),uSnow*smoothstep(.3,.9,vY));gl_FragColor=vec4(mix(c*uTint,uHaze,1.-exp(-max(vD-7.,0.)/14.)),1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
export function makeFlowers(n = 260) {
  const src = WD.makeFlowers(4).material, R = rng(55), g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const z = i % 5 < 2 ? 0.85 + Math.pow(R(), 1.4) * 6 : -0.6 - Math.pow(R(), 1.3) * 3.8; a.set([R() * 18, z, 0.17 + R() * 0.12, Math.floor(R() * 3) + R() * 0.99], i * 4); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ alphaToCoverage: true, side: THREE.DoubleSide, uniforms: U({ uFront: 0, map: src.uniforms.map.value, uT: 0, uWind: 1, uFlow: 0, uScroll: 0, uTint: v3() }), vertexShader: `attribute vec4 iA;varying vec2 vU;uniform float uT,uWind,uFlow,uFront,uScroll;${EDGE}${WRAP}void main(){float X=wrapx(iA.x);float k=clamp((uFlow*1.2-fract(iA.w))*5.,0.,1.);k*=1.+.8*sin(k*3.14159);vU=vec2((uv.x+floor(iA.w))/3.,uv.y);float y=uv.y;vec3 p=vec3(X+position.x*iA.z*k+uWind*y*y*.05*sin(uT*2.+iA.x*3.),y*iA.z*k,iA.y);if((uFront>.5)!=(iA.y>.1)||iA.y<edge(X+uScroll)+.05)p=vec3(0.,-9.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: src.fragmentShader }));
  m.frustumCulled = false; m.renderOrder = -9; return m;
}

// ---------- painted set pieces ----------
const paint = (w, h, fn) => { const c = canvas(w, h), x = c.getContext('2d'); fn(x); return tex(c); };
export const peaks = (seed, n, snow) => paint(2048, 640, x => { // faceted snow peaks fading into the valley mist
  const R = rng(seed), P = []; for (let i = 0; i < n; i++) P.push([(i + 0.5 + (R() - 0.5) * 0.7) / n * 2048, 60 + R() * 210, 170 + R() * 210]); P.sort((a, b) => a[1] - b[1]);
  for (const [px, py, w0] of P) { const h = 640 - py, w = w0 * h / (470 - py), l = [], r = []; for (let k = 0; k <= 9; k++) { const u = k / 9; l.push([px - w * u * (0.92 + R() * 0.16) + (k % 2 ? 9 : -9) * (k > 0), py + h * u]); r.push([px + w * u * (0.92 + R() * 0.16) + (k % 2 ? 9 : -9) * (k > 0), py + h * u]); } const ridge = l.map((q, k) => [px + Math.sin(k * 1.7 + px) * 26 * (k / 9) - 18 * k / 9, q[1]]);
    const poly = (a, b, c) => { x.fillStyle = c; x.beginPath(); a.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); [...b].reverse().forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); };
    poly(l, ridge, '#a9a9bd'); poly(ridge, r, '#dcdbe2'); const cut = s => 3.0 + s; const cap = (a, b, col, o) => { const top = a.slice(0, 3), bt = b.slice(0, 3); x.fillStyle = col; x.beginPath(); top.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); for (let k = 0; k <= 6; k++) { const u = k / 6, e = top[2], f = bt[2]; x.lineTo(lerp(e[0], f[0], u), lerp(e[1], f[1], u) + (k % 2 ? 34 : k % 6 ? -22 : 0) * o); } [...bt].reverse().forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); }; if (snow) { cap(l, ridge, '#dfe6f6', snow); cap(ridge, r, '#ffffff', snow); } }
  const g = x.createLinearGradient(0, 330, 0, 640); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 330, 2048, 310); });
export const hills = seed => paint(2048, 640, x => { const R = rng(seed); for (const [b, a, c, tr] of [[120, 60, '#cfd3dc', 0], [230, 52, '#a9aebb', 1], [350, 46, '#858b99', 1]]) { const y = i => b + Math.sin(i / 210 + seed + b) * a + Math.sin(i / 83 + b) * a * 0.32; x.fillStyle = c; x.beginPath(); x.moveTo(0, 640); for (let i = 0; i <= 2048; i += 16) x.lineTo(i, y(i)); x.lineTo(2048, 640); x.fill(); if (tr) for (let i = 0; i < 2048; i += 9 + R() * 20) { const h = 22 + R() * 34, q = y(i); x.beginPath(); x.moveTo(i, q - h); x.lineTo(i - h * 0.26, q + 6); x.lineTo(i + h * 0.26, q + 6); x.fill(); } } });
export const cloudSea = seed => paint(2048, 512, x => { const R = rng(seed); for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) { const px = R() * 2300 - 120, py = 150 + r * 58 + Math.sin(px / 180 + r * 2) * 24, s = 46 + R() * 62; const g = x.createRadialGradient(px + s * 0.3, py - s * 0.45, s * 0.1, px, py, s); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, `rgba(${176 + r * 14},${182 + r * 14},${214 + r * 9},1)`); g.addColorStop(1, 'rgba(205,212,232,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } x.fillStyle = 'rgba(228,232,244,1)'; x.fillRect(0, 330, 2048, 182); });
export const pine = (seed, snow) => paint(300, 560, x => { const R = rng(seed); let g = x.createLinearGradient(136, 0, 166, 0); g.addColorStop(0, '#4a2f20'); g.addColorStop(1, '#8a5c3a'); x.fillStyle = g; x.fillRect(138, 440, 25, 120);
  for (let k = 5; k >= 0; k--) { const y0 = 14 + k * 74, y1 = y0 + 140, w = 40 + k * 20, n = 7; x.beginPath(); x.moveTo(150, y0); for (let i = 0; i <= n; i++) { const u = i / n, px = 150 + w - 2 * w * u, py = y1 - Math.sin(u * Math.PI) * -14; x.lineTo(px, py + (i % 2 ? -15 : 7 + R() * 7)); } x.closePath(); g = x.createLinearGradient(150 - w, y0, 150 + w, y1); g.addColorStop(0, '#12402f'); g.addColorStop(0.5, '#1f6440'); g.addColorStop(1, '#5fa552'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(4,24,26,0.35)'; x.beginPath(); x.ellipse(150 - w * 0.4, y1 - 8, w * 1.2, 30, 0, 0, 7); x.fill(); if (snow) { x.fillStyle = '#d7e4f6'; x.beginPath(); x.moveTo(150, y0 - 6); x.quadraticCurveTo(150 - w * 0.5, y0 + 72, 150 - w * 0.86, y1 - 16); x.quadraticCurveTo(150 - w * 0.35, y1 - 44, 150, y1 - 58); x.lineTo(150, y0); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(150, y0 - 6); x.quadraticCurveTo(150 + w * 0.5, y0 + 70, 150 + w * 0.95, y1 - 14); x.quadraticCurveTo(150 + w * 0.45, y1 - 40, 146, y1 - 52); x.fill(); } x.restore(); } });
export const roundTree = seed => paint(420, 520, x => { const R = rng(seed); x.fillStyle = '#6a4329'; x.beginPath(); x.moveTo(190, 520); x.lineTo(200, 300); x.lineTo(228, 300); x.lineTo(240, 520); x.fill(); for (const [c, dx, dy, n, s] of [['#1d5b34', -8, 14, 34, 46], ['#3c8f3f', 6, -4, 34, 38], ['#86c950', 26, -30, 24, 25], ['#c3e86a', 44, -48, 12, 15]]) { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 120; x.beginPath(); x.arc(210 + dx + Math.cos(a) * r * 1.05, 190 + dy + Math.sin(a) * r * 0.9, s * (0.7 + R() * 0.5), 0, 7); x.fill(); } } });
export const sign = () => paint(420, 420, x => { x.fillStyle = '#6d4729'; x.fillRect(188, 120, 30, 300); x.fillStyle = 'rgba(255,215,160,0.35)'; x.fillRect(208, 120, 9, 300); x.save(); x.translate(205, 130); x.rotate(-0.12); const g = x.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#d39a5e'); g.addColorStop(1, '#94602f'); x.fillStyle = g; x.beginPath(); x.moveTo(-180, -62); x.lineTo(120, -62); x.lineTo(188, 0); x.lineTo(120, 62); x.lineTo(-180, 62); x.closePath(); x.fill(); x.strokeStyle = 'rgba(80,46,20,0.7)'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#4a2915'; x.font = '84px Anton'; x.textAlign = 'center'; x.fillText('SUMMIT', -16, 33); x.restore(); });
export const flag = () => paint(300, 620, x => { const R = rng(8); for (let r = 0; r < 5; r++) for (let i = 0; i < 6 - r; i++) { const w = 44; x.fillStyle = `hsl(${20 + R() * 20},${8 + R() * 6}%,${46 + R() * 20 + i * 3}%)`; x.beginPath(); x.ellipse(150 + (i - (5 - r) / 2) * w, 600 - r * 34, 29, 21, (R() - 0.5) * 0.4, 0, 7); x.fill(); } x.strokeStyle = '#7a5232'; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(150, 470); x.lineTo(150, 30); x.stroke(); const g = x.createLinearGradient(150, 0, 290, 0); g.addColorStop(0, '#ffb63e'); g.addColorStop(1, '#ffe08a'); x.fillStyle = g; x.beginPath(); x.moveTo(156, 38); x.quadraticCurveTo(210, 20, 288, 60); x.quadraticCurveTo(250, 100, 280, 140); x.quadraticCurveTo(210, 116, 156, 148); x.fill(); });
export const snowRock = seed => { const base = rock(seed).image; return paint(200, 130, x => { x.filter = 'saturate(0.35) brightness(0.92)'; x.drawImage(base, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(200, 0); x.lineTo(200, 70); x.quadraticCurveTo(160, 46, 128, 68); x.quadraticCurveTo(96, 44, 66, 74); x.quadraticCurveTo(30, 60, 0, 92); x.fill(); }); };
