// Ocean, sky and rip-current layout. World: shore line at z=0, land z<0, open sea z>0. The rip channel runs out along x≈chX(z).
import * as THREE from "three";
export const chX = (z) => 1.2 * Math.sin(z * 0.11);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LINES = [6.5, 13.5, 21.5];
export function seaH(x, z, t) {
  const ch = ss(2.6, 4.6, Math.abs(x - chX(z)));
  let h = 0.20 * Math.sin(z * 0.42 + x * 0.06 + t) + 0.12 * Math.sin(x * 0.55 + z * 0.33 + t * 1.3) + 0.07 * Math.sin(x * 1.3 - z * 0.9 + t * 2) + 0.05 * Math.sin(x * 0.7 + z * 1.9 + 1.0);
  for (const z0 of LINES) { const zc = z0 + 1.1 * Math.sin(x * 0.17 + z0) + 0.5 * Math.sin(x * 0.43 + z0 * 2), d = z - zc, w = d < 0 ? 0.55 : 1.9;
    h += (1.05 + 0.35 * Math.sin(x * 0.21 + z0 * 3)) * Math.exp(-(d * d) / (w * w)) * ch; }
  return h * ss(-1.5, 7, z) + 0.04;
}
const COMMON = `
float rstep(float a,float b,float x){return 1.-smoothstep(b,a,x);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
uniform vec3 uHor,uZen,uGlow;uniform float uStorm;
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.55,y),.7));
 float az=max(0.,-d.z);c+=uGlow*exp(-y*9.)*(.25+.75*pow(az,3.));
 vec2 q=d.xz/(y+.16)*1.1;float n=fbm(q+vec2(2.,7.)),n2=fbm(q*2.3+n*1.6);float cl=smoothstep(.38,.75,n*.7+n2*.4)*smoothstep(0.,.10,y);
 vec3 cc=mix(uZen*.45,uHor*.95,pow(n2,1.6));cc+=uGlow*.55*exp(-y*6.)*pow(az,2.)*n2;return mix(c,cc,cl*uStorm);}`;
const SEAH = `
float chx(float z){return 1.2*sin(z*.11);}
float chm(vec2 p){return smoothstep(2.6,4.6,abs(p.x-chx(p.y)));}
float zl(float x,float z0){return z0+1.1*sin(x*.17+z0)+.5*sin(x*.43+z0*2.);}
float seaH(vec2 p){float x=p.x,z=p.y,ch=chm(p);
 float h=.20*sin(z*.42+x*.06+uT)+.12*sin(x*.55+z*.33+uT*1.3)+.07*sin(x*1.3-z*.9+uT*2.)+.05*sin(x*.7+z*1.9+1.);
 for(int i=0;i<3;i++){float z0=i==0?6.5:(i==1?13.5:21.5);float d=z-zl(x,z0),w=d<0.?.55:1.9;h+=(1.05+.35*sin(x*.21+z0*3.))*exp(-(d*d)/(w*w))*ch;}
 return h*smoothstep(-1.5,7.,z)+.04;}`;
