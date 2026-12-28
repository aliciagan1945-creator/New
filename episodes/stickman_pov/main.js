import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as W from './world.js';import {mk,rng,INK} from './ink.js';import * as P from './props.js';import {drawInk} from './puppet.ts';
const X=1080,Y=1920,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(X,Y);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
const mesh=(s,g,m,x,y,z,ry=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;s.add(q);return q};
function base(fog=[20,85],storm=0){const s=new T.Scene();s.fog=new T.Fog(storm?'#9a9cc4':'#ffc98c',...fog);s.add(W.sky(storm));s.add(storm?new T.HemisphereLight('#b4c4ff','#8a6a78',1.9):new T.HemisphereLight('#bcd8ff','#a8663c',1.25));return s}
// slanted rain in two depths, drawn over the picture; skip(x,y) keeps faces and writing clear
const rain=(q,n,seed,skip=()=>0,a=1)=>{const R=rng(seed);q.save();q.lineCap='round';for(let i=0;i<n;i++){const x=R()*1200-40,y=R()*2050-130,l=50+R()*R()*150;if(skip(x,y+l/2))continue;q.lineWidth=2+R()*3.4;q.strokeStyle=`rgba(226,236,255,${(.22+R()*.38)*a})`;q.beginPath();q.moveTo(x,y);q.lineTo(x-l*.16,y+l);q.stroke()}q.restore()};
// folded yellow umbrella, tip up, handle at 0,0. L = outline
const folded=(c,x,y,rot,k,L)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.lineWidth=20+L;c.beginPath();c.moveTo(0,-90);c.lineTo(0,40);c.bezierCurveTo(0,100,76,100,72,46);c.stroke();c.strokeStyle='#a5622f';c.lineWidth=16;c.stroke();c.strokeStyle=INK;c.lineWidth=14+L*.6;c.beginPath();c.moveTo(0,-500);c.lineTo(0,-590);c.stroke();const p=new Path2D('M0,-540 C46,-400 74,-220 82,-86 L56,-108 L30,-78 L0,-104 L-30,-78 L-56,-108 L-82,-86 C-74,-220 -46,-400 0,-540 Z');c.lineWidth=L*2;c.stroke(p);c.fillStyle='#ffc91f';c.fill(p);c.save();c.clip(p);c.fillStyle='rgba(214,120,10,.45)';c.fill(new Path2D('M0,-540 L18,-90 L90,-60 L90,-400 Z'));c.fillStyle='rgba(255,250,210,.6)';c.fill(new Path2D('M-8,-500 L-44,-110 L-60,-110 L-24,-420 Z'));c.lineWidth=L*.6;for(const d of[-1,1]){c.beginPath();c.moveTo(0,-530);c.quadraticCurveTo(d*20,-300,d*30,-80);c.stroke()}c.restore();c.lineWidth=L*1.2;c.strokeStyle='#d8332c';c.beginPath();c.moveTo(-60,-250);c.lineTo(62,-262);c.stroke();c.restore()};
function sun(s,p,t,i,ext=16,far=70){const l=new T.DirectionalLight('#ffd49a',i);l.position.set(...p);l.target.position.set(...t);l.castShadow=true;l.shadow.mapSize.set(4096,4096);Object.assign(l.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:.5,far});l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.shadow.radius=3;s.add(l,l.target);return l}
const GR={uniforms:{tDiffuse:{value:null},blur:{value:0},ce:{value:new T.Vector2(.5,.5)},vig:{value:.35}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform float blur,vig;uniform vec2 ce;
void main(){vec2 d=v-ce;float k=blur*smoothstep(.16,.75,length(d*vec2(.75,1.)));vec3 c=vec3(0.);for(int i=0;i<18;i++)c+=texture2D(tDiffuse,v-d*k*float(i)/17.).rgb;c/=18.;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c*vec3(.95,.97,1.07),c*vec3(1.05,1.,.94),smoothstep(.1,.7,l));vec2 q=v-.5;c*=1.-vig*smoothstep(.25,.85,length(q*vec2(.8,1.)));float n=fract(sin(dot(v*vec2(1080.,1920.),vec2(12.98,78.2)))*43758.5);c+=(n-.5)*.018;gl_FragColor=vec4(c,1.);}`};
function shoot(s,cam,over,{exp=1,bloom=.3,blur=0,ce=[.5,.5],vig=.35}={}){
  s.traverse(o=>{if(o.userData.bb)o.rotation.y=Math.atan2(cam.position.x-o.position.x,cam.position.z-o.position.z)});cam.aspect=X/Y;cam.updateProjectionMatrix();
  r.toneMappingExposure=exp;const rt=new T.WebGLRenderTarget(X,Y,{type:T.HalfFloatType,samples:4}),c=new EffectComposer(r,rt);c.addPass(new RenderPass(s,cam));c.addPass(new UnrealBloomPass(new T.Vector2(X,Y),bloom,.6,1.0));c.addPass(new OutputPass());const g=new ShaderPass(GR);g.uniforms.blur.value=blur;g.uniforms.ce.value.set(...ce);g.uniforms.vig.value=vig;c.addPass(g);c.render();
  const O=mk(X,Y),q=O.getContext('2d');q.drawImage(r.domElement,0,0);over(q);return O.toDataURL('image/png')}
const layer=(q,fn,sh=[0,18,30,.45])=>{const L=mk(X,Y),c=L.getContext('2d');fn(c);q.save();q.shadowColor=`rgba(40,14,10,${sh[3]})`;q.shadowOffsetX=sh[0];q.shadowOffsetY=sh[1];q.shadowBlur=sh[2];q.drawImage(L,0,0);q.restore()};
const flyLeaves=(q,n,seed,avoid=()=>0,sc=1)=>{const R=rng(seed),C=['#f08a1d','#e2601a','#f6b02c','#ffc94a'];for(let i=0;i<n;i++){const x=R()*X,y=R()*Y,s=(14+R()*R()*52)*sc;if(avoid(x,y))continue;q.save();q.translate(x,y);q.rotate(R()*7);q.scale(1,.45+R()*.55);W.leafPath(q,s);q.lineJoin='round';q.lineWidth=Math.max(3,s*.16);q.strokeStyle=INK;q.stroke();q.fillStyle=C[R()*4|0];q.fill();q.beginPath();q.moveTo(0,s*.7);q.lineTo(0,-s*.6);q.lineWidth=Math.max(2,s*.06);q.stroke();q.restore()}};
const dust=(q,n,seed,box)=>{const R=rng(seed);for(let i=0;i<n;i++){q.fillStyle=`rgba(255,236,190,${.2+R()*.5})`;q.beginPath();q.arc(box[0]+R()*box[2],box[1]+R()*box[3],1.5+R()*4.5,0,7);q.fill()}};

// the hero, seen in mirrors: striped pajamas, messy tuft
const HERO={skin:'#fff',style:'ink',body:'#8fc4e8',stripes:'#f7fbff',outfit:'shirt',shirt:'#f7fbff',hair:'tuft',hairColor:'#2a1712'};
// his own arm or leg: one thick ink stroke with a round dot hand (small white spark) and a warm rim so it reads on dark sets
function stick(c,p,w,hand,foot){c.lineCap=c.lineJoin='round';const go=()=>{c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2))},[x,y]=p.slice(6);
  const blob=(k,f)=>{c.fillStyle=f;c.beginPath();foot?c.ellipse(x+foot*w*.5,y,w*1.35+k,w*.95+k,foot*.15,0,7):c.arc(x,y,hand+k,0,7);c.fill()};
  c.strokeStyle='#f3b877';c.lineWidth=w+9;go();c.stroke();blob(4.5,'#f3b877');c.strokeStyle=INK;c.lineWidth=w;go();c.stroke();blob(0,INK);
  c.save();c.translate(-w*.2,-w*.08);c.strokeStyle='rgba(255,226,190,.28)';c.lineWidth=w*.16;go();c.stroke();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(x-(hand||w)*.32,y-(hand||w)*.36,(hand||w)*.17,0,7);c.fill()}
// the top of his own round pajama belly at the bottom of the frame
function belly(c,y,sway=0){const B=new Path2D(`M${150+sway},${Y+60} C${190+sway},${y-20} ${890+sway},${y-20} ${930+sway},${Y+60} Z`);c.save();c.clip(B);c.fillStyle='#8fc4e8';c.fillRect(0,0,X,Y);c.fillStyle='#f7fbff';for(let i=-6;i<7;i++){c.beginPath();c.moveTo(540+sway+i*76-15,y-60);c.lineTo(540+sway+i*76+15,y-60);c.lineTo(540+sway+i*98+24,Y+60);c.lineTo(540+sway+i*98-24,Y+60);c.fill()}
  const g=c.createLinearGradient(150,0,930,0);g.addColorStop(0,'rgba(255,240,200,.3)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,20,70,.35)');c.fillStyle=g;c.fillRect(0,0,X,Y);c.restore();c.lineWidth=22;c.strokeStyle=INK;c.stroke(B);
  for(const yy of[y+95,y+175]){c.fillStyle='#e8653a';c.beginPath();c.ellipse(540+sway,yy,21,16,0,0,7);c.fill();c.lineWidth=9;c.stroke()}}
// ---------- 1. he sits up in bed: thin stick arms and legs, and a stickman in the mirror
function wake(){const s=base([14,70]);
  const st=W.street({trees:1,men:[[0,-.95,-1.6],[1,.75,-2.2],[3,-1.75,-5],[2,.05,-5.6],[4,1.9,-6.4],[5,-.7,-10],[6,1.1,-11],[7,-1.9,-14]]});st.position.set(-.35,-.12,-5.0);s.add(st);
  const wall=W.paint('wallp',1024,1024,(a,b,R,w,h)=>{a.fillStyle='#3f8c86';a.fillRect(0,0,w,h);for(let x=0;x<w;x+=128){a.fillStyle='rgba(255,240,200,.10)';a.fillRect(x,0,56,h)}for(let y=0;y<8;y++)for(let x=0;x<8;x++){a.save();a.translate(x*128+92+(y%2?0:0),y*128+40+(x%2)*64);a.rotate(R()*.6-.3);W.leafPath(a,17);a.fillStyle='rgba(255,214,130,.55)';a.fill();a.restore()}W.dabs(a,R,w,h,500,['#fff','#123c44'],.12,20,90);W.dabs(b,R,w,h,900,['#fff','#000'],.15,3,16)},[1,1],1.2);
  const bw=5.2,z=-2.6,wx=1.8,wy0=.82,ox=-.35,wy1=3.0;// wall with a real window opening
  mesh(s,new T.BoxGeometry(bw,wy0,.3),wall,0,wy0/2,z);mesh(s,new T.BoxGeometry(bw,1,.3),wall,0,wy1+.5,z);for(const d of[-1,1]){const e=ox+d*wx/2,k=Math.abs(d*2.6-e);mesh(s,new T.BoxGeometry(k,wy1-wy0,.3),wall,(d*2.6+e)/2,(wy0+wy1)/2,z)};
  for(const d of[-1,1])mesh(s,new T.BoxGeometry(.2,4.2,7),wall,d*2.6,2.1,.6);mesh(s,new T.BoxGeometry(5.4,.2,7),W.planks('#c98f5a',[3,3]),0,4.05,.6);mesh(s,new T.BoxGeometry(5.4,.2,7),W.planks('#a5622f',[3,3]),0,-.1,.6);
  const wh=W.flat('#fbeed4');const f=(w,h,x,y,d=.42)=>mesh(s,W.RB(w,h,d,.03),wh,x+ox,y,z);f(wx+.3,.16,0,wy1);f(wx+.5,.14,0,wy0,.62);f(.16,wy1-wy0,-wx/2,(wy0+wy1)/2);f(.16,wy1-wy0,wx/2,(wy0+wy1)/2);f(.07,wy1-wy0,0,(wy0+wy1)/2,.14);f(wx,.06,0,2.42,.12);mesh(s,W.RB(5,.2,.36,.03),wh,0,.1,z+.05);
  // curtains
  for(const d of[-1,1]){const g=new T.PlaneGeometry(.62,2.6,40,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),k=1-.42*Math.exp(-((y+.35)**2)/.25);p.setX(i,x*k+d*.12*(1-k));p.setZ(i,Math.sin(x*38)*.05*k)}g.computeVertexNormals();const m=mesh(s,g,W.flat('#e8873a',{side:T.DoubleSide,emissive:'#d8601a',emissiveIntensity:.18}),ox+d*1.02,1.95,z+.34);m.castShadow=false}
  const rod=mesh(s,new T.CylinderGeometry(.03,.03,2.75,10),W.wood('#7a3d22'),ox,3.26,z+.34);rod.rotation.z=Math.PI/2;
  // bed: blanket hills, footboard
  const q=W.paint('quilt',1024,1024,(a,b,R,w,h)=>{const C=['#d9483b','#f2b63c','#f7e6c4','#3c78a8','#e98a3c','#5a9a6e'],n=8,S=w/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){a.fillStyle=C[(x*2+y*3+(x*y%2))%6];a.fillRect(x*S,y*S,S,S);a.fillStyle='rgba(255,255,255,.35)';if((x+y)%3==0)for(let k=0;k<9;k++){a.beginPath();a.arc(x*S+24+(k%3)*40,y*S+24+(k/3|0)*40,8,0,7);a.fill()}if((x+y)%3==1){a.lineWidth=8;a.strokeStyle='rgba(255,255,255,.3)';for(let k=1;k<4;k++){a.beginPath();a.moveTo(x*S,y*S+k*32);a.lineTo(x*S+S,y*S+k*32);a.stroke()}}b.fillStyle='#000';b.fillRect(x*S,y*S,S,5);b.fillRect(x*S,y*S,5,S);a.setLineDash([12,9]);a.lineWidth=3;a.strokeStyle='rgba(60,20,20,.55)';a.strokeRect(x*S+7,y*S+7,S-14,S-14);a.setLineDash([])}W.dabs(a,R,w,h,400,['#fff','#401020'],.12,20,80);W.dabs(b,R,w,h,300,['#fff','#000'],.3,10,40)},[1,1],3);
  const bg=new T.PlaneGeometry(2.3,2.6,110,120),p=bg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let h=.09*Math.sin(x*3+y*2)+.05*Math.sin(x*9-y*5)+.03*Math.sin(x*15+y*13);h+=.2*Math.exp(-((x+.05)**2)/.12-((y-.0)**2)/.7);h-=Math.max(0,Math.abs(x)-.92)**1.3*2.6;p.setZ(i,h)}bg.computeVertexNormals();q.side=T.DoubleSide;const bl=mesh(s,bg,q,0,.8,.05);bl.rotation.x=-Math.PI/2;
  mesh(s,W.RB(2.1,.4,2.7,.12),W.flat('#f3e6d0'),0,.32,.1);const wd=W.wood('#8a4a26',[2,1]);mesh(s,W.RB(2.35,.24,.14,.06),wd,0,.98,-1.34);mesh(s,W.RB(2.3,.5,.09,.03),wd,0,.7,-1.34);for(const d of[-1,1]){mesh(s,W.RB(.16,1.05,.16,.05),wd,d*1.15,.55,-1.34);mesh(s,new T.SphereGeometry(.12,18,14),wd,d*1.15,1.16,-1.34)}
  // right: dresser + mirror showing a very surprised squirrel
  mesh(s,W.RB(.6,1.0,1.25,.04),W.wood('#b8703a'),2.15,.5,-1.55);for(let i=0;i<3;i++){mesh(s,W.RB(.05,.26,1.1,.02),W.wood('#cf8a4c'),1.84,.2+i*.3,-1.55);mesh(s,new T.SphereGeometry(.035),W.flat('#f0c65a'),1.79,.2+i*.3,-1.55)}
  {const C=mk(600,760),c=C.getContext('2d');c.save();c.beginPath();c.ellipse(300,380,268,348,0,0,7);c.fillStyle='#fff';c.fill();c.clip();const g=c.createLinearGradient(0,0,0,760);g.addColorStop(0,'#4f9a94');g.addColorStop(1,'#2f6a6c');c.fillStyle=g;c.fillRect(0,0,600,760);c.fillStyle='#f7ecd8';c.beginPath();c.roundRect(40,250,520,360,90);c.fill();c.lineWidth=11;c.strokeStyle=INK;c.stroke();{const M=mk(760,1080);drawInk(M.getContext('2d'),760,1080,HERO,{t:20,mood:'shock',arms:'head'});c.drawImage(M,-95,-60,790,1123)}c.fillStyle='#d9483b';c.beginPath();c.moveTo(0,665);c.quadraticCurveTo(300,610,600,665);c.lineTo(600,760);c.lineTo(0,760);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(90,0);c.lineTo(210,0);c.lineTo(20,560);c.lineTo(-60,480);c.fill();c.restore();c.lineWidth=42;c.strokeStyle=INK;c.beginPath();c.ellipse(300,380,274,354,0,0,7);c.stroke();c.lineWidth=26;c.strokeStyle='#e2aa48';c.stroke();
   const m=W.tex2(C,1.06,1.34,1.2,2.0,-1.9,{color:'#f4e6d4'});m.rotation.y=-.2;s.add(m)}
  // left: nightstand, alarm clock, lamp, plant, shelf
  mesh(s,W.RB(.7,.95,.7,.04),W.wood('#b8703a'),-1.85,.47,-1.3);mesh(s,W.RB(.05,.3,.55),W.wood('#cf8a4c'),-1.49,.65,-1.3);
  {const C=mk(300,340),c=C.getContext('2d');c.lineWidth=16;c.strokeStyle=INK;c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.moveTo(150+d*70,280);c.lineTo(150+d*98,318);c.stroke();c.fillStyle='#f0b52e';c.beginPath();c.arc(150+d*72,68,38,0,7);c.fill();c.stroke()}c.fillStyle='#d9483b';c.beginPath();c.arc(150,185,112,0,7);c.fill();c.stroke();c.fillStyle='#fff8ea';c.beginPath();c.arc(150,185,82,0,7);c.fill();c.lineWidth=8;c.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;c.beginPath();c.moveTo(150+Math.cos(a)*66,185+Math.sin(a)*66);c.lineTo(150+Math.cos(a)*73,185+Math.sin(a)*73);c.stroke()}c.lineWidth=11;c.beginPath();c.moveTo(150,185);c.lineTo(122,152);c.moveTo(150,185);c.lineTo(150,126);c.stroke();const m=W.tex2(C,.42,.48,-.86,1.12,-2.28,{color:'#ffeedd'});m.rotation.y=.4;s.add(m)}
  mesh(s,new T.CylinderGeometry(.03,.12,.42,14),W.flat('#e8b84a'),-1.98,1.16,-1.45);mesh(s,new T.CylinderGeometry(.13,.25,.3,24,1,true),W.flat('#fbe2ae',{side:T.DoubleSide,emissive:'#ffb040',emissiveIntensity:.5}),-1.98,1.5,-1.45);
  mesh(s,W.RB(.3,.06,1.2,.02),wd,-2.4,2.2,-1.4);['#d9483b','#f2b63c','#3c78a8','#5a9a6e','#e98a3c','#7a4fb5'].forEach((c,i)=>mesh(s,W.RB(.22,.34+(i*7%3)*.05,.1,.015),W.flat(c),-2.38,2.42+(i*7%3)*.025,-1.85+i*.12));
  sun(s,[2.2,5.6,-11],[-.1,.6,0],4.6,9,40).shadow.normalBias=.015;const l=new T.PointLight('#ffd2a0',15,9,1.5);l.position.set(0,2.9,1.3);s.add(l);const l2=new T.PointLight('#ffa040',2.2,2.5,2);l2.position.set(-1.85,1.6,-1.1);s.add(l2);
  for(const x of[-.7,.7])s.add(W.shaft([x+.35,2.5,-2.5],[x-.45,.75,.4],.55,.7,'#ffd08a',.13));
  const cam=new T.PerspectiveCamera(74,1,.05,300);cam.position.set(0,1.75,2.15);cam.lookAt(0,1.42,-2);cam.rotation.z=.03;
  return shoot(s,cam,q=>{dust(q,70,4,[150,350,800,900]);layer(q,c=>{stick(c,[430,1800,330,1600,330,1440,392,1262],40,0,-1);stick(c,[650,1800,770,1600,720,1420,640,1290],40,0,1)});layer(q,c=>belly(c,1700));layer(q,c=>{stick(c,[60,1960,-20,1650,60,1330,232,1075],44,62);stick(c,[1020,1960,1110,1640,1010,1360,868,1120],44,62)})},{exp:1.15,bloom:.28,vig:.32})}


// ---------- 2. on the street, the stickmen stop to talk to him
function talk(){const s=base([16,75]);
  const st=W.street({trees:{skip:['01',1]},men:[]});s.add(st);
  const M=(look,pose,x,z,h)=>s.add(W.man(look,pose,x,z,h,-.1));const C=W.CAST;
  M(C[0][0],{mood:'laugh',armR:[.3,.6],tilt:-.04,lookX:1},-.84,-1.9,1.72);
  M(C[1][0],{mood:'talk',armL:[-.2,.36],armR:[.27,.5],tilt:.04},.04,-2.75,1.74);
  M(C[2][0],{mood:'shock',armL:[-.32,.52],tilt:.05,lookX:-1},.86,-1.95,1.78);
  M(C[4][0],{mood:'smile',arms:'chest'},-1.45,-4.3,1.7);M(C[5][0],{mood:'smile',arms:'up',lookX:-1},1.5,-4.6,1.75);
  M(C[3][0],{walk:5.2,speed:1,mood:'grin'},-.62,-6.6,1.78);M(C[6][0],{walk:.3,speed:1,mood:'laugh'},-4,-7.5,1.6);M(C[7][0],{walk:2,speed:1,mood:'deadpan'},.75,-8.2,1.8);M(C[0][0],{walk:3,speed:1,mood:'deadpan'},-1.4,-11,1.7);M(C[5][0],{walk:4.4,speed:1,mood:'smile'},2,-13,1.7);
  const sh=W.shed();sh.position.set(4.2,0,-10.5);s.add(sh);
  s.add(W.foliage([[-1.9,3.75,-2.2,.75],[1.9,3.9,-2.5,.6]],150,.36,33,.3));
  sun(s,[-7,12,3],[0,0,-7],4.2,17,60);const f=new T.DirectionalLight('#cfe2ff',.7);f.position.set(6,6,8);s.add(f);
  const cam=new T.PerspectiveCamera(64,1,.05,300);cam.position.set(.02,1.52,1.75);cam.lookAt(.03,1.27,-3);cam.rotation.z=.025;
  return shoot(s,cam,q=>{flyLeaves(q,17,41,(x,y)=>y>560&&y<1650&&x>70&&x<1010);
    layer(q,c=>belly(c,1765,10));
    layer(q,c=>{stick(c,[70,1990,-30,1720,20,1430,178,1262],44,62);stick(c,[1010,1990,1080,1820,900,1700,735,1560],46,66)})},{exp:1.12,bloom:.22,blur:.05,ce:[.5,.5],vig:.3})}

// drawn on top of a figure (canvas 1050x1500, face centre about 525,527, head radius 222)
const tears=c=>{for(const d of[-1,1]){c.beginPath();c.moveTo(525+d*71-19,560);c.lineTo(525+d*71+19,560);c.bezierCurveTo(525+d*82+24,640,525+d*92+26,680,525+d*96+22,712);c.lineTo(525+d*96-22,716);c.bezierCurveTo(525+d*84-22,670,525+d*76-20,630,525+d*71-19,560);c.closePath();c.fillStyle='#8fd3f5';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke()}for(const[x,y]of[[300,600],[760,640],[272,720]]){c.beginPath();c.moveTo(x,y-34);c.quadraticCurveTo(x+26,y+8,x,y+18);c.quadraticCurveTo(x-26,y+8,x,y-34);c.fillStyle='#8fd3f5';c.fill();c.lineWidth=8;c.stroke()}};
const rubbed=(y0,seed)=>c=>{const R=rng(seed);c.save();c.globalCompositeOperation='destination-out';c.lineCap='round';for(let i=0;i<70;i++){c.lineWidth=20+R()*34;const y=y0+R()*(1500-y0)*1.05,x=R()*1050;c.beginPath();c.moveTo(x-130,y+34);c.lineTo(x+130,y-34);c.stroke()}c.restore()};
const pinkBits=(q,n,seed,avoid=()=>0)=>{const R=rng(seed),C=['#f2788c','#ff9aa8','#d95a74'];for(let i=0;i<n;i++){const x=R()*X,y=R()*Y,s=8+R()*R()*30;if(avoid(x,y))continue;q.save();q.translate(x,y);q.rotate(R()*7);q.beginPath();q.moveTo(-s*1.6,-s*.3);q.quadraticCurveTo(0,-s*.9,s*1.6,-s*.2);q.quadraticCurveTo(s*1.9,s*.4,s,s*.5);q.quadraticCurveTo(0,s*.1,-s*1.2,s*.5);q.closePath();q.lineJoin='round';q.lineWidth=Math.max(4,s*.3);q.strokeStyle=INK;q.stroke();q.fillStyle=C[R()*3|0];q.fill();q.restore()}};

// ---------- 3. the chase: camera ahead of him, the eraser as tall as the houses behind
function chase(){const s=base([30,110],1),cut=-13.5;r.localClippingEnabled=true;
  const st=W.street({trees:{skip:['01','0-1',1,-1]},men:[]});s.add(st);const cp=[new T.Plane(new T.Vector3(0,0,1),-cut)];st.traverse(o=>{if(o.material){o.material.clippingPlanes=cp;o.material.clipShadows=true}});
  const pf=P.paper(60,60,2,.0);pf.position.set(0,-.13,cut-30);s.add(pf);const pe=P.paper(13,9,5,.75);pe.position.set(0,.02,cut+3.6);s.add(pe);
  const wall=new T.Mesh(new T.PlaneGeometry(90,16),new T.MeshBasicMaterial({color:'#fbf3e4',fog:false}));wall.position.set(0,2,-44);s.add(wall);
  const e=P.eraser();e.position.set(.25,.35,cut+.4);e.rotation.set(.16,-.12,.11);s.add(e);
  s.add(P.crumbs(190,[-5,0,cut-1,10,4.2,8],4,.13),P.crumbs(60,[-3.4,.1,-6.5,7,2.6,5],9,.07));
  const M=(k,pose,x,z,h,f)=>s.add(W.man(k=='h'?HERO:W.CAST[k][0],pose,x,z,h,-.1,'#fff3e2',f));
  M('h',{walk:1.25,speed:1.7,mood:'shock',armR:[.3,.6],armL:[-.33,.46],tilt:.05,sweat:1,air:.5},-.12,-1.75,1.72,c=>folded(c,882,756,.16,.92,21));
  M(1,{walk:4.2,speed:1.6,mood:'shock',arms:'up',tilt:-.08},-1.65,-4.1,1.72);M(3,{walk:2,speed:1.6,mood:'shock',armR:[.3,.7],armL:[-.3,.4],tilt:.08},1.6,-4.6,1.76);
  M(4,{walk:.9,speed:1.6,mood:'shock',arms:'head'},-3.1,-7,1.7);M(2,{mood:'shock',arms:'up',tilt:-.1},1.9,-8.3,1.8,rubbed(1010,7));
  sun(s,[-9,15,9],[0,0,-8],2.6,19,70).color.set('#ffe6cf');for(const d of[-1,1]){const l=new T.PointLight('#ffb760',14,8,1.6);l.position.set(d*3.1,3.2,-7.8);s.add(l)}const f=new T.DirectionalLight('#ffd9c0',.8);f.position.set(4,3,10);s.add(f);
  const cam=new T.PerspectiveCamera(66,1,.05,300);cam.position.set(.12,.72,1.35);cam.lookAt(.1,2.45,-8);cam.rotation.z=-.05;
  return shoot(s,cam,q=>{rain(q,230,5,(x,y)=>Math.hypot(x-470,y-920)<200);pinkBits(q,22,21,(x,y)=>x>200&&x<900&&y>330)},{exp:1.18,bloom:.25,blur:.05,ce:[.48,.55],vig:.32})}

// ---------- 4. the waiting shed in the storm: a young man ties the yellow umbrella for Rita
function shed(){const s=base([18,75],1);s.add(W.street({trees:{skip:['01',1]},men:[]}));
  const h=W.shed();h.position.set(4.9,.02,-9.6);h.rotation.y=.25;h.scale.setScalar(1.12);s.add(h);
  const p=P.umbrellaPost(['Para kay','Rita.']);p.position.set(2.42,0,-6.5);p.rotation.y=-.36;s.add(p);
  const sb=P.signboard('WAITING SHED',1.62,.38);sb.position.set(1.42,2.83,-6.72);sb.rotation.y=.12;s.add(sb);for(const x of[.9,1.9])P.cyl(s,W.flat('#33242a'),[x,3.0,-6.72],[x,3.16,-6.72],.018);P.cyl(s,W.flat('#33242a'),[.6,3.17,-6.72],[2.42,3.17,-6.5],.035);
  // same messy tuft as the hero, on purpose
  s.add(W.man({body:'#b5533c',outfit:'polo',shirt:'#f6e3c0',hair:'tuft',hairColor:'#2a1712',strap:'#5a3a2a'},{mood:'worry',armR:[.36,.5],armL:[.3,.4],tilt:.05,lookX:1},1.28,-6.15,1.74,0,'#fff0e2',c=>{c.lineJoin='round';for(const[x,y,k]of[[352,470,1],[690,430,.8],[420,690,.9],[650,650,.7]]){c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(0,-38);c.quadraticCurveTo(28,8,0,20);c.quadraticCurveTo(-28,8,0,-38);c.fillStyle='#a9dcf7';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.restore()}}));
  sun(s,[-5,9,2],[2,.6,-7.5],2,13,50).color.set('#c9d6ff');const L=(x,y,z,i,d=6)=>{const l=new T.PointLight('#ffc27a',i,d,1.5);l.position.set(x,y,z);s.add(l)};L(.6,2.9,-4.6,7);L(4.5,2.3,-8.8,16,7);
  const bulb=new T.Mesh(new T.SphereGeometry(.09,18,14),new T.MeshStandardMaterial({color:'#fff1c4',emissive:'#ffc766',emissiveIntensity:3}));bulb.position.set(4.3,2.35,-8.7);s.add(bulb);
  const cam=new T.PerspectiveCamera(60,1,.05,300);cam.position.set(1.15,1.52,-2.75);cam.lookAt(2.0,1.42,-6.4);cam.rotation.z+=.03;
  return shoot(s,cam,q=>{rain(q,210,15,(x,y)=>(x>560&&x<900&&y>820&&y<1090)||Math.hypot(x-330,y-880)<150);
    layer(q,c=>belly(c,1810,-10));layer(q,c=>{stick(c,[60,2000,-40,1820,20,1640,190,1590],46,64);stick(c,[1030,2000,1110,1860,1050,1740,905,1675],46,64)})},{exp:1.22,bloom:.3,blur:0,vig:.34})}

// ---------- 5. he bursts into a film shoot
function film(){const s=base([18,75],1);s.add(W.street({trees:{skip:[]},men:[]}));
  const b=P.backdrop(5.2,3.5);b.position.set(.15,-.1,-6.6);s.add(b);const rug=new T.Mesh(new T.BoxGeometry(4.4,.06,2.6),W.planks('#8a4a26',[2,1]));rug.position.set(.15,-.08,-5.1);rug.receiveShadow=true;s.add(rug);
  const M=(look,pose,x,z,h,f)=>s.add(W.man(look,pose,x,z,h,-.08,'#fff3e2',f));
  M({body:'#f7dfe9',outfit:'dress',shirt:'#e87aa0',hair:'long',hairColor:'#2c1a16',flower:'#ffd23a'},{mood:'worry',armR:[.27,.44],armL:[-.16,.42],tilt:.05},-.32,-4.75,1.66,tears);
  M({body:'#f6ead0',outfit:'suit',shirt:'#fff',hair:'short',hairColor:'#22140f'},{mood:'worry',armL:[-.27,.44],armR:[.16,.42],tilt:-.05},.72,-4.8,1.76,tears);
  // camera and its operator
  const c=P.filmCam();c.position.set(-.8,-.1,-2.75);c.rotation.y=-.3;s.add(c);
  M({body:'#4f7a8c',outfit:'hoodie',hair:'none',hatType:'cap',hat:'#f0b52e'},{mood:'shock',armR:[.27,.56],lookX:1,tilt:-.04},-1.3,-2.95,1.74);
  // director with megaphone, beret and a pencil behind the ear
  M({body:'#3a3440',outfit:'shirt',shirt:'#3a3440',hair:'none',mustache:true,glasses:true},{mood:'angry',armR:[.3,.7],armL:[-.24,.6],tilt:.05},1.08,-2.45,1.74,c=>{c.lineJoin=c.lineCap='round';c.strokeStyle=INK;
    c.lineWidth=20;c.fillStyle='#d8433a';c.beginPath();c.moveTo(318,420);c.bezierCurveTo(250,330,420,232,600,262);c.bezierCurveTo(780,280,800,390,722,424);c.bezierCurveTo(600,372,430,372,318,420);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(540,262);c.lineTo(556,222);c.stroke();
    c.save();c.translate(318,470);c.rotate(-.5);c.lineWidth=13;c.fillStyle='#ffc91f';c.fillRect(-120,-19,200,38);c.strokeRect(-120,-19,200,38);c.fillStyle='#f3a093';c.fillRect(80,-19,34,38);c.strokeRect(80,-19,34,38);c.fillStyle='#f7dcb4';c.beginPath();c.moveTo(-120,-19);c.lineTo(-176,0);c.lineTo(-120,19);c.closePath();c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(-172,0,9,0,7);c.fill();c.restore();
    c.save();c.translate(238,700);c.rotate(.12);c.lineWidth=18;c.fillStyle='#fff3de';c.beginPath();c.moveTo(120,-34);c.lineTo(-90,-108);c.lineTo(-90,108);c.lineTo(120,34);c.closePath();c.fill();c.stroke();c.fillStyle='#d8433a';c.beginPath();c.ellipse(-90,0,34,110,0,0,7);c.fill();c.stroke();c.fillStyle='#5a1e22';c.beginPath();c.ellipse(-92,0,18,74,0,0,7);c.fill();c.restore()});
  const k=P.chair('DIREK');k.position.set(1.55,-.02,-3.6);k.rotation.y=-.5;s.add(k);
  for(const[x,z,y,h]of[[-2.05,-4.4,.75,2.75],[2.3,-4.7,-.75,2.85]]){const q=P.softbox(h);q.position.set(x,-.05,z);q.rotation.y=y+(x<0?.1:-.1);q.getObjectByName('head').rotation.x=.22;s.add(q);const l=new T.SpotLight('#ffe3b0',38,9,.75,.6,1.5);l.position.set(x,h,z+.3);l.target.position.set(.2,.9,-5);s.add(l,l.target)}
  // boom mic
  M({body:'#7fae5a',outfit:'polo',hair:'bun',hairColor:'#6b3318',strap:'#33242a'},{mood:'shock',arms:'up'},-1.62,-5.4,1.72);P.cyl(s,W.flat('#33242a'),[-1.95,1.7,-5.35],[.15,2.62,-4.7],.022);P.cyl(s,W.flat('#8d8490'),[.05,2.58,-4.73],[.42,2.42,-4.62],.085,.085);
  const cl=P.clapper();cl.position.set(.12,.42,-2.95);cl.rotation.set(-.2,.15,-.1);s.add(cl);const cr=new T.Mesh(W.RB(.62,.34,.4,.03),W.wood('#c08d52'));cr.position.set(.12,.07,-3.05);cr.castShadow=cr.receiveShadow=true;s.add(cr);
  sun(s,[-7,12,3],[0,0,-6],1.8,15,55).color.set('#d6deff');const f=new T.DirectionalLight('#cfe0ff',.6);f.position.set(3,5,8);s.add(f);s.add(W.shaft([-1.9,2.75,-4.2],[.0,.1,-4.9],.4,1.1,'#ffe0a0',.1),W.shaft([2.1,2.85,-4.5],[.4,.1,-4.9],.4,1.1,'#ffe0a0',.1));
  const cam=new T.PerspectiveCamera(66,1,.05,300);cam.position.set(.05,1.55,1.05);cam.lookAt(.1,1.45,-4);cam.rotation.z=-.045;
  return shoot(s,cam,q=>{rain(q,150,25,(x,y)=>y>760&&y<1300,.8);pinkBits(q,14,44,(x,y)=>y>480&&y<1500);
    layer(q,c=>belly(c,1800,0));layer(q,c=>{stick(c,[60,2000,-40,1780,20,1540,215,1455],46,64);folded(c,880,1500,.98,.8,22);stick(c,[1020,2000,1120,1780,1040,1560,850,1490],46,64)})},{exp:1.15,bloom:.26,blur:.07,ce:[.5,.52],vig:.34})}
// ---------- 6. Rita takes the umbrella; the world around them is already blank paper, and so is his arm
function rita(){const s=base([14,60],1);r.localClippingEnabled=true;s.add(W.street({trees:{skip:[]},men:[]}));
  const e=P.paper(16,12,11,.35);e.position.set(-5.2,.03,-6);e.rotation.z=-1.1;s.add(e);const e2=P.paper(16,12,14,.35);e2.position.set(6,.035,-7);e2.rotation.z=1.25;s.add(e2);const e3=P.paper(22,12,17,.3);e3.position.set(0,.025,-15);s.add(e3);
  // the erased half of the view: a standing sheet with a ragged hole left around her
  {const C=mk(1080,1920),c=C.getContext('2d'),R=rng(31);c.lineCap='round';for(let i=0;i<620;i++){const a=R()*6.283,k=1+R()*R()*1.5,x=540+Math.cos(a)*400*k,y=900+Math.sin(a)*610*k,l=60+R()*110;c.strokeStyle=R()<.8?'#fdf9f0':'#f0e8dc';c.lineWidth=34+R()*46;c.beginPath();c.moveTo(x-l,y+l*.3);c.lineTo(x+l,y-l*.3);c.stroke()}for(let i=0;i<70;i++){const a=R()*6.283,k=1.25+R()*.8,x=540+Math.cos(a)*400*k,y=900+Math.sin(a)*610*k;c.strokeStyle='rgba(110,100,130,.28)';c.lineWidth=3+R()*3;c.beginPath();c.moveTo(x-70,y);c.lineTo(x+R()*140,y-40+R()*80);c.stroke()}
   const m=W.tex2(C,7.4,13.2,.1,2.1,-8.2,{color:'#fff8ea',fog:false,alphaTest:.5});m.castShadow=false;s.add(m)}
  s.add(W.man({body:'#4a9e8e',outfit:'dress',shirt:'#ffe08a',hair:'long',hairColor:'#33180f',flower:'#ff8f6b'},{mood:'smile',armR:[.13,.52],armL:[-.24,.36],tilt:0},.1,-3.6,1.7,0,'#fff3e2',c=>{tears(c);c.lineJoin=c.lineCap='round';
    // open umbrella over her head
    c.strokeStyle=INK;c.lineWidth=30;c.beginPath();c.moveTo(684,860);c.lineTo(684,250);c.stroke();c.strokeStyle='#a5622f';c.lineWidth=12;c.stroke();const d=new Path2D('M40,318 C70,120 300,40 540,40 C790,40 1000,130 1022,318 Q940,262 860,318 Q780,258 700,318 Q620,258 540,318 Q450,258 370,318 Q290,258 210,318 Q120,262 40,318 Z');c.fillStyle='#ffc91f';c.fill(d);c.save();c.clip(d);const g=c.createLinearGradient(0,0,1050,0);g.addColorStop(0,'rgba(255,248,200,.6)');g.addColorStop(.5,'rgba(255,220,90,0)');g.addColorStop(1,'rgba(210,110,10,.55)');c.fillStyle=g;c.fillRect(0,0,1050,340);c.restore();c.strokeStyle=INK;c.lineWidth=13;for(const x of[210,370,540,700,860]){c.beginPath();c.moveTo(540,44);c.quadraticCurveTo(540+(x-540)*.9,130,x,316);c.stroke()}c.lineWidth=25;c.stroke(d);c.beginPath();c.moveTo(540,40);c.lineTo(540,14);c.stroke();c.fillStyle=INK;c.beginPath();c.arc(684,860-0,26,0,7);c.fill()}));
  s.add(P.crumbs(40,[-3,.1,-6,2.2,3,3],19,.06),P.crumbs(40,[1.1,.1,-6,2.2,3,3],23,.06));
  sun(s,[-4,9,5],[0,.8,-4],2.2,9,40).color.set('#ffe9d2');const l=new T.PointLight('#ffc46a',5,6,1.5);l.position.set(.1,2.4,-3);s.add(l);
  const cam=new T.PerspectiveCamera(56,1,.05,300);cam.position.set(.02,1.42,.05);cam.lookAt(.08,1.22,-3.6);
  return shoot(s,cam,q=>{q.save();q.globalCompositeOperation='screen';const g=q.createRadialGradient(560,760,40,560,760,640);g.addColorStop(0,'rgba(255,214,120,.14)');g.addColorStop(1,'rgba(255,180,80,0)');q.fillStyle=g;q.fillRect(0,0,X,Y);q.restore();
    rain(q,120,35,(x,y)=>x>250&&x<850&&y>480&&y<1350,.75);pinkBits(q,16,48,(x,y)=>x>200&&x<880&&y<1400);
    // his arms, rubbed out from the elbow down to the belly
    layer(q,c=>{belly(c,1770,0);stick(c,[40,2000,-20,1760,120,1500,318,1330],46,64);stick(c,[1040,2000,1090,1760,960,1500,770,1345],46,64);const R=rng(6);c.save();c.globalCompositeOperation='destination-out';c.lineCap='round';for(let i=0;i<64;i++){const rt=i%2,t=R(),x=rt?1040-t*190:40+t*190,y=1990-t*450;c.lineWidth=12+R()*24;c.beginPath();c.moveTo(x-70,y+22);c.lineTo(x+70,y-22);c.stroke()}for(let i=0;i<16;i++){const x=300+R()*560,y=1800+R()*120;c.lineWidth=14+R()*22;c.beginPath();c.moveTo(x-90,y+20);c.lineTo(x+90,y-20);c.stroke()}c.restore()})},{exp:1.02,bloom:.06,blur:0,vig:.26})}
window.still=n=>({wake,talk,chase,shed,film,rita})[n]();window.ready=1;
