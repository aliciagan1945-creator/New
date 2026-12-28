// Look test in the patula-shorts engine. To run: copy .claude/skills/patula-shorts/engine here (keep these files on top), then: node render.js 15,25,35 st
import{line,ell,shape,lg,vg,P,K,rad}from'./cast.js';import{SHED,SETS}from'./sets.js';import*as T from'three';
import{sara,at,bloom}from'./props.js';import{ctx,W,H,TAU,sin,cos,mix}from'./kit.js';import{eraser,paper,crumbs}from'./eraser.js';
const rng=s=>()=>{s=s*16807%2147483647;return(s&0xfffffff)/0x10000000};
// own copies of the barangay with the extra pieces in place
const post=new T.MeshStandardMaterial({color:'#8FBFA6',roughness:.9});
SETS.baryoA=()=>{const k=SETS.barangay();const b=(w,h,y,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,w),m);q.position.set(SHED-1.62,y,-.7);q.castShadow=q.receiveShadow=true;k.s.add(q)};b(.42,4.3,2.3,post);b(.46,.3,.95,new T.MeshStandardMaterial({color:'#F1EBDA'}));return k};
SETS.baryoB=()=>{const k=SETS.barangay();const e=eraser();e.scale.set(.66,.7,.66);e.position.set(.35,-.1,1.2);const l=new T.PointLight('#FFD9B8',42,16,1.4);l.position.set(-1.5,5.2,7);k.s.add(l);e.rotation.set(.16,-.2,.12);k.s.add(e);const p=paper(26,9,2,.3);p.position.set(0,.06,.6);k.s.add(p,crumbs(90,[-4,.1,2.2,8.5,2.4,3.4],7,.1));return k};
SETS.baryoC=()=>{const k=SETS.barangay();for(const[x,z,r,s]of[[-3.6,6,-.9,11],[4,5.4,1,14],[0,3.4,0,17]]){const p=paper(10,8,s,.35);p.position.set(x,.05+s*.001,z);p.rotation.z=r;k.s.add(p)}k.s.add(crumbs(40,[-3,.1,5,2,2.6,3],19,.13),crumbs(40,[1.4,.1,5,2,2.6,3],23,.13));return k};
// his own arm seen from his eyes: pajama sleeve, then hand. p = bezier shoulder -> wrist
const bz=(p,t)=>{const u=1-t,f=i=>u*u*u*p[i]+3*u*u*t*p[2+i]+3*u*t*t*p[4+i]+t*t*t*p[6+i];return[f(0),f(1)]};
const arm=(c,p,s,grip=0)=>{const curve=(a,b)=>_=>{for(let i=0;i<=24;i++){const q=bz(p,mix(a,b,i/24));c[i?'lineTo':'moveTo'](...q)}};
  const e=bz(p,1),d=bz(p,.93),a=Math.atan2(e[1]-d[1],e[0]-d[0]);c.lineCap='butt';
  line(c,86,K,curve(.7,1));line(c,64,'#D89A66',curve(.7,1));
  at(c,e[0],e[1],a+Math.PI/2,_=>{const th=_=>{c.moveTo(s*26,14);c.bezierCurveTo(s*84,0,s*82,-64,s*56,-66);c.bezierCurveTo(s*38,-64,s*48,-26,s*18,-18);c.closePath()};shape(c,'#D89A66',th,11);
    for(const[x,y,h]of[[-s*42,-46,46],[-s*15,-60,54],[s*13,-58,52]])if(grip)shape(c,'#D89A66',_=>c.roundRect(x-17,y+6,34,h,17),11);else shape(c,'#D89A66',_=>c.roundRect(x-16,y-26,32,h+34,16),11);
    shape(c,lg(c,-60,60,[0,'#B87443'],[.45,'#D89A66'],[1,'#EDB07C']),_=>c.ellipse(-s*8,14,54,50,0,0,TAU),11);line(c,5,'rgba(120,60,30,.55)',_=>{c.moveTo(-s*34,8);c.quadraticCurveTo(-s*8,26,s*18,6)})});
  c.save();line(c,132,K,curve(0,.74));const g=_=>{};line(c,110,'#BFE1F7',curve(0,.735));c.lineCap='butt';for(const o of[-34,-12,10,32]){c.lineWidth=9;c.strokeStyle='#5C9FD2';c.beginPath();for(let i=0;i<=24;i++){const t=i/24*.73,q=bz(p,t),r=bz(p,t+.01),A=Math.atan2(r[1]-q[1],r[0]-q[0])+Math.PI/2;c[i?'lineTo':'moveTo'](q[0]+cos(A)*o,q[1]+sin(A)*o)}c.stroke()}
  const w=bz(p,.725),v=bz(p,.735),A=Math.atan2(v[1]-w[1],v[0]-w[0]);at(c,w[0],w[1],A,_=>shape(c,'#8CC2E6',_=>c.roundRect(-20,-68,40,136,16),11));c.restore()};
