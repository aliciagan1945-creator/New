// Run: sh build.sh OUT; cd OUT; node render.js all frames 4; python3 sfx.py; sh finish.sh NAME
// POV one-take test, 10 s, 30 fps. The camera is his eyes; it never cuts. renderFrame(f) depends only on f.
import*as T from'three';import{fig,line,ell,shape,lg,vg,P,K,rad}from'./cast.js';import{payongMesh,reseed}from'./sets.js';import{sara,at}from'./props.js';import{key,mix,es,cl}from'./kit.js';import{eraser,crumbs}from'./eraser.js';import{world,SHX,SHZ}from'./world.js';
const W=1080,H=1920,TAU=6.2832,{sin,cos,abs,PI}=Math,N=300;await document.fonts.load('73px M');
const out=document.getElementById('o');out.width=W;out.height=H;const c=out.getContext('2d');
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H,false);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.localClippingEnabled=true;
const k=world(),S=k.s,cam=new T.PerspectiveCamera(62,W/H,.08,400),V=new T.Vector3(),rng=s=>()=>{s=s*16807%2147483647;return(s&0xfffffff)/0x10000000},mk=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};
const st=(f,a,b)=>es((f-a)/(b-a));
/* flat drawn people standing in the 3D world, so posts and walls can cover them */
const X0=-165,Y0=-110,UW=330,UH=350,card=(q=3)=>{const C=mk(UW*q,UH*q),t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(UW/100,UH/100),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3}));m.castShadow=true;S.add(m);
  return{m,draw(x,y,z,fn,ry){m.visible=true;m.position.set(x,y+(214-Y0-UH/2)/100+.02,z);m.rotation.y=ry??Math.atan2(cam.position.x-x,cam.position.z-z);const g=C.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,C.width,C.height);g.setTransform(q,0,0,q,-X0*q,-Y0*q);fn(g);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(30,38,104,.13)';g.fillRect(0,0,C.width,C.height);t.needsUpdate=true}}};
const tatay=card(4),ale=card(),bata=card(),tali=card(4);
const um=payongMesh(['#C8405A','#D9566E'],'#7E2438');um.traverse(o=>o.castShadow=true);um.children[1].scale.set(2.2,1,2.2);S.add(um);
const note=c=>at(c,0,0,-.05,_=>{shape(c,'#FFF9E6',_=>c.rect(-48,-34,96,68),4);for(const y of[-12,6,24])line(c,1,'rgba(80,130,190,.5)',_=>{c.moveTo(-44,y);c.lineTo(44,y)});c.fillStyle='#23264E';c.textAlign='center';c.font='italic 700 22px Georgia,serif';c.fillText('Para kay',0,-7);c.font='italic 700 29px Georgia,serif';c.fillText('Rita',0,22);c.fillStyle='rgba(240,190,90,.85)';c.fillRect(-15,-42,30,13)});
const rope=(c,x,y,w=0)=>{line(c,10,K,_=>{c.moveTo(x-25,y-2);c.quadraticCurveTo(x+10,y+9,x+48,y-2+w)});line(c,5,'#E23A32',_=>{c.moveTo(x-25,y-2);c.quadraticCurveTo(x+10,y+9,x+48,y-2+w)});for(const s of[-1,1])shape(c,'#E23A32',_=>c.ellipse(x+12+s*8,y+1,8,5,s*.5,0,TAU),2.6)};
/* the giant eraser and the blank paper it leaves */
const E=eraser();E.scale.setScalar(1.12);S.add(E);
const brush=(w,h,seed,ragTop)=>{const C=mk(w,h),x=C.getContext('2d'),r=rng(seed);x.lineCap='round';for(let i=0;i<900;i++){const a=r()*TAU,q=Math.sqrt(r()),X=w/2+cos(a)*q*w*.42,Y=h/2+sin(a)*q*h*.42,l=w*(.03+r()*.07);x.strokeStyle=r()<.82?'#FDFAF2':'#EEE7DB';x.lineWidth=w*(.03+r()*.03);x.beginPath();x.moveTo(X-l,Y+l*.3);x.lineTo(X+l,Y-l*.3);x.stroke()}
  if(ragTop){x.strokeStyle='rgba(96,92,124,.3)';x.lineWidth=3.5;const B=(X,Y,a,b)=>{x.strokeRect(X,Y,a,b);x.strokeRect(X+5,Y-4,a-3,b+3)};B(w*.36,h*.6,w*.28,h*.17);B(w*.47,h*.67,w*.07,h*.1);x.beginPath();x.moveTo(w*.33,h*.6);x.lineTo(w*.5,h*.5);x.lineTo(w*.67,h*.6);x.stroke();B(w*.16,h*.52,w*.16,h*.25);B(w*.7,h*.5,w*.15,h*.27)}const t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,fog:false})};
