// NAGTANONG DIN ANG LEON SA CHATGPT. Cuts and gestures hang on spoken words, so the real voice only needs a new t.json.
import{line,ell,shape,lg,vg,P,K,rr,rad,tao,leon,phoneS}from'./cast.js';import{at}from'./props.js';
import{ctx,W,H,TAU,sin,cos,abs,cl,mix,es,tk,pop,blink,wave,leaf2}from'./kit.js';
const J=await(await fetch('t.json')).json(),nz=w=>w.toLowerCase().replace(/[^a-z0-9-]/g,''),TOT=Math.round(J.dur*30);
const q=(l,w,n=1)=>{if(!w)return J.lines[l-1]?J.lines[l-1].f:TOT;const h=J.words.filter(x=>x.line==l-1&&nz(x.w)==w)[n-1];if(!h)throw Error('no cue '+l+' '+w);return Math.round(h.s*30)};export const CUE=q;
// the branch breaks a little after the last word of the punch line
const BALI=()=>{const w=J.words.filter(x=>x.line==6).at(-1);return Math.min(q(8)-34,Math.round(w.e*30)+11)};
const st=(f,a,b)=>es((f-a)/(b-a)),BIG=60;
const sh=(c,x,w)=>{c.fillStyle='rgba(24,40,10,.32)';P(c,_=>c.ellipse(x,214,w,w*.16,0,0,TAU));c.fill()};
const T1=(x,z,o,y=0,s=1,g=1)=>({d:c=>{g&&sh(c,0,40*s);c.save();c.translate(0,214);c.scale(s,s);c.translate(0,-214);tao(c,typeof o=='function'?o(c):o);c.restore()},x,y,z});
const L1=(x,z,o,y=0,s=1)=>({d:c=>{c.save();c.translate(0,214);c.scale(s,s);c.translate(0,-214);sh(c,o.pose=='alog'?90:o.pose=='upo'?60:100,o.pose=='alog'||o.pose=='upo'?80:125);leon(c,o);c.restore()},x,y,z});
// runs: man (to the left) and lion (gallop)
const run=(f,o={})=>{const p=f*.62,a=sin(p),b=sin(p+Math.PI),leg=(s,t)=>[-4+s*46,196-Math.max(0,t)*44];return{dir:-1,lean:-.16,dy:-abs(sin(p))*13,fL:leg(a,cos(p)),fR:leg(b,-cos(p)),kL:-1,kR:-1,rL:-a*.5,rR:-b*.5,look:-5,px:4,R:[42+b*14,84-b*18],L:[-74,44+sin(p*2)*4],Le:[-46,98],Lf:1,sweat:f/18,...o}};
const gallop=(f,o={})=>{const p=f*.62,a=sin(p),b=sin(p-.7);return{pose:'tayo',H:[-22,66+a*8],C:[46,102+a*10],B:[176,110-a*10],a:[-6-a*52,196-Math.max(0,cos(p))*34],b:[40-b*52,198-Math.max(0,cos(p-.7))*30],d:[150+a*48,198-Math.max(0,-cos(p))*30],e:[198+b*48,196-Math.max(0,-cos(p-.7))*34],dy:-Math.max(0,sin(p+.6))*16,tail:sin(p),wind:f*.5,px:-3,...o}};
const dust=(c,f,x,y)=>{for(let i=0;i<7;i++){const t=((f+i*3)%21)/21;c.globalAlpha=.85*(1-t);ell(c,x+t*210+i*9,y-t*64+i%3*12,16+t*34,13+t*26,'#E9CFA2',0);c.globalAlpha=1}};
const speed=(c,f,a=.6)=>{for(let i=0;i<13;i++){const y=130+(i*173)%1000,x=((i*331-f*-95)%1500)-260;line(c,5+i%3*3,`rgba(255,255,255,${a*(.35+i%3*.2)})`,_=>{c.moveTo(x,y);c.lineTo(x+150+i%4*60,y)})}};
const leaves=(c,f,n=22)=>{for(let i=0;i<n;i++){const t=((f*(1.3+i%4*.22)+i*29)%130)/130;leaf2(c,60+(i*257)%980+sin(f/6+i)*46,190+t*1330,f*.16+i,1.5+i%3*.45,['#7CC935','#4C9A2A','#B7E05A','#E0B63A'][i%4])}};
const starburst=(c,x,y,s,f)=>at(c,x,y,f*.1,_=>{shape(c,'#FFD23F',_=>{for(let i=0;i<18;i++){const r=i%2?70:150;c[i?'lineTo':'moveTo'](cos(i*TAU/18)*r,sin(i*TAU/18)*r)}c.closePath()},11)},s);
/* ---- full-screen phone ---- px */
const wrap=(c,t,w)=>{const L=[];let l='';for(const a of t.split(' ')){const n=l?l+' '+a:a;if(c.measureText(n).width>w){L.push(l);l=a}else l=n}L.push(l);return L};
function telepono(c,f,o){const z=.93+.07*st(f,0,7)+f*.0006;c.save();c.translate(540,850+sin(f/11)*5);c.rotate(o.r??-.05);c.scale(z,z);
 // what holds it from behind
 if(o.leon){for(const s of[-1,1]){line(c,250,K,_=>{c.moveTo(s*330,560);c.quadraticCurveTo(s*560,800,s*470,1250)});line(c,226,'#F5A936',_=>{c.moveTo(s*330,560);c.quadraticCurveTo(s*560,800,s*470,1250)});line(c,40,'rgba(255,222,150,.7)',_=>{c.moveTo(s*330-70,600);c.quadraticCurveTo(s*560-80,800,s*470-80,1250)})}}
 else{line(c,86,'rgba(255,255,255,.55)',_=>{c.moveTo(-300,380);c.quadraticCurveTo(-560,620,-420,1250)});line(c,70,K,_=>{c.moveTo(-300,380);c.quadraticCurveTo(-560,620,-420,1250)})}
 c.save();c.shadowColor='rgba(0,20,0,.5)';c.shadowBlur=60;c.shadowOffsetY=26;shape(c,'#10131E',_=>rr(c,-335,-640,670,1300,92),0);c.restore();shape(c,lg(c,-335,335,[0,'#4C556E'],[.08,'#1B2030'],[.92,'#1B2030'],[1,'#56607C']),_=>rr(c,-335,-640,670,1300,92),14);
 c.save();P(c,_=>rr(c,-303,-608,606,1236,66));c.clip();c.fillStyle='#F6F8FC';c.fillRect(-303,-608,606,1236);c.fillStyle='#fff';c.fillRect(-303,-608,606,170);c.fillStyle='#DDE3EE';c.fillRect(-303,-440,606,4);
 c.fillStyle='#1B2030';c.font='30px M';c.textAlign='left';c.fillText(o.oras||'3:07',-262,-556);P(c,_=>rr(c,-85,-590,170,40,20));c.fill();for(let i=0;i<4;i++){c.fillStyle=i<(o.sig??4)?'#1B2030':'#C9D0DE';c.fillRect(150+i*15,-558-i*7,10,10+i*7)}c.lineWidth=4;c.strokeStyle='#1B2030';P(c,_=>rr(c,220,-581,46,24,7));c.stroke();c.fillStyle=o.bat||'#2FBF71';c.fillRect(224,-577,o.bat?10:32,16);
 c.fillStyle='#1B2030';c.textAlign='center';c.font='46px M';c.fillText('ChatGPT',0,-476);for(let i=0;i<3;i++){c.fillRect(-262,-505+i*12,36,5)}
 const bub=(y,t,me,a,n)=>{c.font='46px M';const L=wrap(c,t,390),h=L.length*60+44,w=Math.max(...L.map(l=>c.measureText(l).width))+64,x=me?275-w:-215;if(a<=0)return h;const s=a<1?es(a):1;c.save();c.translate(me?275:-215,y+h);c.scale(s,s);c.translate(-(me?275:-215),-(y+h));c.fillStyle=me?'#2F6BFF':'#E4E9F4';P(c,_=>rr(c,x,y,w,h,34));c.fill();c.fillStyle=me?'#fff':'#151A28';c.textAlign='left';let left=n;L.forEach((l,i)=>{c.fillText(l.slice(0,Math.max(0,left)),x+32,y+62+i*60);left-=l.length+1});c.restore();return h};
 const h1=bub(-400,o.tanong,1,1,999),y2=-400+h1+46,n=o.n(f);
 at(c,-254,y2+34,0,_=>{ell(c,0,0,29,29,'#19A884');c.fillStyle='#fff';P(c,_=>{for(let i=0;i<8;i++){const r=i%2?6:19;c[i?'lineTo':'moveTo'](cos(i*TAU/8)*r,sin(i*TAU/8)*r)}});c.fill()});
 if(n<=0){c.fillStyle='#E4E9F4';P(c,_=>rr(c,-215,y2,170,84,34));c.fill();for(let i=0;i<3;i++)ell(c,-172+i*42,y2+42-Math.max(0,sin(f/3-i))*12,10,10,'#8A93A8')}else bub(y2,o.sagot,0,1,n);
 c.fillStyle='#fff';c.fillRect(-303,470,606,160);P(c,_=>rr(c,-268,496,536,82,41));c.fillStyle='#E9EDF5';c.fill();c.font='32px M';c.textAlign='left';c.fillStyle='#9AA3B6';c.fillText('Magtanong...',-232,548);ell(c,222,537,32,32,'#1B2030');line(c,7,'#fff',_=>{c.moveTo(222,552);c.lineTo(222,523);c.moveTo(210,535);c.lineTo(222,523);c.lineTo(234,535)});c.restore();
 c.fillStyle='rgba(255,255,255,.13)';P(c,_=>{c.moveTo(-60,-608);c.lineTo(180,-608);c.lineTo(-180,628);c.lineTo(-303,628);c.lineTo(-303,300)});c.fill();
 // fingers in front of the frame
 if(o.leon){for(const s of[-1,1])for(let i=0;i<4;i++){const y=250+i*96;shape(c,lg(c,s*250,s*430,[0,'#FFC05A'],[1,'#E08E24']),_=>rr(c,s>0?262-i*4:-412+i*4,y,150,92,46),12);shape(c,'#FFF4DC',_=>{const x=s*(270-i*4);c.moveTo(x,y+22);c.quadraticCurveTo(x-s*52,y+34,x-s*58,y+58);c.quadraticCurveTo(x-s*24,y+72,x,y+68);c.closePath()},8)}}
 else{for(let i=0;i<4;i++)for(const[w,k]of[[70,'rgba(255,255,255,.6)'],[56,K]])line(c,w,k,_=>{c.moveTo(352,70+i*92);c.lineTo(296,78+i*92)});for(const[w,k]of[[82,'rgba(255,255,255,.6)'],[68,K]])line(c,w,k,_=>{c.moveTo(-372,400);c.quadraticCurveTo(-360,250,-292,196)})}
 c.restore()}
