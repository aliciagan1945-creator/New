import {T,V,pi,sin,cos,min,max,abs,floor,cl,ease,mix,ss,lin,rnd,seed,tex,mats,M,tint,wuv,add,bg,box,beam,cyl,ball,rod,setRod,tubeG,grp,inst,ctex} from './lib.js'
import {mergeGeometries as merge} from 'three/addons/utils/BufferGeometryUtils.js'
export const BW=28,BD=24,GH=5,FH=3.9,NF=8,TOP=GH+FH*7
const glassM=new T.MeshStandardMaterial({color:0x20292e,roughness:.09,metalness:.25,envMapIntensity:1.5})
// facade with real recessed windows. skip(face,bay,floor) leaves an open bay
export function facade(p,o){const{w,d,nx,nz,fl,fh=3.9,gh=fh,wall,trim,skip=()=>0,perFloor,frameC=0x2b2a26,shade=.45}=o,G={wall:[],trim:[],frame:[],shade:[],pane:Array.from({length:perFloor?fl:1},()=>[])},H=gh+fh*(fl-1)
 const s=wall.userData.s
 for(let f=0;f<4;f++){const L=f%2?d:w,D=f%2?w:d,n=f%2?nz:nx,bw=L/n,ang=[0,pi/2,pi,-pi/2][f],R=new T.Matrix4().makeRotationY(ang),off=rnd()
  const put=(k,W,Hh,Dd,x,y,z,mt)=>{const g=new T.BoxGeometry(W,Hh,Dd);g.translate(x,y,z);if(mt)wuv(g,mt.userData.s,off,0);g.applyMatrix4(R);(Array.isArray(k)?k:G[k]).push(g)}
  const zf=D/2,th=.45,ww=bw*(o.wr||.5)
  for(let k=0;k<fl;k++){const y0=k?gh+fh*(k-1):0,h=k?fh:gh,wh=k?h*.56:h*.6,ys=y0+(k?h*.24:h*.2),lowMat=k?wall:(o.base||wall),lk=k?'wall':(o.base?'trim':'wall')
   put(lk,L,ys-y0,th,0,(y0+ys)/2,zf-th/2,lowMat);put(lk,L,y0+h-ys-wh,th,0,(ys+wh+y0+h)/2,zf-th/2,lowMat)
   for(let i=0;i<=n;i++){const e=i==0||i==n,W=(bw-ww)*(e?.5:1),x=-L/2+i*bw+(i==0?W/2:i==n?-W/2:0);put(lk,W,wh,th,x,ys+wh/2,zf-th/2,lowMat);if(o.pil&&k&&!e)put('wall',.5,h,.16,x,y0+h/2,zf+.08,wall)}
   for(let i=0;i<n;i++){const x=-L/2+(i+.5)*bw;put('trim',ww+.3,.14,.22,x,ys-.07,zf+.05,trim);put('trim',ww+.36,.26,.1,x,ys+wh+.13,zf+.03,trim)
    const sk=skip(f,i,k),t=.07,zr=zf-.3;if(sk!=2)for(const[a,b,c,e]of[[ww,t,0,-wh/2+t/2],[ww,t,0,wh/2-t/2],[t,wh,-ww/2+t/2,0],[t,wh,ww/2-t/2,0],[ww,t*.8,0,.0],[t*.7,wh,0,0]])put('frame',a,b,.08,x+c,ys+wh/2+e,zr)
    if(!sk){const g=new T.PlaneGeometry(ww,wh);g.translate(x,ys+wh/2,zr-.02);g.applyMatrix4(R);G.pane[perFloor?k:0].push(g);if(rnd()<shade){const q=wh*(.2+rnd()*.4),u=new T.PlaneGeometry(ww-.12,q);u.translate(x,ys+wh-q/2-.05,zr-.012);u.applyMatrix4(R);G.shade.push(u)}}}}
  for(const[y,h,dd]of o.bands||[[gh,.3,.25],[H+.1,.55,.6],[H-.35,.2,.3]])put('trim',L+dd*2,h,dd,0,y,zf+dd/2,trim)
  put('wall',L,1.2,.35,0,H+.9,zf-.18,wall);put('trim',L+.2,.16,.6,0,H+1.55,zf-.15,trim)
  if(o.dent)for(let i=0;i<L/.7;i++)put('trim',.3,.32,.4,-L/2+.35+i*.7,H-.3,zf+.2,trim)}
 const g=grp(p),out={g,panes:[]};const mk=(l,m)=>l.length&&add(g,merge(l),m);mk(G.wall,wall);mk(G.trim,trim);mk(G.frame,M(frameC,{roughness:.6}));const sh=mk(G.shade,M(0xb9b09a,{roughness:.95}));if(sh)sh.castShadow=false
 G.pane.forEach(l=>{const m=perFloor?glassM.clone():glassM;if(perFloor){m.emissive=new T.Color(0xffb45e);m.emissiveIntensity=0}const q=mk(l,m);q.castShadow=false;out.panes.push(m)})
 if(!o.open){const c=box(g,mats.roof,0,H+.35,0,w-.6,.1,d-.6)}else box(g,mats.roof,0,H+.35,0,w-.6,.1,d-.6)
 if(!o.noCore){const c=add(g,new T.BoxGeometry(w-1.4,H,d-1.4),M(0x15130f),0,H/2,0);c.castShadow=true}
 out.H=H;return out}
