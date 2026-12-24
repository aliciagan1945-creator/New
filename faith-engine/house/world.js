// Two coasts and one storm. Real 3D sea, sand, rock and houses made of separate planks, all under one sun with a real shadow map.
import * as THREE from 'three';
import { clamp, lerp, rng, canvas, tex, rgb } from '../tree/util.js';
import { K, CW, CH, GROUND, HIPX } from '../tree/chars.js';

const V = (x = 1, y = 1, z = 1) => new THREE.Vector3(x, y, z), f1 = v => v.toFixed(3);
export const U = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec2 vor(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(h21(n+g),h21(n+g+37.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}`;
// shared by every material of one place
export const makeLight = () => U({ uSun: V(0, 1, 0), uSunC: V(), uAmb: V(), uHaze: V(), uHazeN: 30, uT: 0, uFl: 0, uWind: 0.4, tSh: null, uShM: new THREE.Matrix4(), uLev: -0.4, uAmp: 0.1, uBore: V(9, 0, 0.5), uCalm: 0 });
const LIT = `uniform vec3 uSun,uSunC,uAmb,uHaze;uniform float uHazeN,uT,uFl;uniform sampler2D tSh;uniform mat4 uShM;
float shad(vec3 w,float b){vec3 c=(uShM*vec4(w,1.)).xyz*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99)return 1.;float s=0.;for(int i=0;i<9;i++){float a=float(i)*2.4;s+=step(c.z-b,texture2D(tSh,c.xy+vec2(cos(a),sin(a))*sqrt(float(i)+.3)*.0011).r);}return s/9.;}
vec3 fog(vec3 c,float d){return mix(c,uHaze,1.-exp(-max(d-9.,0.)/uHazeN));}`;

// ---------- the shape of the shore ----------
const sp = x => 0.5 * (x + Math.sqrt(x * x + 0.1)), ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const gnd = (x, z) => Math.max(-3, -0.17 * sp(-2.5 - z + 0.25 * Math.sin(x * 0.9)) - 0.06 * sp(z - 1.0) + 0.03 * Math.sin(x * 1.7 + z * 1.3) + 0.55 * ss(2.6, 6, Math.abs(x)) * ss(-8, -4, z)) + 0.03;
const GND = `float sp(float x){return .5*(x+sqrt(x*x+.1));}float gnd(vec2 w){return max(-3.,-.17*sp(-2.5-w.y+.25*sin(w.x*.9))-.06*sp(w.y-1.)+.03*sin(w.x*1.7+w.y*1.3)+.55*smoothstep(2.6,6.,abs(w.x))*smoothstep(-8.,-4.,w.y))+.03;}`;
export const CLIFF = { x: 0, z: -1.55, rx: 2.42, rz: 2.4 };
const CGND = `float rockd(vec2 w){vec2 q=abs((w-vec2(${f1(CLIFF.x)},${f1(CLIFF.z)}))/vec2(${f1(CLIFF.rx)},${f1(CLIFF.rz)}));q*=q;return sqrt(sqrt(dot(q,q)))-1.;}float gnd(vec2 w){return -9.;}`;
export const sea = (x, z, t) => 0.5 * Math.sin(z * 1.15 - t * 1.9 + 0.7 * Math.sin(x * 0.35 + 1)) + 0.28 * Math.sin(z * 2.1 + x * 0.7 - t * 2.6) + 0.16 * Math.sin(z * 3.7 - x * 1.3 - t * 3.3 + 2) + 0.1 * Math.sin(x * 4.1 + z * 5.2 - t * 4.1);
const SEA = `uniform float uLev,uAmp,uCalm;uniform vec3 uBore;
float sea(vec2 p){float t=uT;return .5*sin(p.y*1.15-t*1.9+.7*sin(p.x*.35+1.))+.28*sin(p.y*2.1+p.x*.7-t*2.6)+.16*sin(p.y*3.7-p.x*1.3-t*3.3+2.)+.10*sin(p.x*4.1+p.y*5.2-t*4.1);}
float bfront(vec2 p){return uBore.x+.28*sin(p.x*1.3)+.1*sin(p.x*3.1+uT);}
float hgt(vec2 p){float g=gnd(p),a=clamp((uLev-g)/.9+.14,0.,1.)*(p.y>-9.?mix(1.,.45,smoothstep(-3.5,.2,p.y)):1.),s=sea(p);s+=.45*s*abs(s);float d=p.y-bfront(p);float b=uBore.y*(d>0.?exp(-d*d/(.16*uBore.z)):exp(-d*d/(2.6*uBore.z)));return uLev+uAmp*a*s*(1.+max(0.,-p.y-8.)*.06)+b;}`;
// rows bunch up near the camera, columns fan out with the view
function fan(nx, z0, z1, nz, pw = 2.4) { const p = [], id = []; for (let j = 0; j <= nz; j++) { const z = z0 + (z1 - z0) * (1 - Math.pow(1 - j / nz, pw)); for (let i = 0; i <= nx; i++) p.push((i / nx * 2 - 1) * (4.6 + (z0 - z) * 0.36), 0, z); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); return g; }

// ---------- sky ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U({ cTop: V(), cMid: V(), cHor: V(), cCl: V(), cCs: V(), uHor: 0.4, uAsp: 1, uT: 0, uDr: 0, uCloud: 0.4, uSunP: new THREE.Vector2(0.3, 0.8), uSunA: 1, uFl: 0, uFlX: 0.5, uOpen: 0, uBow: 0, uZoom: 1 }),
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,.999,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform vec3 cTop,cMid,cHor,cCl,cCs;uniform float uHor,uAsp,uT,uDr,uCloud,uSunA,uFl,uFlX,uOpen,uBow,uZoom;uniform vec2 uSunP;${NOISE}
    float dn(vec2 q){return fbm(q+fbm(q*.7+3.)*.9);}
    void main(){vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y-uHor)*uZoom;float h=max(p.y,0.);vec3 c=mix(cHor,cMid,smoothstep(0.,.26,h));c=mix(c,cTop,smoothstep(.16,.85,h));
      vec2 s=vec2((uSunP.x-.5)*uAsp,uSunP.y-uHor)*uZoom,d=p-s;float r=length(d);
      c+=vec3(1.,.86,.55)*(exp(-r*5.)*.42+exp(-r*16.)*.5)*uSunA;c=mix(c,vec3(1.,.985,.88),smoothstep(.058,.05,r)*uSunA);
      vec2 q=vec2(p.x/(h+.2)*.85+uDr,1./(h+.2)*.62+uDr*.25);float hole=uOpen>.001?smoothstep(uOpen*.5,uOpen*1.25,r+(fbm(p*7.+uT*.1)-.5)*.32):1.;
      float th=mix(.74,.27,uCloud),n=dn(q),cv=smoothstep(th,th+.13,n)*hole*smoothstep(.0,.05,h);vec2 l=normalize(s-p+vec2(0.,.12))*.13;float n2=dn(q+vec2(l.x,-l.y));
      float lt=clamp(.52+(n-n2)*3.4,0.,1.)*(1.-.45*smoothstep(th+.12,th+.42,n));vec3 k=mix(cCs,cCl,smoothstep(.12,.88,lt));k+=vec3(1.,.8,.45)*exp(-r*4.5)*.5*uSunA+vec3(1.,.72,.3)*uOpen*.55*exp(-abs(r-uOpen*.85)*6.);
      k+=vec3(.62,.72,1.)*uFl*(.35+1.1*exp(-pow((vUv.x-uFlX)*3.2,2.)))*(.4+.8*n);c=mix(c,k,cv*.96);c+=vec3(.35,.45,.7)*uFl*.35;
      if(uBow>.001){float a=length((p-vec2(.02,-.16))*vec2(1.,1.))-.47;float w=.052;vec3 b=.5+.5*cos(6.2832*(clamp((a+w)/(2.*w),0.,1.)*.82+vec3(.62,.29,-.04)));c=mix(c,c*.6+b*.72,smoothstep(w,w*.6,abs(a))*uBow*.62*smoothstep(0.,.1,h));}
      c+=(h21(gl_FragCoord.xy*.37+uT)-.5)*.014;gl_FragColor=vec4(c,1.);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
}

// ---------- sand ----------
export function makeSand(L) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...L, ...U({ uWet: 0.12, uBlob: Array.from({ length: 6 }, () => V(0, 0, 0)) }) }, vertexShader: `varying vec3 vW;${GND}void main(){vec3 w=position;w.y=gnd(w.xz);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 vW;uniform float uLev,uWet;uniform vec3 uBlob[6];${LIT}${NOISE}${GND}
    float bmp(vec2 w){return .035*sin(w.y*9.+2.*fbm(w*1.6)*3.+w.x*.8)*smoothstep(.3,.7,fbm(w*.8))+.11*fbm(w*2.6);}
    void main(){vec2 w=vW.xz;float e=.03,g=gnd(w),b=bmp(w);vec3 N=normalize(vec3(-(gnd(w+vec2(.1,0.))-g)/.1-(bmp(w+vec2(e,0.))-b)/e*.7,1.,-(gnd(w+vec2(0.,.1))-g)/.1-(bmp(w+vec2(0.,e))-b)/e*.7));
      float wet=smoothstep(uWet+.05,uWet-.03,g+.05*fbm(w*2.4));vec3 a=mix(vec3(.97,.83,.60),vec3(1.,.91,.71),fbm(w*1.3));a*=.94+.12*h21(floor(w*vec2(90.,60.)));a=mix(a,vec3(.66,.49,.33),wet*.85);
      float s=shad(vW+vec3(0.,.02,0.),.004);float nl=clamp(dot(N,uSun),0.,1.);vec3 c=a*(uAmb*(.75+.25*N.y)+uSunC*nl*s+vec3(.5,.6,.9)*uFl);
      for(int i=0;i<6;i++){vec3 q=uBlob[i];if(q.z>.001){vec2 d=(w-q.xy)*vec2(1.,2.4);c*=1.-.42*exp(-dot(d,d)/(q.z*q.z));}}
      vec3 vd=normalize(cameraPosition-vW);c+=uSunC*wet*pow(clamp(dot(reflect(-vd,N),uSun),0.,1.),24.)*.7+uHaze*wet*.16;
      if(uLev>g){vec2 v=vor(w*2.6+vec2(uT*.4,sin(uT*.7)*.3));c+=uSunC*pow(clamp(v.x,0.,1.),3.)*.5*exp(-(uLev-g)*2.);}
      gl_FragColor=vec4(fog(c,length(cameraPosition-vW)),1.);}` });
  const g = new THREE.Mesh(fan(110, 6, -16, 150, 1.3), m); g.frustumCulled = false; return g;
}

// ---------- sea: transparent in the shallows, foam where it meets anything ----------
export function makeSea(L, cliff = false) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { ...L, ...U({ cDeep: V(), cShal: V(), cRef: V(), uHouse: new THREE.Vector4(0, -1.6, 0, 0) }) }, vertexShader: `varying vec3 vW;uniform float uT;${cliff ? CGND : GND}${SEA}void main(){vec3 w=position;w.y=hgt(w.xz);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 vW;uniform vec3 cDeep,cShal,cRef;uniform vec4 uHouse;${LIT}${NOISE}${cliff ? CGND : GND}${SEA}
    void main(){vec2 w=vW.xz;float D=length(cameraPosition-vW),e=.04+D*.006;float dp=vW.y-gnd(w);if(dp<.004)discard;
      float h0=hgt(w),r0=vn(w*vec2(3.,5.)+vec2(uT*.5,-uT*1.1)),r1=vn(w*vec2(7.,11.)+vec2(-uT*.8,-uT*1.6));float k=.11*(1.+uAmp*1.5)/(1.+D*.05);
      vec3 N=normalize(vec3(-(hgt(w+vec2(e,0.))-h0)/e-(vn(w*vec2(3.,5.)+vec2(uT*.5+.2,-uT*1.1))-r0)*k*7.-(vn(w*vec2(7.,11.)+vec2(-uT*.8+.2,-uT*1.6))-r1)*k*5.,1.,-(hgt(w+vec2(0.,e))-h0)/e-(vn(w*vec2(3.,5.)+vec2(uT*.5,-uT*1.1+.2))-r0)*k*9.));
      vec3 vd=normalize(cameraPosition-vW);float fr=pow(1.-clamp(dot(N,vd),0.,1.),3.);float cr=(h0-uLev)/max(uAmp,.05);
      vec3 c=mix(cShal,cDeep,1.-exp(-dp*1.25));c=mix(c,cShal*1.12,clamp(cr*.55,0.,.6)*smoothstep(.2,1.,dp));
      float sh=dp<1.5?mix(1.,shad(vW,.006),.6):1.;c*=(uAmb*.72+uSunC*(.35+.5*clamp(dot(N,uSun),0.,1.))*sh+vec3(.5,.6,.9)*uFl);c=mix(c,cRef,fr*.62);
      c+=uSunC*pow(clamp(dot(reflect(-vd,N),uSun),0.,1.),50.)*.9*sh;float gl=0.;
      // cartoon foam: a net of cells that thickens at the shore, on crests, behind the surge, round posts and rock
      vec2 v=vor(w*vec2(2.3,3.4)+vec2(.25*sin(uT*.6),-uT*.55)+.5*fbm(w*1.4+uT*.2));float net=smoothstep(.17,.03,v.y-v.x);
      float shore=smoothstep(.17,.0,dp+(fbm(w*2.2+uT*.25)-.5)*.13),band=smoothstep(.05,.0,abs(dp-.2-.05*sin(uT*1.6+w.x))-.02)*.75;
      float bd=w.y-bfront(w);float bf=uBore.y>.02?smoothstep(.02,.16,uBore.y)*(smoothstep(-1.7,-.05,bd)*smoothstep(.34,.12,bd)):0.;
      float crest=smoothstep(.98,1.12,cr+(fbm(w*2.6+uT*.3)-.5)*1.5)*smoothstep(.06,.3,uAmp)*(1.-.8*smoothstep(-1.2,.3,w.y));
      vec2 hq=(w-uHouse.xy);hq=mat2(cos(uHouse.w),-sin(uHouse.w),sin(uHouse.w),cos(uHouse.w))*hq;float hd=length(max(abs(hq)-vec2(1.02,.72),0.));float hf=uHouse.z*smoothstep(.34,.02,hd+(fbm(w*4.+uT)-.5)*.3);
      float rk=0.;${cliff ? 'float rd=rockd(w);if(rd<-.04)discard;rk=smoothstep(.17+.16*uAmp,.0,rd+(fbm(w*3.+vec2(uT*.4,-uT*.3))-.5)*.22);' : ''}
      float f=max(max(shore,max(bf*(.45+.55*smoothstep(.35,.6,fbm(w*3.4-vec2(0.,uT*2.)))),hf)),max(crest,rk));float pat=smoothstep(.42,.62,fbm(w*.9+uT*.12));f=max(f,net*pat*max(band*.8,max(.30*smoothstep(1.2,.15,dp),max(crest,.5*bf))));f=max(f,net*pat*.45*smoothstep(.2,.45,uAmp)*smoothstep(.35,.6,fbm(w*.7+uT*.1)));f=clamp(f,0.,1.);
      vec3 fc=(uAmb*.85+uSunC*.75*sh+vec3(.6,.7,1.)*uFl)*vec3(1.,1.,1.)*1.02;c=mix(c,fc,f*.94);float al=max(clamp(.30+dp*1.7,0.,.96),f*.96);${cliff ? 'al=max(al,.97);' : ''}
      gl_FragColor=vec4(fog(c,D),al);}` });
  const g = new THREE.Mesh(fan(150, cliff ? 9 : 6, -110, 230, 3.4), m); g.frustumCulled = false; g.renderOrder = 10; return g;
}

// ---------- the rock ----------
export function makeRock(L) {
  const n = 220, rows = 60, p = [], q = [], id = [], R = (t, y) => { const c = Math.cos(t), s = Math.sin(t), r = 1 / Math.pow(c ** 4 + s ** 4, 0.25), led = 0.09 * Math.sin(y * 5.3 + 2 * Math.sin(t * 3)) + 0.07 * Math.sin(t * 13 + y * 2.1) + 0.05 * Math.sin(t * 29 - y * 4.7); const o = 1 + (y < -0.03 ? led * 0.55 + 0.035 * -y : 0.0) + 0.02 * Math.sin(t * 7) + 0.014 * Math.sin(t * 17); return [CLIFF.x + CLIFF.rx * c * r * o, CLIFF.z + CLIFF.rz * s * r * o]; };
  for (let j = 0; j <= rows; j++) { const y = j === 0 ? 0.03 : j === 1 ? -0.02 : -0.02 - Math.pow((j - 1) / (rows - 1), 1.3) * 7; for (let i = 0; i <= n; i++) { const t = i / n * 6.28318, a = R(t, y); p.push(a[0], y, a[1]); q.push(t * 2.42, y, 0); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const base = p.length / 3; for (let k = 0; k <= 14; k++) for (let i = 0; i <= n; i++) { const a = R(i / n * 6.28318, 0.03), u = 1 - k / 14; p.push(CLIFF.x + (a[0] - CLIFF.x) * u, 0.03 - 0.03 * Math.min(1, k / 2), CLIFF.z + (a[1] - CLIFF.z) * u); q.push(0, 0, 1); } for (let k = 0; k < 14; k++) for (let i = 0; i < n; i++) { const a = base + k * (n + 1) + i, b = a + n + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(id);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...L, ...U({ uGreen: 1, uBlob: Array.from({ length: 6 }, () => V(0, 0, 0)), uWarm: V(0, 0, 0) }) }, vertexShader: `attribute vec3 aQ;varying vec3 vW,vQ;void main(){vW=position;vQ=aQ;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vW,vQ;uniform float uLev,uGreen;uniform vec3 uBlob[6],uWarm;${LIT}${NOISE}${CGND}
    void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;vec3 a;float ink=0.,wet=0.;
      if(vQ.z>.5){N=normalize(vec3((vn(vW.xz*5.)-.5)*.25,1.,(vn(vW.xz*5.+9.)-.5)*.25));vec2 v=vor(vW.xz*vec2(1.5,2.1)+3.);ink=smoothstep(.055,.015,v.y-v.x)*.6;a=mix(vec3(.74,.70,.68),vec3(.88,.83,.77),h21(floor(vW.xz*vec2(1.5,2.1)+3.))*.5+.5*fbm(vW.xz*3.));float gr=smoothstep(.47,.56,fbm(vW.xz*1.1+4.)+.22*smoothstep(-.16,.0,rockd(vW.xz)))*uGreen;a=mix(a,mix(vec3(.30,.55,.24),vec3(.55,.76,.31),fbm(vW.xz*7.)),gr);ink*=1.-gr;}
      else{float ln=vQ.y+.10*sin(vQ.x*1.7)+.05*sin(vQ.x*4.3);vec2 g=vec2(vQ.x*1.15+floor(ln*2.6)*.47,ln*2.6);vec2 v=vor(g*vec2(1.,1.));float b=v.y-v.x;ink=smoothstep(.10,.03,b)*.85;float id=h21(floor(g));a=mix(vec3(.55,.45,.42),vec3(.80,.68,.58),.35*id+.65*fbm(vec2(vQ.x*2.,vQ.y*7.)));a=mix(a,vec3(.93,.80,.64),smoothstep(.55,.75,sin(ln*8.+2.)*.5+.5)*.35);a*=1.+.35*smoothstep(.1,.5,b)*smoothstep(.0,.35,v.x);N=normalize(N+vec3((v.x-.4)*.5*sin(id*40.),.25,0.));
        wet=smoothstep(uLev+.95,uLev+.25,vW.y+.35*fbm(vQ.xy*3.));a*=mix(vec3(1.),vec3(.52,.58,.68),wet);a=mix(a,vec3(.34,.56,.26),smoothstep(-.16,-.02,vQ.y+.16*fbm(vQ.xx*3.))*uGreen);float dr=smoothstep(.72,.8,vn(vec2(vQ.x*9.,vQ.y*.8+uT*1.6)))*wet;a=mix(a,vec3(.9,.97,1.),dr*.55);}
      float s=shad(vW+N*.03,.004),nl=clamp(dot(N,uSun),0.,1.);vec3 c=a*(uAmb*(.72+.28*N.y)+uSunC*nl*s+vec3(.3,.36,.55)*uFl);if(vQ.z>.5){for(int i=0;i<6;i++){vec3 q=uBlob[i];if(q.z>.001){vec2 d=(vW.xz-q.xy)*vec2(1.,2.4);c*=1.-.45*exp(-dot(d,d)/(q.z*q.z));}}vec2 d=vW.xz-uWarm.xy;c+=a*vec3(1.,.62,.24)*uWarm.z*exp(-dot(d,d)*.9);}
      c+=uSunC*wet*.12;c=mix(c,vec3(.10,.085,.14)*(uAmb+.25),ink);gl_FragColor=vec4(fog(c,length(cameraPosition-vW)),1.);}` });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; return r;
}

// ---------- shadow pass ----------
export const shadowTarget = () => new THREE.WebGLRenderTarget(1280, 1280, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const DEPTH = `gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);`;

// ---------- cutouts in the same light ----------
const RING = Array.from({ length: 14 }, (_, i) => `o=max(o,texture2D(map,vUv+vec2(${f1(Math.cos(i / 14 * 6.2832))},${f1(Math.sin(i / 14 * 6.2832))})*uInk).a);`).join('');
export function lit(L, w, h, map, o = {}) {
  const uniforms = { ...L, ...U({ map, uInk: new THREE.Vector2((o.ink || 0) / w, (o.ink || 0) / h), uPuff: new THREE.Vector2((o.puff ?? 0.05) / w, (o.puff ?? 0.05) / h), uFlip: 1, uOp: 1, uBoost: o.boost ?? 1, uBend: o.bend || 0, uTint: V(1, 1, 1), uWarm: V(0, 0, 0) }) };
  const vs = `varying vec2 vUv;varying vec3 vW;uniform float uT,uWind,uBend;void main(){vUv=uv;vec3 q=position;float b=uBend*uv.y*uv.y;q.x+=b*(uWind*.55+.12*(1.+uWind)*sin(uT*(1.4+uWind)+modelMatrix[3][0]*2.));q.y-=b*uWind*uWind*.05;vec4 p=modelMatrix*vec4(q,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: true, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: `varying vec2 vUv;varying vec3 vW;uniform sampler2D map;uniform vec2 uInk,uPuff;uniform float uFlip,uOp,uBoost;uniform vec3 uTint,uWarm;${LIT}
    void main(){vec4 c=texture2D(map,vUv);float o=c.a;${o.ink ? RING : ''}if(o<.12)discard;vec2 g=vec2(texture2D(map,vUv-vec2(uPuff.x,0.),3.5).a-texture2D(map,vUv+vec2(uPuff.x,0.),3.5).a,texture2D(map,vUv-vec2(0.,uPuff.y),3.5).a-texture2D(map,vUv+vec2(0.,uPuff.y),3.5).a);g.x*=uFlip;
      vec3 N=normalize(vec3(g*1.4,.8));float nl=clamp(dot(N,uSun)*.95+.12,0.,1.1);vec3 li=uAmb*(.92+.22*N.y)*uBoost+uSunC*nl*.86+vec3(.4,.48,.75)*uFl*.7+uWarm*(.6+.4*g.x);vec3 k=c.rgb*li*uTint;${o.ink ? 'k=mix(vec3(.075,.06,.12),k,smoothstep(.35,.95,c.a));' : ''}gl_FragColor=vec4(${o.fog === false ? 'k' : 'fog(k,length(cameraPosition-vW))'},o*uOp);}` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, o.bend ? 14 : 1), m); mesh.renderOrder = o.order ?? 2; mesh.frustumCulled = false;
  if (o.shadow) mesh.userData.shadow = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: `varying vec2 vUv;uniform sampler2D map;uniform float uOp;void main(){if(texture2D(map,vUv).a*uOp<.5)discard;${DEPTH}}` });
  return mesh;
}
export function charPlane(L, order, ink = 0.03) { const c = canvas(CW, CH), t = tex(c), m = lit(L, CW / K, CH / K, t, { order, shadow: true, ink, puff: 0.075, boost: 1.12 }), g = new THREE.Group(); m.position.set((CW / 2 - HIPX) / K, (GROUND - CH / 2) / K, 0); g.add(m); return { c, x: c.getContext('2d'), t, m, g }; }