const back=new T.Mesh(new T.PlaneGeometry(1,1),brush(1536,1024,31,1));back.rotation.y=PI;S.add(back);const gnd=new T.Mesh(new T.PlaneGeometry(1,1),brush(1024,512,12));gnd.rotation.x=-PI/2;S.add(gnd);
const cr=crumbs(110,[-5,0,-1.5,10,3.4,3],19,.12);S.add(cr);
/* rain that is really in the street, never inside the room or under the shed roof */
const RN=1500,rain=new T.InstancedMesh(new T.BoxGeometry(.012,.6,.012),new T.MeshBasicMaterial({color:'#DCE8FF',transparent:true,opacity:.42,depthWrite:false}),RN),rp=[],ro=new T.Object3D();{const r=rng(77);while(rp.length<RN){const x=-6+r()*12,z=-32+r()*31.6;if(x>SHX-.7&&abs(z-SHZ)<4.2)continue;rp.push([x,r()*9,z,.36+r()*.14])}}rain.frustumCulled=false;S.add(rain);
/* camera: [frame, x, y, z, yaw, pitch]; yaw 0 looks down the street, PI/2 at the shed, PI back home */
const CK=[[0,.12,1.86,4.5,.1,-.2],[14,.12,1.98,4,.03,-.06],[30,.1,2,3.1,0,-.03],[46,.08,2,1.9,0,0],[62,0,2.02,-.4,-.05,.05],[84,-.3,2.02,-4.4,-.12,.05],[106,-.85,2.02,-9,.34,.05],[124,-1.25,2.02,-12.6,.95,.07],[142,-1.35,2.05,-14.5,1.5,.06],[158,-1.22,2.07,-14.62,1.57,.02],[198,-1.05,2.07,-14.62,1.57,.02],[208,-1.1,2.05,-14.62,1.62,.03],[232,-.9,2.05,-14.8,3.2,.17],[242,-.85,2.05,-15,3.13,.17],[262,-.7,2.04,-16,3.15,.15],[299,-.4,2.04,-18.6,3.14,.13],[320,-.3,2.04,-20,3.14,.13]];
const camAt=f=>key(CK,f),speed=f=>{const a=camAt(f-.5),b=camAt(f+.5);return Math.hypot(a[0]-b[0],a[2]-b[2])*30};
const phase=[0];for(let f=1;f<=N+2;f++)phase[f]=phase[f-1]+Math.min(1,speed(f)/4)*.3;const ph=f=>{const i=f|0;return mix(phase[i],phase[i+1]??phase[i],f-i)};
const HIT=[206,246,262,278,293],shake=f=>HIT.reduce((m,a)=>f>=a?m+Math.exp(-(f-a)/5)*(a==206?.035:.06):m,0),flash=f=>[200,203,247].reduce((m,a)=>Math.max(m,[1,.4,.75,.5,.3,.18,.1,.05][(f|0)-a]||0),0);
// eraser: waits behind his house, slams, then sweeps left and right towards him
const eAt=f=>{const u=cl((f-246)/54),z=mix(8.2,-9.2,u**1.05),w=f<246?0:sin((f-246)/16*PI);return{x:w*1.8,z,y:f<246?mix(4.2,3,st(f,222,238))-3*cl((f-241)/5)**2:abs(cos((f-246)/16*PI))*.35,rz:w*.17+(f<246?.1*(1-st(f,241,246)):0),rx:-.16-.05*sin(f/5)}};
function pose(f){const q=camAt(f),s=Math.min(1,speed(f)/4),p=ph(f),sh=shake(f);cam.position.set(q[0]+sin(p)*.05*s,q[1]-abs(cos(p))*.11*s+.05*s+sin(f/22)*.012,q[2]);const yw=q[3]+sin(p)*.012*s+sh*sin(f*13.1)*.5,pt=q[4]+sh*cos(f*17.7)*.6;cam.up.set(0,1,0);cam.lookAt(cam.position.x+sin(yw)*cos(pt),cam.position.y+sin(pt),cam.position.z-cos(yw)*cos(pt));cam.rotateZ(sin(p)*.012*s+sh*sin(f*9.7)*.3);cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert()}
const proj=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};
function stage(f){// everything that moves in the world
  k.door.rotation.y=1.95*(1-(1-cl((f-27)/24))**2.2)+(f>50?sin(f/6)*.03:0);const FL=flash(f);k.hemi.intensity=1.75+FL*2.6;k.L[0].intensity=22;
  const gz=Math.min(cam.position.z,0)-2;k.sun.target.position.set(0,0,gz);k.sun.position.set(-8,17,gz+(f>215?9:11));if(!k.sun.target.parent)S.add(k.sun.target);
  // young Tatay ties the umbrella, notices him, then sees what is behind him
  const see=st(f,150,154),turn=st(f,154,160),fear=f>=204,tug=f<152?sin(f/3.4)*4:0,bl=[121,176].some(a=>f>=a&&f<a+3);
  tatay.m.visible=tali.m.visible=f>60&&f<236;if(tatay.m.visible){const sq=f>=204&&f<208?[.93,1.05,1.02,1.01][(f-204)|0]:1;
    tatay.draw(SHX+.02,.26,SHZ+.36,c=>fig(c,'tatayb',{eyes:bl?'shut':fear?'wide':see>.5?'oval':'sad',mouth:fear?'open':see>.5?'small':'sad',mo:1,brow:fear?.32:.22,look:fear?3:mix(-5,-1,see),ly:fear?-4:mix(3,-1,see),tilt:mix(-.09,.03,turn)+(fear?-.04:0),lean:fear?st(f,204,212)*.09:0,L:[-92,84+tug-(fear?26:0)],R:[-80,106-tug-(fear?30:0)],Lf:1,Rf:1,sq,wet:f/34}),-PI/2);
    tali.draw(SHX-.02,.12,SHZ-.86,c=>{at(c,0,40,sin(f/9)*.012,_=>sara(c,0,-34,0,1.5,{wet:f/30}));at(c,0,-66,sin(f/7)*.02,_=>note(c));rope(c,-12,30);rope(c,-12,84,f<152?tug*.7:0)},-PI/2)}
  // neighbours: hurry past him in the rain, later run from the eraser
  const late=f>=212;{const u=late?(f-228)/72:(f-52)/62,x=late?mix(-1.7,-3,u):mix(1.5,1.75,u),z=late?mix(-5.5,-16.2,u):mix(-10.4,-2.2,u);ale.m.visible=um.visible=f>44;ale.draw(x,0,z,c=>fig(c,'ale',late?{eyes:'wide',mouth:'open',mo:1,brow:.32,L:[-74,26],R:[60,66],walk:f*.62,side:1,tilt:sin(f*.62)*.05,sweat:f/20}:{eyes:f%84<3?'shut':'half',mouth:'small',brow:.1,L:[-56,120],R:[60,66],walk:f*.42,side:1,look:-3}));
    um.visible&&=!late;um.position.set(x+.6,2.72+sin(f*.84)*.03,z+.3);um.rotation.set(.1,0,-.08)}
  {const u=late?(f-226)/70:(f-60)/40,x=late?mix(2.3,1.5,u):mix(-2.2,-2.5,u),z=late?mix(-3.4,-15,u):mix(-15.5,-6.4,u);bata.m.visible=f>44;bata.draw(x,0,z,c=>{c.translate(0,214*.22);c.scale(.78,.78);fig(c,'bata',{eyes:late?'wide':'happy',mouth:late?'open':'grin',mo:1,brow:late?.32:0,L:late?[-76,18]:[-34,-52],R:late?[76,22]:[38,-52],Lf:1,Rf:1,walk:f*.68,side:-1,tilt:sin(f*.68)*.06,wet:late?null:f/30})})}
  const e=eAt(f);E.visible=f>206;E.position.set(e.x,e.y,e.z);E.rotation.set(-e.rx,PI+.0,-e.rz);k.L[3].intensity=f>206?95:0;k.L[3].position.set(e.x*.4-1,5.4,e.z-6);
  const on=f>=246,u=cl((f-246)/54);k.cut.constant=on?-(-e.z-.5):99;back.visible=gnd.visible=cr.visible=on;if(on){const g=st(f,246,268);back.position.set(sin(f/16*PI)*.3*(1-g),mix(3.6,7,g),e.z+1);back.scale.set(mix(9,40,g),mix(8,30,g),1);gnd.position.set(e.x*.2,.055,e.z+1.2);gnd.scale.set(13,5.4,1);cr.position.set(e.x*.6,.1+abs(sin((f-246)/8))*.7,e.z-1);cr.rotation.y=sin(f/6)*.2}
  rain.visible=true;for(let i=0;i<RN;i++){const[x,y,z,v]=rp[i],Y=((y-f*v)%9+9)%9;ro.position.set(x-Y*.04,Y,z);ro.rotation.z=-.06;ro.scale.setScalar(on&&z>e.z||Math.hypot(x-cam.position.x,z-cam.position.z)<2.2?0:1);ro.updateMatrix();rain.setMatrixAt(i,ro.matrix)}rain.instanceMatrix.needsUpdate=true}
