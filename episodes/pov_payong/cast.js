// Flat vector characters. 100 units = head width, origin = head centre, feet at y 214.
export const K='#0A0612',OW=4.1,TAU=Math.PI*2;
export const P=(c,f)=>{c.beginPath();f(c)};
export const line=(c,w,col,f)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';P(c,f);c.stroke()};
export const ell=(c,x,y,a,b,fill,sw,r=0)=>{P(c,_=>c.ellipse(x,y,a,b,r,0,TAU));if(fill){c.fillStyle=fill;c.fill()}if(sw){c.lineWidth=sw;c.strokeStyle=K;c.stroke()}};
export const shape=(c,fill,f,sw=OW)=>{P(c,f);c.fillStyle=fill;c.fill();if(sw){c.lineWidth=sw;c.lineJoin='round';c.strokeStyle=K;c.stroke()}};
export const lg=(c,x0,x1,...s)=>{const g=c.createLinearGradient(x0,0,x1,0);s.forEach(([t,k])=>g.addColorStop(t,k));return g};
export const vg=(c,y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach(([t,k])=>g.addColorStop(t,k));return g};
export const rr=(c,x,y,w,h,r)=>c.roundRect(x,y,w,h,r);
const hsl=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
export const mul=(h,k)=>'rgb('+hsl(h).map(v=>Math.min(255,Math.round(k<1?v*k:v+(255-v)*(k-1)))).join()+')';
/* arms */
function armPts(s,h,side,el){if(el)return[s,el,h];const dx=h[0]-s[0],dy=h[1]-s[1],d=Math.hypot(dx,dy)||1,L=82,bow=Math.sqrt(Math.max(0,L*L-d*d))/2;let nx=-dy/d,ny=dx/d;if(nx*side<0){nx=-nx;ny=-ny}ny+=.7;const q=Math.hypot(nx,ny);return[s,[(s[0]+h[0])/2+nx/q*bow*1.7,(s[1]+h[1])/2+ny/q*bow*1.7],h]}
function arm(c,p,col,cut,skin){const[a,b,d]=p,path=_=>{c.moveTo(...a);c.quadraticCurveTo(...b,...d)};
  line(c,18.5,K,path);line(c,10.3,cut?skin:col,path);
  if(cut){const t=cut,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],e=[(1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*d[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*d[1]],s=_=>{c.moveTo(...a);c.quadraticCurveTo(...q,...e)};line(c,3.4,'rgba(60,64,100,.22)',path);line(c,20,K,s);c.save();line(c,12.5,col,s);line(c,3.6,'rgba(20,10,40,.26)',s);c.restore()}
  else line(c,3.8,'rgba(10,15,45,.24)',path);
  ell(c,...d,8.6,8.6,skin,3.7)}
/* face */
const lash=(c,x,y,s)=>{for(const[a,b,d,e]of[[3,-3,8,-8],[5,-1.5,11,-5],[1,-4,4.5,-10]])line(c,1.9,K,_=>{c.moveTo(x+s*a,y+b);c.lineTo(x+s*d,y+e)})};
function eye(c,t,x,y,s,l,ly){y+=ly;
  if(t=='half'){line(c,3,K,_=>{c.moveTo(x-7,y);c.lineTo(x+7,y)});P(c,_=>c.ellipse(x,y,4.8,6.6,0,0,Math.PI));c.fillStyle=K;c.fill()}
  if(t=='oval'){ell(c,x,y,4.3,6.7,K);ell(c,x-1.3,y-2.6,1.5,1.8,'#E8E9EF')}
  if(t=='wide'){ell(c,x,y,9.6,10.6,'#F2F3F7',3);ell(c,x,y,3.7,4.2,K);ell(c,x-1,y-1.4,1.2,1.3,'#fff')}
  if(t=='sad'){ell(c,x,y+1,4.3,6,K);ell(c,x-1.2,y-1,1.6,1.9,'#fff');ell(c,x+1.4,y+3.4,.9,1,'#fff');line(c,2.8,K,_=>{c.moveTo(x-s*6.5,y-6.5);c.lineTo(x+s*6.5,y-3.6)})}
  if(t=='happy')line(c,3.5,K,_=>{c.moveTo(x-5.8,y+2.2);c.quadraticCurveTo(x,y-6,x+5.8,y+2.2)});
  if(t=='shut')line(c,3.2,K,_=>{c.moveTo(x-5.8,y);c.quadraticCurveTo(x,y+4,x+5.8,y)});
  if(t=='tight')line(c,3.4,K,_=>{c.moveTo(x-s*5,y-4.5);c.lineTo(x+s*4.5,y);c.lineTo(x-s*5,y+4.5)});
  if(l)lash(c,x,y,s)}
function mouth(c,t,x,y,o=1){
  if(t=='smile')line(c,3.4,K,_=>{c.moveTo(x-6,y-1.6);c.quadraticCurveTo(x,y+5,x+6,y-1.6)});
  if(t=='small')line(c,3.4,K,_=>{c.moveTo(x-4,y);c.lineTo(x+4,y)});
  if(t=='sad')line(c,3.4,K,_=>{c.moveTo(x-6,y+3);c.quadraticCurveTo(x,y-4,x+6,y+3)});
  if(t=='zig')line(c,2.8,K,_=>{[-7.5,-5,-2.5,0,2.5,5,7.5].forEach((d,i)=>c[i?'lineTo':'moveTo'](x+d,y+(i%2?-2:2)))});
  if(t=='grin'){shape(c,'#E9EAF0',_=>{c.moveTo(x-10,y-3);c.lineTo(x+10,y-3);c.quadraticCurveTo(x+8,y+6.5,x,y+6.5);c.quadraticCurveTo(x-8,y+6.5,x-10,y-3)},3)}
  if(t=='teeth'){shape(c,'#F1F2F5',_=>rr(c,x-10,y-4,20,9,4),3);line(c,1.6,K,_=>{c.moveTo(x-9,y+.5);c.lineTo(x+9,y+.5);for(const d of[-4.5,0,4.5]){c.moveTo(x+d,y-3);c.lineTo(x+d,y+4)}})}
  if(t=='open'||t=='o'){const w=t=='o'?4.6:8.4,h=(t=='o'?6:8.5)*o;c.save();shape(c,'#3A0E16',_=>c.ellipse(x,y+1,w,Math.max(1.6,h),0,0,TAU),3);P(c,_=>c.ellipse(x,y+1,w-1,Math.max(.8,h-1),0,0,TAU));c.clip();ell(c,x,y+1+h*.75,w*.8,h*.5,'#D8566A');c.restore()}
  if(t=='talk'){if(o<.14)line(c,3.4,K,_=>{c.moveTo(x-5.5,y-1);c.quadraticCurveTo(x,y+3.4,x+5.5,y-1)});else mouth(c,'open',x,y,.25+o*.8)}
  if(t=='chew'){const k=Math.sin(o)*1.6;line(c,3.2,K,_=>{c.moveTo(x-5,y+k);c.quadraticCurveTo(x,y+3-k,x+5,y+k*.4)})}}
const face0=c=>{c.moveTo(-48,-2);c.bezierCurveTo(-48,-66,48,-66,48,-2);c.bezierCurveTo(48,30,27,48,0,48);c.bezierCurveTo(-27,48,-48,30,-48,-2)};
const rad=(c,x,y,r0,r1,...s)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach(([t,k])=>g.addColorStop(t,k));return g};
function headShape(c,q,sk){shape(c,sk[0],_=>face0(c),0);c.save();P(c,_=>face0(c));c.clip();c.fillStyle=rad(c,10,-8,4,66,[0,sk[2]],[.3,sk[2]],[.66,sk[0]],[1,sk[1]]);c.fillRect(-50,-60,100,120);
  c.fillStyle=vg(c,14,50,[0,'rgba(96,44,18,0)'],[1,'rgba(96,44,18,.55)']);c.fillRect(-50,-60,100,120);if(q){c.fillStyle=q;c.fillRect(-50,-60,100,120)}c.restore();P(c,_=>face0(c));c.lineWidth=OW;c.strokeStyle=K;c.stroke()}