const typ=(f,a,t,sp=1.35)=>Math.floor((f-a)*sp);
/* ---- SHOTS ---- */
const S=[],s=(a,o)=>S.push([a,o]),fone=(x,y,r,b=1)=>c=>phoneS(c,x,y,r,b);
const RX=30,sp=.115;// running speed, world units a frame
// 1 the chase
{const a=0,b=q(1,'anong')-2;
 s(a,{set:'gubat',mv:1,atf:f=>[RX-f*sp,.2],w:[63,68],cy:2.2,yH:[288,288],bl:1.5,sh:f=>3,act:f=>[L1(.26+.06*sin(f/9),.1,gallop(f,{mouth:f%40<22?'dagundong':'ngipin',eyes:'galit'}),0,.94),T1(-1.34+.08*sin(f/7),.35,run(f,{eyes:'wide',mouth:'talk',mo:.25+tk()*.9,brow:-.45,top:fone(-78,28+sin(f*1.24)*4,-.25)}))],mid:(c,f)=>speed(c,f,.5),over:(c,f)=>{dust(c,f,330,1330);dust(c,f+9,800,1350)}});
 s(b,{set:'gubat',mv:1,atf:f=>[RX-(b+f)*sp,.2],w:[132,150],cy:2.2,yH:[262,260],bl:3.6,sh:f=>4,act:f=>[L1(1.36,-.5,gallop(f+b,{mouth:'dagundong'}),0,.9),T1(-.16,.2,run(f+b,{eyes:'wide',mouth:'scream',mo:tk(),brow:-.5,px:-4,look:-7,L:[-76,40],top:fone(-80,24,-.2)}))],mid:(c,f)=>speed(c,f,.6)})}