/* his own arms and pajamas, drawn on the lens */
const SK='#D89A66',bz=(p,t)=>{const u=1-t,f=i=>u*u*u*p[i]+3*u*u*t*p[2+i]+3*u*t*t*p[4+i]+t*t*t*p[6+i];return[f(0),f(1)]};
const arm=(c,s,ex,ey,grip=0,z=1)=>{const bx=s>0?-70:1150,by=2040,p=[bx,by,bx-s*10,mix(by,ey,.5),mix(ex,bx,.45),mix(ey,by,.32),ex,ey],curve=(a,b)=>_=>{for(let i=0;i<=24;i++){const q=bz(p,mix(a,b,i/24));c[i?'lineTo':'moveTo'](...q)}},e=bz(p,1),d=bz(p,.93),a=Math.atan2(e[1]-d[1],e[0]-d[0]),L=Math.hypot(ex-bx,ey-by),h=1-cl(125/L,.1,.34),sl=1-cl(170/L,.12,.42);
  c.lineCap='butt';line(c,86*z,K,curve(sl-.06,1));line(c,64*z,SK,curve(sl-.06,1));
  at(c,e[0],e[1],a+PI/2,_=>{const th=_=>{c.moveTo(s*26,14);c.bezierCurveTo(s*84,0,s*82,-64,s*56,-66);c.bezierCurveTo(s*38,-64,s*48,-26,s*18,-18);c.closePath()};shape(c,SK,th,11);for(const[x,y,q]of[[-s*42,-46,46],[-s*15,-60,54],[s*13,-58,52]]){if(grip)shape(c,SK,_=>c.roundRect(x-17,y+14,34,q-6,17),11);else{shape(c,SK,_=>c.roundRect(x-16,y-26,32,q+34,16),11);shape(c,'#F3C9A2',_=>c.roundRect(x-8,y-19,16,17,7),0)}}
    shape(c,lg(c,-60,60,[0,'#B87443'],[.45,SK],[1,'#EDB07C']),_=>c.ellipse(-s*8,14,54,50,0,0,TAU),11);for(const x of[-s*36,-s*13,s*11])line(c,5,'rgba(120,60,30,.45)',_=>{c.moveTo(x-7,-12);c.quadraticCurveTo(x,-18,x+7,-12)})},z);
  const g=mk(W,H),x=g.getContext('2d'),cv=(a,b)=>_=>{for(let i=0;i<=24;i++){const q=bz(p,mix(a,b,i/24));x[i?'lineTo':'moveTo'](...q)}};x.lineCap='butt';line(x,132*z,K,cv(0,sl));x.lineCap='butt';line(x,110*z,'#BFE1F7',cv(0,sl));for(const o of[-34,-12,10,32]){x.lineWidth=9;x.strokeStyle='#5C9FD2';x.lineCap='butt';x.beginPath();for(let i=0;i<=24;i++){const t=i/24*sl,q=bz(p,t),r=bz(p,t+.01),A=Math.atan2(r[1]-q[1],r[0]-q[0])+PI/2;x[i?'lineTo':'moveTo'](q[0]+cos(A)*o*z,q[1]+sin(A)*o*z)}x.stroke()}
  const w=bz(p,sl-.01),v=bz(p,sl),A=Math.atan2(v[1]-w[1],v[0]-w[0]);at(x,w[0],w[1],A,_=>shape(x,'#8CC2E6',_=>x.roundRect(-20,-68,40,136,16),11),z);return g};