const SK={kay:['#D89A66','#84492A','#F7C28E'],put:['#E6AE82','#A2623C','#FBD3AA'],ita:['#A86C42','#5E351E','#CC905F']};
/* hair: back = behind body, front = over the head */
const flower=(c,x,y,r,a=0)=>{for(let i=0;i<6;i++)ell(c,x+Math.cos(a+i*1.047)*r*.62,y+Math.sin(a+i*1.047)*r*.62,r*.52,r*.36,'#FFFDF4',1.6,a+i*1.047);ell(c,x,y,r*.24,r*.24,'#EBDD9A',1.1)};export{flower,rad};
// long hair as strands: th = swing angle at the tips, curl = lag
const mane=(c,h,o)=>{const sw=o.sway||0,fl=o.flip||0,w=o.wet!=null,S=[];for(let i=0;i<15;i++){const q=i/14,x=-49+q*98,b=[x*.86,-26-Math.sqrt(Math.max(0,1-(x/52)**2))*22],L=(w?126:132)-Math.abs(q-.5)*18+(i%3)*5,t1=fl*(1.05+q*.35)+sw*.5+(q-.5)*-.34,t2=fl*(1.55+q*.5)+sw*1.25+(q-.5)*-.16+(i%2?.05:-.04);const m=[b[0]+Math.sin(t1)*L*.55+(x<0?-9:9)*(1-Math.min(1,Math.abs(fl))),b[1]+Math.cos(t1)*L*.55],e=[b[0]+Math.sin(t1)*L*.55+Math.sin(t2)*L*.6,b[1]+Math.cos(t1)*L*.55+Math.cos(t2)*L*.6];S.push([b,m,e])}
  const pa=([b,m,e])=>{c.moveTo(...b);c.quadraticCurveTo(...m,...e)};for(const s of S)line(c,w?17:20,K,_=>pa(s));S.forEach((s,i)=>line(c,w?9.6:12.6,i%2?h.col:h.c2,_=>pa(s)));S.forEach((s,i)=>i%2&&line(c,1.9,h.hi,_=>pa([[s[0][0]-2,s[0][1]],[s[1][0]-2,s[1][1]],[s[2][0]-2,s[2][1]-7]])))};