// ---------- houses: every plank, stone and tile is its own box ----------
export const KIND = { wood: 0, stone: 1, tile: 2, glass: 3, cloth: 4, paint: 5 };
export function planBeach() {
  const R = rng(4), P = [], C = ['#c98f56', '#b97b45', '#d8a468', '#a96c3d', '#c4854c', '#dcae74'], w = 2.0, d = 1.4, F = 0.28, wh = 1.16, wob = () => (R() - 0.5) * 0.05, col = () => rgb(C[Math.floor(R() * 6)]);
  const add = (tag, s, p, o = {}) => P.push({ tag, s, p, r: o.r || [0, 0, wob()], c: o.c || col(), k: o.k || 0, em: 0, i: P.length });
  for (const x of [-0.85, 0, 0.85]) for (const z of [-0.55, 0.55]) add('stilt', [0.13, 0.8, 0.13], [x, F - 0.4, z], { c: rgb('#7c5232') }); add('floor', [w + 0.16, 0.09, d + 0.2], [0, F - 0.02, 0.02], { c: rgb('#b4804e'), r: [0, 0, 0] }); add('step', [0.62, 0.09, 0.26], [0, F - 0.13, d / 2 + 0.24], { r: [0, 0, 0.04] }); add('step', [0.66, 0.09, 0.26], [0, F - 0.24, d / 2 + 0.44], { r: [0, 0, -0.05] });
  for (const x of [-1, 1]) for (const z of [-1, 1]) add('post', [0.12, wh, 0.12], [x * w / 2, F + wh / 2, z * d / 2], { c: rgb('#8a5a36'), r: [0, 0, 0] });
  const n = 6, hh = wh / n; for (let i = 0; i < n; i++) { const y = F + hh * (i + 0.5); add('back', [w, hh - 0.012, 0.05], [0, y, -d / 2]); add('left', [0.05, hh - 0.012, d - 0.06], [-w / 2, y, 0]); add('right', [0.05, hh - 0.012, d - 0.06], [w / 2, y, 0]); if (i < 5) { add('fl', [0.72, hh - 0.012, 0.055], [-0.63, y, d / 2]); add('fr', [0.72, hh - 0.012, 0.055], [0.63, y, d / 2]); } else add('ft', [w, hh - 0.012, 0.055], [0, y, d / 2]); }
  add('door', [0.5, 0.94, 0.05], [0, F + 0.47, d / 2 + 0.03], { c: rgb('#2f9aa8'), k: 5, r: [0, 0, 0.03] }); add('win', [0.36, 0.36, 0.05], [0.63, F + 0.66, d / 2 + 0.045], { c: rgb('#ffffff'), k: 5, r: [0, 0, -0.07] }); add('win', [0.27, 0.27, 0.05], [0.63, F + 0.66, d / 2 + 0.056], { c: rgb('#7cc8e8'), k: 3, r: [0, 0, -0.07] }); add('patch', [0.5, 0.11, 0.05], [-0.62, F + 0.62, d / 2 + 0.05], { r: [0, 0, 0.5] }); add('patch', [0.5, 0.11, 0.05], [-0.62, F + 0.62, d / 2 + 0.06], { r: [0, 0, -0.45] });
  roofs(add, w, d, F + wh, 0.74, 5, { gable: col, tile: col, wob, k: 0, t: 0.055 }); return P;
}
function roofs(add, w, d, y0, rise, n, o) {
  const a = Math.atan2(rise, w / 2), sl = Math.hypot(rise, w / 2) + 0.2; for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, len = w * (1 - u) + 0.06; for (const z of [-1, 1]) add(z > 0 ? 'gf' : 'gb', [len, rise / 4 - 0.01, 0.05], [0, y0 + rise * u, z * d / 2], { c: o.gable(), r: [0, 0, 0] }); }
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, q = sl * u - 0.2; add(s < 0 ? 'rl' : 'rr', [sl / n + 0.03, o.t, d + 0.4], [s * (w / 2 - Math.cos(a) * q), y0 + Math.sin(a) * q + 0.045 + (n - i) * 0.004, 0], { c: o.tile(i), k: o.k, r: [0, (o.wob ? o.wob() : 0) * 0.8, -s * a] }); } add('ridge', [0.16, 0.09, d + 0.44], [0, y0 + rise + 0.06, 0], { c: o.ridge || o.tile(0), r: [0, 0, 0] });
}
export function planRock() {
  const R = rng(9), P = [], w = 2.2, d = 1.5, F = 0.36, wh = 1.2, add = (tag, s, p, o = {}) => P.push({ tag, s, p, r: o.r || [0, 0, 0], c: o.c, k: o.k || 0, em: o.em || 0, i: P.length }), ST = ['#a9a3ad', '#8f8894', '#bdb4b6', '#9d96a2'], CR = ['#fff3dc', '#f7e6c6', '#fdeccf'], TL = ['#d9573a', '#c84a31', '#e56a48', '#cf5136'];
  const st = () => rgb(ST[Math.floor(R() * 4)]), cr = () => rgb(CR[Math.floor(R() * 3)]), wood = rgb('#a5672f');
  for (let j = 0; j < 2; j++) for (const [n, f] of [[5, u => [u * (w + 0.24), d / 2 + 0.04]], [5, u => [u * (w + 0.24), -d / 2 - 0.04]]]) for (let i = 0; i < n; i++) { const u = (i + 0.5 + (j ? 0.18 : -0.05)) / n - 0.5, q = f(u); add('found', [(w + 0.24) / n - 0.012, F / 2 - 0.008, 0.3], [q[0], F / 4 + j * F / 2, q[1]], { c: st(), k: 1 }); }
  for (let j = 0; j < 2; j++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add('found', [0.3, F / 2 - 0.008, d / 3 - 0.02], [s * (w / 2 + 0.0), F / 4 + j * F / 2, (i - 1) * d / 3], { c: st(), k: 1 });
  add('floor', [w + 0.1, 0.07, d + 0.1], [0, F + 0.01, 0], { c: wood }); for (let j = 0; j < 3; j++) add('stair', [0.86 - j * 0.08, F / 3, 0.2], [0, F / 6 + j * F / 3, d / 2 + 0.62 - j * 0.19], { c: st(), k: 1 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) add('post', [0.15, wh, 0.15], [x * w / 2, F + wh / 2, z * d / 2], { c: wood }); for (const z of [-1, 1]) add('beam', [w + 0.2, 0.13, 0.15], [0, F + wh, z * d / 2], { c: wood });
  const n = 6, hh = wh / n; for (let i = 0; i < n; i++) { const y = F + hh * (i + 0.5); add('wall', [w, hh - 0.008, 0.07], [0, y, -d / 2], { c: cr(), k: 5 }); for (const s of [-1, 1]) add('wall', [0.07, hh - 0.008, d], [s * w / 2, y, 0], { c: cr(), k: 5 }); for (const s of [-1, 1]) add('wall', [0.8, hh - 0.008, 0.07], [s * 0.7, y, d / 2], { c: cr(), k: 5 }); if (i === 5) add('wall', [0.62, hh - 0.008, 0.07], [0, y, d / 2], { c: cr(), k: 5 }); }
  add('door', [0.7, 1.0, 0.06], [0, F + 0.52, d / 2 + 0.02], { c: wood }); add('door', [0.56, 0.92, 0.07], [0, F + 0.48, d / 2 + 0.035], { c: rgb('#2a6fd0'), k: 5 }); add('door', [0.06, 0.06, 0.05], [0.18, F + 0.46, d / 2 + 0.09], { c: rgb('#ffd35a'), k: 5 });
  for (const s of [-1, 1]) { add('win', [0.52, 0.56, 0.06], [s * 0.72, F + 0.68, d / 2 + 0.03], { c: wood }); add('win', [0.4, 0.44, 0.07], [s * 0.72, F + 0.68, d / 2 + 0.04], { c: rgb('#8fd2f0'), k: 3, em: 1 }); add('win', [0.03, 0.44, 0.02], [s * 0.72, F + 0.68, d / 2 + 0.085], { c: wood }); add('win', [0.4, 0.03, 0.02], [s * 0.72, F + 0.68, d / 2 + 0.085], { c: wood }); add('box', [0.56, 0.13, 0.16], [s * 0.72, F + 0.34, d / 2 + 0.12], { c: rgb('#b5532f') }); }
  add('win', [0.06, 0.5, 0.56], [w / 2 + 0.03, F + 0.68, 0], { c: wood }); add('win', [0.07, 0.38, 0.44], [w / 2 + 0.04, F + 0.68, 0], { c: rgb('#8fd2f0'), k: 3, em: 1 }); add('win', [0.06, 0.5, 0.56], [-w / 2 - 0.03, F + 0.68, 0], { c: wood }); add('win', [0.07, 0.38, 0.44], [-w / 2 - 0.04, F + 0.68, 0], { c: rgb('#8fd2f0'), k: 3, em: 1 });
  roofs(add, w, d, F + wh + 0.04, 0.86, 6, { gable: cr, tile: i => rgb(TL[(i * 7 + Math.floor(R() * 2)) % 4]), k: 2, t: 0.08, ridge: rgb('#a83a26') }); for (let j = 0; j < 4; j++) add('chim', [0.3 + (j === 3 ? 0.07 : 0), 0.2, 0.3 + (j === 3 ? 0.07 : 0)], [0.62, F + wh + 0.52 + j * 0.2, -0.2], { c: st(), k: 1 });
  add('sign', [0.86, 0.32, 0.06], [0, F + wh + 0.3, d / 2 + 0.12], { c: wood }); return P;
}
export function makePieces(L, plan) {
  const n = plan.length, box = new THREE.BoxGeometry(1, 1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = box.index; for (const a of ['position', 'normal']) geo.setAttribute(a, box.attributes[a]);
  const dim = new Float32Array(n * 3), col = new Float32Array(n * 3), par = new Float32Array(n * 4); plan.forEach((p, i) => { dim.set(p.s, i * 3); col.set(p.c, i * 3); par.set([p.k, i * 1.37 % 17, p.em, 1], i * 4); });
  const M = [0, 1, 2, 3].map(() => new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)), P = new THREE.InstancedBufferAttribute(par, 4); M.forEach((a, i) => { a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('m' + i, a); }); geo.setAttribute('iD', new THREE.InstancedBufferAttribute(dim, 3)); geo.setAttribute('iC', new THREE.InstancedBufferAttribute(col, 3)); geo.setAttribute('iP', P); geo.instanceCount = n;
  const uniforms = { ...L, ...U({ uGlow: 0, uInkW: 0.022, uTint: V(1, 1, 1) }) }, head = `attribute vec4 m0,m1,m2,m3,iP;attribute vec3 iD,iC;varying vec3 vL,vN,vNl,vW,vC,vD;varying vec4 vP;uniform float uInkW;`;
  const vs = g => head + `void main(){mat4 M=mat4(m0,m1,m2,m3);vec3 q=position*iD${g ? '+sign(position)*uInkW' : ''};vL=q;vNl=normal;vN=normalize(mat3(M)*normal);vD=iD;vC=iC;vP=iP;vec4 w=M*vec4(q,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;${g ? 'gl_Position.z+=.0006*gl_Position.w;' : ''}}`;
  const main = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: vs(0), fragmentShader: `varying vec3 vL,vN,vNl,vW,vC,vD;varying vec4 vP;uniform float uGlow;uniform vec3 uTint;${LIT}${NOISE}
    void main(){vec3 an=abs(vNl),h=vD*.5-abs(vL);float e=min(an.x>.5?9.:h.x,min(an.y>.5?9.:h.y,an.z>.5?9.:h.z));float k=vP.x,sd=vP.y;vec3 a=vC;vec3 ax=vD.x>=vD.y&&vD.x>=vD.z?vec3(1,0,0):vD.y>=vD.z?vec3(0,1,0):vec3(0,0,1);float u=dot(vL,ax),v=dot(vL,vec3(1.)-ax);
      if(k<.5){float g=fbm(vec2(u*2.2+sd,v*26.+sd*3.));a*=.80+.42*g;a*=1.-.35*smoothstep(.62,.72,vn(vec2(u*3.+sd*5.,v*11.)));vec2 nl=vec2(abs(abs(u)-dot(vD,ax)*.5+.05),v);a=mix(a,vec3(.2,.16,.2),smoothstep(.016,.008,length(nl)));}
      else if(k<1.5){a*=.78+.45*fbm(vL.xy*9.+vL.z*7.+sd);a*=1.+.22*smoothstep(.02,.05,e);}
      else if(k<2.5){float z=vL.z*5.+floor(sd*3.)*.5;float t=abs(fract(z)-.5);a*=.82+.36*smoothstep(.5,.1,t)+.12*h21(vec2(floor(z),sd));e=min(e,(.5-t)*.2+.0);}
      else if(k<3.5){float g=smoothstep(.02,.0,abs(fract((vL.x+vL.z+vL.y)*3.)-.5)-.12);a=mix(a,vec3(1.),g*.55);}
      else a*=.94+.1*vn(vec2(u*3.+sd,v*20.));
      float s=shad(vW+vN*.02,.0035),nl=clamp(dot(vN,uSun),0.,1.);vec3 li=uAmb*(.78+.30*vN.y+.10*vN.z)+uSunC*nl*s+vec3(.28,.34,.55)*uFl;vec3 c=a*li;if(vP.z>.5)c=mix(c,vec3(1.,.80,.36)*(1.05+.12*sin(uT*7.+sd)),uGlow);
      c=mix(c,vec3(.085,.065,.12),smoothstep(.0135,.006,e)*.86);gl_FragColor=vec4(fog(c*uTint,length(cameraPosition-vW)),1.);}` }));
  const ink = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, side: THREE.BackSide, vertexShader: vs(1), fragmentShader: `varying vec3 vW;${LIT}void main(){gl_FragColor=vec4(fog(vec3(.085,.065,.12),length(cameraPosition-vW)),1.);}` }));
  main.frustumCulled = ink.frustumCulled = false; main.userData.shadow = new THREE.ShaderMaterial({ uniforms, vertexShader: vs(0), fragmentShader: `void main(){${DEPTH}}` });
  const T = new THREE.Matrix4(), S = new THREE.Matrix4(); return { plan, main, ink, uniforms, set(i, m, s = 1) { T.copy(m); if (s !== 1) T.multiply(S.makeScale(s, s, s)); const e = T.elements; for (let k = 0; k < 4; k++) M[k].array.set([e[k * 4], e[k * 4 + 1], e[k * 4 + 2], e[k * 4 + 3]], i * 4); }, hide(i) { for (let k = 0; k < 4; k++) M[k].array.set([0, k === 3 ? -50 : 0, 0, k === 3 ? 1 : 0], i * 4); }, done() { M.forEach(a => { a.needsUpdate = true; }); } };
}