const tummy=(c,y)=>{const p=_=>{c.moveTo(130,1980);c.bezierCurveTo(200,y,880,y,950,1980);c.closePath()};c.save();shape(c,'#BFE1F7',p,0);P(c,p);c.clip();for(let x=150;x<960;x+=54){c.fillStyle='#5C9FD2';c.fillRect(x,y-20,20,400)}c.fillStyle=vg(c,y,1940,[0,'rgba(255,255,255,.35)'],[1,'rgba(10,20,70,.25)']);c.fillRect(0,y-40,W,400);c.restore();line(c,24,K,p);ell(c,540,y+(1980-y)*.36+22,20,17,'#FFF6E0',9)};
function body(f){const s=Math.min(1,speed(f)/4),p=ph(f),kn=proj(.55,1.42,.15),re=st(f,9,24)*(1-st(f,31,42)),ask=st(f,158,168)*(1-st(f,196,204)),fr=st(f,214,236);
  let L=[205+sin(p)*46*s,1700-(sin(p)*150+20)*s],R=[875+sin(p)*46*s,1700+(sin(p)*150-20)*s];const sw=x=>sin(f/11+x)*9;
  L=[mix(L[0],125,fr)+sw(1),mix(L[1],1440,fr)+(fr?sin(f*1.9)*9*fr:0)+sw(2)];R=[mix(R[0],955,fr)+sw(3),mix(R[1],1410,fr)+(fr?cos(f*2.1)*9*fr:0)+sw(4)];
  R=[mix(R[0],kn[0]+34,re),mix(R[1],kn[1]+36,re)];if(ask)R=[mix(R[0],845,ask),mix(R[1],1480+sin(f/6)*14,ask)];
  const y=1800+abs(cos(p))*26*s+(f>=212?st(f,212,232)*170:0)-(1-st(f,0,20))*60;
  tummy(c,y);for(const[s2,q,g]of[[1,L,0],[-1,R,re>.85&&f>21]]){const G=mk(W,H),x=G.getContext('2d'),sl=arm(x,s2,q[0],q[1],g);c.save();c.shadowColor='rgba(10,8,40,.4)';c.shadowOffsetY=16;c.shadowBlur=26;c.drawImage(G,0,0);c.restore();c.drawImage(sl,0,0)}}
