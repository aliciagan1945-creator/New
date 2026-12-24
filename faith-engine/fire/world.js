// Frozen forest at night. Everything on the ground is lit by one real point light (the campfire) plus moonlight,
// and every caster throws a perspective shadow away from the flame.
import * as THREE from 'three';
import { clamp, lerp, rng, canvas, tex } from '../tree/util.js';
import { K, CW, CH, GROUND, HIPX } from '../tree/chars.js';

export const FIRE = { x: 0, z: -0.3 };
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`;
const HGT = `float hgt(vec2 w){float m=smoothstep(2.1,5.2,length(vec2(w.x*.95,w.y)))*(1.-.75*smoothstep(-.5,2.,w.y));return m*(.32*sin(w.x*.8+1.)*cos(w.y*.55)+.17*sin(w.x*1.5+w.y*1.1)+.16)+.055*max(0.,-7.-w.y);}`;
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hgt = (x, z) => { const m = ss(2.1, 5.2, Math.hypot(x * 0.95, z)) * (1 - 0.75 * ss(-0.5, 2, z)); return m * (0.32 * Math.sin(x * 0.8 + 1) * Math.cos(z * 0.55) + 0.17 * Math.sin(x * 1.5 + z * 1.1) + 0.16) + 0.055 * Math.max(0, -7 - z); };
const V = (x = 1, y = 1, z = 1) => new THREE.Vector3(x, y, z);
export const U = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
// lighting shared by every material of one panel
export const makeLight = () => U({ uAmb: V(), uF: V(0, 0.9, FIRE.z), uFC: V(), uMoonC: V(), uMoon: V(-0.55, 0.8, 0.2), uFall: 0.32, uT: 0, uWind: 1, uHaze: V(), uMelt: 0, uMeltG: 0, uSnow: 1 });

// ---------- sky: stars, racing moon, aurora curtains, storm deck ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: U({ cTop: V(), cMid: V(), cHor: V(), cCloud: V(), cAu1: V(), cAu2: V(), uHor: 0.4, uAsp: 1, uT: 0, uTS: 0, uCloud: 0.5, uAur: 1, uStars: 1, uMoonP: new THREE.Vector2(0.2, 0.8), uMoonA: 1, uScale: 1, uGold: 0 }),
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,.999,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform vec3 cTop,cMid,cHor,cCloud,cAu1,cAu2;uniform float uHor,uAsp,uT,uTS,uCloud,uAur,uStars,uMoonA,uScale,uGold;uniform vec2 uMoonP;${NOISE}
    vec3 aur(vec2 p,float h){vec3 s=vec3(0.);for(int k=0;k<3;k++){float f=float(k);float x=p.x*(1.25+f*.35)+f*3.1;float base=.2+f*.12+.10*sin(x*2.1+uT*.32+f*2.)+.07*(vn(vec2(x*1.7+uT*.13,f*5.))-.5)*2.;
      float d=h-base;float ray=.38+.62*vn(vec2(x*17.+sin(uT*.4+x*3.)*1.1,uT*.35+f*7.));ray*=.55+.45*vn(vec2(x*44.,f*3.+uT*.6));
      float c=smoothstep(-.03,.02,d)*exp(-max(d,0.)*(3.6-f*.7))*ray*(.55+.45*sin(x*1.3+uT*.21+f));
      s+=mix(cAu1,cAu2,clamp(d*2.6+f*.16,0.,1.))*max(c,0.)*(1.-f*.2)*1.55;}return s;}
    void main(){
      float h=clamp((vUv.y-uHor)/(1.-uHor),0.,1.);vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y-uHor)*uScale;
      vec3 c=mix(cHor,cMid,smoothstep(0.,.42,h));c=mix(c,cTop,smoothstep(.28,1.,h));
      float th=uTS;vec2 sp=vec2((vUv.x-.5)*uAsp,vUv.y-uHor-.1)*uScale;sp=mat2(cos(th),-sin(th),sin(th),cos(th))*sp;
      for(int k=0;k<2;k++){float z=k==0?34.:62.;vec2 g=floor(sp*z);float r=h21(g+float(k)*11.);vec2 o=fract(sp*z)-.5-(vec2(h21(g+3.),h21(g+7.))-.5)*.6;float tw=.6+.4*sin(uT*3.+r*90.);c+=uStars*step(k==0?.9:.8,r)*smoothstep(k==0?.11:.13,0.,length(o))*tw*smoothstep(.02,.25,h)*(k==0?1.15:.65)*mix(vec3(.8,.9,1.),vec3(1.,.9,.75),h21(g+9.));}
      c+=aur(vec2((vUv.x-.5)*uAsp*1.25,0.)*uScale+vec2(uT*.01,0.),(vUv.y-uHor)*1.55*uScale)*uAur*(1.-uCloud*.8);
      vec2 s=vec2((uMoonP.x-.5)*uAsp,uMoonP.y-uHor)*uScale,d=p-s;float r=length(d),R=.05;
      c+=vec3(.62,.75,1.)*(exp(-r*5.)*.32+exp(-r*17.)*.42)*uMoonA;
      float disc=smoothstep(R,R-.004,r);float mar=smoothstep(.42,.7,fbm(d*34.+4.));vec3 mc=mix(vec3(.98,.985,.95),vec3(.74,.79,.86),mar*.75)*(.82+.18*smoothstep(R,-R,d.x-d.y));c=mix(c,mc,disc*uMoonA);
      vec2 q=vec2(p.x*2.+uT*.05,p.y*5.6);float n=fbm(q+fbm(q*.8+3.)*1.4);float cl=smoothstep(.62-.38*uCloud,.86-.3*uCloud,n)*uCloud*smoothstep(.0,.14,h);c=mix(c,cCloud*(.72+.6*n)+vec3(.3,.36,.5)*exp(-r*4.)*.35*uMoonA,cl*.92);
      c+=uGold*vec3(1.,.62,.2)*exp(-length(vec2((vUv.x-.5)*uAsp*uScale*.75,p.y*.55))*2.1)*.75;
      c+=(h21(gl_FragCoord.xy*.37+uT)-.5)*.014;gl_FragColor=vec4(c,1.);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
}

// ---------- shadow projection from the flame ----------
export const SH = { x0: -7, x1: 7, z0: -9, z1: 3.4 };
const f1 = v => v.toFixed(2);
const SHADOWPOS = `vec4 shadowClip(vec3 p){float w=uF.y-p.y;vec2 g=p.xz*uF.y-uF.xz*p.y;return vec4((g-w*vec2(${f1(SH.x0)},${f1(SH.z0)}))/vec2(${f1(SH.x1 - SH.x0)},${f1(SH.z1 - SH.z0)})*2.-w,0.,w);}`;

// ---------- snow field ----------
export function makeGround(L, shadowTex) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...L, ...U({ tS: shadowTex, uShadow: 1, uTrack: 0, uBlob: Array.from({ length: 8 }, () => V(0, 0, 0)), uHazeN: 13, uCoal: 0 }) },
    vertexShader: `varying vec3 vW;${HGT}void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;w.y=hgt(w.xz);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 vW;uniform sampler2D tS;uniform vec3 uAmb,uF,uFC,uMoonC,uMoon,uHaze,uBlob[8];uniform float uFall,uT,uShadow,uMelt,uMeltG,uTrack,uHazeN,uCoal;${NOISE}${HGT}
    float bump(vec2 w){float b=fbm(w*1.15)*.2+fbm(w*3.3+7.)*.03;return b;}
    float prints(vec2 w){float s=0.;for(int i=0;i<13;i++){float f=float(i);vec2 c=vec2(-2.6+f*.17,.42+.09*(mod(f,2.)*2.-1.)+.05*sin(f*1.7));vec2 d=(w-c)*vec2(8.5,17.);s=max(s,smoothstep(1.,.45,length(d)));}return s;}
    float sh(vec2 w){vec2 u=(w-vec2(${f1(SH.x0)},${f1(SH.z0)}))/vec2(${f1(SH.x1 - SH.x0)},${f1(SH.z1 - SH.z0)});if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(tS,u).r;}
    void main(){
      vec2 w=vW.xz;float dist=length(vW-cameraPosition),e=.03+dist*.0016;float tr=uTrack>.01?prints(w)*uTrack:0.;
      float b0=bump(w)-tr*.05,bx=bump(w+vec2(e,0.))-(uTrack>.01?prints(w+vec2(e,0.))*uTrack*.05:0.),bz=bump(w+vec2(0.,e))-(uTrack>.01?prints(w+vec2(0.,e))*uTrack*.05:0.);
      vec3 N=normalize(vec3(-(hgt(w+vec2(.2,0.))-hgt(w-vec2(.2,0.)))/.4-(bx-b0)/e*.8,1.,-(hgt(w+vec2(0.,.2))-hgt(w-vec2(0.,.2)))/.4-(bz-b0)/e*.8));
      vec2 fw=w-uF.xz;float fd=length(fw*vec2(1.,1.12)),n=fbm(w*2.1);
      vec3 snow=mix(vec3(.74,.83,.98),vec3(.95,.98,1.),clamp(.35+b0*3.2,0.,1.));
      float ml=smoothstep(uMelt+.12,uMelt-.16,fd+(n-.5)*.75)*step(.01,uMelt);
      float gr=smoothstep(uMeltG+.05,uMeltG-.5,fd+(n-.5)*.7)*step(.01,uMeltG)*smoothstep(.42,.72,fd);
      vec3 dirt=mix(vec3(.17,.115,.09),vec3(.36,.25,.17),fbm(w*4.3));vec3 grass=mix(vec3(.10,.26,.13),vec3(.34,.52,.2),smoothstep(.3,.7,fbm(w*vec2(3.2,4.4))));
      vec3 alb=mix(snow,mix(dirt,grass,gr),ml);float wet=ml*(1.-gr)*smoothstep(uMelt-.5,uMelt,fd);alb*=1.-.35*wet;
      vec3 Ld=uF-vW;float d=length(Ld);Ld/=d;float s=0.;for(int i=0;i<9;i++){float a=float(i)*2.399,r=(.006+.016*fd)*sqrt(float(i)+.4)*.6;s+=sh(w+vec2(cos(a),sin(a))*r);}s/=9.;
      float nl=clamp(dot(N,Ld)*1.15+.12,0.,1.3);
      vec3 lit=uAmb*(.62+.5*clamp(dot(N,normalize(uMoon)),0.,1.));
      lit+=uFC*nl/(1.+d*d*uFall)*(1.-s*uShadow);
      float ao=0.;for(int i=0;i<8;i++){vec3 q=uBlob[i];if(q.z>.001)ao=max(ao,exp(-dot((w-q.xy)*vec2(1.,2.6),(w-q.xy)*vec2(1.,2.6))/(q.z*q.z)));}
      vec3 c=alb*lit*(1.-ao*.5);
      vec2 g=floor(w*vec2(64.,26.));float k=h21(g);float spk=step(.99,k)*(1.-ml)*pow(.5+.5*sin(uT*2.2+k*400.+vW.x*3.),6.)*smoothstep(11.,3.,dist);c+=spk*(uFC*1.1/(1.+d*d*uFall)*(1.-s*uShadow)+uMoonC*.8);
      c+=uFC*wet*pow(clamp(dot(reflect(-normalize(cameraPosition-vW),N),Ld),0.,1.),14.)*.9;
      c=mix(c,vec3(.045,.03,.035),smoothstep(.44,.25,fd+(n-.5)*.16));c+=uCoal*vec3(1.,.32,.06)*exp(-fd*9.)*(.6+.6*n);
      c=mix(c,uHaze,1.-exp(-max(dist-8.,0.)/uHazeN));gl_FragColor=vec4(c,1.);}` });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(90, 60, 220, 170), m); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, -23); g.updateMatrixWorld(); g.frustumCulled = false; g.renderOrder = -50; return g;
}

// ---------- lit cutouts: puffy normals come from the silhouette itself, thick ink from a ring of alpha taps ----------
const RING = Array.from({ length: 14 }, (_, i) => `o=max(o,texture2D(map,vUv+vec2(${f1(Math.cos(i / 14 * 6.2832))},${f1(Math.sin(i / 14 * 6.2832))})*uInk).a);`).join('');
export function lit(L, w, h, map, o = {}) {
  const uniforms = { ...L, ...U({ map, map2: o.map2 || map, uInk: new THREE.Vector2((o.ink || 0) / w, (o.ink || 0) / h), uPuff: new THREE.Vector2((o.puff ?? 0.05) / w, (o.puff ?? 0.05) / h), uFlip: 1, uHz: 0, uOp: 1, uBoost: o.boost ?? 1, uSelf: o.self ?? 0, uRim: o.rim ?? 0.55, uSway: o.sway || 0 }) };
  const vs = body => `varying vec2 vUv;varying vec3 vW;uniform vec3 uF;uniform float uT,uWind,uSway;${SHADOWPOS}void main(){vUv=uv;vec3 q=position;q.x+=uSway*uWind*uv.y*uv.y*(.5+sin(uT*1.7+modelMatrix[3][0]*2.)*.5+.25*sin(uT*4.3+modelMatrix[3][2]));vec4 p=modelMatrix*vec4(q,1.);vW=p.xyz;${body}}`;
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, vertexShader: vs('gl_Position=projectionMatrix*viewMatrix*p;'),
    fragmentShader: `varying vec2 vUv;varying vec3 vW;uniform sampler2D map,map2;uniform vec3 uAmb,uF,uFC,uMoonC,uHaze;uniform vec2 uInk,uPuff;uniform float uFall,uFlip,uHz,uOp,uBoost,uSelf,uRim,uSnow;
    void main(){vec4 c=texture2D(map,vUv);${o.map2 ? 'c=mix(texture2D(map2,vUv),c,uSnow);' : ''}float o=c.a;${o.ink ? RING : ''}if(o<.01)discard;
      vec2 g=vec2(texture2D(map,vUv-vec2(uPuff.x,0.),3.5).a-texture2D(map,vUv+vec2(uPuff.x,0.),3.5).a,texture2D(map,vUv-vec2(0.,uPuff.y),3.5).a-texture2D(map,vUv+vec2(0.,uPuff.y),3.5).a);g.x*=uFlip;
      vec3 N=normalize(vec3(g*1.5,.62));vec3 Ld=uF-vW;float d=length(Ld);Ld/=d;float nl=clamp(dot(N,normalize(Ld+vec3(0.,0.,.42)))*.85+.22,0.,1.25);
      vec3 li=uAmb*(.8+.3*N.y)*uBoost+uFC*nl/(1.+d*d*uFall)+uMoonC*smoothstep(.3,.95,dot(N,normalize(vec3(-.75,.62,.1))))*uRim;
      vec3 k=c.rgb*mix(li,vec3(1.),uSelf);k=mix(k,uHaze,uHz);${o.ink ? 'vec3 ink=mix(vec3(.055,.045,.10),uHaze,uHz);k=mix(ink,k,smoothstep(.35,.95,c.a));' : ''}
      gl_FragColor=vec4(k,o*uOp);}` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.renderOrder = o.order ?? 0; mesh.frustumCulled = false;
  if (o.shadow) mesh.userData.shadow = new THREE.ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: vs('gl_Position=shadowClip(p.xyz);'), fragmentShader: `varying vec2 vUv;varying vec3 vW;uniform sampler2D map;uniform float uOp;void main(){gl_FragColor=vec4(vec3(1.),smoothstep(.4,.85,texture2D(map,vUv).a*uOp));}` });
  return mesh;
}
export function charPlane(L, order, ink = 0.03) { const c = canvas(CW, CH), t = tex(c), m = lit(L, CW / K, CH / K, t, { order, shadow: true, ink, puff: 0.075, boost: 1.12, rim: 0.5 }), g = new THREE.Group(); m.position.set((CW / 2 - HIPX) / K, (GROUND - CH / 2) / K, 0); g.add(m); return { c, x: c.getContext('2d'), t, m, g }; }

// ---------- the flame ----------
export function makeFire(order = 14) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: U({ uT: 0, uLean: 0, uGold: 0, uSeed: 0, uRag: 1, uA: 1, uTall: 1, uFoot: 0.045 }),
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uLean,uGold,uSeed,uRag,uA,uTall,uFoot;${NOISE}
    float flame(vec2 p,float t,float sd,float wd){float y=p.y;p.x-=uLean*y*y*1.3;p.x+=(fbm(vec2(p.x*1.5+sd,y*1.5*uTall-t*1.5))-.5)*1.05*smoothstep(0.,.75,y)*uRag;p.x+=.07*sin(y*7.*uTall-t*7.+sd)*y;
      float w=wd*(.46+.54*smoothstep(0.,.2,y))*pow(max(1.-y,0.),.72);float n=fbm(vec2(p.x*(2.5+.6*uTall)+sd,y*2.5*uTall-t*2.5));float d=1.-abs(p.x)/max(w,.001);return d+(n-.52)*(1.05+1.5*y)-y*.28-smoothstep(.5,1.,y+(n-.5)*.5)*1.9;}
    void main(){vec2 p=vec2((vUv.x-.5)*2.6,(vUv.y-uFoot*.5)/(1.-uFoot*.5));if(p.y<0.)discard;
      float f=flame(p,uT,uSeed,.72);f=max(f,flame((p-vec2(.36,0.))*vec2(1.7,1.65),uT*1.12,uSeed+5.,.6)-.12);f=max(f,flame((p+vec2(.38,0.))*vec2(1.75,1.5),uT*1.07,uSeed+9.,.6)-.12);
      float edge=smoothstep(.0,.09,f)*smoothstep(0.,uFoot,p.y-p.x*p.x*uFoot*2.2);
      float fine=fbm(vec2(p.x*5.2+uSeed,p.y*4.2*uTall-uT*3.4)+fbm(vec2(p.x*3.,p.y*3.*uTall-uT*2.))*1.2);float h=clamp(f*.86+(fine-.5)*.95-p.y*.2,0.,1.);
      vec3 a=mix(vec3(.86,.13,.05),vec3(1.,.40,.05),smoothstep(.03,.22,h));a=mix(a,vec3(1.,.70,.13),smoothstep(.2,.42,h));a=mix(a,vec3(1.,.90,.42),smoothstep(.40,.62,h));a=mix(a,vec3(1.,.985,.86),smoothstep(.62,.9,h));
      vec3 g=mix(vec3(1.,.52,.08),vec3(1.,.76,.2),smoothstep(.03,.25,h));g=mix(g,vec3(1.,.93,.55),smoothstep(.22,.5,h));g=mix(g,vec3(1.,1.,.93),smoothstep(.46,.78,h));
      vec3 c=mix(a,g,uGold);float halo=smoothstep(-.75,.05,f)*.22*(1.-edge)*smoothstep(1.,.7,p.y)*smoothstep(0.,.1,p.y);gl_FragColor=vec4(c*edge+vec3(1.,.42,.1)*halo,edge*.97)*uA;}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = order; return q;
}

// ---------- falling snow: real depth, streaks in the wind, melts on the warm dome ----------
export function makeSnow(n = 2600) {
  const R = rng(77), g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const a = new Float32Array(n * 4), b = new Float32Array(n); for (let i = 0; i < n; i++) { a.set([R(), R(), R(), R()], i * 4); b[i] = i / n; } g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 1)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: U({ uX: 0, uY: 0, uSp: new THREE.Vector2(0, -1), uAmt: 0.4, uDome: 0, uF: V(), uFC: V(), uCol: V(), uT: 0, uFall: 0.32 }),
    vertexShader: `attribute vec4 iA;attribute float iB;varying vec2 vU;varying vec3 vC;varying float vA;uniform vec2 uSp;uniform vec3 uF,uFC,uCol;uniform float uX,uY,uAmt,uDome,uT,uFall;
    void main(){float z=3.6-iA.z*10.5;float wd=5.5+max(0.,4.-z)*.5;float v=.7+.6*iA.w;vec3 p=vec3((fract(iA.x+uX*v/wd)-.5)*wd,fract(iA.y-uY*v/6.5)*6.5-.1,z);p.x+=.12*sin(uT*1.4+iA.w*40.);
      float d=length((p-vec3(uF.x,.2,uF.z))*vec3(1.,.92,.8));float k=uDome>.01?smoothstep(uDome-.25,uDome+.35,d):1.;float sz=(.014+.018*iA.w)*k*step(iB,uAmt);
      float sp=length(uSp);vec2 dr=uSp/max(sp,.001),nr=vec2(-dr.y,dr.x);float st=1.+sp*.42;vec3 q=p+vec3((position.x*nr+position.y*dr*st)*sz*2.,0.);if(z>1.6)q.xy=p.xy+(position.x*nr+position.y*dr*st)*sz*2.;
      vU=uv*2.-1.;vC=uCol+uFC*.75/(1.+d*d*uFall);vA=.85*smoothstep(-.1,.2,p.y)/(1.+sp*.05);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: `varying vec2 vU;varying vec3 vC;varying float vA;void main(){float r=dot(vU,vU);if(r>1.)discard;gl_FragColor=vec4(vC,vA*smoothstep(1.,.25,r));}` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 40; return q;
}
// ---------- blizzard veil with a warm hole round the fire ----------
export function makeVeil() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: U({ uT: 0, uStorm: 0, uAsp: 1, uCol: V(), uMist: 0, uHole: new THREE.Vector3(0.5, 0.3, 0) }), vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uStorm,uAsp,uMist;uniform vec3 uCol,uHole;${NOISE}void main(){vec2 p=vec2(vUv.x*uAsp,vUv.y);float a=fbm(vec2(p.x*1.4-uT*2.4,p.y*3.8+p.x*.7+uT*.5)),b=vn(vec2(p.x*2.6-uT*6.8,p.y*40.+p.x*9.));float al=(smoothstep(.34,.76,a)*.68+smoothstep(.7,.98,b)*.3)*uStorm;al=max(al,uMist*smoothstep(.55,.15,abs(vUv.y-.42)*2.2)*smoothstep(.3,.75,fbm(vec2(p.x*1.6-uT*.12,p.y*5.))));vec2 h=(vUv-uHole.xy)*vec2(uAsp,1.);if(uHole.z>.01)al*=smoothstep(uHole.z*.75,uHole.z*1.25,length(h*vec2(1.,.92)));gl_FragColor=vec4(uCol*(.8+.4*a),clamp(al,0.,.86));}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 60; return q;
}