// 2 the advice, the climb
{const a=q(2),b=q(2,'hindi')-1,t="Umakyat ka sa puno.";
 s(a,{set:'gubat',mv:1,atf:f=>[RX-(a+f)*sp,.2],w:[150,156],yH:[250,250],bl:9,act:f=>[],over:(c,f)=>telepono(c,f,{tanong:'Hinahabol ako ng leon!',sagot:t,n:f=>typ(f,2,t,.9)})});
 s(b,{set:'gubat',mv:1,at:[BIG,-.2],w:[64,68],cyf:f=>2.7+st(f,0,40)*.5,yH:[322,322],bl:1.4,act:f=>{const u=cl(f/Math.max(30,q(3)-b-10)),h=2.65*u+.12*sin(f*.55),k=sin(f*.55);return[L1(.35,.3,{pose:'alog',H:[-10,-40-Math.max(0,sin(f*.3))*26],a:[-70,-10+k*18],b:[-60,40-k*18],eyes:'galit',mouth:'dagundong',tail:sin(f*.4),py:-4,wind:f*.3},0,.94),T1(-1.25,-.2,{eyes:'wide',mouth:'teeth',brow:-.4,px:4,py:5,look:5,ly:4,tilt:.08*k,L:[-60,14-k*26],Le:[-62,62],Lf:1,R:[60,14+k*26],Re:[62,62],Rf:1,fL:[-34,172-k*22],fR:[34,172+k*22],kL:1,kR:-1,sweat:f/14},h,1,0)]},mid:(c,f)=>leaves(c,f,6)})}