const lens=(f,a)=>{const r=rng(9);for(let i=0;i<46;i++){const v=70+r()*60,x=r()*1200-30,y=((r()*2300+f*v)%2300)-260,l=90+r()*150;line(c,2.4+r()*2.6,`rgba(226,237,255,${(.22+r()*.3)*a})`,_=>{c.moveTo(x,y);c.lineTo(x-l*.08,y+l)})}};
window.renderFrame=f=>{const turnSpeed=abs(camAt(f+.5)[3]-camAt(f-.5)[3]),n=turnSpeed>.045?8:1;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;pose(f);stage(f);
  for(let i=0;i<n;i++){if(n>1){pose(f+(i/(n-1)-.5)*.62);k.dome.visible=true}gl.shadowMap.autoUpdate=i==0;gl.render(S,cam);c.globalAlpha=1/(i+1);c.filter='saturate(1.16) contrast(1.05)';c.drawImage(gl.domElement,0,0);c.filter='none'}c.globalAlpha=1;pose(f);
  const o=st(-cam.position.z,-.4,1.2);if(o)lens(f,o);
  // soft light through the open door while he is still inside
  if(f<62){const a=st(f,27,46)*(1-o);if(a){c.save();c.globalCompositeOperation='screen';c.fillStyle=rad(c,540,860,40,900,[0,`rgba(150,184,255,${.34*a})`],[1,'rgba(120,150,255,0)']);c.fillRect(0,0,W,H);c.restore()}}
  body(f);if(f>=246){const r=rng(5);for(let i=0;i<16;i++){const u=((f-246)*(.02+r()*.022)+r())%1,x=r()*W+(r()-.5)*400*u,y=mix(500,1900,u*u),s=.6+u*1.9;if(u<.08)continue;at(c,x,y,f*.2+i,_=>shape(c,['#F2788C','#FFA3B0','#D85A74'][i%3],_=>{c.moveTo(-26,-6);c.quadraticCurveTo(0,-20,26,-4);c.lineTo(24,9);c.quadraticCurveTo(0,-4,-24,9);c.closePath()},5),s)}}
  c.fillStyle=rad(c,540,900,620,1240,[0,'rgba(8,8,40,0)'],[1,'rgba(8,8,40,.46)']);c.fillRect(0,0,W,H);const FL=flash(f);if(FL){c.fillStyle=`rgba(218,228,255,${FL*.3})`;c.fillRect(0,0,W,H)}
  const lid=1-st(f,-5,9);if(lid>0){c.fillStyle='#0A0612';const h=lid*980;for(const s of[0,1]){c.beginPath();const y=s?H:0,d=s?-1:1;c.moveTo(0,y);c.lineTo(W,y);c.lineTo(W,y+d*h*1.0);c.quadraticCurveTo(540,y+d*(h*.62),0,y+d*h);c.fill()}}
  return out.toDataURL('image/jpeg',.95)};
window.CUTS=[0];window.TOTAL=N;window.POPS=()=>[];renderFrame(0);window.ready=1;