const H={
 laki:{col:'#1E1518',hi:'#6B4A3E',front(c,h,o){const w=o.wet!=null?7:0;shape(c,h.col,_=>{c.moveTo(-49,10);c.bezierCurveTo(-60,-22,-52,-52,-30,-57);c.lineTo(-27,-66);c.lineTo(-15,-61);c.lineTo(-5,-72);c.lineTo(6,-63);c.lineTo(20,-70);c.lineTo(25,-59);c.bezierCurveTo(52,-52,60,-20,49,10);c.lineTo(44,-12);c.lineTo(39,-23);c.lineTo(29,-14+w);c.lineTo(23,-27);c.lineTo(9,-17+w);c.lineTo(2,-30);c.lineTo(-13,-18+w);c.lineTo(-20,-29);c.lineTo(-33,-15+w);c.lineTo(-40,-23);c.closePath()},3.4);
   for(const[a,b,d,e,f,g]of[[-30,-46,-34,-34,-31,-24],[-10,-54,-15,-40,-12,-28],[12,-54,12,-40,10,-27],[31,-46,34,-34,29,-23],[-40,-40,-46,-26,-46,-8],[40,-42,48,-26,46,-8],[-20,-52,-26,-38,-22,-30],[2,-58,-3,-44,1,-32],[22,-52,24,-38,20,-28]])line(c,2.1,h.hi,_=>{c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g)})}},
 siya:{col:'#2A1712',c2:'#331D16',hi:'#7A4A36',back:mane,front(c,h){shape(c,h.col,_=>{c.moveTo(-14,-47);c.bezierCurveTo(4,-26,30,-23,45,-9);c.lineTo(47,26);c.lineTo(53,24);c.bezierCurveTo(63,-34,42,-59,0,-59);c.bezierCurveTo(-42,-59,-63,-34,-53,24);c.lineTo(-47,26);c.bezierCurveTo(-49,-6,-38,-30,-14,-47)},3.2);for(const[a,b,d,e,f,g]of[[-4,-50,18,-33,40,-26],[6,-53,28,-42,46,-28],[-22,-50,-42,-36,-48,-8]])line(c,2,h.hi,_=>{c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g)});for(const[x,y,a]of[[-50,-14,.6],[-36,-32,2.4]])ell(c,x,y,10,4.4,'#3E8A3A',2,a);flower(c,-47,-26,12,.2);flower(c,-37,-38,9,.7);flower(c,-52,-11,8,1)}},
 karibal:{col:'#5A3218',hi:'#A06A3C',front(c,h){shape(c,h.col,_=>{c.moveTo(-48,8);c.bezierCurveTo(-55,-24,-52,-44,-38,-52);c.bezierCurveTo(-34,-74,20,-82,42,-62);c.bezierCurveTo(56,-48,54,-18,48,8);c.lineTo(43,-14);c.quadraticCurveTo(40,-28,26,-31);c.quadraticCurveTo(-4,-36,-32,-28);c.quadraticCurveTo(-43,-22,-43,-8);c.closePath()},3.4);for(const[a,b,d,e,f,g]of[[-30,-40,-20,-66,20,-66],[-18,-38,0,-58,34,-56],[2,-38,18,-48,40,-44]])line(c,2.2,h.hi,_=>{c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g)})}},
 mama:{col:'#3A3038',hi:'#8A8090',front(c,h){shape(c,h.col,_=>{c.moveTo(-49,14);c.bezierCurveTo(-61,-34,-38,-58,0,-58);c.bezierCurveTo(38,-58,61,-34,49,14);c.quadraticCurveTo(44,-20,20,-30);c.quadraticCurveTo(0,-36,-20,-30);c.quadraticCurveTo(-44,-20,-49,14)},3.4);for(const[x,y,r]of[[-37,-43,-.7],[-14,-57,-.2],[13,-57,.2],[36,-43,.7]]){c.save();c.translate(x,y);c.rotate(r);shape(c,lg(c,-13,13,[0,'#C94A86'],[.5,'#FF9CC6'],[1,'#B53C74']),_=>rr(c,-13,-9,26,18,7),3);for(const q of[-6,0,6])line(c,1.5,'rgba(90,10,50,.6)',_=>{c.moveTo(q,-7);c.lineTo(q,7)});c.restore()}}},
 bida:{col:'#1B1420',hi:'#4A3C52',front(c,h){shape(c,h.col,_=>{c.moveTo(-48.5,8);c.lineTo(-52,-8);c.bezierCurveTo(-58,-40,-40,-58,-20,-58);c.bezierCurveTo(-6,-72,34,-70,48,-50);c.bezierCurveTo(58,-38,54,-14,49,8);c.lineTo(45,-8);c.quadraticCurveTo(43,-20,37,-25);c.quadraticCurveTo(14,-18,-6,-30);c.quadraticCurveTo(-20,-22,-38,-22);c.quadraticCurveTo(-45,-14,-44,-4);c.closePath()},3.4);
   for(const[a,b,d,e,f,g]of[[-14,-50,2,-58,24,-53],[-6,-42,12,-49,36,-42],[-34,-38,-28,-46,-18,-48]])line(c,2.2,h.hi,_=>{c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g)})}},
 nanay:{col:'#6E6A74',hi:'#A9A5B0',back(c,h){ell(c,0,-62,21,18,h.col,3.6);line(c,1.8,h.hi,_=>{c.arc(0,-62,11,3.5,5.8)})},front(c,h){shape(c,h.col,_=>{c.moveTo(-49,12);c.bezierCurveTo(-60,-36,-36,-57,0,-57);c.bezierCurveTo(36,-57,60,-36,49,12);c.quadraticCurveTo(44,-22,2,-34);c.quadraticCurveTo(-44,-22,-49,12)},3.4);for(const s of[-1,1])line(c,1.8,h.hi,_=>{c.moveTo(s*8,-50);c.quadraticCurveTo(s*34,-42,s*44,-18)})}},
 tatay:{col:'#4B474E',hi:'#8E8A92',front(c,h){shape(c,h.col,_=>{c.moveTo(-48,10);c.bezierCurveTo(-57,-32,-38,-56,0,-56);c.bezierCurveTo(38,-56,57,-32,48,10);c.lineTo(43,-12);c.quadraticCurveTo(30,-32,0,-31);c.quadraticCurveTo(-30,-32,-43,-12);c.closePath()},3.4);for(const x of[-30,-12,8,26])line(c,1.8,h.hi,_=>{c.moveTo(x,-35);c.lineTo(x*1.02+2,-49)});for(const s of[-1,1])ell(c,s*46,-4,3,8,'#9B97A0')}},
 kulot:{col:'#3A2213',hi:'#6E4427',front(c,h){const B=[];for(let i=0;i<15;i++){const a=Math.PI*(1.02+i/14*.96);B.push([Math.cos(a)*48,-4+Math.sin(a)*50,14])}for(let i=0;i<8;i++)B.push([-34+i*9.7,-38-Math.sin(i/7*3.14)*7,12]);for(const[x,y,r]of B)ell(c,x,y,r,r,K);for(const[x,y,r]of B)ell(c,x,y,r-3.2,r-3.2,h.col);for(const[x,y]of B)line(c,1.8,h.hi,_=>c.arc(x,y,5.5,3.4,5.4))}},
 bob:{col:'#2B1A3C',hi:'#5C4180',back(c,h){shape(c,h.col,_=>{c.moveTo(0,-56);c.bezierCurveTo(-62,-56,-62,-6,-60,38);c.quadraticCurveTo(-40,50,-24,42);c.lineTo(24,42);c.quadraticCurveTo(40,50,60,38);c.bezierCurveTo(62,-6,62,-56,0,-56)})},front(c,h){shape(c,h.col,_=>{c.moveTo(-50,26);c.bezierCurveTo(-62,-36,-40,-57,0,-57);c.bezierCurveTo(40,-57,62,-36,50,26);c.lineTo(45,-16);c.lineTo(-45,-16);c.closePath()},3.4);for(const x of[-30,-15,0,15,30])line(c,1.7,h.hi,_=>{c.moveTo(x*.8,-46);c.lineTo(x,-20)})}},
 ex:{col:'#4A1F18',hi:'#8A4430',back(c,h){shape(c,lg(c,-64,64,[0,'#2E110D'],[.5,h.col],[1,'#2E110D']),_=>{c.moveTo(0,-57);c.bezierCurveTo(-58,-57,-58,-14,-60,16);c.bezierCurveTo(-76,34,-54,52,-68,70);c.bezierCurveTo(-76,90,-52,108,-34,104);c.lineTo(34,104);c.bezierCurveTo(52,108,76,90,68,70);c.bezierCurveTo(54,52,76,34,60,16);c.bezierCurveTo(58,-14,58,-57,0,-57)});for(const s of[-1,1])for(const k of[0,9])line(c,2,h.hi,_=>{c.moveTo(s*(54-k),8);c.bezierCurveTo(s*(68-k),32,s*(48-k),52,s*(60-k),72)})},
   front(c,h){shape(c,h.col,_=>{c.moveTo(16,-46);c.bezierCurveTo(0,-26,-28,-22,-46,-12);c.lineTo(-47,24);c.lineTo(-53,24);c.bezierCurveTo(-62,-32,-42,-58,2,-58);c.bezierCurveTo(44,-58,62,-32,53,24);c.lineTo(47,24);c.bezierCurveTo(48,-10,38,-30,16,-46)},3.2);line(c,7.5,K,_=>{c.moveTo(-48,-28);c.quadraticCurveTo(0,-68,49,-28)});line(c,4,'#E8B23A',_=>{c.moveTo(-48,-28);c.quadraticCurveTo(0,-68,49,-28)})}},
 iba:{col:'#C08A3E',hi:'#EBC27A',front(c,h){shape(c,h.col,_=>{c.moveTo(-48,4);c.bezierCurveTo(-56,-30,-48,-50,-28,-54);c.lineTo(-20,-68);c.lineTo(-6,-57);c.lineTo(8,-72);c.lineTo(18,-57);c.lineTo(36,-66);c.lineTo(38,-50);c.bezierCurveTo(54,-40,54,-20,48,4);c.lineTo(42,-20);c.quadraticCurveTo(0,-34,-42,-20);c.closePath()},3.4);for(const x of[-24,-4,16,32])line(c,2,h.hi,_=>{c.moveTo(x,-34);c.lineTo(x+3,-52)})}}};