// 3 the taunt
const upo=(f,o={})=>({look:3,ly:2,fL:[-14+sin(f*.13)*5,194],fR:[20-sin(f*.13)*5,196],kL:-.5,kR:-.5,L:[-34,124],R:[36,124],...o});
{const a=q(3),b=q(3,'hanggang')-1;
 s(a,{set:'gubat',at:[BIG+.5,-.2],w:[142,156],cy:4.3,yH:[272,268],bl:3,act:f=>[T1(-.15,0,upo(f,{eyes:f<14?'happy':'smug',mouth:f<14?'laugh':'talk',mo:.2+tk(),brow:f<14?0:.3,px:3,py:5,sq:pop(f,0,14),tilt:.06*sin(f*.3),R:f<14?[8,78]:[70,96+wave(f,6)*5],Rf:1}),2.94,1,0)]});
 s(b,{set:'gubat',mv:1,at:[BIG+.35,-.2],w:[66,70],cy:3,yH:[336,334],bl:1.3,act:f=>[T1(-.1,0,upo(f,{eyes:'happy',mouth:'belat',tilt:.09*sin(f*.4),L:[-58,-14+sin(f*.7)*5],R:[58,-14-sin(f*.7)*5],Lf:1,Rf:1,sq:pop(f,0)}),2.94,1,0),L1(.95,.5,{pose:'upo',eyes:'lungkot',mouth:'small',py:-5,px:-2,tilt:-.08,ly:-4,brow:0,tail:sin(f/9)},0,.94)]})}
// 4 the lion has a phone too
{const a=q(4),b=q(4,'pabababain')-1,ph=(f,x,y)=>({a:[x,y],Pf:1,hold:(c,p)=>phoneS(c,p[0]-6,p[1]-14,-.22,1,1.35)});
 s(a,{set:'gubat',mv:1,at:[BIG+1.2,.4],w:[128,142],cy:1.75,yH:[258,256],bl:3,act:f=>{const u=st(f,2,12);return[L1(.02,0,{pose:'upo',eyes:f<8?'tuso':'galit',px:-4,py:2,mouth:'talk',mo:tk(),tilt:-.05+.03*sin(f/5),tail:sin(f/7),sq:pop(f,10),...ph(f,mix(20,-72,u),mix(170,58,u))})]},over:(c,f)=>{if(f>8&&f<22)starburst(c,250,760,.9*sin((f-8)/14*3.14),f)}});
 s(b,{set:'gubat',mv:1,at:[BIG+.35,-.2],w:[66,71],cy:3,yH:[336,334],bl:1.3,act:f=>[T1(-.1,0,upo(f,{eyes:f<16?'smug':'plain',mouth:f<16?'smug':'small',px:4,py:6,L:[-34,124],sq:pop(f,16),by:f<16?0:-4}),2.94,1,0),L1(.95,.5,{pose:'upo',eyes:'galit',px:-4,mouth:'talk',mo:tk(),tail:sin(f/7),...ph(f,-70,56)},0,.94)]})}
