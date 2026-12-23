(async()=>{const {T,S,R,load,aim,W,H}=api,which=window.CAST
const V=(...a)=>new T.Vector3(...a)
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o})
const add=(g,m,x,y,z,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p),cyl=(r,h,m,x,y,z,p,r2=r)=>add(new T.CylinderGeometry(r2,r,h,32),m,x,y,z,p)
function ctex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647
const wood=(base)=>ctex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.strokeStyle=`rgba(${rnd()<.5?'0,0,0':'255,210,150'},${rnd()*.055})`;g.lineWidth=rnd()*2.5;const y=rnd()*h,k=rnd()*8;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+k,w*.6,y-k,w,y);g.stroke()}})
const boards=ctex(1024,1024,(g,w,h)=>{for(let i=0;i<8;i++){const v=62+rnd()*20;g.fillStyle=`rgb(${v*1.5},${v*.98},${v*.62})`;g.fillRect(i*128,0,128,h);for(let j=0;j<160;j++){g.fillStyle=`rgba(20,8,0,${rnd()*.13})`;g.fillRect(i*128+rnd()*126,rnd()*h,1+rnd()*2,60+rnd()*300)}g.fillStyle='rgba(0,0,0,.65)';g.fillRect(i*128,0,3,h)}},3,3)
const brick=(rx,ry)=>ctex(1024,512,(g,w,h)=>{g.fillStyle='#8d8173';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<8;c++){const v=.75+rnd()*.35;g.fillStyle=`rgb(${128*v},${66*v},${48*v})`;g.fillRect(c*128+(r%2)*64+4,r*64+4,120,56)}for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:200},120,${rnd()*.07})`;g.fillRect(rnd()*w,rnd()*h,3,3)}},rx,ry)
const brass=M(0xb98a3c,{metalness:.9,roughness:.32}),steel=M(0x5b5f63,{metalness:.85,roughness:.45}),blk=M(0x111111,{roughness:.35})
// identical light + camera for every option
const key=new T.DirectionalLight(0xffe2ba,3.1);key.position.set(2.6,4,4.2);key.castShadow=true;Object.assign(key.shadow.camera,{left:-3,right:3,top:3.5,bottom:-2});key.shadow.mapSize.set(4096,4096);key.shadow.normalBias=.012;key.shadow.radius=4;S.add(key)
const rim=new T.DirectionalLight(0xa9c8ff,1.5);rim.position.set(-3,3,-1.5);S.add(rim);S.add(new T.HemisphereLight(0xfff0dd,0x5a4433,.75))
const C=new T.PerspectiveCamera(27,W/H,.1,100);C.position.set(.25,1.42,4.55);C.lookAt(.02,.94,0)
window.recolor=Object.fromEntries(['Business_Female_03','Business_Male_02','Business_Male_04','Delivery_Male_01'].map(n=>[n,{body:'m/'+n+'/body_1930.png'}]))
const arm=(c,s,u,f,h)=>{const k='Bip01_'+s+'_';aim(c.b[k+'UpperArm'],c.b[k+'Forearm'],V(...u));aim(c.b[k+'Forearm'],c.b[k+'Hand'],V(...f));if(h)aim(c.b[k+'Hand'],c.b[k+'Finger2'],V(...h))}
const curl=(c,s,a,th=.3)=>{for(const f of [1,2,3,4])for(const j of ['','1','2'])c.b[`Bip01_${s}_Finger${f}${j}`].rotateZ(a*(j==''?.7:1));for(const j of ['','1','2'])c.b[`Bip01_${s}_Finger0${j}`]?.rotateZ(th)}
const head=(c,y,x=0)=>{const h=c.b.Bip01_Head,p=h.parent.getWorldQuaternion(new T.Quaternion()),q=new T.Quaternion().setFromEuler(new T.Euler(x,y,0,'YXZ'));h.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));h.updateWorldMatrix(false,true)}
const wear=(c,g)=>{S.add(g);g.position.x+=0;g.updateMatrixWorld(true);c.b.Bip01_Head.attach(g)}
const felt=M(0x3a2a1d,{roughness:.95,side:T.DoubleSide}),tweed=M(0xffffff,{roughness:1,side:T.DoubleSide,map:ctex(256,256,(g,w,h)=>{g.fillStyle='#5a5245';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'rgba(20,16,12,.35)':'rgba(190,175,150,.22)';g.fillRect(rnd()*w,rnd()*h,2,2)}},3,3)})
function fedora(){const g=new T.Group(),pr=[[0,.112],[.05,.118],[.078,.112],[.088,.09],[.094,.03],[.097,0],[.115,-.004],[.15,.0],[.163,.007],[.163,.01]].map(p=>new T.Vector2(...p))
 const l=new T.LatheGeometry(pr,64),p=l.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>.085)p.setY(i,y-.03*Math.exp(-x*x/.0009)*(y-.085)/.03);p.setX(i,x*(y>.05&&z>0?1-.18*(z/.1)*(y/.11):1));if(z>.11)p.setY(i,y-.016*(z-.11)/.05)}
 l.computeVertexNormals();add(l,felt,0,0,0,g);const b=cyl(.0985,.026,M(0x17100c,{roughness:.6}),0,.017,0,g,.0965);g.scale.set(.93,1,1.13);return g}
function flatcap(){const g=new T.Group(),s=new T.SphereGeometry(1,48,32,0,7,0,Math.PI*.56),p=s.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)*.112,y=p.getY(i)*.075,z=p.getZ(i)*.136;y-=z*.18;z+=.008;p.setXYZ(i,x,y,z)}s.computeVertexNormals();add(s,tweed,0,0,0,g)
 const b=add(new T.SphereGeometry(1,40,16),tweed,0,-.027,.108,g);b.scale.set(.082,.010,.062);b.rotation.x=.28;return g}
const floor=(m)=>{const f=add(new T.PlaneGeometry(12,12),m,0,0,0);f.rotation.x=-Math.PI/2;return f}
if(which==1){floor(M(0xffffff,{map:boards,roughness:.6}))
 box(8,4,.1,M(0x6f7a68),0,2,-2.2);box(8,1.1,.14,M(0xffffff,{map:wood('#4d2c18')}),0,.55,-2.18)
 const w=M(0xffffff,{map:wood('#5a3118'),roughness:.45});for(const x of [-1.05,.15,1.35]){box(1.16,1.35,.3,w,x,1.42,-1.3);box(1.04,1.16,.02,M(0x17130f),x,1.42,-1.14);box(1.16,.09,.75,w,x,.76,-1.05);box(1.16,.72,.4,w,x,.36,-1.25)
  const ring=new T.InstancedMesh(new T.TorusGeometry(.0125,.0045,8,16),brass,220);const lamp=new T.InstancedMesh(new T.SphereGeometry(.008,8,8),new T.MeshStandardMaterial({color:0xffcc77,emissive:0xffa030,emissiveIntensity:2.4}),40);let k=0,q=0;const m=new T.Matrix4();for(let r=0;r<11;r++)for(let c=0;c<20;c++){m.setPosition(x-.475+c*.05,.95+r*.09,-1.125);ring.setMatrixAt(k++,m);if(rnd()<.17&&q<40){m.setPosition(x-.475+c*.05,.985+r*.09,-1.125);lamp.setMatrixAt(q++,m)}}lamp.count=q;S.add(ring,lamp)
  for(let i=0;i<7;i++){const a=V(x-.45+rnd()*.9,.81,-.95),b=V(x-.45+rnd()*.9,1+rnd()*.8,-1.11),mid=a.clone().lerp(b,.5).add(V(0,-.12,.12));add(new T.TubeGeometry(new T.CatmullRomCurve3([a,mid,b]),24,.006,8),M([0x8a1f1a,0x2f5b3a,0xb08a4a][i%3]),0,0,0);const pl=cyl(.009,.05,brass,b.x,b.y,b.z+.02);pl.rotation.x=Math.PI/2}}
 const c=await load('Business_Female_03');S.add(c.o);
 const g=new T.Group();const band=add(new T.TorusGeometry(.108,.0045,10,48,Math.PI),steel,0,1.655,.0,g);band.scale.set(1,1.02,1);for(const s of [-1,1]){const e=cyl(.031,.022,blk,s*.108,1.645,.0,g);e.rotation.z=Math.PI/2}
 add(new T.TubeGeometry(new T.CatmullRomCurve3([V(.112,1.635,.01),V(.112,1.57,.07),V(.065,1.548,.125),V(.03,1.555,.135)]),30,.0035,8),steel,0,0,0,g);const mm=cyl(.012,.03,blk,.024,1.557,.137,g,.021);mm.rotation.z=1.2;wear(c,g)
 arm(c,'R',[-.28,-1,.05],[-.02,-.95,.32]);curl(c,'R',.22,.1);arm(c,'L',[.25,-1,.1],[-.05,.25,1],[-.1,.45,1]);curl(c,'L',.75,.35)
 const h=c.b.Bip01_L_Finger1.getWorldPosition(V());const p=cyl(.007,.09,brass,h.x-.02,h.y+.02,h.z+.05);p.rotation.x=.9;add(new T.TubeGeometry(new T.CatmullRomCurve3([V(h.x-.02,h.y-.01,h.z+.015),V(h.x+.05,h.y-.3,h.z),V(h.x+.2,.85,-.4),V(h.x+.3,.8,-.95)]),40,.007,8),M(0x8a1f1a),0,0,0)
 head(c,.22,.03);c.o.rotation.y=.12}
if(which==2){floor(M(0xffffff,{map:boards,roughness:.55}))
 const pl=M(0x8c8168);box(3.2,4,.2,pl,-2.55,2,-1.5);box(3,4,.2,pl,2.45,2,-1.5);box(2,1,.2,pl,0,.35,-1.5);box(2.2,1.4,.2,pl,0,3.3,-1.5)
 const w=M(0xffffff,{map:wood('#54301a'),roughness:.5});for(const x of [-.98,.98])box(.1,1.9,.28,w,x,1.72,-1.46);box(2.05,.1,.42,w,0,.86,-1.4);box(2.05,.08,.28,w,0,1.75,-1.46);box(.05,1.8,.1,w,0,1.7,-1.46);box(8,.8,.06,w,0,.4,-1.37)
 S.add(new T.Mesh(new T.PlaneGeometry(30,16),new T.MeshBasicMaterial({map:ctex(64,256,(g,a,b)=>{const q=g.createLinearGradient(0,0,0,b);q.addColorStop(0,'#8fb3cf');q.addColorStop(1,'#f0dfc0');g.fillStyle=q;g.fillRect(0,0,a,b)})}))).children.at(-1).position.set(0,2,-26)
 for(let i=0;i<6;i++){const hh=5+rnd()*5,bw=3.2,x=-8+i*3.3;box(bw,hh,2,M(0xffffff,{map:brick(2,hh/1.6)}),x,hh/2-4.5,-19);for(let f=0;f<hh-1;f+=1.3)for(let k=0;k<3;k++)box(.5,.8,.1,M(0x26323b,{roughness:.2}),x-1+k,f-3.9,-17.98);box(bw+.2,.25,2.3,M(0xb3a68e),x,hh-4.5,-19)}
 const c=await load('Business_Male_02');S.add(c.o);const f=fedora();f.position.set(0,1.722,.018);f.rotation.x=-.06;wear(c,f)
 arm(c,'L',[.3,-1,.0],[.05,-1,.25]);curl(c,'L',.3,.1);arm(c,'R',[-.3,-1,.18],[.18,.42,1],[.25,.25,1]);curl(c,'R',.6,.25)
 const p=c.b.Bip01_R_Finger1.getWorldPosition(V()),g=new T.Group(),ch=M(0xf2ead8,{roughness:.25,side:T.DoubleSide});add(new T.LatheGeometry([[0,0],[.024,0],[.034,.02],[.042,.075],[.039,.075],[.031,.02],[0,.008]].map(q=>new T.Vector2(...q)),40),ch,0,0,0,g);add(new T.TorusGeometry(.02,.005,8,24),ch,-.05,.042,0,g);cyl(.038,.002,M(0x2a1408,{roughness:.15}),0,.064,0,g);g.position.set(p.x+.05,p.y-.04,p.z+.045);S.add(g)
 head(c,.18,.04);c.o.rotation.y=0}
if(which==3){const dirt=ctex(512,512,(g,w,h)=>{g.fillStyle='#6d5842';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=rnd();g.fillStyle=`rgba(${v<.5?'30,20,10':'190,165,130'},${rnd()*.25})`;const r=1+rnd()*4;g.fillRect(rnd()*w,rnd()*h,r,r)}},5,5);floor(M(0xffffff,{map:dirt,roughness:1,bumpMap:dirt,bumpScale:1.2}))
 const tim=M(0xffffff,{map:wood('#80603c')});box(9,3,.5,M(0xffffff,{map:brick(9,6)}),0,3.0,-1.75);box(9,.34,.75,steel,0,1.33,-1.65);
 for(const x of [-1.5,-.55,.55,1.5]){const r=cyl(.12,1.1,steel,x,.42,-1.5);r.rotation.x=Math.PI/2}box(9,.15,1.2,tim,0,.22,-1.55);box(9,.13,1.1,tim,0,.61,-1.55);box(9,.14,1.6,tim,0,.07,-1.55)
 for(const x of [-1.05,.95]){cyl(.13,.2,M(0x7d2319,{metalness:.4,roughness:.5}),x,.78,-1.15,S,.1);cyl(.05,.34,steel,x,1.0,-1.15);cyl(.09,.04,steel,x,1.16,-1.15)}box(9,4,.1,M(0x1b1612),0,1,-2.6)
 const c=await load('Business_Male_04');S.add(c.o);c.o.position.x=.27;const f=flatcap();f.position.set(.27,1.742,.012);wear(c,f)
 arm(c,'R',[-.28,-1,.05],[-.08,-1,.22]);arm(c,'L',[.25,-1,.12],[-.25,.05,1],[-.35,.12,1]);curl(c,'L',.55,.2);curl(c,'R',.9,.4)
 const lp=c.b.Bip01_L_Finger2.getWorldPosition(V());const pr=cyl(.036,.4,M(0xc9d6df,{roughness:.8}),lp.x-.01,lp.y+.015,lp.z-.0);pr.rotation.z=1.35
 head(c,-.1,.03)
 const d=await load('Delivery_Male_01');S.add(d.o);const g2=flatcap();g2.scale.setScalar(1.09);g2.position.set(0,1.76,.008);wear(d,g2);
 arm(d,'R',[-.3,-1,.1],[-.1,-.6,.8]);arm(d,'L',[.28,-1,.06],[.08,-1,.3]);curl(d,'L',.4);curl(d,'R',1.0,.5);const rp=d.b.Bip01_R_Finger2.getWorldPosition(V());const hd=new T.Group();const bar=cyl(.016,1.25,steel,rp.x+.02,rp.y-.28,rp.z-.0,hd);S.add(hd);d.o.attach(hd);head(d,.35,0);d.o.position.set(-.40,0,-.62);d.o.rotation.y=.3}
R.render(S,C);return R.domElement.toDataURL()})()