// ---------- spring under the snow ----------
export function makeGrass(L, n = 15000, front = 0) {
  const R = rng(17), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.7, 0.5, 0, 0.7, 0.5, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const a = [], b = []; for (let i = 0; i < n; i++) { const z = i % 5 < 2 ? 1.0 + R() * 8.5 : 2.6 - Math.pow(R(), 1.6) * 10, w = 2.7 + Math.max(0, 6 - z) * 0.4, x = (R() - 0.5) * 2 * w; if ((z > 0.12) !== !!front) { R(); R(); R(); R(); continue; } a.push(x, z, 0.08 + R() ** 2 * 0.17, R()); b.push((R() - 0.5) * 0.9, 0.01 + R() * 0.012); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(b), 2)); g.instanceCount = b.length / 2;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: L, vertexShader: `attribute vec4 iA;attribute vec2 iB;uniform float uT,uMeltG,uFall;uniform vec3 uF,uFC,uAmb;varying float vY,vR,vD;varying vec3 vL;${HGT}void main(){float d=length((iA.xy-uF.xz)*vec2(1.,1.12))+iA.w*.5;float k=clamp((uMeltG-d)/.7,0.,1.)*smoothstep(.5,.85,d);k*=1.+.6*sin(k*3.14159);float y=position.y,h=iA.z*k;float bend=iB.x*.5+sin(uT*2.2+iA.x*1.7+iA.y)*.2+.08;vec3 p=vec3(iA.x+position.x*iB.y*(.4+.6*min(k,1.))+bend*y*y*h,y*h+hgt(iA.xy),iA.y);if(k<.01)p=vec3(0.,-9.,0.);vY=y;vR=iA.w;vec3 l=uF-p;float r2=dot(l,l);vL=uAmb+uFC*(.35+.65*y)/(1.+r2*uFall);vec4 mv=viewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`, fragmentShader: `varying float vY,vR,vD;varying vec3 vL;uniform vec3 uHaze;void main(){vec3 c=mix(vec3(.07,.24,.13),vec3(.56,.78,.3),vY*(.5+.5*vR));gl_FragColor=vec4(mix(c*vL,uHaze,1.-exp(-max(vD-8.,0.)/16.)),1.);}` }));
  m.frustumCulled = false; m.renderOrder = front ? 30 : -10; return m;
}
export function makeBells(L, n = 190, front = 0) { // little winter flowers: snowdrops, blue bells, gold crocus
  const R = rng(55), c = canvas(384, 128), x = c.getContext('2d');
  ['#ffffff', '#86b6ff', '#ffcf3f'].forEach((p, i) => { x.save(); x.translate(64 + i * 128, 0); x.strokeStyle = '#4b9a3f'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 126); x.quadraticCurveTo(-6, 70, i === 2 ? 0 : 14, i === 2 ? 70 : 26); x.stroke(); x.fillStyle = '#4b9a3f'; x.beginPath(); x.ellipse(-16, 100, 20, 6, 0.6, 0, 7); x.fill(); x.fillStyle = p; if (i === 2) for (const a of [-0.45, 0.45, 0]) { x.save(); x.translate(0, 74); x.rotate(a); x.fillStyle = a ? '#f0a521' : p; x.beginPath(); x.ellipse(0, -28, 14, 32, 0, 0, 7); x.fill(); x.restore(); } else for (const [bx, by] of [[14, 32], [-14, 62], [20, 74]]) { x.beginPath(); x.moveTo(bx - 15, by + 22); x.quadraticCurveTo(bx - 13, by - 8, bx, by - 8); x.quadraticCurveTo(bx + 13, by - 8, bx + 15, by + 22); x.lineTo(bx + 5, by + 15); x.lineTo(bx, by + 23); x.lineTo(bx - 6, by + 15); x.fill(); } x.restore(); });
  const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
  const a = []; for (let i = 0; i < n; i++) { const z = i % 2 ? 0.7 + R() * 3.5 : 0.1 - Math.pow(R(), 1.4) * 6, x0 = (R() - 0.5) * 2 * (2.3 + Math.max(0, 4 - z) * 0.3), s = 0.17 + R() * 0.11, k = Math.floor(R() * 3) + R() * 0.99; if ((z > 0.12) !== !!front) continue; a.push(x0, z, s, k); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = a.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ alphaToCoverage: true, side: THREE.DoubleSide, uniforms: { ...L, map: { value: tex(c) } }, vertexShader: `attribute vec4 iA;varying vec2 vU;varying vec3 vL;uniform float uT,uMeltG,uFall;uniform vec3 uF,uFC,uAmb;${HGT}void main(){float d=length((iA.xy-uF.xz)*vec2(1.,1.12))+fract(iA.w)*.6+.3;float k=clamp((uMeltG-d)/.6,0.,1.)*step(.75,d);k*=1.+.8*sin(k*3.14159);vU=vec2((uv.x+floor(iA.w))/3.,uv.y);vec3 p=vec3(iA.x+position.x*iA.z*k+uv.y*uv.y*.04*sin(uT*2.+iA.x*3.),uv.y*iA.z*k+hgt(iA.xy),iA.y);if(k<.01)p.y=-9.;vec3 l=uF-p;vL=uAmb*1.1+uFC*.95/(1.+dot(l,l)*uFall);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 vU;varying vec3 vL;uniform sampler2D map;void main(){vec4 c=texture2D(map,vU);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*vL,smoothstep(.4,.7,c.a));}` }));
  m.frustumCulled = false; m.renderOrder = front ? 31 : -9; return m;
}