/* clothes */
const dots=(col,r,s,off=0)=>c=>{for(let i=0,y=46;y<168;y+=s,i++)for(let x=-58+(i%2)*s/2+off;x<60;x+=s)ell(c,x,y,r,r,col)};
const stripes=(col,w,s)=>c=>{c.fillStyle=col;for(let y=52;y<130;y+=s)c.fillRect(-45,y,90,w)};
const vstr=(col,w,s)=>c=>{c.fillStyle=col;for(let x=-42;x<45;x+=s)c.fillRect(x,44,w,90)};
const plaid=(a,b)=>c=>{c.fillStyle=a;for(let x=-42;x<45;x+=17)c.fillRect(x,44,7,90);for(let y=48;y<130;y+=17)c.fillRect(-45,y,90,7);c.fillStyle=b;for(let x=-33;x<45;x+=17)c.fillRect(x,44,1.6,90);for(let y=57;y<130;y+=17)c.fillRect(-45,y,90,1.6)};
const floral=(p,l,m)=>c=>{let s=5;for(let y=52;y<166;y+=15)for(let x=-54+(s++%2)*9;x<58;x+=18){ell(c,x+6,y+5,5.5,2.2,l,0,.7);for(let i=0;i<5;i++)ell(c,x+Math.cos(i*1.257)*3.2,y+Math.sin(i*1.257)*3.2,2.5,2.5,p);ell(c,x,y,1.6,1.6,m)}};
const placket=c=>{line(c,2,K,_=>{c.moveTo(0,50);c.lineTo(0,122)});for(const y of[62,76,90,104])ell(c,4.5,y,1.4,1.4,'rgba(255,255,255,.85)');line(c,2.6,K,_=>{c.moveTo(-14,47);c.lineTo(-5,60);c.lineTo(0,51);c.lineTo(5,60);c.lineTo(14,47)})};
const pants=(col,y=106)=>c=>{c.fillStyle=col;c.fillRect(-45,y,90,30);line(c,2,K,_=>{c.moveTo(-45,y);c.lineTo(45,y)})};
const big=(t,col,o)=>c=>{c.font='30px M';c.textAlign='center';c.lineWidth=5;c.lineJoin='round';c.strokeStyle=o;c.strokeText(t,0,98);c.fillStyle=col;c.fillText(t,0,98)};
export const FIT={
 polo:{b:'#C24A40',cut:.5,p:[plaid('rgba(70,12,26,.5)','rgba(255,240,214,.85)'),placket,c=>shape(c,'rgba(120,24,30,.75)',_=>rr(c,13,72,15,16,2),1.8),pants('#40608F',107)],l:'skin',short:'#40608F',ts:1,s:'#3C7A4C'},
 jersey:{b:'#2F6FB4',cut:.12,p:[vstr('rgba(255,255,255,.28)',2,9),big('07','#fff','#142A4A'),c=>line(c,5,'#F3F0E6',_=>{c.moveTo(-18,46);c.quadraticCurveTo(0,66,18,46)}),pants('#1F2E50',108)],l:'skin',short:'#1F2E50',ts:1,s:'#B5402E'},
 bahay:{b:'#4E9A6A',cut:.45,p:[stripes('#F1EAD6',5,14),pants('#7A4A3A',107)],l:'skin',short:'#7A4A3A',ts:1,s:'#2F6C8F'},
 a1:{b:'#3E8E88',cut:.45,p:[floral('#FFF3D6','#1E5A4A','#E8806A'),placket,pants('#5A4A3A')],l:'#5A4A3A',s:'#3A2A20'},
 a2:{b:'#EDE6D6',cut:.45,p:[stripes('#B5402E',5,13),pants('#38425E')],l:'#38425E',s:'#D8D8D8'},
 a3:{b:'#5C6FB0',cut:.45,p:[c=>{for(let y=58;y<124;y+=15)line(c,4,'#E9E4F2',_=>{for(let x=-45,i=0;x<=45;x+=9,i++)c[i?'lineTo':'moveTo'](x,y+(i%2?-4:4))})},pants('#3A3A44')],l:'#3A3A44',s:'#ECECEC'},
 siya:{b:'#1F9A95',cut:.42,dress:'#1F9A95',p:[floral('#FFE9EE','#0F5F5A','#F29CB0'),c=>{line(c,4.5,'#F6F1E4',_=>{c.moveTo(-40,99);c.lineTo(40,99)});line(c,3.4,'#F6F1E4',_=>{c.moveTo(-20,47);c.quadraticCurveTo(0,62,20,47)})}],l:'skin',s:'#8A4A34'},
 siya2:{b:'#1C7F8E',cut:.42,dress:'#1C7F8E',p:[floral('#FFF6E4','#0E4E58','#F2B0A0'),c=>line(c,4.5,'#F3D9DE',_=>{c.moveTo(-40,99);c.lineTo(40,99)})],l:'skin',s:'#8A4A34'},
 karibal:{b:'#2E4A7A',sl:'#E6E2D8',p:[c=>{for(const s of[-1,1])line(c,2.4,'#E6E2D8',_=>{c.moveTo(s*30,46);c.lineTo(s*37,126)});line(c,2.4,K,_=>{c.moveTo(0,50);c.lineTo(0,126)});for(const y of[60,74,88,102])ell(c,5,y,1.7,1.7,'#E6E2D8');c.fillStyle='#E6E2D8';c.fillRect(-45,114,90,5);c.fillStyle='#B5402E';c.fillRect(-45,109,90,5)},big('K','#E6E2D8','#B5402E'),pants('#4A4650',119)],l:'#4A4650',s:'#F0F0F0'},
 duster:{b:'#C2558A',cut:.45,dress:'#C2558A',p:[floral('#FFF6E4','#4E8A4A','#F29C5A'),c=>line(c,4,'#FFF6E4',_=>{c.moveTo(-20,47);c.quadraticCurveTo(0,64,20,47)})],l:'skin',s:'#3C7AB0',ts:1}, // base, sleeve, short sleeve fraction, painters, legs, shoes
 home:{b:'#3E9C94',cut:.45,p:[stripes('#EDE7D8',5,14),pants('#3C5078')],l:'#3C5078',s:'#D9D5CF'},
 beach:{b:'#F07F45',cut:.45,p:[floral('#FFF3D6','#2F8F6B','#F2C53D'),placket,pants('#2E6FA8',108)],l:'skin',short:'#2E6FA8',s:'#8A5A34'},
 family:{b:'#C8473F',cut:.45,p:[plaid('rgba(80,14,24,.45)','rgba(255,236,190,.75)'),placket,pants('#5A4A3A')],l:'#5A4A3A',s:'#3A2A20'},
 hobby:{b:'#E9E2D2',sl:'#3F7A4B',p:[c=>{ell(c,0,82,13,13,'#D9573F',2.4);line(c,2.6,'#FFE9A8',_=>{c.moveTo(-3,75);c.lineTo(-3,88);c.moveTo(-3,75);c.lineTo(5,73);c.lineTo(5,85)});for(const s of[-1,1]){shape(c,'#3F7A4B',_=>{c.moveTo(s*12,44);c.lineTo(s*17,126);c.lineTo(s*48,126);c.lineTo(s*44,44)},2.6);c.save();P(c,_=>{c.moveTo(s*13,44);c.lineTo(s*18,126);c.lineTo(s*48,126);c.lineTo(s*44,44)});c.clip();c.fillStyle='rgba(16,40,22,.45)';for(let y=50;y<126;y+=15)c.fillRect(-48,y,96,6);c.fillStyle='rgba(245,225,150,.6)';for(let y=60;y<126;y+=15)c.fillRect(-48,y,96,1.5);c.restore()}},pants('#38425E')],l:'#38425E',s:'#C9402F'},
 gym:{b:'#2B2F3D',cut:.13,p:[c=>{c.fillStyle='#F2B632';for(const s of[-1,1])P(c,_=>{c.moveTo(s*12,44);c.lineTo(s*25,44);c.lineTo(s*36,126);c.lineTo(s*24,126)}),c.fill()},c=>{line(c,4,'#F2B632',_=>{c.moveTo(-8,72);c.lineTo(3,72);c.lineTo(-4,86);c.lineTo(8,86)})},pants('#C23B34',108)],l:'skin',short:'#C23B34',s:'#F2B632',band:'#C23B34'},
 kain:{b:'#4F74A8',p:[c=>{c.fillStyle='#F4EBDD';c.fillRect(-12,44,24,90);c.fillStyle='#D65A4A';for(let y=54;y<126;y+=11)c.fillRect(-12,y,24,4);line(c,2.4,K,_=>{c.moveTo(-12,46);c.lineTo(-13,126);c.moveTo(12,46);c.lineTo(13,126);c.moveTo(-12,48);c.lineTo(-25,66);c.lineTo(-13,74);c.moveTo(12,48);c.lineTo(25,66);c.lineTo(13,74)});c.setLineDash([3,3]);line(c,1.4,'#E9C46A',_=>{c.moveTo(-17,76);c.lineTo(-17,120);c.moveTo(17,76);c.lineTo(17,120)});c.setLineDash([]);shape(c,'#F2B632',_=>{c.arc(25,84,5,0,TAU)},1.8)},pants('#2C2A3A')],l:'#2C2A3A',s:'#ECECEC'},
 ktv:{b:'#5B2A86',cut:.45,p:[c=>{let k=0;for(let y=54;y<122;y+=17)for(let x=-34+(k++%2)*9;x<42;x+=19){P(c,_=>{for(let i=0;i<10;i++){const r=i%2?2.4:6,a=i*.628-1.57;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}});c.fillStyle='#F7CB45';c.fill()}},placket,pants('#1D1B2B')],l:'#1D1B2B',s:'#F1F1F1'},
 office:{b:'#E8EDF5',p:[vstr('rgba(74,110,170,.55)',1.8,7),c=>{line(c,2.4,K,_=>{c.moveTo(-15,46);c.lineTo(-7,60);c.lineTo(0,51);c.lineTo(7,60);c.lineTo(15,46)});shape(c,'#B5322E',_=>{c.moveTo(-4,51);c.lineTo(4,51);c.lineTo(8,96);c.lineTo(0,104);c.lineTo(-8,96)},2.4);line(c,2.2,'#F0C75A',_=>{for(const y of[64,76,88]){c.moveTo(-5,y+4);c.lineTo(6,y-3)}});shape(c,'#fff',_=>rr(c,15,78,15,19,2),1.8);c.fillStyle='#4A6EAA';c.fillRect(18,82,9,6)},pants('#2A3146')],l:'#2A3146',s:'#1A1512'},
 gabi:{b:'#5C76B8',p:[c=>{let k=0;for(let y=56;y<128;y+=17)for(let x=-34+(k++%2)*10;x<42;x+=20){ell(c,x,y,4.6,4.6,'#F3E6A6');ell(c,x+2.4,y-1.2,4,4,'#5670B0')}},placket],l:'#5C76B8',s:'#8D98B8'},
 park:{b:'#3C6FB4',p:[plaid('rgba(12,28,74,.42)','rgba(240,244,255,.7)'),placket,pants('#8A7350')],l:'#8A7350',s:'#4A2A1C'},
 kapihan:{b:'#7A8F3C',p:[stripes('#38451A',4,12),c=>line(c,2.4,'#F1E9CF',_=>{c.moveTo(-15,48);c.quadraticCurveTo(0,62,15,48)}),pants('#454050')],l:'#454050',s:'#D8D8D8'},
 nanay:{b:'#D9789C',cut:.45,dress:'#D9789C',p:[floral('#FFF6E4','#5D9A58','#F2C53D')],l:'skin',s:'#A25B3A'},
 tatay:{b:'#E6D3A6',cut:.5,p:[vstr('#8A5A34',5,14),placket,pants('#4C5560')],l:'#4C5560',s:'#3A2A20'},
 k1:{b:'#EF8A2F',cut:.45,p:[c=>{for(let y=58;y<124;y+=15)line(c,4,'#7A2A18',_=>{for(let x=-45,i=0;x<=45;x+=9,i++)c[i?'lineTo':'moveTo'](x,y+(i%2?-4:4))})},pants('#33415E')],l:'#33415E',s:'#EDEDED'},
 k2:{b:'#38B0B4',cut:.45,dress:'#38B0B4',p:[dots('#FFF7DA',3.4,14)],l:'skin',s:'#E8547A'},
 ex:{b:'#B8283A',cut:.4,dress:'#B8283A',p:[dots('#FCE9E4',2.8,13),c=>line(c,4,'#E8B23A',_=>{c.moveTo(-40,99);c.lineTo(40,99)})],l:'skin',s:'#1E1420'},
 iba:{b:'#2C2630',p:[c=>{c.fillStyle='#ECE6DA';c.fillRect(-10,44,20,90);c.fillStyle='#2F7F8C';for(let y=52;y<126;y+=9)c.fillRect(-10,y,20,3.6);line(c,2.4,'#C9C4CC',_=>{c.moveTo(-11,46);c.lineTo(-12,126);c.moveTo(11,46);c.lineTo(12,126);c.moveTo(-11,48);c.lineTo(-25,62);c.moveTo(11,48);c.lineTo(25,62);c.moveTo(-32,90);c.lineTo(-20,86);c.moveTo(32,90);c.lineTo(20,86)});line(c,2.6,'#E3B43C',_=>{c.moveTo(-9,48);c.quadraticCurveTo(0,68,9,48)})},pants('#5A5F70')],l:'#5A5F70',s:'#F0F0F0'}};
