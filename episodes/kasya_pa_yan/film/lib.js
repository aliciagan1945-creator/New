import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import * as SK from 'three/addons/utils/SkeletonUtils.js'
export {T}
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,min,max,abs,floor}=Math
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>ease((x-a)/(b-a)),lin=(a,b,x)=>cl((x-a)/(b-a))
export const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2}
let sd=11;export const seed=s=>sd=s,rnd=()=>(sd=sd*16807%2147483647)/2147483647
const tl=new T.TextureLoader(),tc={}
export const tex=(u,srgb)=>tc[u+srgb]??=tl.loadAsync(u).then(t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t})
export const mats={}
export async function loadMats(){const TI={brick:1.8,brickb:1.8,brickd:1.8,stone:3,conc:4,asph:5,dirt:3.5,floor:1.0,timber:1.1,walnut:1.3,deck:.9,steel:1.4,roof:4,plaster:3}
 await Promise.all(Object.entries(TI).map(async([n,s])=>{const[c,no,r]=await Promise.all([tex(`tx/${n}_c.jpg`,1),tex(`tx/${n}_n.jpg`),tex(`tx/${n}_r.jpg`)]);const m=mats[n]=new T.MeshStandardMaterial({map:c,normalMap:no,roughnessMap:r,roughness:1,metalness:n=='steel'?.55:0});m.userData.s=s}))
 mats.walnut.roughness=.7}
