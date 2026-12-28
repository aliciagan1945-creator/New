// Shared helpers for episode.js: easing, blinking, pops, keyframes and drawn overlays (px on a 1080x1920 canvas).
import{line,ell,shape,lg,vg,P,K,flower,rad}from'./cast.js';import{sara,at,bloom}from'./props.js';
export const F=913,W=1080,H=1920,k=W/324,TAU=6.2832,sin=Math.sin,cos=Math.cos,abs=Math.abs,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,es=t=>{t=cl(t);return t*t*(3-2*t)};
// ctx is filled by main.js: set(name) builds/returns a 3D set, yS(y) = screen y of world height y, env = voice loudness 0..1 per frame, f = current frame
export const ctx={set:null,yS:_=>0,env:[],f:0};
// loudness of the voice right now: use as mouth opening (mo) with mouth:'talk'
export const tk=()=>ctx.env[ctx.f]||0;
// pop = 4-frame squash/stretch when an expression changes; blink = swap eyes for 'shut' at given frames; wave = sine
export const pop=(f,...t)=>{for(const a of t){const d=f-a;if(d>=0&&d<4)return[.92,1.05,1.025,1.01][d]}return 1},blink=(f,e,...t)=>t.some(a=>f>=a&&f<a+3)?'shut':e,wave=(f,s=9)=>sin(f/s*Math.PI);
// smooth keyframes (Catmull-Rom in time)
export const key=(K,t)=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=cl((t-a[0])/h),p=K[i-1]||a,n=K[i+2]||b;return a.slice(1).map((y,j)=>{const m0=(b[j+1]-p[j+1])/((b[0]-p[0])||1)*h,m1=(n[j+1]-a[j+1])/((n[0]-a[0])||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*y+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[j+1]+(u3-u2)*m1})};
/* poses with the closed umbrella */
export const yakap=(f,o={})=>({L:[26,86],R:[-14,100],Lf:1,Rf:1,front:c=>sara(c,-6,62,-.42,1,{wet:f/26}),wet:f/34,...o});
export const hawak=(x=-50,y=106,r=.05,q={})=>({L:[x,y],Lf:1,front:c=>sara(c,x,y,r,1,q)});
/* drawn overlays (px) */
export const leaf2=(c,x,y,r,s,col)=>at(c,x,y,r,_=>{shape(c,col,_=>{c.moveTo(-22,0);c.quadraticCurveTo(0,-17,24,0);c.quadraticCurveTo(0,15,-22,0)},4);line(c,2.4,'rgba(10,20,10,.6)',_=>{c.moveTo(-16,0);c.lineTo(18,0)})},s);
export const debris=(c,f,n=9,sp=1)=>{for(let i=0;i<n;i++){const u=((f*(.026+i%4*.006)*sp+i*.37)%1.3)-.15,x=u*W*1.1-40,y=180+(i*317)%1250+sin(f/7+i)*70+u*160;leaf2(c,x,y,f*.21+i,1.1+i%3*.5,['#4E9A3C','#8FB34A','#C9813A'][i%3])}};
export const batya=(c,x,y,r,s)=>at(c,x,y,r,_=>{shape(c,vg(c,-30,40,[0,'#5FB0E8'],[1,'#1F5C9C']),_=>{c.moveTo(-70,-20);c.lineTo(-52,34);c.quadraticCurveTo(0,50,52,34);c.lineTo(70,-20)},7);shape(c,'#174472',_=>c.ellipse(0,-20,71,20,0,0,TAU),7);line(c,5,'rgba(255,255,255,.6)',_=>{c.moveTo(-50,-2);c.lineTo(-42,24)})},s);
export const flare=(c,a,x=860,y=210)=>{const g=rad(c,x,y,10,1500,[0,`rgba(255,250,220,${.95*a})`],[.08,`rgba(255,240,180,${.7*a})`],[.3,`rgba(255,226,150,${.26*a})`],[1,'rgba(255,226,150,0)']);c.fillStyle=g;c.fillRect(0,0,W,H);c.save();c.translate(x,y);for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle=lg(c,60,900,[0,`rgba(255,246,205,${.3*a})`],[1,'rgba(255,246,205,0)']);P(c,_=>{c.moveTo(60,-12);c.lineTo(900,-60-i%3*20);c.lineTo(900,60+i%3*20);c.lineTo(60,12)});c.fill()}c.restore()};
export const bokeh=(c,f)=>{for(let i=0;i<22;i++){const x=(i*271+f*(1+i%3)*.8)%W,y=(i*433-f*1.2+4000)%1500,r=18+i%5*13;ell(c,x,y,r,r,`rgba(${['255,226,150','160,215,255','255,190,215'][i%3]},${.16+.1*sin(f/8+i)})`)}};
export const pata=(c,f)=>{for(let i=0;i<10;i++){const q=((f*.035+i*.1)%1),y=1180-q*900,x=540+sin(i*2.4+f*.03)*(120+i*32)+(i%2?1:-1)*q*170;c.globalAlpha=Math.min(1,q*6,(1-q)*4);bloom(c,x,y,34+i%3*9,['#FFF6F0','#F59AB4','#B99AE8'][i%3],f*.05+i);c.globalAlpha=1}for(let i=0;i<4;i++){const q=(f*.03+i*.25)%1;c.globalAlpha=.7*sin(q*3.14);line(c,9,'#fff',_=>{const x=330+i*140,y=1150-q*520;c.moveTo(x,y);c.bezierCurveTo(x+60,y-50,x-60,y-110,x,y-160)});c.globalAlpha=1}};