const PJ={b:'#BFE1F7',p:[vstr('#5C9FD2',4.5,11),placket,c=>shape(c,'#A9D2EE',_=>rr(c,12,74,16,15,2),1.8),c=>line(c,2,K,_=>{c.moveTo(-45,112);c.lineTo(45,112)})],l:'#A9D2EE',s:'#8D98B8'};
FIT.pajama=PJ;FIT.payong={b:'#E2683C',cut:.45,p:[c=>{for(let y=60,i=0;y<112;y+=17,i++)line(c,5,i%2?'#FFE3B0':'#7C2A22',_=>{c.moveTo(-45,y);c.lineTo(45,y)})},placket,pants('#3E4A66',107)],l:'#3E4A66',s:'#3A2A20'};
FIT.rita={b:'#8457BE',cut:.42,dress:'#8457BE',p:[floral('#FFF3E0','#4B2E86','#FFC93C'),c=>{line(c,4.5,'#FFF3E0',_=>{c.moveTo(-40,99);c.lineTo(40,99)});line(c,3.4,'#FFF3E0',_=>{c.moveTo(-20,47);c.quadraticCurveTo(0,62,20,47)})}],l:'skin',s:'#6A2F3C'};
FIT.ale={b:'#2F9467',cut:.45,dress:'#2F9467',p:[floral('#FFF1D6','#175A40','#F0703A'),c=>line(c,4,'#FFF1D6',_=>{c.moveTo(-20,47);c.quadraticCurveTo(0,64,20,47)})],l:'skin',s:'#C04A3A',ts:1};
FIT.bata={b:'#3F63D8',cut:.45,p:[c=>{c.fillStyle='#F4F0E4';c.fillRect(-45,70,90,16);c.fillStyle='#E0483C';c.fillRect(-45,75,90,6)},pants('#8A5A34',108)],l:'skin',short:'#8A5A34',ts:1,s:'#2F8F6B'};
FIT.direk={b:'#2B2A38',p:[c=>{for(const s of[-1,1])shape(c,'#D8433A',_=>{c.moveTo(s*4,44);c.lineTo(s*24,44);c.lineTo(s*16,98);c.lineTo(s*7,98);c.closePath()},2.6);for(const y of[62,74,86])for(const s of[-1,1])line(c,2,'#F6D9A0',_=>{c.moveTo(s*7,y);c.lineTo(s*18,y-3)})},pants('#6E5A44',110)],l:'#6E5A44',s:'#1A1512'};
FIT.kam={b:'#3E7F8C',cut:.45,p:[vstr('rgba(255,255,255,.2)',2,10),c=>{shape(c,'#C98B3A',_=>{c.moveTo(-34,60);c.lineTo(-26,48);c.lineTo(38,112);c.lineTo(30,122);c.closePath()},2.4)},pants('#4A4A3A')],l:'#4A4A3A',s:'#E8E4D8'};
FIT.gown={b:'#E9A9C2',cut:.3,dress:'#E9A9C2',p:[dots('#FFF7F0',2.6,11),c=>{line(c,6,'#C2446E',_=>{c.moveTo(-40,98);c.lineTo(40,98)});for(const s of[-1,1])shape(c,'#C2446E',_=>c.ellipse(s*9,98,9,6,s*.4,0,TAU),2.2)}],l:'skin',s:'#C2446E'};
FIT.barong={b:'#F3E8CC',p:[c=>{for(const x of[-9,0,9])line(c,1.8,'#C2A063',_=>{for(let y=50,i=0;y<118;y+=5,i++)c[i?'lineTo':'moveTo'](x+(i%2?2:-2),y)})},c=>line(c,2.6,K,_=>{c.moveTo(-14,47);c.lineTo(-5,58);c.lineTo(0,50);c.lineTo(5,58);c.lineTo(14,47)}),pants('#23232E',114)],l:'#23232E',s:'#15131A'};
FIT.nanayb={b:'#9C82CC',cut:.5,dress:'#9C82CC',p:[floral('#FFF6E4','#5E4796','#FFC93C'),c=>line(c,4,'#FFF6E4',_=>{c.moveTo(-20,47);c.quadraticCurveTo(0,62,20,47)})],l:'skin',s:'#7A4A5A',ts:1};
const WHO={direk:{hair:'tatay',fit:'direk',stache:'#2A1712',bc:'#2A1712',glass:1},kam:{hair:'laki',fit:'kam'},aktres:{hair:'ex',fit:'gown',f:1,lips:1,sk:'put'},aktor:{hair:'karibal',fit:'barong',bc:'#3E2412'},nanayb:{hair:'nanay',fit:'nanayb',f:1,mole:1},ale:{hair:'mama',fit:'ale',f:1,mole:1},bata:{hair:'bida',fit:'bata'},ako:{hair:'laki',fit:'pajama'},tatayb:{hair:'laki',fit:'payong'},rita:{hair:'siya',fit:'rita',f:1,lips:1,sk:'put'},lalaki:{hair:'laki',fit:'polo'},siya:{hair:'siya',fit:'siya',f:1,lips:1,sk:'put'},karibal:{hair:'karibal',fit:'karibal',bc:'#3E2412'},mama:{hair:'mama',fit:'duster',f:1,mole:1},bida:{hair:'bida'},nanay:{hair:'nanay',fit:'nanay',f:1,mole:1},tatay:{hair:'tatay',fit:'tatay',stache:'#5A555E',bc:'#4B474E'},k1:{hair:'kulot',fit:'k1'},k2:{hair:'bob',fit:'k2',f:1,glass:1},ex:{hair:'ex',fit:'ex',f:1,lips:1},iba:{hair:'iba',fit:'iba',shades:1,bc:'#7A5320'}};
const torso=c=>{c.moveTo(-23,46);c.bezierCurveTo(-29,64,-37,80,-37,98);c.bezierCurveTo(-36,125,36,125,37,98);c.bezierCurveTo(37,80,29,64,23,46);c.closePath()};
const dressP=c=>{c.moveTo(-23,46);c.bezierCurveTo(-28,64,-32,84,-34,98);c.quadraticCurveTo(-42,128,-52,152);c.quadraticCurveTo(0,166,52,152);c.quadraticCurveTo(42,128,34,98);c.bezierCurveTo(32,84,28,64,23,46);c.closePath()};
function legs(c,F,o,sk){const FL=F.l=='skin'?sk[0]:F.l;for(const s of[-1,1]){const w=o.walk==null?0:Math.sin(o.walk+(s>0?Math.PI:0)),up=Math.max(0,w)*15,foot=(o.sit?182:209)-up,x=s*13+(o.stance||0)*s;
  c.save();c.translate(x,112);c.rotate(w*.13*(o.side||0)-(o.stance?s*.0:0));c.translate(-x,-112);
  shape(c,lg(c,x-9,x+9,[0,mul(FL,.62)],[.55,FL],[1,FL]),_=>c.rect(x-9,112,18,foot-114),OW);
  if(F.short)shape(c,lg(c,x-11,x+11,[0,mul(F.short,.65)],[.55,F.short],[1,F.short]),_=>c.rect(x-11,110,22,36),OW);
  line(c,2.6,'rgba(0,0,20,.18)',_=>{c.moveTo(x-3,122);c.lineTo(x-3,foot-4)});
  if(o.sit)shape(c,F.short||FL,_=>c.ellipse(x+s*2,121,14,12,0,0,TAU),OW);
  if(F.ts&&!o.bare){shape(c,sk[0],_=>{c.ellipse(x+s*2,foot-1,12,6,0,Math.PI,0);c.closePath()},3);shape(c,F.s,_=>rr(c,x+s*2-15,foot-1.5,30,5.5,2.5),2.6);line(c,3.6,F.s,_=>{c.moveTo(x+s*2-8,foot-2);c.lineTo(x+s*2,foot-7);c.lineTo(x+s*2+8,foot-2)})}else if(!o.bare)shape(c,F.s,_=>{c.ellipse(x+s*2,foot+1,13,6,0,Math.PI,0);c.closePath()},3);else shape(c,sk[0],_=>{c.ellipse(x+s*2,foot+1,12,5,0,Math.PI,0);c.closePath()},3);c.restore()}}