// ---------- painted set pieces ----------
const paint = (w, h, fn) => { const c = canvas(w, h); fn(c.getContext('2d')); return tex(c); };
export function pine(seed, snow) { // boughs from the bottom up, each one carrying its own load of snow
  return paint(520, 860, x => { const R = rng(seed), tiers = 10; const g0 = x.createLinearGradient(235, 0, 285, 0); g0.addColorStop(0, '#3a2a24'); g0.addColorStop(1, '#6a4c38'); x.fillStyle = g0; x.fillRect(241, 640, 38, 215);
    for (let i = 0; i < tiers; i++) { const u = i / (tiers - 1), yb = lerp(770, 175, u), yt = yb - lerp(230, 165, u), w = lerp(245, 62, Math.pow(u, 0.92)) * (0.93 + R() * 0.14), n = Math.round(lerp(11, 5, u)), tips = []; for (let k = 0; k <= n; k++) { const v = k / n * 2 - 1; tips.push([260 + v * w, yb + (1 - v * v) * 30 - Math.abs(v) * 14 + (R() - 0.5) * 20]); }
      const shape = () => { x.beginPath(); x.moveTo(260, yt); x.quadraticCurveTo(260 - w * 0.3, yb - 95, tips[0][0], tips[0][1]); for (let k = 0; k < n; k++) { const a = tips[k], b = tips[k + 1]; x.lineTo((a[0] + b[0]) / 2 + (R() - 0.5) * 6, Math.min(a[1], b[1]) - 26 - 12 * Math.sin(k * 2.1)); x.lineTo(b[0], b[1]); } x.quadraticCurveTo(260 + w * 0.3, yb - 95, 260, yt); x.closePath(); };
      shape(); const g = x.createLinearGradient(0, yt, 0, yb + 25); g.addColorStop(0, '#1c4a45'); g.addColorStop(0.6, '#2c6a55'); g.addColorStop(1, '#4b8f63'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(10,34,40,0.45)'; x.lineWidth = 4; for (let k = 0; k <= n; k++) { x.beginPath(); x.moveTo(260 + (tips[k][0] - 260) * 0.15, yt + 50); x.quadraticCurveTo(260 + (tips[k][0] - 260) * 0.6, yb - 55, tips[k][0], tips[k][1]); x.stroke(); } x.restore();
      if (snow) { const cap = (dy, col) => { const m = Math.max(4, n - 2), yb2 = yb - 44 + dy, W2 = w * 0.9; x.beginPath(); x.moveTo(260, yt - 4 + dy); x.quadraticCurveTo(260 - w * 0.3, yb - 105 + dy, 260 - W2, yb2 - 8); for (let k = 0; k < m; k++) { const a = -W2 + k / m * 2 * W2, b = -W2 + (k + 1) / m * 2 * W2, c0 = (a + b) / 2, v = c0 / W2, sag = 24 + 16 * Math.abs(Math.sin(k * 2.7 + i * 1.9)); x.quadraticCurveTo(260 + c0, yb2 + (1 - v * v) * 22 + sag, 260 + b, yb2 + (1 - (b / W2) ** 2) * 22 - 8); } x.quadraticCurveTo(260 + w * 0.3, yb - 105 + dy, 260, yt - 4 + dy); x.fillStyle = col; x.fill(); }; cap(11, '#8fa9d4'); cap(0, '#f4f8ff'); x.fillStyle = 'rgba(160,184,222,0.55)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(260 + (R() - 0.5) * w * 1.1, lerp(yt + 80, yb - 62, R()), 16 + R() * 16, 5, 0, 0, 7); x.fill(); } } }
    if (snow) { x.fillStyle = '#f6faff'; x.beginPath(); x.moveTo(260, 2); x.quadraticCurveTo(238, 44, 226, 74); x.quadraticCurveTo(260, 60, 294, 74); x.quadraticCurveTo(282, 44, 260, 2); x.fill(); } });
}
export const ridge = seed => paint(2048, 420, x => { const R = rng(seed), P = []; for (let i = 0; i <= 26; i++) P.push([i * 79, i % 2 ? 60 + R() * 130 : 210 + R() * 90]); x.fillStyle = '#8593ad'; x.beginPath(); x.moveTo(0, 420); P.forEach(p => x.lineTo(...p)); x.lineTo(2048, 420); x.fill(); for (let i = 1; i < 26; i += 2) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]]; x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(...b); x.lineTo(...a); x.lineTo(lerp(a[0], b[0], 0.35), lerp(a[1], b[1], 0.35) + 60); x.lineTo(lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6) + 32); x.lineTo(b[0] - 8, b[1] + 105); x.lineTo(b[0] + 9, b[1] + 62); x.closePath(); x.fill(); x.fillStyle = '#566483'; x.beginPath(); x.moveTo(...b); x.lineTo(...c); x.lineTo(c[0], 420); x.lineTo(b[0] + 14, 420); x.lineTo(b[0] + 9, b[1] + 62); x.closePath(); x.fill(); } });
export const treeline = seed => paint(2048, 300, x => { const R = rng(seed); x.fillStyle = '#ffffff'; x.fillRect(0, 262, 2048, 40); for (let i = -20; i < 2070; i += 17 + R() * 20) { const h = 105 + R() * 150, w = h * 0.2; for (let k = 0; k < 5; k++) { const y = 288 - h * k / 5.6, q = w * (1 - k / 6); x.beginPath(); x.moveTo(i, y - h * 0.34); x.lineTo(i - q, y); x.lineTo(i + q, y); x.fill(); } } });
export const drift = seed => paint(900, 220, x => { const R = rng(seed); const g = x.createLinearGradient(0, 30, 0, 220); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(226,236,252,0.95)'); g.addColorStop(1, 'rgba(200,216,242,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(8, 214); x.bezierCurveTo(150, 190, 210, 60 + R() * 40, 370, 52); x.bezierCurveTo(520, 46, 560, 110 + R() * 30, 660, 128); x.bezierCurveTo(760, 146, 800, 200, 892, 214); x.closePath(); x.fill(); });
export const stump = () => paint(420, 420, x => { const g = x.createLinearGradient(80, 0, 330, 0); g.addColorStop(0, '#4c3327'); g.addColorStop(0.6, '#8b6244'); g.addColorStop(1, '#6c4a34'); x.fillStyle = g; x.beginPath(); x.moveTo(108, 236); x.lineTo(84, 400); x.quadraticCurveTo(200, 424, 330, 400); x.lineTo(304, 236); x.fill(); x.strokeStyle = 'rgba(40,24,18,0.6)'; x.lineWidth = 6; for (const k of [140, 178, 226, 268]) { x.beginPath(); x.moveTo(k, 262); x.quadraticCurveTo(k - 9, 330, k - 5, 396); x.stroke(); } x.fillStyle = '#e2bd8a'; x.beginPath(); x.ellipse(206, 236, 99, 31, 0, 0, 7); x.fill(); x.strokeStyle = '#a97e52'; x.lineWidth = 4; for (const k of [0.75, 0.48, 0.22]) { x.beginPath(); x.ellipse(206, 236, 99 * k, 31 * k, 0, 0, 7); x.stroke(); } x.save(); x.translate(214, 232); x.rotate(0.62); x.strokeStyle = '#231a22'; x.lineCap = 'round'; x.lineWidth = 30; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -218); x.stroke(); x.strokeStyle = '#c78d52'; x.lineWidth = 18; x.stroke(); x.restore(); x.save(); x.translate(212, 226); x.rotate(0.62); x.fillStyle = '#a9b8cb'; x.strokeStyle = '#231a22'; x.lineWidth = 8; x.beginPath(); x.moveTo(-22, -34); x.lineTo(18, -34); x.lineTo(18, 4); x.lineTo(-14, 6); x.quadraticCurveTo(-66, 20, -62, -52); x.quadraticCurveTo(-40, -32, -22, -34); x.fill(); x.stroke(); x.restore(); x.fillStyle = '#f7fbff'; x.beginPath(); x.ellipse(150, 222, 42, 14, -0.1, 0, 7); x.fill(); });
export const seat = () => paint(560, 260, x => { const g = x.createLinearGradient(0, 40, 0, 230); g.addColorStop(0, '#a67a52'); g.addColorStop(0.5, '#7b5539'); g.addColorStop(1, '#46302a'); x.fillStyle = g; x.beginPath(); x.roundRect(20, 60, 500, 176, 70); x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(48,30,24,0.6)'; x.lineWidth = 6; const R = rng(8); for (let i = 0; i < 13; i++) { const y = 80 + R() * 140, a = R() * 380; x.beginPath(); x.moveTo(30 + a, y); x.quadraticCurveTo(80 + a, y - 9, 130 + a, y + 2); x.stroke(); } x.restore(); x.fillStyle = '#e4c190'; x.beginPath(); x.ellipse(474, 148, 50, 88, 0, 0, 7); x.fill(); x.strokeStyle = '#ab8054'; x.lineWidth = 6; for (const k of [0.72, 0.42, 0.14]) { x.beginPath(); x.ellipse(474, 148, 50 * k, 88 * k, 0, 0, 7); x.stroke(); } });
export const rocks = back => paint(900, 260, x => { const R = rng(back ? 3 : 4), n = back ? 7 : 8; for (let i = 0; i < n; i++) { const a = back ? Math.PI + (i + 0.5) / n * Math.PI : (i + 0.5) / n * Math.PI, cx = 450 + Math.cos(a) * 325, cy = 140 + Math.sin(a) * (back ? 46 : 62), w = 56 + R() * 18, h = 40 + R() * 14; x.fillStyle = '#1b1524'; x.beginPath(); x.ellipse(cx, cy, w + 9, h + 9, 0, 0, 7); x.fill(); const g = x.createLinearGradient(0, cy - h, 0, cy + h); g.addColorStop(0, '#b0a7ad'); g.addColorStop(1, '#5a5262'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, w, h, (R() - 0.5) * 0.3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.ellipse(cx - w * 0.2, cy - h * 0.45, w * 0.45, h * 0.22, -0.1, 0, 7); x.fill(); } });
