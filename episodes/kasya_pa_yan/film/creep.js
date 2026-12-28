import {T,V,pi,sin,cos,max,mix,cl,M,add,ctex,tex,Actor,rnd,blink} from './lib.js'
export const clock={t:0};
const eyeT=ctex(512,512,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const a=rnd()*6.3,r=250;g.strokeStyle='rgba(190,40,30,.28)';g.lineWidth=1.6;g.beginPath();let x=256+cos(a)*r,y=256+sin(a)*r;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(256-x)*.12+(rnd()-.5)*22;y+=(256-y)*.12+(rnd()-.5)*22;g.lineTo(x,y)}g.stroke()}
 g.fillStyle='#2a1508';g.beginPath();g.arc(256,256,42,0,7);g.fill();g.fillStyle='#5a3012';g.beginPath();g.arc(256,256,34,0,7);g.fill();g.fillStyle='#050302';g.beginPath();g.arc(256,256,19,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(243,241,8,0,7);g.fill()})
const eyeM=new T.MeshStandardMaterial({map:eyeT,roughness:.12,emissive:0xffffff,emissiveMap:eyeT,emissiveIntensity:.18})
const teethT=ctex(1024,128,(g,w,h)=>{g.fillStyle='#e9e2c9';g.fillRect(0,0,w,h);for(let i=0;i<=16;i++){const x=i*64;const q=g.createLinearGradient(x-14,0,x+14,0);q.addColorStop(0,'rgba(60,40,20,0)');q.addColorStop(.5,'rgba(50,30,15,.85)');q.addColorStop(1,'rgba(60,40,20,0)');g.fillStyle=q;g.fillRect(x-14,0,28,h)}const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(150,40,50,.85)');q.addColorStop(.25,'rgba(150,40,50,0)');g.fillStyle=q;g.fillRect(0,0,w,h)})
const teethM=new T.MeshStandardMaterial({map:teethT,roughness:.25,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x1a0406,roughness:.8,side:T.DoubleSide})
const eyeG=new T.SphereGeometry(1,40,28);eyeG.rotateY(-pi/2) // texture centre looks along +z
// one-time setup: rest-pose anchors in head space, own copy of the head material
export async function prep(a,name){a.hm=null;a.o.traverse(m=>{if(m.isMesh){const L=[].concat(m.material).map(k=>{if(k.map?.source?.data?.src?.includes('/h.png')){return a.hm??=k.clone()}if(k.map?.source?.data?.src?.includes('/b.png'))return a.bm??=k.clone();return k});m.material=L.length>1?L:L[0]}})
 a.mN=a.hm.map;a.bN=a.bm.map;a.bP=await tex('m/'+name+'/bp.png',1);a.mP=await tex('m/'+name+'/hp.png',1);const s=a.root;s.position.set(0,0,0);s.rotation.set(0,0,0);a.pose([]).upd();a.eyes=[];const H=a.b.Head;a.R0={}
 for(const k of['L','R']){const p=a.w(k+'Eye'),g=new T.Group();a.R0[k]=p.clone();g.position.copy(p);s.add(g);g.updateWorldMatrix(true,true);const e=new T.Mesh(eyeG,eyeM);e.scale.setScalar(.0165);e.position.z=.004;g.add(e);H.attach(g);g.visible=false;a.eyes.push({g,e,q:g.quaternion.clone()})}
 const c=a.w('LMouthCorner').add(a.w('RMouthCorner')).multiplyScalar(.5);a.mc=c;const mk=(y,fl)=>{const q=new T.CylinderGeometry(.036,.033,.012,28,1,true,-1.05,2.1),o=new T.Mesh(q,teethM);if(fl)o.rotation.z=pi;const g=new T.Group();g.add(o);g.position.set(c.x,c.y+y,c.z-.032-(fl?.006:0));s.add(g);g.updateWorldMatrix(true,true);if(fl)o.scale.x=-1;return g}
 a.tU=mk(.003);a.tD=mk(-.011,1);H.attach(a.tU);(a.b.MJaw||H).attach(a.tD);a.tU.visible=a.tD.visible=false;return a}
// human proportions always: no neck stretch, natural skin. mouth 0..1 opening, grin smile width (negative = worried)
// eye 0 = the character's own eyes; only a shocked character gets eye > 0 (wide open eyes)
export function creep(a,{k=1,mouth=.5,grin=1,gy=0,gx=0,eye=0,bl}={}){a.hm.map=a.mN;a.bm.map=a.bN;const sm=Math.max(0,grin),wo=Math.max(0,-grin),on=eye>.05
 for(const s of['L','R']){const d=s=='L'?1:-1;a.mv(s+'EyeBlinkTop',[d*.0005,.0075,.0022],eye);a.mv(s+'EyeBlinkBottom',[0,-.0052,.0018],eye);a.mv(s+'EyeBlinkTop',[0,-.0018,0],sm*(1-Math.min(1,eye)));a.mv(s+'EyeBlinkBottom',[0,.0022,0],sm*(1-Math.min(1,eye)))
  a.mv(s+'InnerEyebrow',[0,.009,.001],eye+wo*.6);a.mv(s+'OuterEyebrow',[0,.008,0],eye);a.mv(s+'OuterEyebrow',[0,.004,0],sm*.8)
  a.mv(s+'MouthCorner',[d*.010,.0105,-.005],sm);a.mv(s+'MouthCorner',[-d*.002,-.005,0],wo);a.mv(s+'Cheek',[d*.002,.005,.003],sm);a.mv(s+'UpperLip',[d*.003,.0025,.0005],sm);a.mv(s+'Upperlip',[d*.003,.0025,.0005],sm);a.mv(s+'Lowerlip',[d*.004,-.001,0],sm);a.mv(s+'LowerLip',[d*.004,-.001,0],sm)}
 a.mv('MUpperLip',[0,.0028,0],k);a.mv('MJaw',[0,-.024,-.003],mouth*k);if(!on){const q=bl??blink(clock.t,a.ph||0);for(const s of['L','R']){a.mv(s+'EyeBlinkTop',[0,-.010,.001],q);a.mv(s+'EyeBlinkBottom',[0,.002,0],q)}}
 if(!on)a.gaze(Math.max(-.42,Math.min(.42,gy)),Math.max(-.25,Math.min(.25,gx)));
 a.eyes.forEach(E=>{E.g.visible=on;E.e.scale.setScalar(.0142+.0026*eye);E.e.rotation.set(gx,gy,0)});a.tU.visible=a.tD.visible=sm>.3&&mouth>.12;a.tD.visible=a.tD.visible&&mouth>.3}
export const shock=(a,e=.8,m=.6,gy=0,gx=0)=>creep(a,{eye:e,mouth:m,grin:-.6,gy,gx})
export const calm=a=>{a.hm.map=a.mN;a.bm.map=a.bN;a.eyes.forEach(E=>E.g.visible=false);a.tU.visible=a.tD.visible=false}