// 5 the same helpful voice
{const a=q(5),b=q(5,'malakas')-2,t='Madali lang. Alugin mo nang malakas ang puno.';
 s(a,{set:'gubat',at:[BIG+2,.4],w:[120,126],yH:[250,250],bl:9,act:f=>[],over:(c,f)=>telepono(c,f,{leon:1,r:.04,oras:'3:08',tanong:'Paano ko pabababain ang taong ’to?',sagot:t,n:f=>typ(f,2,t,1.1)})});
 s(b,{set:'gubat',mv:1,at:[BIG+1.2,.4],w:[196,236],cy:1.95,yH:[262,258],bl:5,act:f=>[L1(.1,0,{pose:'upo',eyes:'tuso',mouth:'ngisi',px:-1,py:-4,look:-3,tilt:-.07,by:f%14<7?-4:0,sq:pop(f,0)})]})}
// 6 shaken
{const a=q(6),b=q(6,'kanino')-1;
 const al=(f,o)=>{const k=sin(f*1.15);return{pose:'alog',H:[-10+k*8,-58],C:[34+k*6,18],a:[-92+k*10,-34],b:[-86+k*10,30],eyes:'tuso',mouth:'ngisi',tail:sin(f*.5),px:-3,py:-4,...o}};
 s(a,{set:'gubat',mv:1,at:[BIG+.35,-.2],w:[66,72],cy:3,yH:[336,334],bl:1.3,sh:f=>13,act:f=>{const k=sin(f*1.15+.6);return[L1(-.1,.45,al(f),0,.94),T1(.75+k*.05,0,{eyes:'wide',mouth:'scream',mo:.4+tk(),brow:-.5,tilt:k*.16,lean:k*.13,look:-2,L:[-68,-30],Le:[-62,40],R:[68,-32],Re:[62,40],Lf:1,Rf:1,fL:[-26+k*22,190],fR:[24+k*22,192],sweat:f/12},2.55,1,0)]},mid:(c,f)=>leaves(c,f)});
 s(b,{set:'gubat',mv:1,at:[BIG+.95,-.2],w:[176,206],cy:4.25,yH:[262,256],bl:4.5,sh:f=>7,act:f=>{const k=sin(f*1.15);return[T1(0,0,{eyes:'wide',mouth:'talk',mo:.3+tk(),brow:.75,by:3,tilt:k*.07,look:-3,px:-4,py:2,L:[-78,46],Le:[-50,100],Lf:1,R:[70,-40],Re:[62,40],Rf:1,sweat:f/12,top:fone(-82,30,-.2)},2.55,1,0)]},mid:(c,f)=>leaves(c,f+40,16)})}
