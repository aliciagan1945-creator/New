import {T,V,pi,sin,cos,M,add,box,cyl,ball,rod,tubeG,grp,ctex,rnd} from './lib.js'
const std=(c,o)=>new T.MeshStandardMaterial({color:c,...o})
export const J={chrome:std(0xf2f4f6,{metalness:1,roughness:.16,envMapIntensity:2.1}),steel:std(0xcfd4d8,{metalness:.9,roughness:.34,envMapIntensity:1.8}),red:std(0xd01f1a,{roughness:.35}),yel:std(0xffc21a,{roughness:.38}),blue:std(0x1450b8,{roughness:.35}),grn:std(0x138a4a,{roughness:.4}),blk:std(0x17171a,{roughness:.75}),vinyl:std(0xb3161d,{roughness:.42}),floor:std(0x6a6d70,{roughness:.8,metalness:.3}),lamp:std(0xfff6d8,{emissive:0xffe9b0,emissiveIntensity:.8,roughness:.2}),amber:std(0xff8a12,{emissive:0xff6a00,emissiveIntensity:.5,roughness:.3}),rlamp:std(0xff2a20,{emissive:0xff1000,emissiveIntensity:.5,roughness:.3}),glass:std(0xbfe0ea,{transparent:true,opacity:.13,roughness:.05,metalness:.1}),pad:null}
const F='900 $px "Arial Black","Liberation Sans",sans-serif'
export function sign(p,txt,x,y,z,w,h,{bg='#c4161c',fg='#ffd21e',ry=0,rx=0,px=.72,st='#5a0508',dbl=0,em=0,both=0}={}){const W=1024,H=Math.round(W*h/w),t=ctex(W,H,(g,a,b)=>{g.fillStyle=bg;g.fillRect(0,0,a,b);g.strokeStyle=fg;g.lineWidth=b*.05;g.strokeRect(b*.06,b*.06,a-b*.12,b-b*.12);const L=txt.split('\n');let s=b*px/L.length;g.textAlign='center';g.textBaseline='middle';g.font=F.replace('$',s);const m=Math.max(...L.map(q=>g.measureText(q).width));if(m>a*.9){s*=a*.9/m;g.font=F.replace('$',s)}g.lineJoin='round';L.forEach((q,i)=>{const yy=b*(i+.53)/L.length*(L.length>1?.9:1)+(L.length>1?b*.05:0);g.strokeStyle=st;g.lineWidth=s*.2;g.strokeText(q,a/2+s*.03,yy+s*.05);g.fillStyle=fg;g.fillText(q,a/2,yy)})});const m=new T.MeshStandardMaterial({map:t,roughness:.5,side:both?T.DoubleSide:T.FrontSide,emissive:em?0xffffff:0,emissiveMap:em?t:null,emissiveIntensity:em});const o=add(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.set(rx,ry,0,'YXZ');return o}
// hand-painted side art: sunburst, waves, mountain, stripes
function art(w,h,sd){return ctex(w,h,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1f7fd6');q.addColorStop(.6,'#ffd35a');q.addColorStop(1,'#ff7a2a');g.fillStyle=q;g.fillRect(0,0,W,H);
 for(let k=0;k<4;k++){const cx=W*(k+.5)/4;g.save();g.beginPath();g.rect(W*k/4,0,W/4,H);g.clip();const sc=[['#e4202a','#ffcf24'],['#1446b0','#57c7ff'],['#0d8a4c','#d8f04a'],['#c01a7a','#ffb03a']][(k+sd)%4];for(let i=0;i<24;i++){g.fillStyle=sc[i%2];g.beginPath();g.moveTo(cx,H*.95);const a=pi+i*pi/24;g.lineTo(cx+cos(a)*W,H*.95+sin(a)*W);g.lineTo(cx+cos(a+pi/24)*W,H*.95+sin(a+pi/24)*W);g.fill()}
  if((k+sd)%2==0){g.fillStyle='#fff3b0';g.beginPath();g.arc(cx,H*.62,H*.24,0,7);g.fill();g.fillStyle='#e4202a';for(let i=0;i<5;i++){const a=-pi/2+i*4*pi/5;i?g.lineTo(cx+cos(a)*H*.2,H*.62+sin(a)*H*.2):(g.beginPath(),g.moveTo(cx+cos(a)*H*.2,H*.62+sin(a)*H*.2))}g.fill()}
  else{g.fillStyle='#274f8f';g.beginPath();g.moveTo(cx-W*.11,H);g.lineTo(cx,H*.3);g.lineTo(cx+W*.11,H);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(cx-W*.023,H*.45);g.lineTo(cx,H*.3);g.lineTo(cx+W*.023,H*.45);g.fill();g.fillStyle='#1b9a55';g.beginPath();g.ellipse(cx,H*1.02,W*.14,H*.2,0,0,7);g.fill()}g.restore();g.fillStyle='#f5f5f5';g.fillRect(W*k/4-5,0,10,H)}
 g.fillStyle='#ffd21e';g.fillRect(0,0,W,H*.07);g.fillRect(0,H*.93,W,H*.07)})}