export function roofStuff(g,H,w,d,k){box(g,mats.brickd,w*.2,H+1.7,-d*.2,4,2.8,4);for(let i=0;i<3;i++)cyl(g,mats.steel,-w*.25+i*1.6,H+1,-d*.1+i,.25,1.3)
 if(k){const t=grp(g,-w*.22,H+.4,-d*.22);for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])rod(t,mats.steel,[x*1.2,0,z*1.2],[x*1,3,z*1],.07);cyl(t,mats.timber,0,4.4,0,1.55,2.8);cyl(t,mats.roof,0,6.3,0,1.7,1,.05);for(const y of[3.4,4.3,5.2]){const r=add(t,new T.TorusGeometry(1.57,.03,6,40),mats.steel,0,y,0);r.rotation.x=pi/2}}}
export function car(p,c1=0x1c2b2a,c2=0x0c0c0c){const g=grp(p),P=new T.MeshStandardMaterial({color:c1,roughness:.22,metalness:.35}),K=new T.MeshStandardMaterial({color:c2,roughness:.25,metalness:.3}),chr=new T.MeshStandardMaterial({color:0xcfcfca,metalness:1,roughness:.18}),rub=M(0x15140f,{roughness:.95})
 const ext=(pts,w,m,z=0,bev=.04)=>{const s=new T.Shape(pts.map(q=>new T.Vector2(...q)));const e=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelSize:bev,bevelThickness:bev,bevelSegments:3});e.translate(0,0,-w/2+bev);return add(g,e,m,0,0,z)}
 ext([[-1.75,.62],[1.55,.62],[1.6,1.12],[.55,1.18],[.42,1.2],[-1.62,1.2],[-1.8,1.0]],1.25,P);ext([[-1.6,1.2],[.42,1.2],[.36,1.78],[.2,1.86],[-1.45,1.86],[-1.58,1.74]],1.3,P)
 ext([[-1.58,1.86],[.3,1.86],[.2,1.95],[-1.4,1.95]],1.22,K)
 for(const s of[-1,1])for(const[x,w]of[[-1.12,.55],[-.42,.66],[.12,.3]])box(g,glassM,x,1.52,s*.655,w,.42,.02);box(g,glassM,.41,1.5,0,.02,.42,1.05);box(g,glassM,-1.62,1.5,0,.02,.3,.7)
 for(const z of[-.71,.71]){for(const x of[-1.3,1.25]){const w=grp(g,x,.38,z);w.userData.wheel=1;const t=add(w,new T.TorusGeometry(.31,.075,12,36),rub);const h=cyl(w,chr,0,0,0,.07,.14);h.rotation.x=pi/2;for(let i=0;i<10;i++){const a=i*pi/5;rod(w,P,[cos(a)*.06,sin(a)*.06,0],[cos(a)*.25,sin(a)*.25,0],.014)}
   const f=add(g,new T.TorusGeometry(.46,.13,10,24,pi*.92),K,x,.4,z);f.rotation.z=.12;f.scale.z=1.15}box(g,K,0,.42,z,1.7,.05,.3)}
 box(g,chr,1.64,.9,0,.06,.56,.62);box(g,K,1.675,.9,0,.02,.46,.5);for(const z of[-.42,.42]){const h=ball(g,chr,1.72,.98,z,.13);h.scale.x=.8;const q=ball(g,M(0xfff2cc,{roughness:.1}),1.79,.98,z,.1);q.scale.x=.5}box(g,chr,1.95,.52,0,.04,.09,1.6);box(g,chr,-1.95,.52,0,.04,.09,1.5)
 const sp=add(g,new T.TorusGeometry(.3,.08,10,30),rub,-1.86,.9,0);sp.rotation.y=pi/2;g.userData.roll=d=>g.traverse(o=>{if(o.userData.wheel)o.rotation.z=-d/.385});return g}