export const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o})
export function tint(m,c,o={}){const k=m.clone();k.userData={...m.userData};k.color=new T.Color(c);Object.assign(k,o);return k}
// world-space box UVs in metres so texture scale is always physically right
export function wuv(g,s,ox=0,oy=0){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=abs(n.getX(i)),b=abs(n.getY(i)),c=abs(n.getZ(i));let x,y;if(b>a&&b>c){x=p.getX(i);y=p.getZ(i)}else if(a>c){x=p.getZ(i);y=p.getY(i)}else{x=p.getX(i);y=p.getY(i)}u.setXY(i,x/s+ox,y/s+oy)}return g}
export function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
export const bg=(w,h,d,m)=>{const g=new T.BoxGeometry(w,h,d);if(m?.userData.s)wuv(g,m.userData.s,rnd(),rnd());return g}
export const box=(p,m,x,y,z,w,h,d)=>add(p,bg(w,h,d,m),m,x,y,z)
// box whose wood grain runs along its long axis (textures have vertical grain)
export function beam(p,m,x,y,z,w,h,d){const g=new T.BoxGeometry(w,h,d),q=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,s=m.userData.s||1,ax=w>=h&&w>=d?0:h>=d?1:2,o1=rnd(),o2=rnd();for(let i=0;i<q.count;i++){const P=[q.getX(i),q.getY(i),q.getZ(i)],N=[abs(n.getX(i)),abs(n.getY(i)),abs(n.getZ(i))],f=N.indexOf(max(...N));let al=P[ax],cr=f==ax?P[(ax+1)%3]:P[3-ax-f];u.setXY(i,cr/s+o1,(f==ax?P[(ax+2)%3]:al)/s/2+o2)}return add(p,g,m,x,y,z)}
export const cyl=(p,m,x,y,z,r,h,r2=r,n=28)=>add(p,new T.CylinderGeometry(r2,r,h,n),m,x,y,z)
export const ball=(p,m,x,y,z,r)=>add(p,new T.SphereGeometry(r,28,20),m,x,y,z)
export function rod(p,m,a,b,r,r2=r,n=12){const A=V(...a),d=V(...b).sub(A),o=cyl(p,m,0,0,0,r,d.length(),r2,n);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
export function setRod(o,A,B,L){const d=B.clone().sub(A),l=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(l));o.scale.y=l/L}
export const tubeG=(pts,r,n=40,k=10)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p))),n,r,k)
export const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g}
export function inst(p,g,m,list,cast=true){const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D();list.forEach((l,i)=>{d.position.set(...l.p);d.rotation.set(...(l.r||[0,0,0]));d.scale.set(...(l.s||[1,1,1]));d.updateMatrix();o.setMatrixAt(i,d.matrix);if(l.c)o.setColorAt(i,new T.Color(l.c))});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;p.add(o);return o}
export function ctex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// ---------- actors ----------
const FL=new FBXLoader(),tpl={},clips={}
const RIGHT={}
async function template(name,body){const key=name+(body||'');return tpl[key]??=(async()=>{const d='m/'+name+'/',o=await FL.loadAsync(d+'a.fbx'),cache={}
 const mk=m=>{const k=/opacity/i.test(m.name)?'opacity':/head/i.test(m.name)?'head':'body';return cache[k]??=(async()=>k=='opacity'?new T.MeshStandardMaterial({map:await tex(d+'o.png',1),alphaTest:.4,side:T.DoubleSide,roughness:.75}):new T.MeshStandardMaterial({map:await tex(k=='body'?d+'b.png':k=='head'?d+'h.png':d+k+'_color.png',1),normalMap:await tex(d+(k=='body'&&name=='Male_Adult_09'?'bn':k+'_normal')+'.png'),roughness:k=='head'?.58:.88}))()}
 const ms=[];o.traverse(m=>{if(m.isMesh)ms.push(m)});for(const m of ms){m.material=Array.isArray(m.material)?await Promise.all(m.material.map(mk)):await mk(m.material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false}
 o.scale.setScalar(.01);return o})()}
export async function clip(n){return clips[n]??=(async()=>{const o=await FL.loadAsync('a/'+n+'.fbx'),c=o.animations.reduce((a,b)=>b.tracks.length>a.tracks.length?b:a),q={},p={};for(const t of c.tracks){const[b,k]=t.name.split('.');if(k=='quaternion')q[b]=t.createInterpolant();else if(k=='position'&&/^Bip01(_Pelvis)?$/.test(b))p[b]=t.createInterpolant()}
 return{q,p,dur:c.duration}})()}
const _q=new T.Quaternion(),_v=V(),_w=V()
export class Actor{
 static async make(parent,name,body){const o=SK.clone(await template(name,body)),a=new Actor;a.o=o;a.root=grp(parent);a.root.add(o);a.b={};o.traverse(x=>{if(x.isBone)a.b[x.name.replace('Bip01_','')]=x;if(x.isMesh)x.frustumCulled=false});a.b.Bip01=a.b.Bip01||o.getObjectByName('Bip01');a.rest={};for(const k in a.b)a.rest[k]={q:a.b[k].quaternion.clone(),p:a.b[k].position.clone()};a.extra=[];return a}
 // layers: [{c,t,w}] ; keep=root xy motion removed
 pose(layers){for(const k in this.rest){this.b[k].quaternion.copy(this.rest[k].q);this.b[k].position.copy(this.rest[k].p)}
  let acc=0;for(const l of layers){const w=l.w??1;if(w<=0)continue;acc+=w;const f=w/acc,t=l.once?min(l.t,l.c.dur-.01):((l.t%l.c.dur)+l.c.dur)%l.c.dur
   for(const k in l.c.q){const b=this.b[k.replace('Bip01_','')];if(!b)continue;_q.fromArray(l.c.q[k].evaluate(t));if(f>=1)b.quaternion.copy(_q);else b.quaternion.slerp(_q,f)}
   if(l.c.p.Bip01){const e=l.c.p.Bip01.evaluate(t),b=this.b.Bip01;_v.set(e[0],e[1],e[2]);_v.x=this.rest.Bip01.p.x;_v.z=l.up=='z'?e[2]:_v.z;const y0=this.rest.Bip01.p;_v.set(l.keep?e[0]:y0.x,e[1],l.keep?e[2]:y0.z);if(f>=1)b.position.copy(_v);else b.position.lerp(_v,f)}}
  return this}
 upd(){this.root.updateWorldMatrix(true,true);return this}
 w(b){return this.b[b].getWorldPosition(V())}
 aim(b,c,dir,f=1){const B=this.b[b],C=this.b[c];const p=B.getWorldPosition(V()),e=C.getWorldPosition(V()).sub(p).normalize(),r=new T.Quaternion().setFromUnitVectors(e,dir.clone().normalize());if(f<1)r.slerp(new T.Quaternion(),1-f);const w=B.getWorldQuaternion(new T.Quaternion()).premultiply(r);B.quaternion.copy(B.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(w));B.updateWorldMatrix(false,true)}
 // two-bone IK, target = wrist position (world), pole = direction the elbow/knee points
 ik(limb,target,pole,f=1){const[a,b,c]={L:['L_UpperArm','L_Forearm','L_Hand'],R:['R_UpperArm','R_Forearm','R_Hand'],LL:['L_Thigh','L_Calf','L_Foot'],RL:['R_Thigh','R_Calf','R_Foot']}[limb];const A=this.w(a),B=this.w(b),C=this.w(c),tg=f<1?C.clone().lerp(target,f):target;const l1=A.distanceTo(B),l2=B.distanceTo(C),d=tg.clone().sub(A),L=cl(d.length(),abs(l1-l2)+.001,l1+l2-.002);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-x*x));let pl=pole.clone();if(f<1){const cur=B.clone().sub(A);cur.addScaledVector(d,-cur.dot(d)).normalize();pl=cur.lerp(pole.clone().normalize(),f)}pl.addScaledVector(d,-pl.dot(d)).normalize();const E=A.clone().addScaledVector(d,x).addScaledVector(pl,h);this.aim(a,b,E.clone().sub(A));this.aim(b,c,A.clone().addScaledVector(d,L).sub(E))}
 hand(s,dir,f=1){this.aim(s+'_Hand',s+'_Finger2',dir,f)}
 roll(s,ang){this.b[s+'_Hand'].rotateX(ang);this.b[s+'_Hand'].updateWorldMatrix(false,true)}
 curl(s,a,th=.3){for(const f of[1,2,3,4])for(const[j,m]of[['',.7],['1',1],['2',.8]]){const n=`${s}_Finger${f}${j}`;this.b[n].quaternion.copy(this.rest[n].q);this.b[n].rotateZ(a*m)}for(const j of['','1','2']){const n=`${s}_Finger0${j}`;if(!this.b[n])continue;this.b[n].quaternion.copy(this.rest[n].q);this.b[n].rotateZ(th)}}
 turn(b,y,x=0,z=0){const B=this.b[b],p=B.parent.getWorldQuaternion(new T.Quaternion()),R=this.root.getWorldQuaternion(new T.Quaternion()),q=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),wq=R.clone().multiply(q).multiply(R.clone().invert());B.quaternion.premultiply(p.clone().invert().multiply(wq).multiply(p));B.updateWorldMatrix(false,true)}
 // facial offsets are given in metres for a character facing +z, converted once to bone space
 fd(n,v){this.fc??={};const b=this.b[n];if(!b)return null;const k=n+v.join();if(this.fc[k])return this.fc[k];const sv={};for(const q in this.rest){sv[q]=[this.b[q].quaternion.clone(),this.b[q].position.clone()];this.b[q].quaternion.copy(this.rest[q].q);this.b[q].position.copy(this.rest[q].p)}const rp=this.root.position.clone(),rr=this.root.rotation.y;this.root.position.set(0,0,0);this.root.rotation.y=0;this.root.updateWorldMatrix(true,true);const w=b.getWorldPosition(V()).add(V(...v)),d=b.parent.worldToLocal(w).sub(b.position);for(const q in sv){this.b[q].quaternion.copy(sv[q][0]);this.b[q].position.copy(sv[q][1])}this.root.position.copy(rp);this.root.rotation.y=rr;this.root.updateWorldMatrix(true,true);return this.fc[k]=d}
 mv(n,v,f){if(!f)return;const d=this.fd(n,v);if(d)this.b[n].position.addScaledVector(d,f)}
 face(bl,sm=0,wo=0){for(const s of['L','R']){const k=s=='L'?1:-1;this.mv(s+'EyeBlinkTop',[0,-.010,.001],bl+sm*.15);this.mv(s+'EyeBlinkBottom',[0,.002,0],bl+sm*.5);this.mv(s+'MouthCorner',[k*.004,.006,-.001],sm);this.mv(s+'Cheek',[0,.003,.001],sm);this.mv(s+'InnerEyebrow',[0,.006,0],wo);this.mv(s+'OuterEyebrow',[0,-.002,0],wo);this.mv(s+'EyeBlinkTop',[0,.0022,0],wo);this.mv(s+'MouthCorner',[0,-.004,0],wo)}this.mv('MJaw',[0,-.006,0],wo*.7)}
 gaze(y,x=0){for(const s of['L','R'])this.b[s+'Eye']&&this.turn(s+'Eye',y,x)}
 look(y,x=0,z=0){this.turn('Neck',y*.4,x*.4,z*.4);this.turn('Head',y*.6,x*.6,z*.6)}
 wear(g){this.o.updateWorldMatrix(true,true);const R=this.root;R.add(g);g.updateWorldMatrix(true,true);this.b.Head.attach(g);return g}
 at(x,y,z,r=0){this.root.position.set(x,y,z);this.root.rotation.y=r;return this}}
export const blink=(t,o=0)=>{const u=((t+o)%3.4);return u<.16?sin(u/.16*pi):0}