// ---------- the wave that ends it: a curling wall with a clawed lip ----------
export function makeWave(L) {
  const nx = 200, ns = 90, p = [], id = []; for (let j = 0; j <= ns; j++) for (let i = 0; i <= nx; i++) p.push(i / nx * 2 - 1, j / ns, 0); for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...L, ...U({ uH: 5, uZ: -6, uCurl: 1, uBase: 0 }) }, vertexShader: `varying vec3 vW;varying vec2 vS;uniform float uH,uZ,uCurl,uBase,uT;${NOISE}
    void main(){float x=position.x*9.,s=position.y;float H=uH*(.80+.20*cos(x*.42-.25)+.05*sin(x*.9+1.));float z,y;if(s<.62){float a=s/.62*1.5708;z=uZ+1.15*H*(1.-sin(a));y=H*(1.-cos(a));}else{float b=(s-.62)/.24*2.45*uCurl,r=(.24+.05*sin(x*2.3+uT))*H;z=uZ+r*(1.-cos(b));y=H+r*sin(b);}
      float rip=(fbm(vec2(x*1.6,s*3.-uT*1.1))-.5);float rk=1.-.8*smoothstep(.45,.62,s);z+=rip*.42*smoothstep(0.,.3,s)*rk;y+=rip*.12*rk+.10*sin(x*3.4+uT*.8)*smoothstep(.5,.7,s);vS=vec2(x,s);vW=vec3(x,y+uBase,z+.25*x*x*.06);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `varying vec3 vW;varying vec2 vS;uniform float uH;${LIT}${NOISE}
    void main(){float x=vS.x,s=vS.y;float fx=x*1.5+.8*sin(x*1.3+uT*.4)+.4*sin(x*3.1),fg=abs(fract(fx)-.5)*2.,hr=h21(vec2(floor(fx+.5),3.));float claw=.80+(.05+.13*hr)*smoothstep(.25,1.,fg)+.03*sin(x*2.7+uT)+.035*sin(x*17.+3.*sin(x*5.));if(s>claw)discard;vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;
      float st=fbm(vec2(x*1.9+1.3*sin(s*3.2+x*.5)+.8*fbm(vec2(x*1.2,s*2.)),s*3.4-uT*1.1));vec3 c=mix(vec3(.03,.20,.36),vec3(.04,.38,.52),smoothstep(.05,.5,s));c=mix(c,vec3(.12,.66,.66),smoothstep(.34,.66,s)*(.55+.45*st));c=mix(c,vec3(.45,.95,.86),smoothstep(.52,.66,s)*smoothstep(.75,.6,s)*.65);
      c*=.75+.55*clamp(N.y*.6+.55,0.,1.);float bs=abs(fract(st*5.)-.5);c=mix(c,c*.72,smoothstep(.3,.36,bs)*.6);float line=smoothstep(.05,.02,abs(st-.5))+smoothstep(.04,.015,abs(st-.36));c=mix(c,vec3(.80,.96,.98),clamp(line,0.,1.)*.6*smoothstep(.12,.4,s));
      vec2 v=vor(vec2(x*1.7,s*7.-uT*1.0)+.7*fbm(vec2(x*2.,s*5.)));float net=smoothstep(.16,.03,v.y-v.x);float fo=smoothstep(.70,.80,s+.09*(st-.5)*2.);fo=max(fo,net*smoothstep(.45,.75,s));fo=max(fo,smoothstep(.10,.0,s)*(.6+.4*net));
      vec3 fc=mix(vec3(.70,.84,.95),vec3(1.),clamp(.5+.7*(v.x-.3),0.,1.));c=mix(c,fc,fo);float ed=smoothstep(.045,.0,claw-s);c=mix(c,vec3(.16,.30,.45),ed*.5);c*=.62+uAmb*.6;c*=1.+uFl*.3;c+=vec3(.2,.3,.45)*uFl*.35;gl_FragColor=vec4(c,1.);}` });
  const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.renderOrder = 1; return w;
}

// ---------- under the surface ----------
export function makeDeep() {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U({ uT: 0, uAsp: 0.5, uGold: 0, uG: new THREE.Vector2(0.5, 0.5), uSink: 0 }), vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,.999,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uAsp,uGold,uSink;uniform vec2 uG;${NOISE}void main(){vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y);float y=vUv.y+uSink;vec3 c=mix(vec3(.008,.045,.11),vec3(.02,.20,.34),smoothstep(-.1,.55,y));c=mix(c,vec3(.07,.52,.66),smoothstep(.5,1.05,y));
      vec2 o=vec2(.10,1.35);vec2 d=p-o;float a=atan(d.x,-d.y);float ry=smoothstep(.42,.85,vn(vec2(a*16.+uT*.22,uT*.25)))*.7+smoothstep(.5,.9,vn(vec2(a*39.-uT*.3,3.)))*.35;c+=vec3(.25,.72,.80)*ry*smoothstep(-.1,1.1,y)*.42;
      float sy=y-.93;if(sy>-.12){vec2 q=vec2(p.x/(1.12-y+.16),1./(1.12-y+.16));vec2 v=vor(q*vec2(2.2,1.1)+vec2(uT*.3,uT*.5));float ca=smoothstep(.22,.02,v.y-v.x);c+=vec3(.55,.95,1.)*ca*smoothstep(-.12,.1,sy)*.75;}
      c+=vec3(1.,.72,.28)*uGold*(exp(-length((vUv-uG)*vec2(uAsp,1.))*4.2)*1.1+exp(-length((vUv-uG)*vec2(uAsp,1.))*13.));vec2 mp=(p+vec2(uT*.01,-uT*.02))*42.,mc=floor(mp);float mo=step(.86,h21(mc))*smoothstep(.16,.05,length(fract(mp)-.3-.4*vec2(h21(mc+3.),h21(mc+7.))));c+=vec3(.5,.8,.9)*mo*.35;gl_FragColor=vec4(c,1.);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
}

// ---------- painted set pieces ----------
const paint = (w, h, fn) => { const c = canvas(w, h); fn(c.getContext('2d')); return tex(c); }, INK = '#1a1626';
export const palm = seed => paint(760, 1000, x => { const R = rng(seed), top = [400, 300]; x.lineCap = 'round'; for (let k = 0; k <= 16; k++) { const u = k / 16, a = [lerp(300, top[0], u) + 40 * Math.sin(u * 2.6), lerp(985, top[1], u)]; x.fillStyle = k % 2 ? '#a9764a' : '#8d5c38'; x.beginPath(); x.ellipse(a[0], a[1], lerp(38, 24, u), 30, 0.08, 0, 7); x.fill(); x.strokeStyle = 'rgba(50,28,20,0.55)'; x.lineWidth = 5; x.beginPath(); x.arc(a[0], a[1] - 4, lerp(34, 21, u), 0.35, 2.8); x.stroke(); }
  const T0 = [top[0] + 40 * Math.sin(2.6), top[1]]; for (const [a, l, c] of [[-2.9, 290, '#1f7a4a'], [-0.15, 290, '#1f7a4a'], [-2.35, 280, '#2a9353'], [-0.75, 285, '#2a9353'], [2.75, 270, '#2a9353'], [0.4, 265, '#38ad57'], [-1.75, 230, '#38ad57'], [-1.2, 235, '#46bf5c']]) { const ex = T0[0] + Math.cos(a) * l, ey = T0[1] + Math.sin(a) * l * 0.7 + 120, mx = T0[0] + Math.cos(a) * l * 0.55, my = T0[1] + Math.sin(a) * l * 0.75 - 70; const at = u => [lerp(lerp(T0[0], mx, u), lerp(mx, ex, u), u), lerp(lerp(T0[1], my, u), lerp(my, ey, u), u)]; x.fillStyle = c; for (let k = 2; k < 22; k++) { const u = k / 22, p = at(u), q = at(u + 0.03), t = Math.atan2(q[1] - p[1], q[0] - p[0]), ln = 74 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) + 12; for (const s of [-1, 1]) { x.save(); x.translate(...p); x.rotate(t + s * 0.95); x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(ln * 0.6, -9, ln, 0); x.quadraticCurveTo(ln * 0.6, 9, 0, 7); x.fill(); x.restore(); } } x.strokeStyle = 'rgba(230,255,190,0.55)'; x.lineWidth = 6; x.beginPath(); for (let k = 0; k <= 20; k++) x.lineTo(...at(k / 20)); x.stroke(); }
  for (const [a, b] of [[-26, 16], [22, 22], [0, 38]]) { x.fillStyle = INK; x.beginPath(); x.arc(T0[0] + a, T0[1] + b, 29, 0, 7); x.fill(); x.fillStyle = '#7b4c2c'; x.beginPath(); x.arc(T0[0] + a, T0[1] + b, 23, 0, 7); x.fill(); } });
export const isles = seed => paint(2048, 260, x => { const R = rng(seed); for (const [cx, w, h] of [[260, 300, 120], [620, 160, 190], [1500, 380, 150], [1820, 120, 210]]) { x.fillStyle = '#7e8fae'; x.beginPath(); x.moveTo(cx - w, 260); for (let k = 0; k <= 20; k++) { const u = k / 20 * 2 - 1; x.lineTo(cx + u * w, 260 - h * Math.pow(1 - Math.abs(u) ** 2.6, 0.7) - R() * 16); } x.lineTo(cx + w, 260); x.fill(); x.fillStyle = '#5f7096'; x.beginPath(); x.moveTo(cx + w * 0.1, 260); for (let k = 0; k <= 10; k++) { const u = 0.1 + k / 10 * 0.9; x.lineTo(cx + u * w, 262 - h * Math.pow(1 - u ** 2.6, 0.7) + R() * 20); } x.fill(); } });
export const boat = () => paint(300, 300, x => { x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 12; const s = (c, ...p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.stroke(); x.fillStyle = c; x.fill(); }; s('#ffffff', [150, 30], [150, 210], [55, 210]); s('#ff6b4a', [164, 60], [164, 210], [245, 210]); s('#8a4f2c', [36, 225], [264, 225], [226, 274], [74, 274]); });
export const castle = () => paint(420, 300, x => { x.lineJoin = 'round'; for (const [a, w, h] of [[40, 90, 130], [290, 90, 130], [150, 120, 180], [100, 220, 90]]) { x.fillStyle = INK; x.fillRect(a - 7, 290 - h - 7, w + 14, h + 10); for (let k = 0; k < 3; k++) x.fillRect(a + k * w / 2.6 - 5, 290 - h - 27, w / 4.4 + 10, 30); const g = x.createLinearGradient(a, 0, a + w, 0); g.addColorStop(0, '#d9a860'); g.addColorStop(1, '#ffdf9b'); x.fillStyle = g; x.fillRect(a, 290 - h, w, h); for (let k = 0; k < 3; k++) x.fillRect(a + k * w / 2.6, 290 - h - 20, w / 4.4, 24); } x.fillStyle = '#7a5226'; x.beginPath(); x.arc(210, 262, 24, Math.PI, 0); x.lineTo(234, 290); x.lineTo(186, 290); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(210, 92); x.lineTo(210, 20); x.stroke(); x.fillStyle = '#ff4b3a'; x.beginPath(); x.moveTo(212, 20); x.lineTo(262, 38); x.lineTo(212, 58); x.fill(); x.stroke(); });
export const boltTex = seed => paint(300, 900, x => { const R = rng(seed); x.lineCap = x.lineJoin = 'round'; const run = (a, b, y1, w, d) => { const P = [[a, b]]; while (b < y1) { b += 26 + R() * 40; a += (R() - 0.48) * 74; a = clamp(a, 30, 270); P.push([a, b]); if (d && R() > 0.72) run(a, b, Math.min(y1, b + 200), w * 0.45, d - 1); } for (const [lw, c] of [[w * 5, 'rgba(140,170,255,0.16)'], [w * 2.4, 'rgba(190,210,255,0.5)'], [w, '#ffffff']]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); } }; run(150, 0, 890, 11, 2); });
export function signTex(text) { return paint(516, 192, x => { x.fillStyle = '#7a4520'; x.fillRect(0, 0, 516, 192); const g = x.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, '#d79a57'); g.addColorStop(1, '#a86a32'); x.fillStyle = g; x.beginPath(); x.roundRect(9, 9, 498, 174, 18); x.fill(); x.strokeStyle = 'rgba(90,50,20,0.45)'; x.lineWidth = 5; for (const y of [48, 98, 146]) { x.beginPath(); x.moveTo(20, y); x.bezierCurveTo(160, y - 12, 330, y + 14, 496, y - 4); x.stroke(); } x.font = '150px Anton'; x.textAlign = 'center'; x.lineWidth = 22; x.lineJoin = 'round'; x.strokeStyle = '#2a1509'; x.strokeText(text, 258, 152); x.fillStyle = '#ffd84f'; x.fillText(text, 258, 152); }); }
export const clothTex = () => paint(560, 300, x => { x.lineJoin = 'round'; const s = () => { x.beginPath(); x.moveTo(18, 26); x.quadraticCurveTo(280, 4, 542, 26); x.lineTo(536, 236); for (let k = 0; k < 6; k++) x.quadraticCurveTo(536 - k * 86 - 22, k % 2 ? 282 : 250, 536 - (k + 1) * 86, 244 + (k % 2) * 14); x.closePath(); }; s(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); const g = x.createLinearGradient(0, 0, 560, 0); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, k % 2 ? '#fff7e6' : '#d9ccb4'); x.fillStyle = g; x.fill(); x.strokeStyle = '#b3202a'; x.lineWidth = 12; x.beginPath(); x.moveTo(16, 62); x.quadraticCurveTo(280, 42, 544, 62); x.stroke(); });