// 7 the punch line; the branch gives way and the picture holds for the user's own clip
{const a=q(7),t='Sa may load po.';
 s(a,{set:'gubat',at:[BIG+1,0],w:[130,136],yH:[250,250],bl:9,act:f=>[],over:(c,f)=>telepono(c,f,{oras:'3:09',sig:1,bat:'#E0452F',tanong:'Kanino ka ba talaga kampi?!',sagot:t,n:f=>typ(f,3,t,.8)})});
 const b=BALI(),cr=12;// a look at the camera, the crack, the drop
 s(b,{set:'gubat',mv:1,at:[BIG+.35,-.2],w:[112,118],cy:3.9,yH:[270,268],bl:2.6,sh:f=>f>=cr&&f<cr+9?16*(1-(f-cr)/9):0,bali:f=>f>=cr,act:f=>{const d=Math.max(0,f-cr-6),y=2.94-d*d*.027;return[T1(-.1,0,upo(f,{eyes:f<cr?blink(f,'plain',4):'wide',px:0,py:f<cr?0:5,mouth:f<cr?'small':f<cr+6?'teeth':'scream',mo:.9,brow:f<cr?.0:-.5,look:0,ly:0,sq:pop(f,cr),sweat:f/20,...(d>0?{L:[-70,-40],Le:[-64,30],R:[70,-40],Re:[64,30],Lf:1,Rf:1,fL:[-40,176],fR:[42,180],kL:1,kR:-1}:{}),behind:f<cr?null:c=>{for(const[x,w,a]of[[-96,104,.16],[14,150,-.1]])at(c,x+w/2,132,a*Math.min(1,(f-cr)/5),_=>{shape(c,vg(c,-20,20,[0,'#A8683A'],[1,'#6B3C1C']),_=>{const L=-w/2,R=w/2;c.moveTo(L,-19);c.lineTo(R-6,-19);c.lineTo(R+8,-8);c.lineTo(R-6,1);c.lineTo(R+7,11);c.lineTo(R-5,19);c.lineTo(L,19);c.lineTo(L-9,9);c.lineTo(L+4,0);c.lineTo(L-8,-10);c.closePath()},5);for(const y of[-9,0,9])line(c,2.4,'#4A2812',_=>{c.moveTo(-w/2+12,y);c.lineTo(w/2-14,y+2)})})}}),y,1,0)]},mid:(c,f)=>{if(f>=cr)leaves(c,f*1.6+20,18)}})}
// 8 off they go again
{const a=q(8),b=q(8,'i-comment')-2;
 s(a,{set:'gubat',mv:1,atf:f=>[10-f*sp,.2],w:[63,67],cy:2.2,yH:[288,288],bl:1.5,sh:f=>3,act:f=>[L1(.26,.1,gallop(f,{eyes:'tuso',mouth:'ngisi'}),0,.94),T1(-1.34,.35,run(f,{eyes:'wide',mouth:'scream',mo:.6+.3*sin(f*.7),brow:-.45,L:[-66,-14+sin(f)*8],Le:[-60,62]}))],mid:(c,f)=>speed(c,f,.5),over:(c,f)=>{dust(c,f,330,1330);dust(c,f+9,800,1350)}});
 s(b,{set:'gubat',mv:1,at:[-20,.2],w:[74,80],cy:2.1,yH:[272,270],bl:1.6,act:f=>[L1(.72,0,{pose:'upo',eyes:f%30<15?'happy':'tuso',mouth:'ngisi',px:0,look:-2,tail:sin(f/6),a:[-62,126],Pf:1,pl:80,hold:(c,p)=>phoneS(c,p[0]-4,p[1]-14,-.1,1,1.3),sq:pop(f,0)},0,.95),T1(-1.05,.3,{eyes:blink(f,'plain',20,60),mouth:'laugh',mo:.3+tk()*.6,look:2,L:[-68,-6+wave(f,6)*8],Le:[-60,60],R:[54,86],Rf:1,sq:pop(f,0),top:fone(58,72,.12)})]})}
S.sort((x,y)=>x[0]-y[0]);export const SH=S.map(([a,o],i)=>({a,b:i+1<S.length?S[i+1][0]:TOT,...o,act:f=>{const k=ctx.set('gubat');for(const m of k.sanga)m.visible=!(o.bali&&o.bali(f));return o.act(f)}}));
SH.push({a:TOT,b:TOT+1,thumb:1,set:'gubat',at:[BIG+1,0],w:[80,80],yH:[300,300],bl:4});
export const THUMB={cast:[
 {x:330,y:430,s:4.5,r:-.05,d:c=>tao(c,{eyes:'wide',mouth:'scream',mo:.9,brow:-.5,px:5,py:4,look:5,L:[-54,-46],Le:[-66,30],R:[60,-40],Re:[64,40],Lf:1,Rf:1})},
 {x:640,y:700,s:3.9,d:c=>leon(c,{pose:'upo',H:[14,70],C:[70,168],B:[150,190],eyes:'tuso',mouth:'ngisi',px:-3,py:-3,a:[-84,132],Pf:1,pl:96,hold:(c,p)=>phoneS(c,p[0]-4,p[1]-24,-.16,1,1.9)})}],lines:[['MAY CHATGPT',1560],['ANG LEON?!',1755,'#FFD023']]};
