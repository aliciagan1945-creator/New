// ENGINE: 3D set (three.js) + sharp 3D props + flat drawn figures + rain + captions. The story lives in episode.js.
import * as T from 'three';import{fig,rad,ell,line}from'./cast.js';import{SETS,reseed,SHED,yeroMesh,payongMesh,jeepMesh}from'./sets.js';
import{ctx,F,W,H,k,TAU,sin,cos,abs,cl,mix,es}from'./kit.js';import{SH}from'./episode.js';
const D=await(await fetch('t.json')).json(),ENV=D.env,GW=720,GH=1280;
const out=document.getElementById('o'),c=out.getContext('2d');
await document.fonts.load('73px M');
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});gl.setSize(GW,GH,false);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.autoClear=false;
const S={},set=n=>{if(!S[n]){reseed(n);S[n]=SETS[n]();S[n].s.traverse(o=>o.isLight&&o.layers.enable(1))}return S[n]};
const cm=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:2}),cast=[...Array(4)].map(_=>{const g=new T.Group(),q=(ge,x,y)=>{const m=new T.Mesh(ge,cm);m.position.set(x,y,0);m.castShadow=true;g.add(m)};q(new T.SphereGeometry(.5,16,12),0,2.14);q(new T.CapsuleGeometry(.33,.35,4,10),0,1.34);q(new T.BoxGeometry(.2,1.05,.2),-.13,.5);q(new T.BoxGeometry(.2,1.05,.2),.13,.5);return g});
// sharp 3D props live on layer 1; an invisible twin on layer 0 throws their shadow
const prop=(m,sh)=>{const g=new T.Group();m.traverse(o=>{o.layers.set(1);o.castShadow=false});g.add(m);if(sh){const q=new T.Mesh(sh,cm);q.castShadow=true;g.add(q)}g.userData.open=m.userData.open;g.userData.W=m.userData.W;return g};
const dome=new T.SphereGeometry(1,20,8,0,TAU,0,1.2);
const PR={y:prop(payongMesh(),dome),b:prop(payongMesh(['#2E303C','#3A3D4C'],'#171820'),dome),yero:prop(yeroMesh(),new T.PlaneGeometry(3.1,1.9)),jeep:prop(jeepMesh(),new T.BoxGeometry(6.6,3,2.2).translate(-.6,2,0))};
const cam=new T.PerspectiveCamera(2*Math.atan(288/F)*180/Math.PI,324/576,.3,420),v=new T.Vector3(),R3=new T.Vector3(),U3=new T.Vector3();
ctx.set=set;ctx.env=ENV;ctx.yS=y=>yS(y);
const yeroSlot=[SHED,4.76,-2.4,-1.441,0,0,.9,2.75];
/* captions */
const CAP=D.caps.map(q=>[Math.round(q.s*30),q.t.replace(/[.,]$/,m=>m=='.'?'':''),q.e]);for(const q of CAP){const s=SH.find(s=>abs(s.a-q[0])<=4);if(s)q[0]=s.a}
const SHV=SH.filter(s=>!s.thumb),END=SHV.at(-1).b,LAST=SH.at(-1).b;window.TOTAL=END;window.POPS=()=>{const L=[];for(let f=0;f<END;f++){ctx.f=f;const s=SH.find(s=>f<s.b);const w=s.w?s.w[1]:s.set=='kama'?120:0;if(w>95&&s.act&&s.act(f-s.a).some(a=>a.o&&a.o.sq&&a.o.sq!=1))L.push(f)}return L};window.CUTS=SH.map(s=>s.a);window.SHN=SH.length;
// accumulated rain phase, so slow motion really slows the drops
const RP=[0],RS=[];for(let f=0;f<LAST;f++){const s=SH.find(s=>f<s.b),r=s.rain==null?0:typeof s.rain=='function'?s.rain(f-s.a):s.rain;RS[f]=r;RP[f+1]=RP[f]+r}
const mk=_=>{const q=document.createElement('canvas');q.width=W;q.height=H;return q.getContext('2d')},t2=mk(),t3=mk();let lastShot=null,vo=0,yS=_=>0;
const proj=(x,y,z)=>{v.set(x,y,z).project(cam);const d=new T.Vector3(x,y,z).applyMatrix4(cam.matrixWorldInverse);return[(v.x+1)/2*W,(1-v.y)/2*H,F/-d.z/100*k]};
function rainD(c,f,n,front,a=1){const sp=RS[f],ph=RP[f];n=Math.round(n*(1+Math.max(0,sp-.55)*2.6));for(let i=0;i<n;i++){const v=62+i%5*13,l=(front?1:.62)*(16+Math.min(1.3,sp)*(62+i%4*26)),y=((i*733+ph*v)%(H+300))-200,x=(i*397+7*ph)%(W+200)-60;if(sp<.3){c.globalAlpha=a*.8;ell(c,x,y,3.4+i%3*1.5,6+i%3*2+l*.22,'rgba(214,232,255,.75)',0,.13);c.globalAlpha=1}else line(c,(front?2.8:1.8)+i%3,`rgba(226,237,255,${(.3+i%4*.1)*a})`,_=>{c.moveTo(x,y);c.lineTo(x-l*.13,y+l)})}}
window.renderFrame=f=>{ctx.f=f;
  const s=SH.find(s=>f<s.b)||SH.at(-1),lf=f-s.a,t=lf/(s.b-s.a);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.filter='none';
  if(s.card){c.fillStyle='#000';c.fillRect(0,0,W,H);const n=s.b-s.a,a=es((lf-8)/16)*(1-es((lf-n+11)/11));c.globalAlpha=a;c.textAlign='center';for(const[q,y,z,col]of s.card.lines){c.font=`${z}px M`;c.fillStyle=col||'#fff';c.fillText(q,540,y)}c.globalAlpha=1;return out.toDataURL('image/jpeg',.95)}
  const st=set(s.set),an=s.atf?s.atf(lf):s.at,w=s.w?Math.exp(mix(Math.log(s.w[0]),Math.log(s.w[1]),t)):90,FL=(s.fl||[]).reduce((m,a)=>Math.max(m,[1,.35,.85,.6,.4,.25,.14,.07][lf-a]||0),0);
  if(st.mode){const m=typeof s.md=='function'?s.md(lf):[s.md];st.mode(m[0],m[1]||m[0],m[2]||0,FL,s.fx?s.fx(lf):an[0])}st.tick&&st.tick(f);
  const sh=s.sh?s.sh(lf):0,sx=sh*sin(f*12.9),sy=sh*cos(f*17.3);cam.up.set(0,1,0);let yH=288,cy=0;
  if(s.cam){const q=s.cam(lf);if(q.up)cam.up.set(...q.up);cam.position.set(an[0]+q.p[0],q.p[1],an[1]+q.p[2]);cam.lookAt(an[0]+q.t[0],q.t[1],an[1]+q.t[2]);cam.clearViewOffset()}
  else{yH=mix(s.yH[0],s.yH[1],t);cy=s.cyf?s.cyf(lf):s.cy||2.34;const cx=s.cxf?s.cxf(lf):s.cx||0;cam.position.set(an[0]+cx,cy,an[1]+F/w);cam.rotation.set(0,0,0)}
  cam.setViewOffset(324,576,sx/k,288-yH+sy/k,324,576);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();R3.setFromMatrixColumn(cam.matrixWorld,0);U3.setFromMatrixColumn(cam.matrixWorld,1);yS=y=>proj(an[0],y,an[1])[1];
  const A=s.act?s.act(lf):[],ppl=A.filter(a=>a.n),one=s.abs;for(const a of A)if(a.n||a.d){a.X=(one?0:an[0])+(a.x||0);a.Y=a.y||0;a.Z=(one?0:an[1])+(a.z||0)}
  cast.forEach((g,i)=>{const a=ppl[i];g.visible=!!a&&!a.clip&&!a.anc;if(g.visible){g.position.set(a.X,a.Y-(a.o.sit?.32:0),a.Z);st.s.add(g)}});
  // 3D props
  let use=0;for(const n in PR){PR[n].visible=false;st.s.add(PR[n])}
  const ye=s.yero?s.yero(lf):s.set=='barangay'?yeroSlot:null;if(ye){const q=PR.yero;q.visible=true;q.position.set(ye[0]+(s.yero&&!one&&!s.yAbs?an[0]:0),ye[1],ye[2]+(s.yero&&!one&&!s.yAbs?an[1]:0));q.rotation.set(ye[3],ye[4],ye[5]);q.scale.set(ye[6],ye[7],1);use=1;const held=!s.yero||s.yHeld&&s.yHeld(lf);q.children[0].layers.set(held?0:1)}
  if(s.jeep){const q=PR.jeep,j=s.jeep(lf);q.visible=true;q.position.set(j[0],0,j[1]);q.userData.W.forEach(w=>w.rotation.z=-j[0]/.52);use=1}
  for(const a of A)if(a.um){const q=PR[a.um];q.visible=true;use=1;const b=a.at||(a.i!=null?ppl[ppl.indexOf(A.filter(z=>z.n)[a.i])]:null),S1=a.s;let h;if(a.ab)h=new T.Vector3(an[0]+a.ab[0],a.ab[1],an[1]+a.ab[2]+1.9);else{const r=b.r||0,o=b.o,vx=a.hx/100,vy=(90-a.hy-(o.sit?32:0)-(o.dy||0))/100;h=new T.Vector3(b.X,b.Y+1.24,b.Z).addScaledVector(R3,cos(r)*vx+sin(r)*vy).addScaledVector(U3,-sin(r)*vx+cos(r)*vy)}
    const rr=a.r+((b&&b.r)||0);q.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(s.cam?.25:.12,0,-rr)));q.scale.setScalar(S1);q.position.copy(h).add(new T.Vector3(0,1.24*S1,0).applyQuaternion(q.quaternion));q.userData.open(a.op==null?1:Math.max(.02,a.op))}
  if(lastShot!=s||s.mv||use)gl.shadowMap.needsUpdate=true;lastShot=s;
  cam.layers.set(0);gl.setClearColor(0,1);gl.clear();gl.render(st.s,cam);
  const bl=typeof s.bl=='function'?s.bl(lf):s.bl!=null?s.bl:1.4+4*Math.min(1,w/300);if(bl>2)c.drawImage(gl.domElement,-10,-18,W+20,H+36); /* solid base: a wide blur is see-through at the edges and would show the previous frame */
  c.filter=`blur(${bl}px) saturate(1.14) contrast(1.05)`;c.drawImage(gl.domElement,-10,-18,W+20,H+36);c.filter='none';
  if(bl>2&&!s.cam&&!s.ins){const fy=yS(0);if(fy<H*1.25){t2.globalCompositeOperation='source-over';t2.clearRect(0,0,W,H);t2.filter='saturate(1.14) contrast(1.05)';t2.drawImage(gl.domElement,-10,-18,W+20,H+36);t2.filter='none';t2.globalCompositeOperation='destination-in';const g=t2.createLinearGradient(0,fy-150,0,fy+330);g.addColorStop(0,'transparent');g.addColorStop(.25,'#000');g.addColorStop(.5,'#000');g.addColorStop(1,'transparent');t2.fillStyle=g;t2.fillRect(0,0,W,H);c.drawImage(t2.canvas,0,0)}}
  const ra=s.ra?s.ra(lf):1;if(s.rain!=null)rainD(c,f,s.rn||(s.rl=='b'?120:90),0,ra*.9);s.mid&&s.mid(c,lf);
  if(use){cam.layers.set(1);const bg=st.s.background,fg=st.s.fog;st.s.background=null;gl.setClearColor(0,0);gl.clear();gl.render(st.s,cam);st.s.background=bg;c.filter='saturate(1.12) contrast(1.04)';c.drawImage(gl.domElement,-10,-18,W+20,H+36);c.filter='none'}
  // drawn figures on their own layer, graded to the scene light
  t3.globalCompositeOperation='source-over';t3.setTransform(1,0,0,1,0,0);t3.clearRect(0,0,W,H);
  for(const a of A){if(a.um)continue;const an2=a.anc||(a.r?[0,90]:[0,214]),yy=a.Y+(a.anc?0:(214-an2[1])/100),[x,y,u]=proj(a.X,yy,a.Z);t3.save();if(a.clip){const[x0,y0]=proj(a.clip[0],a.clip[3],a.Z),[x1,y1]=proj(a.clip[2],a.clip[1],a.Z);t3.beginPath();t3.rect(x0,y0,x1-x0,y1-y0);t3.clip()}t3.translate(x,y);t3.scale(u,u);if(a.r)t3.rotate(a.r);t3.translate(-an2[0],-an2[1]);if(a.o&&a.o.sq>0)a.o.sq=1+(a.o.sq-1)*Math.min(1,(95/(u*30))**1.6);a.d?a.d(t3):fig(t3,a.n,a.o);t3.restore()}
  t3.globalCompositeOperation='source-atop';const M0=typeof s.md=='function'?s.md(lf):[s.md],dk=s.dark?s.dark(lf):0,tn=s.set=='batanes'?[34,54,130,.2]:dk?[16,20,60,dk]:s.set=='kwarto'||s.set=='kama'?[50,50,110,.12]:s.set!='barangay'?null:{bagyo:[30,34,96,.18],ambon:[44,40,96,.11],ulan:[70,84,110,.1],madaling:[120,80,110,.08],hapon:[150,70,50,.13]}[M0[2]>.5?M0[1]:M0[0]];
  if(dk){c.fillStyle=`rgba(10,14,50,${dk*.8})`;c.fillRect(0,0,W,H)}if(tn){t3.fillStyle=`rgba(${tn[0]},${tn[1]},${tn[2]},${tn[3]*(1-FL)})`;t3.fillRect(0,0,W,H)}c.drawImage(t3.canvas,0,0);
  if(s.rain!=null&&s.rl!='b')rainD(c,f+0,s.rn||70,1,ra);
  if(s.warm){const g=rad(c,540,860,300,1250,[0,'rgba(255,214,140,.1)'],[.7,'rgba(255,190,110,.2)'],[1,'rgba(255,170,90,.42)']);c.fillStyle=g;c.fillRect(0,0,W,H)}
  s.over&&s.over(c,lf);s.ins&&s.ins(c,lf);if(FL){c.fillStyle=`rgba(214,226,255,${FL*.42})`;c.fillRect(0,0,W,H)}
  const z=CAP.findLast(q=>f>=q[0]);if(z&&f<=z[2]*30+2&&!window.NOCAP){c.textAlign='center';c.lineJoin='round';let q=73;c.font=q+'px M';while(c.measureText(z[1]).width>950)c.font=--q+'px M';c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=9;c.shadowOffsetY=5;c.lineWidth=16;c.strokeStyle='#000';c.strokeText(z[1],540,1372);c.restore();c.fillStyle='#fff';c.fillText(z[1],540,1372)}
  return out.toDataURL('image/jpeg',.95)};
await document.fonts.load('73px M');window.ready=1;