function wheel(p,x,y,z){const g=grp(p,x,y,z),t=add(g,new T.TorusGeometry(.29,.105,16,40),J.blk);t.rotation.y=pi/2;const r=cyl(g,J.chrome,0,0,0,.235,.17,.235,32);r.rotation.z=pi/2;for(const s of[-1,1]){const c=add(g,new T.SphereGeometry(.13,24,12,0,7,0,pi/2),J.red,s*.085,0,0);c.rotation.z=-s*pi/2;for(let i=0;i<6;i++){const b=ball(g,J.steel,s*.09,cos(i*pi/3)*.18,sin(i*pi/3)*.18,.016)}}return g}
function fender(p,x,z,m){const s=new T.CylinderGeometry(.5,.5,.3,30,1,true,0,pi);const o=add(p,s,m,x,.42,z);o.rotation.set(0,0,pi/2);o.rotation.order='YXZ';o.material=m.clone();o.material.side=T.DoubleSide;const r=add(p,new T.TorusGeometry(.5,.022,10,40,pi),J.chrome,x+Math.sign(x)*.15,.42,z);r.rotation.y=pi/2;return o}
// +z is forward, driver sits at +x
export function jeep(S){const g=grp(S),L0=-3.0,L1=1.2;const B={g};
 box(g,J.floor,0,.57,-.45,1.94,.07,5.1);box(g,J.blk,0,.55,-.3,1.3,.2,5.6)
 for(const s of[-1,1]){// lower body
  const mid=(L0+L1)/2,len=L1-L0;box(g,J.chrome,s*.97,.98,mid,.04,.62,len);const a=add(g,new T.PlaneGeometry(len-.12,.42),new T.MeshStandardMaterial({map:art(2048,220,s>0?0:1),roughness:.35,metalness:.15}),s*.992,.98,mid);a.rotation.y=s*pi/2
  box(g,J.red,s*.975,.66,mid,.05,.05,len);box(g,J.yel,s*.98,1.30,mid,.07,.05,len);for(let i=0;i<=5;i++){const z=L0+.05+i*(len-.1)/5;box(g,J.chrome,s*.965,1.76,z,.045,.9,.06)}
  for(let i=0;i<14;i++){ball(g,i%2?J.amber:J.rlamp,s*1.0,.66,L0+.2+i*(len-.4)/13,.022)}
  // rolled window tarp
  const r=add(g,new T.CylinderGeometry(.05,.05,len-.1,14),std(0x2c6fb5,{roughness:.8}),s*.94,2.13,mid);r.rotation.x=pi/2
  // benches
  box(g,J.vinyl,s*.665,.98,mid+.1,.50,.13,len-.35).geometry.computeBoundingBox();box(g,J.steel,s*.70,.76,mid+.1,.40,.30,len-.4);box(g,J.vinyl,s*.915,1.26,mid+.1,.07,.24,len-.35);for(let i=0;i<9;i++)box(g,J.yel,s*.665,1.048,L0+.35+i*.45,.50,.006,.012)
  // grab rails
  rod(g,J.chrome,[s*.38,2.06,L0+.1],[s*.38,2.06,L1],.016);for(let i=0;i<5;i++)rod(g,J.chrome,[s*.38,2.06,L0+.2+i*.95],[s*.38,2.2,L0+.2+i*.95],.011)
  // cab side
  box(g,J.red,s*.97,1.0,1.65,.05,.62,.9);box(g,J.chrome,s*.97,1.33,1.65,.07,.04,.9);rod(g,J.chrome,[s*.95,1.33,2.08],[s*.93,2.2,1.98],.03)
  fender(g,s*1.0,2.62,J.red);fender(g,s*1.0,-1.9,J.blue);wheel(g,s*.86,.40,2.62);wheel(g,s*.86,.40,-1.9)
  // mirrors
  rod(g,J.chrome,[s*.95,1.45,2.1],[s*1.25,1.62,2.2],.012);const m=B['mir'+s]=box(g,J.chrome,s*1.28,1.64,2.2,.16,.24,.035)
  // rear handles
  rod(g,J.chrome,[s*.55,.85,L0-.03],[s*.55,2.15,L0-.03],.018);box(g,J.yel,s*.77,1.4,L0,.42,1.35,.04);sign(g,s>0?'KASYA\nPA!':'BABA\nLANG',s*.77,1.72,L0-.022,.38,.3,{ry:pi,bg:'#1446b0',fg:'#fff'});cyl(g,J.rlamp,s*.77,1.1,L0-.03,.05,.03).rotation.x=pi/2;cyl(g,J.amber,s*.77,.95,L0-.03,.04,.03).rotation.x=pi/2}
 // roof + ceiling
 const rs=new T.Shape();rs.moveTo(-1.04,0);rs.quadraticCurveTo(-1,.13,-.7,.15);rs.lineTo(.7,.15);rs.quadraticCurveTo(1,.13,1.04,0);rs.lineTo(-1.04,0);const rg=new T.ExtrudeGeometry(rs,{depth:5.4,bevelEnabled:false});B.roof=grp(g);add(B.roof,rg,J.chrome,0,2.2,L0-.12)
 const ce=ctex(512,2048,(c,w,h)=>{const q=['#b3161d','#ffc21a','#1450b8','#f4efe0'];for(let j=0;j<16;j++)for(let i=0;i<4;i++){c.fillStyle=q[(i+j)%4];c.fillRect(i*w/4,j*h/16,w/4,h/16);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc((i+.5)*w/4,(j+.5)*h/16,30,0,7);c.fill()}});const cm=add(B.roof,new T.PlaneGeometry(1.86,5.1),new T.MeshStandardMaterial({map:ce,roughness:.6}),0,2.195,-.42);cm.rotation.x=pi/2;cm.castShadow=false
 for(const s of[-1,1]){box(B.roof,J.red,s*1.045,2.26,-.42,.03,.1,5.3);const q=sign(B.roof,'CUBAO  •  QUIAPO  •  DIVISORIA',s*1.063,2.27,-.9,3.6,.17,{ry:s*pi/2,bg:'#fff4d6',fg:'#c4161c',st:'#ffd98a'})}
 box(B.roof,J.yel,0,2.32,2.32,2.1,.1,.24);sign(B.roof,'KASYA PA!',0,2.55,2.40,1.7,.36,{bg:'#d01f1a',fg:'#ffe14a',em:.18});box(B.roof,J.chrome,0,2.55,2.375,1.78,.44,.04);for(let i=0;i<11;i++)ball(B.roof,i%2?J.amber:J.lamp,-.85+i*.17,2.80,2.38,.03)
 // rear roof sign
 sign(B.roof,'HUWAG KUMAPIT\nSA PANGARAP',0,2.36,L0-.14,1.3,.22,{ry:pi,bg:'#138a4a',fg:'#fff'})
 // front wall, windshield, dash
 box(g,J.red,0,1.08,2.1,1.9,.5,.06);box(g,J.chrome,0,1.34,2.1,1.94,.05,.09);box(g,J.chrome,0,2.17,2.0,1.94,.06,.08);B.mid=rod(g,J.chrome,[0,1.34,2.1],[0,2.17,2.0],.022);const gl=add(g,new T.PlaneGeometry(1.84,.82),J.glass,0,1.755,2.05);gl.rotation.x=-.12;gl.castShadow=false;B.glass=gl
 box(g,J.blk,0,1.30,1.92,1.84,.10,.32);sign(g,'BARYA LANG PO\nSA UMAGA',-.42,1.42,1.80,.44,.17,{ry:pi,rx:-.2,bg:'#fff',fg:'#c4161c',st:'#ffd9d0'});sign(g,'BASTA DRIVER,\nSWEET LOVER',0,2.10,1.93,1.0,.16,{ry:pi,bg:'#1446b0',fg:'#ffe14a'})
 // pompom fringe & garland
 for(let i=0;i<24;i++)ball(g,[J.red,J.yel,J.grn,J.blue][i%4],-.88+i*.0765,2.115,1.985,.026)
 B.gar=grp(g,0,2.05,1.9);const wh=std(0xfffbe8,{roughness:.9});for(let i=0;i<22;i++){const a=i/22*2*pi;ball(B.gar,wh,sin(a)*.075,-.16-cos(a)*.13,0,.016)}ball(B.gar,J.yel,0,-.31,0,.03)
 // steering wheel, gear, cash box
 B.st=grp(g,.46,1.42,1.62);const sw=add(B.st,new T.TorusGeometry(.20,.017,12,40),J.blk);for(let i=0;i<3;i++){const a=i*2*pi/3+pi/2;rod(B.st,J.chrome,[0,0,0],[cos(a)*.19,sin(a)*.19,0],.012)}cyl(B.st,J.red,0,0,0,.05,.03).rotation.x=pi/2;B.st.rotation.x=.65;rod(g,J.blk,[.46,1.42,1.62],[.46,1.1,2.0],.02);rod(g,J.chrome,[.05,.75,1.5],[.10,1.2,1.42],.012);ball(g,J.red,.10,1.22,1.42,.035)
 for(const s of[-1,1]){box(g,J.vinyl,s*.46,.96,1.18,.72,.14,.50);box(g,J.vinyl,s*.46,1.22,.93,.72,.46,.09)}
 // hood + grille
 const hs=new T.Shape();hs.moveTo(-.60,0);hs.lineTo(-.60,.50);hs.quadraticCurveTo(-.58,.64,-.35,.66);hs.lineTo(.35,.66);hs.quadraticCurveTo(.58,.64,.60,.50);hs.lineTo(.60,0);add(g,new T.ExtrudeGeometry(hs,{depth:1.25,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3}),J.chrome,0,.68,2.12)
 for(const s of[-1,1])for(let i=0;i<3;i++){const t=box(g,[J.red,J.yel,J.blue][i],s*.625,.90+i*.10,2.72,.012,.05,1.1)}
 const gx=box(g,J.blk,0,.98,3.40,.86,.52,.03);for(let i=0;i<11;i++)box(g,J.chrome,-.40+i*.08,.98,3.425,.028,.52,.03);const ss=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.075:.18,an=pi/2+i*pi/5;ss[i?'lineTo':'moveTo'](cos(an)*r,sin(an)*r)}add(g,new T.ExtrudeGeometry(ss,{depth:.03,bevelEnabled:false}),J.yel,0,1.0,3.44);sign(g,'PNX 718',0,.60,3.62,.42,.15,{bg:'#fff',fg:'#0a6a2a',st:'#fff'})
 for(const s of[-1,1]){for(const[y,r]of[[1.08,.12],[.82,.075]]){const c=cyl(g,J.chrome,s*.62,y,3.36,r+.025,.14);c.rotation.x=pi/2;const l=cyl(g,y>1?J.lamp:J.amber,s*.62,y,3.44,r,.02);l.rotation.x=pi/2}
  // hood horses
  const h=grp(g,s*.34,1.36,2.75);h.scale.setScalar(.9);const b=ball(h,J.chrome,0,.16,0,.07);b.scale.set(.7,.8,1.7);for(const[z,a]of[[.09,-.5],[-.09,.35]])for(const x of[-.03,.03])rod(h,J.chrome,[x,.13,z],[x,0,z-sin(a)*.12],.012);rod(h,J.chrome,[0,.19,.09],[0,.33,.17],.034,.022);const hd=ball(h,J.chrome,0,.34,.21,.034);hd.scale.set(.75,.8,1.7);hd.rotation.x=.5;rod(h,J.chrome,[0,.18,-.11],[0,.06,-.2],.016,.006)
  rod(g,J.chrome,[s*.58,1.3,3.25],[s*.62,2.05,3.2],.006);const f=add(g,new T.PlaneGeometry(.2,.12),std(s>0?0xd01f1a:0x1450b8,{side:T.DoubleSide}),s*.62-.1,1.98,3.2)}
 box(g,J.chrome,0,.52,3.52,2.0,.17,.10);box(g,J.red,0,.52,3.575,1.9,.05,.01);for(const s of[-1,1])cyl(g,J.chrome,s*.55,.62,3.53,.035,.34)
 box(g,J.steel,0,.45,L0-.18,1.15,.05,.36);for(const s of[-1,1])rod(g,J.steel,[s*.5,.45,L0-.18],[s*.5,.7,L0+.1],.02)
 const il=new T.PointLight(0xffe2b0,.7,5,1.4);il.position.set(0,2.0,-1);g.add(il);B.il=il;return B}
