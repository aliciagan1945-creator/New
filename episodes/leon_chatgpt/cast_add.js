/* ---- "Nagtanong din ang leon": stickman and lion ---- */
const TT=TAU,lim=(c,w,col,...p)=>{const f=_=>{c.moveTo(...p[0]);p.length==3?c.quadraticCurveTo(...p[1],...p[2]):c.lineTo(...p[1])};return[w,col,f]};
// stick limb: thick black with a thin inner sheen so it reads on dark leaves
const stick=(c,a,b,d,w=9.5)=>{const f=_=>{c.moveTo(...a);c.quadraticCurveTo(...b,...d)};line(c,w+4.5,'rgba(255,255,255,.5)',f);line(c,w,K,f)};
const bend=(a,d,s,L)=>{const dx=d[0]-a[0],dy=d[1]-a[1],q=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,L*L-q*q))*.95;return[(a[0]+d[0])/2-dy/q*h*s,(a[1]+d[1])/2+dx/q*h*s]};
export const phoneS=(c,x,y,r,back=1,s=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);shape(c,back?lg(c,-14,14,[0,'#30364A'],[1,'#171A26']):'#171A26',_=>rr(c,-15,-27,30,54,6),4);if(back){shape(c,'#4A5270',_=>rr(c,-11,-23,12,13,3),2);ell(c,-7,-19,2.4,2.4,'#9FD8FF');ell(c,-3,-14,2.4,2.4,'#9FD8FF');line(c,2,'rgba(255,255,255,.35)',_=>{c.moveTo(10,-20);c.lineTo(10,14)})}else{c.fillStyle='#8FE3FF';P(c,_=>rr(c,-11.5,-22,23,43,3));c.fill();c.fillStyle='#fff';P(c,_=>rr(c,-8,-15,14,8,3));c.fill();P(c,_=>rr(c,-6,-3,14,8,3));c.fill()}c.restore()};
export function tao(c,o={}){const lx=o.look??0,ly=o.ly||0;c.save();if(o.dy)c.translate(0,o.dy);
 if(o.sq&&o.sq!=1){c.translate(0,214);c.scale(1/o.sq,o.sq);c.translate(0,-214)}
 if(o.lean){c.translate(0,126);c.rotate(o.lean);c.translate(0,-126)}
 const fL=o.fL||[-17,206],fR=o.fR||[17,206],hL=[-11,130],hR=[11,130];
 const leg=(h,f,s,r)=>{stick(c,h,bend(h,f,s,88),f);c.save();c.translate(...f);c.rotate(r||0);const q=o.dir||0;shape(c,vg(c,-8,9,[0,'#FFE14D'],[1,'#E8A90C']),_=>{c.moveTo(-9,-8);c.quadraticCurveTo(0,-12,8,-7);if(q<0){c.moveTo(9,-9);c.lineTo(9,7);c.lineTo(-19,7);c.quadraticCurveTo(-20,-3,-6,-9);c.closePath()}else if(q>0){c.moveTo(-9,-9);c.lineTo(-9,7);c.lineTo(19,7);c.quadraticCurveTo(20,-3,6,-9);c.closePath()}else{c.moveTo(-11,7);c.quadraticCurveTo(-12,-10,0,-10);c.quadraticCurveTo(12,-10,11,7);c.closePath()}},4);line(c,3.4,'#fff',_=>{c.moveTo(q<0?-17:-9,5);c.lineTo(q>0?17:9,5)});c.restore()};
 const arm=(s,h,k)=>{stick(c,s,k||bend(s,h,o.ab||(s[0]<0?1:-1),86),h);ell(c,h[0],h[1],8.6,8.6,'rgba(255,255,255,.55)');ell(c,h[0],h[1],7.2,7.2,K);};
 o.behind&&o.behind(c);
 leg(hR,fR,o.kR??-1,o.rR);leg(hL,fL,o.kL??1,o.rL);
 if(!o.Lf)arm([-22,66],o.L||[-44,112],o.Le);if(!o.Rf)arm([22,66],o.R||[44,112],o.Re);
 // shorts and basketball jersey over a bean body
 shape(c,vg(c,104,146,[0,'#27348B'],[1,'#17205E']),_=>{c.moveTo(-27,104);c.lineTo(27,104);c.lineTo(31,143);c.lineTo(3,145);c.lineTo(0,130);c.lineTo(-3,145);c.lineTo(-31,143);c.closePath()},5);for(const s of[-1,1])line(c,3.4,'#FFD23F',_=>{c.moveTo(s*25,108);c.lineTo(s*27,140)});
 const jer=_=>{c.moveTo(-17,46);c.bezierCurveTo(-30,56,-31,92,-29,113);c.quadraticCurveTo(0,121,29,113);c.bezierCurveTo(31,92,30,56,17,46);c.closePath()};shape(c,lg(c,-30,30,[0,'#B81E2B'],[.35,'#F23A3F'],[.75,'#F23A3F'],[1,'#C9242F']),jer,5.4);c.save();P(c,jer);c.clip();for(const s of[-1,1]){c.fillStyle='#fff';c.fillRect(s*25-3.5,50,7,70);c.fillStyle='#27348B';c.fillRect(s*25-1.2,50,2.4,70)}c.restore();
 line(c,5,'#fff',_=>{c.moveTo(-13,48);c.quadraticCurveTo(0,63,13,48)});c.font='34px M';c.textAlign='center';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#27348B';c.strokeText('08',o.nx||0,99);c.fillStyle='#fff';c.fillText('08',o.nx||0,99);
 o.mid&&o.mid(c);
 // head
 c.save();c.translate(o.hx||0,o.hy||0);c.rotate(o.tilt||0);
 for(const[a,b,x,y]of[[-16,-40,-30,-66],[-5,-44,-8,-76],[7,-44,15,-73],[18,-39,34,-60]])shape(c,'#1B1A2B',_=>{c.moveTo(a-9,b+6);c.quadraticCurveTo((a+x)/2-7,(b+y)/2,x,y);c.quadraticCurveTo((a+x)/2+7,(b+y)/2+3,a+10,b+6)},4);
 ell(c,0,0,50,48,rad(c,-10,-14,8,64,[0,'#FFFFFF'],[.62,'#FBFBFE'],[1,'#C9CEDF']),5.8);
 c.save();P(c,_=>c.ellipse(0,0,47.4,45.4,0,0,TT));c.clip();line(c,15,K,_=>{c.moveTo(-56,-19);c.quadraticCurveTo(lx,-34,56,-19)});line(c,9.5,'#F23A3F',_=>{c.moveTo(-56,-19);c.quadraticCurveTo(lx,-34,56,-19)});line(c,2.4,'#fff',_=>{c.moveTo(-56,-19);c.quadraticCurveTo(lx,-34,56,-19)});c.restore();
 c.translate(lx,ly);const e=o.eyes||'plain',px=(o.px??0),py=o.py||0;
 for(const s of[-1,1]){const x=s*16.5;c.save();c.translate(x,-2);
  if(e=='happy')line(c,4.6,K,_=>{c.moveTo(-9,3);c.quadraticCurveTo(0,-10,9,3)});else if(e=='shut')line(c,4.4,K,_=>{c.moveTo(-9,0);c.quadraticCurveTo(0,5,9,0)});else if(e=='tight')line(c,4.6,K,_=>{c.moveTo(-s*-8,-7);c.lineTo(-s*6,0);c.lineTo(-s*-8,7)});
  else{const w=e=='wide'?14.5:12.5,h=e=='wide'?17:14.5;ell(c,0,0,w,h,'#fff',4);const r=e=='wide'?4.2:6;c.save();P(c,_=>c.ellipse(0,0,w-1.6,h-1.6,0,0,TT));c.clip();ell(c,px,py,r,r*1.18,K);ell(c,px-1.6,py-2.4,r*.34,r*.38,'#fff');if(e=='smug'){c.fillStyle='#E4E7F2';c.fillRect(-20,-24,40,22);line(c,4,K,_=>{c.moveTo(-16,-2);c.lineTo(16,-2)})}c.restore()}
  c.restore();const by=(o.by||0)-(e=='wide'?26:22),br=o.brow||0;line(c,5,K,_=>{c.moveTo(x-10,by-(-s)*br*14);c.quadraticCurveTo(x,by-5,x+10,by-s*br*14)})}
 const m=o.mouth||'small',mo=o.mo??.5;
 if(m=='small')line(c,4.4,K,_=>{c.moveTo(-9,24);c.quadraticCurveTo(0,28,9,24)});
 if(m=='smug')line(c,4.6,K,_=>{c.moveTo(-13,24);c.quadraticCurveTo(4,33,17,18)});
 if(m=='talk'||m=='laugh'||m=='scream'){const h=m=='scream'?10+mo*10:m=='laugh'?8+mo*9:3+mo*12,w=m=='laugh'?19:m=='scream'?16:12,y=m=='laugh'?19:22;const q=m=='laugh'?_=>{c.moveTo(-w,y-3);c.quadraticCurveTo(0,y+1,w,y-3);c.quadraticCurveTo(w-2,y+h*1.4,0,y+h*1.4);c.quadraticCurveTo(-w+2,y+h*1.4,-w,y-3)}:_=>{c.moveTo(-w,y+h*.7);c.quadraticCurveTo(-w,y-h*.55,0,y-h*.55);c.quadraticCurveTo(w,y-h*.55,w,y+h*.7);c.quadraticCurveTo(0,y+h*1.05,-w,y+h*.7)};shape(c,'#4A0E1C',q,4.4);c.save();P(c,q);c.clip();ell(c,0,y+h*1.25,w*.75,h*.6,'#FF6F7D');c.fillStyle='#fff';c.fillRect(-w,y-h*.75-2,w*2,m=='laugh'?8:5+h*.18);c.restore()}
 if(m=='teeth'){shape(c,'#fff',_=>rr(c,-16,16,32,14,6),4.2);line(c,2,K,_=>{c.moveTo(-15,23);c.lineTo(15,23);for(const x of[-8,0,8]){c.moveTo(x,17);c.lineTo(x,29)}})}
 if(m=='belat'){line(c,4.6,K,_=>{c.moveTo(-15,19);c.quadraticCurveTo(0,28,15,19)});shape(c,'#FF6F7D',_=>{c.moveTo(-7,23);c.lineTo(8,23);c.lineTo(8,34);c.quadraticCurveTo(0,44,-7,34);c.closePath()},4);line(c,2,'#B8364A',_=>{c.moveTo(.5,25);c.lineTo(.5,34)})}
 if(o.blush)for(const s of[-1,1])ell(c,s*33,14,7,4,'rgba(255,110,120,.4)');
 o.face&&o.face(c);c.restore();
 if(o.sweat!=null)for(let i=0;i<5;i++){const q=(o.sweat+i*.2)%1,s=i%2?1:-1,x=s*(48+q*30),y=-34-q*22+q*q*42+i*5;c.globalAlpha=1-q;c.save();c.translate(x,y);c.rotate(s*(.5+q));shape(c,'#8FDBFF',_=>{c.moveTo(0,-9);c.quadraticCurveTo(7,2,0,6);c.quadraticCurveTo(-7,2,0,-9)},2.8);c.restore();c.globalAlpha=1}
 if(o.Lf)arm([-22,66],o.L,o.Le);if(o.Rf)arm([22,66],o.R,o.Re);o.top&&o.top(c);c.restore()}