export function makeEnv(o = {}) {
  return { uHor: { value: new THREE.Color(o.hor ?? "#56666c") }, uZen: { value: new THREE.Color(o.zen ?? "#141f2a") }, uGlow: { value: new THREE.Color(o.glow ?? "#c8702f").multiplyScalar(o.glowK ?? 0.9) }, uStorm: { value: o.storm ?? 1 }, uT: { value: o.t ?? 0 }, uFog: { value: o.fog ?? 0.012 }, uCol: { value: o.col ?? 1 }, uFoam: { value: o.foam ?? 1 } };
}
export function skyDome(U) {
  return new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: COMMON + "varying vec3 vD;void main(){gl_FragColor=vec4(sky(normalize(vD)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
}
export function sea(U, x0, x1, z0, z1, nx, nz) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: "uniform float uT;varying vec3 vP;" + SEAH + "void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=seaH(w.xz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: "uniform float uT,uFog,uCol,uFoam;varying vec3 vP;" + COMMON + SEAH + `
    void main(){vec2 p=vP.xz;float dist=length(cameraPosition-vP);float e=.04+dist*.002;float ch=chm(p);
     float fine=1./(1.+dist*.035);
     #define HH(q) (seaH(q)+(fbm((q)*1.1+uT*.2)*.30+fbm((q)*3.7)*.085)*(.35+.65*fine)*smoothstep(-1.,4.,(q).y))
     float h0=HH(p);vec3 N=normalize(vec3(h0-HH(p+vec2(e,0.)),e,h0-HH(p+vec2(0.,e))));
     vec3 V=normalize(cameraPosition-vP);float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);F=min(F,.75);
     vec3 R=reflect(-V,N);R.y=abs(R.y);
     float shal=rstep(26.,0.,p.y);
     vec3 deep=vec3(.006,.040,.055),mid=vec3(.018,.120,.130),sandy=vec3(.105,.100,.070);
     vec3 c=mix(deep,mid,shal*.8+.25*clamp(vP.y,0.,1.));
     float rip=(1.-ch)*smoothstep(-1.,3.,p.y)*rstep(38.,26.,p.y);
     c=mix(c,mix(deep*1.3,sandy*.8,.55*fbm(vec2(p.x*.9,p.y*.18))),rip*.85);
     // crest translucency
     c+=vec3(.02,.13,.11)*smoothstep(.45,1.15,vP.y)*(.4+.6*ch);
     vec3 Rs=normalize(vec3(R.x,max(R.y,.30),R.z));vec3 rs=sky(Rs);rs=mix(vec3(dot(rs,vec3(.33))),rs,.55)*vec3(.72,.92,1.);c=mix(c,rs,F*.72);
     vec3 L=normalize(vec3(-.25,.22,-1.));c+=uGlow*pow(max(dot(R,L),0.),90.)*.0;
     // ---- foam
     float cell=fbm(p*1.3+fbm(p*.6)*2.);float lace=rstep(.10,.0,abs(cell-.48))*.8+smoothstep(.55,.75,fbm(p*2.7));
     float f=0.;
     for(int i=0;i<3;i++){float z0=i==0?6.5:(i==1?13.5:21.5);float d=p.y-zl(p.x,z0);
       float br=.62+.38*sin(p.x*.21+z0*3.);float rg=(fbm(p*1.1+z0)-.5)*2.2;
       float solid=smoothstep(-3.6,-2.2,d+rg*.6)*(1.-smoothstep(.3,1.5,d+rg));
       float back=smoothstep(.2,.9,d)*(1.-smoothstep(1.6,5.2,d+rg));
       f+=ch*(solid*(.72+.5*fbm(p*3.4))+back*lace*(.55+.6*br));}
     // swash on the sand
     float sw=p.y+.9*sin(p.x*.35)+.5*sin(p.x*.9+1.);f+=rstep(1.8,.4,abs(sw-.6))*(.35+.8*lace);
     // rip: long streaks rushing out to sea + a foam head
     vec2 rq=vec2(p.x-chx(p.y)+.5*fbm(p*.7),p.y);float st=fbm(vec2(rq.x*3.2,rq.y*.34));float st2=fbm(vec2(rq.x*8.,rq.y*.8+4.));
     float torn=smoothstep(.35,.6,fbm(p*vec2(2.2,1.1)+5.));
     f+=rip*(smoothstep(.57,.66,st)*.40*torn*smoothstep(.40,.62,fbm(p*vec2(5.,1.6)))+smoothstep(.60,.72,st2)*.42*torn);
     float hd=length((p-vec2(chx(31.),30.))/vec2(8.5,4.));f+=rstep(1.,.75,hd)*smoothstep(.35,.9,hd)*lace*.55;
     f+=smoothstep(.66,.78,fbm(p*vec2(.5,.9)+9.))*.22;
     f=clamp(f*uFoam,0.,1.);
     vec3 fc=mix(uHor*1.15+.10,vec3(.86,.88,.84),.45)*(.50+.5*max(dot(N,normalize(vec3(-.2,.8,-.5))),0.));
     c=mix(c,fc,f*.88);
     c*=uCol;c=mix(sky(normalize(vec3(-V.x,.015,-V.z))),c,exp(-dist*uFog*.75));
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` })); m.frustumCulled = false; return m;
}