export function build(S){seed(21);const W={g:grp(S)},g=W.g
 const sw=tint(mats.conc,0xffffff),st=mats.stone
 // ground (street level y=0). pit: x[-20,37] z[-48,16.5] depth 1.7
 const PIT=[-20,37,-48,16.5];const slab=(m,x0,x1,z0,z1,y,h=.4)=>box(g,m,(x0+x1)/2,y-h/2,(z0+z1)/2,x1-x0,h,z1-z0)
 slab(mats.asph,-160,160,20,32,0);slab(mats.asph,-34,-24,-160,20,0);slab(mats.asph,-34,-24,32,160,0)
 slab(sw,-20.0,160,16.5,20,.14);slab(sw,-24,-20,-160,20,.14);slab(sw,-160,-34,16,20,.14);slab(sw,-160,-34,32,36,.14);slab(sw,-24,160,32,36,.14);slab(sw,-38,-34,-160,16,.14)
 const fd=M(0x6b5c46,{roughness:1});slab(fd,-160,-38,-160,16,.1);slab(fd,-160,160,36,160,.1);slab(fd,37,160,-160,16.5,.1);slab(fd,-20,37,-160,-48,.1)
 const joints=[];for(let x=-19;x<120;x+=1.75)joints.push({p:[x,.142,18.25],s:[.02,.004,3.5]});for(let x=-24;x<120;x+=1.75)joints.push({p:[x,.142,34],s:[.02,.004,4]});for(let z=-60;z<20;z+=1.75)joints.push({p:[-22,.142,z],s:[4,.004,.02]});inst(g,new T.BoxGeometry(1,1,1),M(0x35322d),joints,false)
 slab(st,-24,160,19.8,20.05,.15);slab(st,-160,160,31.95,32.2,.15);slab(st,-24.05,-23.8,-160,20,.15);slab(st,-34.2,-33.95,-160,20,.15)
 const dash=[];for(let x=-150;x<150;x+=4)dash.push({p:[x,.004,26],s:[1.8,.01,.12]});inst(g,new T.BoxGeometry(1,1,1),M(0xb8b19c),dash,false)
 for(const z of[24.9,27.1])slab(mats.steel,-160,160,z-.05,z+.05,.012,.05)
 // pit
 const pit=W.pit=grp(g);box(pit,mats.conc,8.5,-1.8,-15.75,57,.2,64.5);for(const[x,z,w,d]of[[8.5,16.45,57,.1],[8.5,-47.95,57,.1],[-19.95,-15.75,.1,64.5],[36.95,-15.75,.1,64.5]])beam(pit,mats.timber,x,-.85,z,w,1.75,d)
 const posts=[];for(let x=-19;x<37;x+=2.2)posts.push({p:[x,-.75,16.32]});inst(pit,bg(.2,1.9,.2,mats.timber),mats.timber,posts)
 const cover=W.cover=grp(g);box(cover,tint(mats.dirt,0x9aa06a),8.5,-.1,-15.75,57,.4,64.5);box(cover,sw,16,-.02,14.4,5,.3,4.4)
 // --- main building
 const B=W.B=grp(g),open=(f,i,k)=>f==0&&k==2&&(i==4||i==5)?1:f==0&&((k==2&&i==1)||(k==3&&(i==3||i==6))||(k==4&&(i==1||i==4))||(k==1&&(i==5||i==2))||(k==5&&i==5))?1:f==0&&k==0&&i==3?2:0;W.isOpen=open
 const wall=mats.brick;W.F=facade(B,{w:BW,d:BD,nx:7,nz:6,fl:NF,fh:FH,gh:GH,wall,trim:st,base:st,skip:open,perFloor:1,noCore:1,pil:1,dent:1,frameC:0x3a3226,shade:.35})
 // inner cores leave front rooms hollow
 add(B,new T.BoxGeometry(BW-1.2,TOP,BD-7),M(0x14120f),0,TOP/2,-2.9);for(let k=1;k<NF;k++)box(B,mats.plaster,0,GH+FH*(k-1)-.13,8.6,BW-.9,.26,6)
 roofStuff(B,W.F.H,BW,BD,1);const pt=M(0x8f8a74);W.rooms=[];for(let i=0;i<7;i++)for(let k=1;k<NF;k++)if(open(0,i,k)&&!(k==2&&(i==4||i==5))){const x=-BW/2+(i+.5)*4,y=GH+FH*(k-1);const wl=mats.plaster;box(B,wl,x-1.7,y+1.9,9.7,.1,3.7,3.2);box(B,wl,x+(i==6?1.35:1.7),y+1.9,9.7,.1,3.7,3.2);box(B,tint(wl,0xd8c79c),x,y+1.9,8.15,3.5,3.7,.1);const l=ball(B,new T.MeshStandardMaterial({color:0xfff0cc,emissive:0xffcf88,emissiveIntensity:2.2}),x,y+3.05,9.8,.2);l.castShadow=false;rod(B,M(0x222222),[x,y+3.2,9.8],[x,y+3.7,9.8],.015);W.rooms.push([x,y,k,i])}
 // entrance
 const E=W.E=grp(B,0,0,BD/2);box(E,st,-1.75,2.2,.25,.7,4.4,.8);box(E,st,1.75,2.2,.25,.7,4.4,.8);box(E,st,0,4.55,.3,5,.75,1);const sign=add(E,new T.PlaneGeometry(4.7,.52),new T.MeshStandardMaterial({roughness:.8,map:ctex(1880,208,(c,w,h)=>{c.fillStyle='#9a8f7a';c.fillRect(0,0,w,h);c.fillStyle='#2b2118';c.font='700 118px "Liberation Serif"';c.textAlign='center';c.textBaseline='middle';c.fillText('INDIANA BELL TELEPHONE CO.',w/2,h/2+6)})}),0,4.55,.812);sign.castShadow=false
 const brz=new T.MeshStandardMaterial({color:0x5c4022,metalness:.7,roughness:.42});box(E,M(0x080706),0,2.1,-.6,2.8,4.2,.1);for(const s of[-1,1]){const dr=grp(E,s*1.35,0,-.12);dr.rotation.y=s*1.15;box(dr,brz,-s*.67,1.35,0,1.3,2.6,.07);box(dr,glassM,-s*.67,1.6,.0,.85,1.6,.08)}box(E,brz,0,2.75,-.12,2.7,.12,.12);box(E,glassM,0,3.45,-.14,2.7,1.3,.05);box(E,mats.stone,0,-.06,.4,3.1,.24,1.3)
 for(const s of[-1,1]){rod(E,brz,[s*1.75,3.1,.65],[s*1.75,3.35,.85],.03);ball(E,new T.MeshStandardMaterial({color:0xfff0d0,emissive:0xffd79a,emissiveIntensity:.8}),s*1.75,3.55,.88,.2)}
 // steel grillage + rollers that travel with the building
 const U=W.U=grp(B),ib=(L)=>{const a=[bg(L,.045,.24,mats.steel),bg(L,.36,.03,mats.steel),bg(L,.045,.24,mats.steel)];a[0].translate(0,.2,0);a[2].translate(0,-.2,0);return merge(a)}
 const lx=[],lz=[];for(let z=-12;z<=12;z+=2.4)lx.push({p:[0,-.23,z]});inst(U,ib(29.6),mats.steel,lx);for(let x=-13.2;x<=13.3;x+=2.4)lz.push({p:[x,-.2,0],r:[0,pi/2,0]});inst(U,ib(25.4),mats.steel,lz)
 W.rollN=[];for(let z=-12;z<=12;z+=2.4)for(let x=-13.8;x<=13.8;x+=1.2)W.rollN.push([x,z]);W.rolls=inst(g,new T.CylinderGeometry(.12,.12,.62,24),new T.MeshStandardMaterial({color:0xb4b2ac,metalness:.75,roughness:.34,roughnessMap:mats.steel.roughnessMap,normalMap:mats.steel.normalMap}),W.rollN.map(()=>({p:[0,0,0]})))
 W.runs=grp(pit);const rw=[];for(let z=-12;z<=12;z+=2.4)rw.push({p:[8,-.42,z]});inst(W.runs,ib(52),mats.steel,rw.map(r=>({p:r.p,s:[1,.14,1.2]})));const cr=[];for(let z=-12;z<=12;z+=2.4)for(let x=-17;x<34;x+=1.7){cr.push({p:[x,-.62,z],s:[1,1,1]});cr.push({p:[x,-1.0,z]});cr.push({p:[x,-1.42,z]})}inst(W.runs,bg(.34,.36,1.35,mats.timber),mats.timber,cr);const lo=[];for(let z=-12;z<=12;z+=2.4)for(const y of[-.82,-1.22])for(const q of[-.4,.4])lo.push({p:[8,y,z+q]});const lg=new T.BoxGeometry(51,.1,.2);wuv(lg,1.1);inst(W.runs,lg,mats.timber,lo)
 // old foundation
 const O=W.O=grp(pit,16,0,0);const ob=[];for(let x=-13.5;x<=13.6;x+=1.35)for(const y of[-1.34,-.74])ob.push({p:[x+(y<-1?.3:0),y,11.85]},{p:[x,y,-11.85]});inst(O,bg(1.28,.56,.7,mats.stone),mats.stone,ob);const oz=[];for(let z=-11;z<=11;z+=1.35)for(const y of[-1.34,-.74])oz.push({p:[-13.85,y,z],r:[0,pi/2,0]},{p:[13.85,y,z],r:[0,pi/2,0]});inst(O,bg(1.28,.56,.7,mats.stone),mats.stone,oz)
 // walkway bridging sidewalk to the door
 const K=W.K=grp(B,0,0,12);{const pl=[];for(let z=.6;z<6.9;z+=.2)pl.push({p:[0,-.07,z]});inst(K,bg(3.1,.07,.185,mats.deck),mats.deck,pl);for(const s of[-1,1]){beam(K,mats.timber,s*1.4,-.2,3.6,.14,.2,6.6);beam(K,mats.timber,s*1.5,.98,3.6,.09,.07,6.6);beam(K,mats.timber,s*1.5,.52,3.6,.06,.06,6.6);for(let i=0;i<5;i++)beam(K,mats.timber,s*1.5,1.15,.6+i*1.55,.11,2.5,.11);const rf=beam(K,mats.deck,s*.86,2.68,3.6,1.9,.05,7);rf.rotation.z=-s*.33;for(const z of[5.0,6.6]){const w=cyl(K,mats.steel,s*1.3,-.27,z,.11,.16);w.rotation.z=pi/2}}beam(K,mats.timber,0,2.98,3.6,.12,.14,7);for(let i=0;i<5;i++)beam(K,mats.timber,0,2.42,.6+i*1.55,3.1,.09,.09)}
 // trackside: hoarding fence + city
 const wl=[mats.brickb,mats.brick,mats.brickd,tint(mats.brick,0xd8c8b8),mats.stone,tint(mats.brickb,0xe8d8c8)];let n=0
 const bld=(x,z,w,d,fl,m,o={})=>{const q=grp(g,x,.1,z),f=facade(q,{w,d,nx:max(2,Math.round(w/3.4)),nz:max(2,Math.round(d/3.6)),fl,fh:3.6,gh:4.4,wall:wl[m],trim:m==4?mats.conc:mats.stone,wr:.44,pil:m%2==0&&fl>3,...o});roofStuff(q,f.H,w,d,fl>4&&n%2==0);n++;return q}
 W.front=grp(g);W.front0=grp(g);let x=-76;for(const[w,f,m]of[[18,4,2],[20,6,1],[15,3,0],[17,5,3],[14,3,2],[22,7,5],[16,4,1],[18,5,0],[15,3,3],[20,6,2]]){W.front0.add(bld(x+w/2,36+8,w,16,f,m));x+=w+.4;if(abs(x+34)<9)x=-23}
 let z=14;for(const[w,f,m]of[[17,5,1],[15,3,0],[19,6,5],[16,4,2],[17,5,3]]){bld(-38-8,z-w/2,16,w,f,m);z-=w+.4}
 bld(48,4,18,22,4,0);bld(49,-22,18,24,6,2);bld(-9,-60,20,16,5,3);bld(13,-61,20,18,4,1);bld(35,-62,20,18,6,0)
 // awnings + shopfronts across the street
 for(let i=0;i<12;i++){const ax=-20+i*8.5,a=add(W.front0,new T.BoxGeometry(5,.06,1.7),new T.MeshStandardMaterial({roughness:.9,map:ctex(256,64,(c,w,h)=>{for(let k=0;k<16;k++){c.fillStyle=k%2?'#c9bda0':['#4d5a48','#6d3027','#33475a'][i%3];c.fillRect(k*16,0,16,h)}})}),ax,3.25,35.2);a.rotation.x=-.42}
 // lamps, poles, trees
 const lampM=new T.MeshStandardMaterial({color:0xfff3da,emissive:0xffd79a,emissiveIntensity:.15});W.lampM=lampM;const ir=M(0x1d2a22,{metalness:.5,roughness:.5});const lp=(x,z)=>{const q=grp(z>30?W.front:g,x,.14,z);cyl(q,ir,0,.25,0,.17,.5,.11);cyl(q,ir,0,2,0,.075,3.4,.05);ball(q,lampM,0,4.05,0,.23);for(let i=0;i<4;i++){const a=i*pi/2,c=cos(a)*.45,s=sin(a)*.45;rod(q,ir,[0,3.35,0],[c,3.4,s],.025);ball(q,lampM,c,3.6,s,.17)}}
 for(let i=-1;i<6;i++){lp(-10+i*14-(i<0?0:0),19.3);lp(-14+i*15,32.8)}for(let i=0;i<4;i++)lp(-23.2,2-i*15)
 const FR=W.front;const po=[];for(let i=0;i<8;i++){const px=-62+i*20;if(abs(px+30)<7)continue;const q=grp(FR,px,0,35.2);po.push(px);cyl(q,mats.timber,0,4.7,0,.15,9.4,.11);for(const y of[8.7,8.1])beam(q,mats.timber,0,y,0,.1,.12,2)}const wm=M(0x111111);for(let i=0;i+1<po.length;i++)for(const y of[8.8,8.2])for(const q of[-.8,.8]){const w=add(FR,tubeG([[po[i],y,35.2+q],[(po[i]+po[i+1])/2,y-.45,35.2+q],[po[i+1],y,35.2+q]],.013,14,4),wm)}
 const leaf=new T.PlaneGeometry(.2,.16);const tree=(x,z,s,c)=>{const q=grp(g,x,.1,z);q.scale.setScalar(s);cyl(q,mats.walnut,0,1.5,0,.17,3,.11);const L=[];for(let i=0;i<9;i++){const a=i*2.4,e=[cos(a)*(1+rnd()),3.4+rnd()*2.1,sin(a)*(1+rnd())];rod(q,mats.walnut,[0,2.2+rnd()*.8,0],e,.055,.02,6);for(let k=0;k<150;k++){const r=()=>(rnd()+rnd()-1)*1.15;L.push({p:[e[0]+r(),e[1]+r()*.8,e[2]+r()],r:[rnd()*6,rnd()*6,rnd()*6],c:new T.Color().setHSL(c+rnd()*.035,.6,.22+rnd()*.17)})}}inst(q,leaf,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),L)}
 tree(-19,18.2,1,.07);tree(33,18.2,1.1,.09);tree(-22,-22,1,.06);tree(-22,-40,1.1,.1)
 // cars
 W.cars=[car(g,0x24352f),car(g,0x5b1d18),car(g,0x20283a),car(g,0x3a3022),car(g,0x101010)]
 // wrecking crane
 const C=W.C=grp(g,2,0,24.5),y=M(0x7b3b1f,{metalness:.35,roughness:.55});box(C,y,0,1.7,0,3.4,2,2.6);box(C,mats.steel,0,.45,0,4,.7,3);W.boom=grp(C,.8,2.2,-.8);{const N=16,L=1.15,a=.45;const pc=[];for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]])pc.push([p*a,q*a]);for(const[p,q]of pc)rod(W.boom,y,[p,0,q],[p*.6,N*L,q*.6],.045);for(let i=0;i<N;i++){const s0=1-.4*i/N,s1=1-.4*(i+1)/N;for(let k=0;k<4;k++){const A=pc[k],Bq=pc[(k+1)%4];rod(W.boom,y,[A[0]*s0,i*L,A[1]*s0],[Bq[0]*s1,(i+1)*L,Bq[1]*s1],.02,.02,6)}}}
 W.ball=ball(g,mats.steel,0,0,0,.85);W.hook=cyl(g,mats.steel,0,0,0,.2,.4);W.cable=cyl(g,wm,0,0,0,.035,1)
 // ghost of the bigger headquarters
 const gh=W.ghost=grp(g,12,0,-6);const gm=W.ghostM=new T.MeshBasicMaterial({color:0xffc25a,transparent:true,opacity:.1,depthWrite:false}),gl=W.ghostL=new T.LineBasicMaterial({color:0xffd98a,transparent:true,opacity:.9});const gb=(w,h,d,y)=>{const q=new T.BoxGeometry(w,h,d);const m=new T.Mesh(q,gm);m.position.y=y+h/2;gh.add(m);const em=W.ghostE??=new T.MeshBasicMaterial({color:0xffb52e,transparent:true});for(const a of[-1,1])for(const b of[-1,1]){for(const [p1,p2] of [[[a*w/2,y,b*d/2],[a*w/2,y+h,b*d/2]],[[-w/2,y+(a+1)/2*h,b*d/2],[w/2,y+(a+1)/2*h,b*d/2]],[[a*w/2,y+(b+1)/2*h,-d/2],[a*w/2,y+(b+1)/2*h,d/2]]]){const r=rod(gh,em,p1,p2,.17,.17,6);r.castShadow=r.receiveShadow=false}}const e=new T.LineSegments(new T.EdgesGeometry(q),gl);e.position.y=y+h/2;gh.add(e);const v=[];for(let i=1;i<w/3;i++)for(const s of[1])v.push(-w/2+i*3,-h/2,s*d/2,-w/2+i*3,h/2,s*d/2);for(let i=1;i<h/4;i++)v.push(-w/2,-h/2+i*4,d/2,w/2,-h/2+i*4,d/2);const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(v,3));const l=new T.LineSegments(lg,W.ghostF??=new T.LineBasicMaterial({color:0xffd98a,transparent:true,opacity:.35}));l.position.y=y+h/2;gh.add(l)};gb(44,44,38,0);gb(32,16,28,44);gb(18,12,16,60)
 // office behind bays 4-5, floor index 2
 const oy=GH+FH,OF=W.OF=grp(B,4+2,oy,0);box(OF,tint(mats.plaster,0xc9b78e),-4,1.9,8.6,.12,3.75,6.2);box(OF,tint(mats.plaster,0xc9b78e),4,1.9,8.6,.12,3.75,6.2);box(OF,tint(mats.plaster,0xb8c0a0),0,1.9,5.7,8,3.75,.12);box(OF,mats.plaster,0,3.62,8.6,8,.08,6);box(OF,mats.floor,0,-.0,8.6,8,.06,6);const ip=tint(mats.plaster,0xc9b78e);box(OF,ip,0,.47,11.5,8,.94,.06);box(OF,ip,0,3.42,11.5,8,.6,.06);for(const[x,w]of[[-3.5,1],[0,2],[3.5,1]])box(OF,ip,x,2.03,11.5,w,2.2,.06);for(const s of[-2,2]){for(const e of[-1.04,1.04])box(OF,mats.walnut,s+e,2.03,11.46,.1,2.3,.05);box(OF,mats.walnut,s,3.16,11.46,2.2,.12,.05)}beam(OF,mats.walnut,0,.11,11.45,8,.22,.05)
 const ql=new T.MeshStandardMaterial({color:0xfff0cc,emissive:0xffcf88,emissiveIntensity:1.6});for(const lx of[-2,2]){ball(OF,ql,lx,2.95,8.4,.2).castShadow=false;rod(OF,M(0x222222),[lx,3.1,8.4],[lx,3.6,8.4],.015)}
 W.ofLight=new T.PointLight(0xffd9a0,0,9,1.6);W.ofLight.position.set(-.5,2.6,9.3);OF.add(W.ofLight)
 // desk with papers, candlestick phone, lamp, clock
 const D=W.desk=grp(OF,1.9,.03,10.3);beam(D,mats.walnut,0,.75,0,1.9,.05,.85);for(const s of[-1,1])box(D,mats.walnut,s*.68,.37,0,.46,.72,.76);const pap=M(0xe9e1cb,{roughness:.95});for(let i=0;i<7;i++){const q=box(D,pap,-.2+rnd()*.25,.778+i*.002,.02+rnd()*.15,.21,.002,.29);q.rotation.y=(rnd()-.5)*.5}const bk=M(0x0e0e0e,{roughness:.25,metalness:.3});W.phone=grp(D,-.68,.775,.1);cyl(W.phone,bk,0,.015,0,.065,.03);cyl(W.phone,bk,0,.13,0,.014,.22);const mt=cyl(W.phone,bk,0,.26,.03,.02,.06,.035);mt.rotation.x=1.2;const rc=cyl(W.phone,bk,-.06,.17,0,.02,.13,.03);rod(W.phone,bk,[0,.21,0],[-.06,.21,0],.006)
 const gr=new T.MeshStandardMaterial({color:0x1d5a3c,roughness:.2,side:T.DoubleSide,emissive:0x0d3a22,emissiveIntensity:.5});cyl(D,new T.MeshStandardMaterial({color:0xb08a45,metalness:.9,roughness:.3}),.62,.79,-.1,.08,.03);rod(D,new T.MeshStandardMaterial({color:0xb08a45,metalness:.9,roughness:.3}),[.62,.79,-.1],[.62,1.12,-.1],.009);const shd=add(D,new T.CylinderGeometry(.07,.075,.3,24,1,true,pi*.0,pi),gr,.62,1.12,-.1);shd.rotation.z=pi/2
 // window sill shelf, framed picture, cabinet
 box(OF,mats.walnut,-2,.92,11.35,2.2,.05,.4);box(OF,mats.walnut,2,.92,11.35,2.2,.05,.4);for(let k=0;k<4;k++){box(OF,tint(mats.walnut,0xffe0c0),-3.45,.2+k*.36,6.4,.9,.33,.7);box(OF,new T.MeshStandardMaterial({color:0xb08a45,metalness:.9,roughness:.3}),-3.45,.22+k*.36,6.77,.16,.03,.03)}
 // coffee cup
 const ch=M(0xf0e9da,{roughness:.22,side:T.DoubleSide});W.cup=grp(S);add(W.cup,new T.LatheGeometry([[0,0],[.024,0],[.033,.018],[.041,.072],[.0385,.072],[.031,.02],[0,.008]].map(q=>new T.Vector2(...q)),40),ch);add(W.cup,new T.TorusGeometry(.019,.0045,8,24),ch,-.05,.04,0);const cg=new T.CircleGeometry(.0375,48,0);cg.rotateX(-pi/2);W.coffee=add(W.cup,new T.RingGeometry(0,.0375,40,14),new T.MeshStandardMaterial({color:0x2c1508,roughness:.08}),0,.062,0);W.coffee.geometry.rotateX(-pi/2);W.saucer=add(S,new T.LatheGeometry([[0,0],[.04,.0],[.075,.013],[.073,.015],[.038,.004],[0,.004]].map(q=>new T.Vector2(...q)),40),ch)
 return W}