/* lion: every pose is a set of points. H head, C chest, B hip, paws a b (front) d e (back) */
export const POSE={tayo:{H:[-14,62],C:[48,108],B:[170,116],a:[6,204],b:[62,206],d:[150,206],e:[202,204]},upo:{H:[-6,28],C:[36,92],B:[92,158],a:[4,204],b:[46,206],d:[84,206],e:[128,204]},alog:{H:[-10,-62],C:[34,16],B:[92,128],a:[-86,-22],b:[-78,34],d:[70,206],e:[126,204]}};
export function leon(c,o={}){const p={...POSE[o.pose||'tayo'],...o},[H1,C,B]=[p.H,p.C,p.B],G1='#F5A936',G2='#C9761A',G3='#FFD489',MN='#7A3413',MD='#5A220B',ML='#A9521F';c.save();if(o.dy)c.translate(0,o.dy);if(o.sq&&o.sq!=1){c.translate(60,214);c.scale(1/o.sq,o.sq);c.translate(-60,-214)}
 const limb=(s,e,k,w,dk,L=0)=>{const m=L?bend(s,e,k,L):[(s[0]+e[0])/2+k,(s[1]+e[1])/2],f=_=>{c.moveTo(...s);c.quadraticCurveTo(...m,...e)};line(c,w+10,K,f);line(c,w,dk?G2:G1,f);if(!dk){c.save();c.translate(-w*.18,0);line(c,w*.28,G3,f);c.restore()}},
 paw=(q,dk,s=1)=>{shape(c,dk?G2:G1,_=>c.ellipse(q[0]-7,q[1],23*s,14*s,0,0,TT),5);for(const x of[-14,-5])line(c,3,K,_=>{c.moveTo(q[0]+x,q[1]+3);c.lineTo(q[0]+x-1,q[1]+11)})};
 const tw=o.tail||0,t0=[B[0]+44,B[1]-14],t2=[B[0]+92+tw*12,B[1]-78+tw*20];for(const[w,k]of[[17,K],[7.5,G1]])line(c,w,k,_=>{c.moveTo(...t0);c.bezierCurveTo(B[0]+100,B[1]-6,B[0]+66+tw*14,B[1]-54,...t2)});c.save();c.translate(...t2);c.rotate(.5+tw*.5);shape(c,MN,_=>{c.moveTo(-9,10);c.quadraticCurveTo(-20,-12,2,-34);c.quadraticCurveTo(22,-12,11,10);c.closePath()},5);line(c,2.6,ML,_=>{c.moveTo(1,4);c.lineTo(2,-20)});c.restore();
 limb([C[0]+14,C[1]+16],p.b,8,26,1);paw(p.b,1);limb([B[0]-6,B[1]+8],p.d,-10,30,1);paw(p.d,1);
 // body
 const bd=_=>{c.moveTo(...C);c.quadraticCurveTo((C[0]+B[0])/2,(C[1]+B[1])/2+(o.sag??5),...B)};line(c,108,K,bd);line(c,97,G2,bd);c.save();c.translate(0,-7);line(c,82,G1,bd);c.translate(0,-22);line(c,14,'rgba(255,226,160,.6)',bd);c.restore();c.save();c.translate(-2,37);line(c,11,'rgba(255,222,160,.55)',bd);c.restore();
 ell(c,B[0]+4,B[1]+8,36,38,G1);line(c,4,K,_=>c.arc(B[0]+2,B[1]+10,38,-2.5,-1.2));
 limb([B[0]+12,B[1]+18],p.e,12,32,0);paw(p.e,0);
 if(!o.Pf){limb([C[0]-10,C[1]+16],p.a,-6,29,0);paw(p.a,0)}
 // mane and head
 c.save();c.translate(...H1);c.rotate(o.tilt||0);const mane=(r,n,col,sw,k=0)=>shape(c,col,_=>{for(let i=0;i<=n;i++){const a=i/n*TT+k,q=(i-.5)/n*TT+k,R=r*(1.16+.05*sin3(i*2.7+(o.wind||0)));i?c.quadraticCurveTo(Math.cos(q)*R*1.06,Math.sin(q)*R*1.1,Math.cos(a)*r*.98,Math.sin(a)*r*1.02):c.moveTo(Math.cos(a)*r*.98,Math.sin(a)*r*1.02)}c.closePath()},sw);
 mane(82,17,MD,6);mane(74,15,MN,0,.2);for(let i=0;i<22;i++){const a=i/22*TT+.1;line(c,3.4,i%2?ML:MD,_=>{c.moveTo(Math.cos(a)*58,Math.sin(a)*58);c.quadraticCurveTo(Math.cos(a+.08)*68,Math.sin(a+.08)*70,Math.cos(a+.03)*80,Math.sin(a+.03)*82)})}
 for(const s of[-1,1]){ell(c,s*42,-42,17,17,G1,5);ell(c,s*42,-41,9,9,'#8E4417')}
 const fx=o.look??-6,fy=o.ly||0;shape(c,rad(c,fx,-8,10,62,[0,'#FFC05A'],[.7,G1],[1,'#DD8B20']),_=>{c.moveTo(-46,-14);c.bezierCurveTo(-46,-54,46,-54,46,-14);c.bezierCurveTo(48,20,30,46,0,48);c.bezierCurveTo(-30,46,-48,20,-46,-14)},5);
 for(const[x,y]of[[-6,-46],[4,-48],[14,-45]])line(c,4,MN,_=>{c.moveTo(x,y);c.lineTo(x*.6+1,y+13)});
 c.translate(fx,fy);const e=o.eyes||'galit',pz=o.px||0,py=o.py||0;
 for(const s of[-1,1]){const x=s*19;if(e=='happy')line(c,5,K,_=>{c.moveTo(x-9,-8);c.quadraticCurveTo(x,-19,x+9,-8)});else if(e=='shut')line(c,5,K,_=>{c.moveTo(x-9,-11);c.quadraticCurveTo(x,-6,x+9,-11)});else{ell(c,x,-11,11.5,12.5,'#FFFBE8',4);c.save();P(c,_=>c.ellipse(x,-11,10,11,0,0,TT));c.clip();ell(c,x+pz,-10+py,5.4,6.4,K);ell(c,x+pz-1.6,-12.4+py,1.8,2.1,'#fff');if(e=='galit'||e=='tuso'){c.fillStyle='#E0902A';P(c,_=>{c.moveTo(x-14,-27);c.lineTo(x+14,-27);c.lineTo(x+14,-14-s*5);c.lineTo(x-14,-14+s*5);c.closePath()});c.fill();line(c,4.4,K,_=>{c.moveTo(x-14,-14+s*5);c.lineTo(x+14,-14-s*5)})}if(e=='lungkot'){c.fillStyle='#E0902A';c.fillRect(x-14,-27,28,13);line(c,4,K,_=>{c.moveTo(x-14,-14);c.lineTo(x+14,-14)})}c.restore()}
  const b=o.brow??(e=='galit'||e=='tuso'?1:0);line(c,7.5,MD,_=>{c.moveTo(x-s*10,-27+b*6+(o.by||0));c.quadraticCurveTo(x,-31+(o.by||0),x+s*13,-31-b*3+(o.by||0))})}
 const m=o.mouth||'ngipin',mo=o.mo??.5,mz=_=>{c.moveTo(-26,14);c.quadraticCurveTo(-24,3,0,5);c.quadraticCurveTo(24,3,26,14);c.quadraticCurveTo(26,30,9,28);c.quadraticCurveTo(0,26,-9,28);c.quadraticCurveTo(-26,30,-26,14)};
 if(m=='talk'||m=='dagundong'){const h=m=='talk'?5+mo*15:24+mo*8,q=_=>{c.moveTo(-15,24);c.lineTo(15,24);c.quadraticCurveTo(16,26+h,0,27+h);c.quadraticCurveTo(-16,26+h,-15,24)};shape(c,'#5A0F1C',q,4.6);c.save();P(c,q);c.clip();ell(c,0,30+h,11,h*.5,'#FF7F86');c.restore();for(const s of[-1,1])shape(c,'#fff',_=>{c.moveTo(s*13,25);c.lineTo(s*6,25);c.lineTo(s*9.5,34);c.closePath()},2.4)}
 if(m=='ngisi'||m=='ngipin'){const w=m=='ngisi'?30:23,q=_=>{if(m=='ngisi'){c.moveTo(-w,17);c.quadraticCurveTo(0,33,w,13);c.quadraticCurveTo(22,43,0,43);c.quadraticCurveTo(-22,43,-w,17)}else{c.moveTo(-w,36);c.quadraticCurveTo(-18,24,0,24);c.quadraticCurveTo(18,24,w,36);c.quadraticCurveTo(0,42,-w,36)}};shape(c,'#fff',q,4.6);c.save();P(c,q);c.clip();for(const x of[-18,-9,0,9,18])line(c,2.4,K,_=>{c.moveTo(x,16);c.lineTo(x,46)});c.restore()}
 shape(c,'#FFE7BE',mz,4);if(m=='small')line(c,4,K,_=>{c.moveTo(-8,36);c.quadraticCurveTo(0,33,8,36)});for(const s of[-1,1])for(const[a,b]of[[12,17],[17,22],[10,23]])ell(c,s*a,b,1.7,1.7,'#A5631E');line(c,4,K,_=>{c.moveTo(0,14);c.lineTo(0,25)});shape(c,'#4A1A12',_=>{c.moveTo(-12,3);c.quadraticCurveTo(0,-2,12,3);c.quadraticCurveTo(8,15,0,16);c.quadraticCurveTo(-8,15,-12,3)},4);ell(c,-4,5,3.4,1.9,'rgba(255,255,255,.6)');
 o.face&&o.face(c);c.restore();
 if(o.Pf){limb([C[0]-10,C[1]+16],p.a,0,29,0,o.pl||96);o.hold&&o.hold(c,p.a);const q=p.a;shape(c,G1,_=>c.ellipse(q[0]+6,q[1]+8,21,18,0,0,TT),5);for(const y of[-4,5,14])shape(c,G1,_=>rr(c,q[0]-13,q[1]+y-4,19,9.5,5),3.6)}
 o.top&&o.top(c);c.restore()}
const sin3=Math.sin;