/* o: fit,L,R,Le,Re,eyes,mouth,mo,brow,look,ly,tilt,lean,sit,walk,blush,sweat,tears,wet,tint,back,behind(c),mid(c),front(c),sq */
export function fig(c,who,o){const W=WHO[who],F=FIT[o.fit||W.fit],h=H[W.hair],sk=SK[W.sk||'kay'],skin=sk[0],dx=o.look||0,ly=o.ly||0;
  c.save();c.translate(0,214);c.rotate(o.lean||0);const sq=o.sq||1;c.scale(2-sq,sq);c.translate(0,-214+(o.sit?32:0)+(o.dy||0));
  o.behind&&o.behind(c);
  const headT=f=>{c.save();c.translate(0,46);c.rotate(o.tilt||0);c.translate(o.hx||0,-46+(o.hy||0));f();c.restore()};
  if(h.back&&!o.back)headT(_=>h.back(c,h,o));
  legs(c,F,o,sk);const T=F.dress?dressP:torso;
  shape(c,lg(c,-40,40,[0,mul(F.b,.66)],[.42,F.b],[.55,mul(F.b,1.12)],[.75,F.b],[1,mul(F.b,.72)]),_=>T(c),0);c.save();P(c,_=>T(c));c.clip();F.p.forEach(f=>f(c));
  c.fillStyle='rgba(24,10,34,.2)';c.fillRect(-60,40,58,130);for(const[a,b,d]of[[-35,72,14],[-37,92,16],[20,80,14],[19,98,16]])line(c,2.4,'rgba(20,8,30,.26)',_=>{c.moveTo(a,b);c.quadraticCurveTo(a+d*.5,b+5,a+d,b+2)});if(F.dress)dress2(c,F);if(o.wet!=null){c.fillStyle='rgba(16,22,60,.24)';c.fillRect(-60,40,120,130)}c.fillStyle=vg(c,44,62,[0,'rgba(5,5,25,.42)'],[1,'rgba(5,5,25,0)']);c.fillRect(-60,44,120,20);c.fillStyle=lg(c,-42,42,[0,'rgba(5,5,30,.32)'],[.35,'rgba(5,5,30,0)'],[.8,'rgba(5,5,30,0)'],[1,'rgba(5,5,30,.2)']);c.fillRect(-60,40,120,130);c.restore();P(c,_=>T(c));c.lineWidth=OW;c.strokeStyle=K;c.stroke();
  o.mid&&o.mid(c);
  const Lh=o.L||[-50,131],Rh=o.R||[50,131],A=[[armPts([-31,61],Lh,-1,o.Le),Lh,o.Lf],[armPts([31,61],Rh,1,o.Re),Rh,o.Rf]],sl=F.sl||F.b,isF=(q,f)=>f!=null?f:(q[1]<46&&Math.abs(q[0])<46);
  for(const[p,q,f]of A)if(!isF(q,f))arm(c,p,sl,F.cut,skin);
  headT(_=>{headShape(c,o.tint,sk);if(o.back){h.back&&h.back(c,h);shape(c,h.col,_=>c.ellipse(0,-10,51,47,0,Math.PI,TAU),3.4);shape(c,h.col,_=>c.ellipse(0,-6,48,56,0,0,TAU),0);for(const x of[-32,-14,6,26])line(c,2,h.hi,_=>{c.moveTo(x*.5,-50);c.quadraticCurveTo(x*1.2,-10,x*1.1,48)});line(c,7.5,K,_=>{c.moveTo(-48,-28);c.quadraticCurveTo(0,-68,49,-28)});line(c,4,'#E8B23A',_=>{c.moveTo(-48,-28);c.quadraticCurveTo(0,-68,49,-28)});return}
   if(o.blush||W.f&&o.blush!==0)for(const x of[-28,33])ell(c,x+dx*.6,15,8,4.6,'rgba(226,62,66,.5)');
   h.front(c,h,o);if(F.band){line(c,11,K,_=>{c.moveTo(-49,-16);c.quadraticCurveTo(0,-30,49,-16)});line(c,6.5,F.band,_=>{c.moveTo(-48,-16);c.quadraticCurveTo(0,-30,48,-16)})}
   const br=o.brow||0,by=(o.by||0)+(F.band?4:0),bc=W.bc||K;for(const[x,s]of[[-16,-1],[19,1]]){c.save();c.translate(x+dx,-15+by-(s>0?o.bl||0:0));c.rotate(s*br);line(c,W.f?5:7,bc,_=>{c.moveTo(-10,1.6);c.quadraticCurveTo(0,-2.6,10,1.6)});c.restore()}
   const e=o.eyes||'oval';eye(c,e,-16+dx,2,-1,W.f&&e!='wide',ly);eye(c,e,19+dx,2,1,W.f&&e!='wide',ly);
   if(W.glass)for(const x of[-16,19]){c.fillStyle='rgba(200,225,255,.22)';P(c,_=>c.arc(x+dx,2,13,0,TAU));c.fill();line(c,3.6,'#7A2A4A',_=>c.arc(x+dx,2,13,0,TAU))}if(W.glass)line(c,3.4,'#7A2A4A',_=>{c.moveTo(-3+dx,1);c.lineTo(6+dx,1)});
   if(W.shades){for(const x of[-16,19])shape(c,vg(c,-8,12,[0,'#15131C'],[1,'#454056']),_=>rr(c,x-14+dx,-8,28,19,7),3);line(c,4,K,_=>{c.moveTo(-3+dx,-3);c.lineTo(6+dx,-3)});line(c,2.4,'rgba(255,255,255,.6)',_=>{c.moveTo(-24+dx,-3);c.lineTo(-18+dx,-3);c.moveTo(11+dx,-3);c.lineTo(17+dx,-3)})}
   if(W.stache)shape(c,W.stache,_=>{c.moveTo(1.5+dx,17);c.quadraticCurveTo(-14+dx,13,-17+dx,22);c.quadraticCurveTo(-6+dx,24,1.5+dx,20);c.quadraticCurveTo(9+dx,24,20+dx,22);c.quadraticCurveTo(17+dx,13,1.5+dx,17)},2.4);
   mouth(c,o.mouth||'smile',1.5+dx,W.stache?29:24,o.mo);if(W.lips&&(o.mouth||'smile')=='smile')line(c,1.6,'#C22F45',_=>{c.moveTo(-3+dx,28);c.quadraticCurveTo(1.5+dx,31,6+dx,28)});
   if(o.chewL)ell(c,-22+dx,24,9+o.chewL,8+o.chewL*.7,'rgba(150,152,176,.35)');
   if(o.sweat!=null)for(const[x,y,p]of[[-38,-6,0],[40,-2,.4],[-30,22,.7]]){const q=(o.sweat+p)%1;c.globalAlpha=1-q*.8;shape(c,'#8FD3F5',_=>{const Y=y+q*20;c.moveTo(x,Y-7);c.quadraticCurveTo(x+5,Y+1,x,Y+4);c.quadraticCurveTo(x-5,Y+1,x,Y-7)},1.8);c.globalAlpha=1}
   if(o.nose){line(c,2.6,K,_=>{c.moveTo(-1+dx,12);c.quadraticCurveTo(3+dx,18,7+dx,12)});if(o.nose>1)ell(c,3+dx,13,6.5,5,'rgba(228,50,50,.55)')}
   if(o.hat)bimpo(c);
   if(o.wet!=null)for(const[x,y,p,l]of[[-30,-24,0,34],[4,-26,.35,20],[34,-20,.6,40],[-41,4,.8,30],[22,28,.15,18]]){const q=(o.wet+p)%1,Y=y+q*l;c.globalAlpha=Math.min(1,(1-q)*3)*.95;shape(c,'#BFE6FA',_=>{c.moveTo(x,Y-6);c.quadraticCurveTo(x+4,Y+1,x,Y+3.4);c.quadraticCurveTo(x-4,Y+1,x,Y-6)},1.5);c.globalAlpha=1}
   o.face&&o.face(c,dx);
   if(o.tears)for(const x of[-18,21]){const q=o.tears%1;shape(c,'#8FD3F5',_=>{const Y=13+q*26;c.moveTo(x+dx,Y-7);c.quadraticCurveTo(x+dx+5,Y+1,x+dx,Y+4);c.quadraticCurveTo(x+dx-5,Y+1,x+dx,Y-7)},1.8)}
  });
  o.front&&o.front(c);
  for(const[p,q,f]of A)if(isF(q,f))arm(c,p,sl,F.cut,skin);
  o.top&&o.top(c);c.restore()}
function dress2(c,F){c.fillStyle=vg(c,130,162,[0,'rgba(10,5,30,0)'],[1,'rgba(10,5,30,.28)']);c.fillRect(-60,128,120,40)}

export const bimpo=c=>{shape(c,vg(c,-52,-26,[0,'#F7F7F2'],[1,'#C9D6E2']),_=>{c.moveTo(-34,-48);c.quadraticCurveTo(0,-60,34,-48);c.lineTo(37,-27);c.quadraticCurveTo(0,-37,-37,-27);c.closePath()});for(const y of[-45,-40])line(c,2.4,'#5E9CC8',_=>{c.moveTo(-33,y+3);c.quadraticCurveTo(0,y-9,33,y+3)});line(c,1.8,'rgba(40,60,90,.3)',_=>{c.moveTo(-12,-50);c.quadraticCurveTo(-8,-42,-13,-34);c.moveTo(16,-50);c.quadraticCurveTo(20,-42,15,-34)})};