const tummy=(c,y)=>{const p=_=>{c.moveTo(130,1960);c.bezierCurveTo(200,y,880,y,950,1960);c.closePath()};c.save();shape(c,'#BFE1F7',p,0);P(c,p);c.clip();for(let x=150;x<960;x+=54){c.fillStyle='#5C9FD2';c.fillRect(x,y-20,20,300)}c.fillStyle=vg(c,y,1940,[0,'rgba(255,255,255,.35)'],[1,'rgba(10,20,70,.25)']);c.fillRect(0,y-40,W,400);c.restore();line(c,24,K,p);ell(c,540,y+92,20,17,'#FFF6E0',9)};
const layer=(c,f)=>{const q=document.createElement('canvas');q.width=W;q.height=H;const x=q.getContext('2d');f(x);c.drawImage(q,0,0)};
const drip=(c,L)=>{for(const[x,y,s]of L)at(c,x,y,0,_=>shape(c,'#BFE6FA',_=>{c.moveTo(0,-9);c.quadraticCurveTo(6,2,0,5);c.quadraticCurveTo(-6,2,0,-9)},2),s)};
const bits=(c,n,sd,skip)=>{const R=rng(sd);for(let i=0;i<n;i++){const x=R()*W,y=R()*1500,r=R()*6.3,s=.7+R()*1.1;if(skip(x,y))continue;at(c,x,y,r,_=>shape(c,['#F2788C','#FFA3B0','#D85A74'][i%3],_=>{c.moveTo(-26,-6);c.quadraticCurveTo(0,-20,26,-4);c.lineTo(24,9);c.quadraticCurveTo(0,-4,-24,9);c.closePath()},5),s)}};
const note=c=>at(c,0,0,-.05,_=>{shape(c,'#FFF9E6',_=>c.rect(-48,-34,96,68),4);for(const y of[-12,6,24])line(c,1,'rgba(80,130,190,.5)',_=>{c.moveTo(-44,y);c.lineTo(44,y)});c.fillStyle='#23264E';c.textAlign='center';c.font='italic 700 22px Georgia,serif';c.fillText('Para kay',0,-7);c.font='italic 700 29px Georgia,serif';c.fillText('Rita',0,22);c.fillStyle='rgba(240,190,90,.85)';c.fillRect(-15,-42,30,13)});
const rope=(c,x,y)=>{line(c,10,K,_=>{c.moveTo(x-25,y-2);c.quadraticCurveTo(x+10,y+9,x+48,y-2)});line(c,5,'#E23A32',_=>{c.moveTo(x-25,y-2);c.quadraticCurveTo(x+10,y+9,x+48,y-2)});for(const s of[-1,1])shape(c,'#E23A32',_=>c.ellipse(x+12+s*8,y+1,8,5,s*.5,0,TAU),2.6)};
export const SH=[
{a:0,b:10,set:'barangay',md:'bagyo',at:[0,0],w:[90,90],yH:[288,288],rain:0,act:_=>[]},
// 1. waiting shed: young Tatay ties the umbrella
{a:10,b:20,set:'baryoA',md:'bagyo',at:[SHED,-1.9],w:[80,80],yH:[322,322],cx:-.44,cy:2.55,bl:1,rain:1,act:f=>[
  {d:c=>{at(c,0,40,0,_=>sara(c,0,-34,0,1.5,{wet:.3}));at(c,0,-108,0,_=>note(c));rope(c,-12,30);rope(c,-12,84)},x:-1.62,y:.1,z:1.5},
  {n:'tatayb',x:-.42,y:.26,z:1.55,o:{eyes:'sad',mouth:'sad',brow:.24,look:-5,ly:2,tilt:-.06,L:[-92,84],R:[-78,104],Lf:1,Rf:1,wet:.35}}],
  over:c=>layer(c,x=>{tummy(x,1790);arm(x,[-60,2010,-70,1830,20,1720,185,1655],1);arm(x,[1140,2010,1150,1850,1050,1740,890,1660],-1)})},
// 2. the chase: camera in front of him
{a:20,b:30,set:'baryoB',md:'bagyo',at:[0,8],w:[92,92],yH:[330,330],cy:2.1,bl:1,rain:1.05,act:f=>[
  {n:'mama',x:1.42,z:-2.1,o:{eyes:'wide',mouth:'open',mo:1,brow:.3,L:[-74,20],R:[74,16],walk:4.4,side:1}},
  {n:'k1',x:-1.62,z:-1.9,o:{eyes:'wide',mouth:'teeth',brow:.3,L:[-76,24],R:[72,40],walk:1.5,side:-1}},
  {n:'ako',x:-.22,z:0,o:{eyes:'wide',mouth:'open',mo:1,brow:.3,L:[-86,66],R:[74,66],walk:1.35,side:1,tilt:.05,sweat:.2,wet:.4,top:c=>{sara(c,76,74,Math.PI-.16+Math.PI,0.01);at(c,76,62,Math.PI-.18,_=>sara(c,0,30,0,1.15));ell(c,75,66,9.5,9,'#D89A66',4)}}}],
  over:c=>bits(c,20,21,(x,y)=>(x>230&&x<860&&y>250))},
// 3. Rita under the umbrella, everything else rubbed out
{a:30,b:40,set:'baryoC',md:'madaling',at:[0,8.4],w:[101,101],yH:[312,312],cy:2,bl:1.2,rain:.7,act:f=>[
  {n:'rita',x:-.2,z:0,o:{eyes:'happy',mouth:'smile',brow:.16,blush:1,tears:.45,L:[-58,104],R:[50,84],Rf:1,face:c=>bloom(c,-40,-33,13,'#FF9A76',.3)}},{um:'y',i:0,hx:50,hy:84,r:-.1,s:1.02,op:1}],
  mid:c=>{const R=rng(31);c.lineCap='round';for(let i=0;i<520;i++){const a=R()*TAU,k=1+R()*R()*1.5,x=540+cos(a)*455*k,y=900+sin(a)*690*k,l=60+R()*110;c.strokeStyle=R()<.8?'#FBF7EE':'#EDE6DA';c.lineWidth=34+R()*46;c.beginPath();c.moveTo(x-l,y+l*.3);c.lineTo(x+l,y-l*.3);c.stroke()}for(let i=0;i<60;i++){const a=R()*TAU,k=1.25+R()*.8,x=540+cos(a)*455*k,y=900+sin(a)*690*k;c.strokeStyle='rgba(110,100,130,.28)';c.lineWidth=3+R()*3;c.beginPath();c.moveTo(x-70,y);c.lineTo(x+R()*140,y-40+R()*80);c.stroke()}},
  over:c=>{bits(c,18,48,(x,y)=>x>190&&x<900);layer(c,x=>{tummy(x,1800);arm(x,[-40,2000,-70,1780,30,1640,165,1560],1);arm(x,[1120,2000,1150,1740,1060,1500,915,1390],-1);const R=rng(6);x.globalCompositeOperation='destination-out';x.lineCap='round';for(let i=0;i<90;i++){const r=i%2,t=R(),X=r?1080-t*150:t*150,Y=1980-t*330;x.lineWidth=14+R()*26;x.beginPath();x.moveTo(X-100,Y+28);x.lineTo(X+100,Y-28);x.stroke()}for(let i=0;i<14;i++){const X=280+R()*560,Y=1830+R()*100;x.lineWidth=14+R()*22;x.beginPath();x.moveTo(X-90,Y+20);x.lineTo(X+90,Y-20);x.stroke()}})}}];
export const THUMB={};
