// The old boatman, his cabin and his table, in pieces that any scene can use. Coordinates are 360x640 units.
#pragma once
#include "paint.hpp"
const C LINE=hex(0x5e3a2a), LIT=hex(0xf8c79d), MID=hex(0xd29068), DARK=hex(0x693b28), KNIT=hex(0x5a6660), KNITL=hex(0x8b968c), KNITD=hex(0x2a3132), LAMP=hex(0xffcf8a), COOL=hex(0x9fb6d6);
Paint flat(C c){return[c](float,float){return c;};}
Mask fade(Mask m,const std::function<float(float,float)>&w){for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)m.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]*=w((x+OX)/S,(y+OY)/S);return m;}
Paint skin(float x0,float x1){return[=](float x,float y){return mix(MID,LIT,ss(x0,x1,x)*(.92f+.08f*fbm(x*.3f,y*.3f)));};}   // light comes from the lamp at right
void finger(vector<K> k,bool nailTip,float fadeLen=11){                       // k[0] is the root, melts into the hand
  Mask m=tube(k);P a{k[0].x,k[0].y};auto w=[=](float x,float y){return fadeLen<=0?1.f:ss(k[0].r*.9f,k[0].r*.9f+fadeLen,hypotf(x-a.x,y-a.y));};
  Mask f=m;for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)f.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]*=w((x+OX)/S,(y+OY)/S);
  put(blur(f,1.8f),hex(0x25140e),.5f,nullptr,-.6f,2.4f);
  put(f,skin(a.x-30,a.x+45));inner(f,.8f,-2.f,2.2f,DARK,.62f);inner(f,0,2.2f,1.8f,hex(0xf4cba9),.35f);
  int n=k.size();K t=k[n-1],q=k[n-2];float an=atan2f(t.y-q.y,t.x-q.x);
  for(int j=1;j<n-1;j++)for(int s=-1;s<=1;s++){float px=k[j].x+s*1.5f,py=k[j].y,r=k[j].r*.55f;put(blur(line({{px+sinf(an)*r,py-cosf(an)*r},{px+.7f,py},{px-sinf(an)*r,py+cosf(an)*r}},.45f),.25f),DARK,.55f,&f);}
  edge(m,LINE,.85f,2.0f,w);
  if(nailTip){float nx=t.x+cosf(an)*t.r*.12f,ny=t.y+sinf(an)*t.r*.12f-.5f;Mask nl=ell(nx,ny,t.r*.78f,t.r*.58f,an);put(nl,[=](float x,float){return mix(hex(0xd99b82),hex(0xf6d3c0),ss(nx-3,nx+4,x));});put(blur(ell(nx+1,ny-1,t.r*.35f,t.r*.14f,an),.4f),hex(0xfff0e4),.8f,&nl);edge(nl,hex(0x8a5540),.6f,1.2f);}
}
void knit(const Mask&m,float ang,float x0,float y0,float x1,float y1){        // rib lines of the cardigan
  vector<Hair> h;float dx=cosf(ang),dy=sinf(ang);for(float u=-260;u<260;u+=3.4f){vector<P> p;for(float v=-240;v<=240;v+=24){float x=180+u*-dy+v*dx,y=440+u*dx+v*dy;p.push_back({x+2.2f*noise(x*.05f,y*.05f),y});}h.push_back({p,1.2f,KNITD,.20f});}
  strands(h,&m,.55f);(void)x0;(void)y0;(void)x1;(void)y1;
}
void cloth(const Mask&m,float lx0,float lx1,float ang){put(m,[=](float x,float y){return mix(mix(KNITD,KNIT,.55f),mix(KNIT,KNITL,.45f),ss(lx0,lx1,x)*(.8f+.2f*fbm(x*.08f,y*.08f)));});knit(m,ang,0,0,0,0);inner(m,-3,-4,9,hex(0x14191b),.75f);inner(m,4,2,4,hex(0x7f94a8),.22f);}
const float TY=478; Mask tb;                                       // table edge, table area
struct Man{float dens=1,wide=1;bool calm=false,tall=false;};             // dens, wide: more and thinner hair for close-ups. calm: worry gone, small smile. tall: no table in front of him
void cabin(){
  // ===== cabin wall: boards, lit from the lamp =====
  Mask all=shape([](cairo_t*c){cairo_paint(c);});
  put(all,[](float x,float y){float d=hypotf(x-318,(y-250)*.8f);return mix(hex(0x957147),hex(0x4a3929),ss(10,290,d));});
  put(blur(rrect(212,338,190,150,1),3),hex(0x241910),.55f);put(blur(rrect(212,334,190,7,1),1),hex(0xa77a49),.5f);   // one low cupboard, out of focus
  put(blur(rrect(108,-20,9,520,1),3),hex(0x20150d),.5f);
  // round porthole-style window with rain, cool light
  {float cx=62,cy=262,R=54;Mask fr=ell(cx,cy,R+9,R+9),gl=ell(cx,cy,R,R);put(blur(fr,5),hex(0x0a0604),.7f,nullptr,2,5);
   put(fr,[](float x,float y){return mix(hex(0x7d5a30),hex(0x3b2817),ss(30,120,y-190+(62-x)*.5f));});inner(fr,-3,3,3,hex(0xe2b273),.4f);inner(fr,3,-3,3,hex(0x150c06),.6f);
   put(gl,[=](float x,float y){C c=mix(hex(0x54688a),hex(0x141c2a),ss(200,312,y));return mix(c,hex(0x8ea6c8),.55f*ss(52,0,hypotf(x-46,y-232)));});
   put(blur(poly({{0,290},{30,281},{52,286},{84,276},{130,288},{130,330},{0,330}}),1.6f),hex(0x0d141e),.85f,&gl);
   Mask bar=line({{cx,cy-R},{cx,cy+R}},5);put(bar,flat(hex(0x4a321c)));inner(bar,1.5f,0,1.5f,hex(0x8fa4c2),.35f);edge(gl,hex(0x160d07),.85f,3);}
  blurImage(2.6f);                                                         // the room is a little out of focus
  // lamp: brass storm lantern
  {glow(blur(ell(318,232,34,40),30),hex(0xffb45e),.62f);glow(blur(ell(318,232,14,20),11),hex(0xffd9a0),.8f);
   put(blur(line({{318,-4},{318,176}},1.6f),.4f),hex(0x1a110a),.9f);
   Mask hd=line({{300,214},{303,186},{318,176},{333,186},{336,214}},2);put(hd,flat(hex(0x4a3118)));
   Mask g=blob({{302,216},{299,234},{305,254},{318,258},{331,254},{337,234},{334,216},{318,212}});put(g,[](float x,float y){return mix(hex(0xfff3d6),hex(0xe39a48),ss(4,30,hypotf(x-318,(y-238)*.8f)));});
   Mask fl=blob({{318,222},{323,236},{321,246},{315,246},{313,236}});put(blur(fl,1),hex(0xffffff),.95f);
   Mask tp=blob({{298,214},{306,204},{318,200},{330,204},{338,214},{318,219}}),bt=rrect(299,254,38,13,3);for(auto*m:{&tp,&bt}){put(*m,flat(hex(0x5b3e1e)));inner(*m,0,4,3,hex(0xe0a75a),.5f);inner(*m,0,-4,3,hex(0x180f07),.75f);edge(*m,hex(0x22150b),.7f,1.8f);}
   edge(g,hex(0x8a5a28),.6f,1.6f);blurImage(1.1f);}
}
void table(){
  // ===== table =====
  tb=rrect(-700,TY,1800,200,.1f);
  put(tb,[](float x,float y){float t=(y-478)/162,u=(x-180)/(1+t*.9f);C c=mix(hex(0x553b27),hex(0x35251a),ss(0,1,t));c=mul(c,.90f+.18f*fbm(u*.10f,y*.012f));return mix(c,hex(0xa8783f),.30f*ss(120,0,hypotf(x-312,(y-496)*1.5f)));});
  for(int i=-9;i<=9;i++){float u=i*74+20;put(blur(line({{180+u,TY},{180+u*1.9f,640}},.9f),.5f),hex(0x120a05),.45f,&tb);}
  put(blur(rrect(-700,TY,1800,1.6f,.3f),.4f),hex(0xc0935c),.35f);
}
void body(Man o={}){
  // ===== body =====
  Mask torso=blob({{146,372},{118,388},{88,402},{74,440},{76,500},{180,512},{290,500},{294,440},{280,404},{250,388},{218,372},{182,382}});
  Mask above=o.tall?rrect(-20,-20,420,900,.1f):rrect(-20,-20,420,498.6f,.1f);if(o.tall)torso=blob({{146,372},{118,388},{88,402},{76,440},{78,560},{84,700},{180,712},{280,700},{288,560},{290,440},{280,404},{250,388},{218,372},{182,382}});torso=both(torso,above);
  put(blur(torso,7),hex(0x080504),.6f,nullptr,-6,4);cloth(torso,80,270,1.45f);
  put(blur(taper({{104,410},{100,440},{106,476}},9),4),hex(0x12181a),.6f,&torso);put(blur(taper({{262,408},{262,440},{254,476}},9),4),hex(0x12181a),.55f,&torso);
  edge(torso,hex(0x2a2a26),.4f,1.7f);
  // cream undershirt in the opening, then neck, then shawl collar
  Mask shirt=blob({{150,376},{160,420},{178,482},{190,482},{206,420},{216,376},{182,368}});shirt=both(shirt,above);
  put(shirt,[](float x,float y){return mix(hex(0xb09a7c),hex(0xf3dfbd),ss(155,205,x)*(1-.35f*ss(400,480,y)));});
  put(blur(taper({{170,400},{176,440},{178,478}},4),2),hex(0x5e4a36),.6f,&shirt);put(blur(taper({{200,396},{194,430},{190,470}},4),2),hex(0x6a543e),.5f,&shirt);put(line({{183.5f,398},{184,480}},.8f),hex(0x6f5a44),.8f,&shirt);
  for(float y:{406.f,424.f}){Mask b=ell(187.5f,y,2,2);put(b,flat(hex(0x6a4a30)));put(ell(188.2f,y-.6f,.6f,.6f),hex(0xf0d6b0),.8f);edge(b,hex(0x3a271a),.6f,1);}
  Mask neck=blob({{154,334},{154,366},{160,388},{182,398},{206,388},{212,366},{212,334}});put(neck,skin(150,225));put(blur(blob({{140,330},{150,364},{182,384},{214,364},{226,330}}),5),hex(0x4b2a1d),.85f,&neck);inner(neck,3,-1,6,DARK,.7f);edge(neck,LINE,.6f,2);
  Mask cl1=blob({{150,360},{138,374},{138,400},{152,440},{170,484},{182,484},{172,440},{162,404},{158,376}}),cl2=blob({{214,360},{227,374},{228,400},{214,440},{198,484},{186,484},{196,440},{204,404},{207,376}});
  for(auto*m:{&cl1,&cl2}){Mask k=both(*m,above);put(blur(k,3),hex(0x100c0a),.6f,nullptr,m==&cl1?3:-3,2);cloth(k,120,250,m==&cl1?1.2f:1.95f);inner(k,-2,2,3,hex(0x9aa79a),.28f);edge(k,hex(0x262a28),.5f,1.7f);}
}
void head(Man o={}){
  // ===== head: tilted, turned a little to the lamp =====
  turn={182,372,.085f,0};
  for(int s=-1;s<=1;s+=2){Mask e=blob({{182+s*46.f,270},{182+s*54.f,268},{182+s*57.f,280},{182+s*53.f,298},{182+s*46.f,304}});put(e,flat(s<0?mix(MID,DARK,.35f):LIT));inner(e,s*-1.f,-2,3,DARK,.55f);put(blur(taper({{182+s*50.f,274},{182+s*53.f,282},{182+s*49.f,296}},2.6f),.8f),DARK,.7f,&e);edge(e,LINE,.8f,2);}
  Mask face=blob({{182,218},{208,223},{226,240},{231,268},{229,298},{221,326},{205,350},{182,360},{159,350},{143,326},{135,298},{133,268},{138,240},{156,223}});
  put(blur(face,5),hex(0x160b07),.6f,nullptr,-2,7);put(face,skin(128,216));
  inner(face,9,0,15,hex(0x4e2a1d),1);put(blur(blob({{120,250},{146,262},{150,300},{148,340},{120,350}}),9),hex(0x4e2a1d),.62f,&face);inner(face,2,0,3,hex(0x8fa0b8),.30f);
  // planes of the face
  turn.dx=3.5f;
  auto sh=[&](vector<P> p,float w,float b,C c,float a){put(blur(taper(p,w),b),c,a,&face);};
  sh({{146,272},{160,267},{174,273}},13,4,DARK,.5f);sh({{190,273},{204,267},{218,272}},12,4,DARK,.42f);   // eye sockets
  sh({{173,270},{170,290},{168,306}},7,3,DARK,.42f);sh({{182,262},{184,286},{185,302}},6,2.2f,hex(0xf6d0ad),.6f);sh({{192,280},{193,296},{195,306}},4,2,DARK,.22f);
  put(blur(ell(209,300,12,9),4.5f),hex(0xe08d6c),.42f,&face);put(blur(ell(152,302,10,9),4.5f),hex(0xa8573f),.38f,&face);put(blur(ell(211,293,8,4),2.4f),hex(0xffdcbc),.5f,&face);
  put(blur(ell(198,240,20,9),6),hex(0xffdfbb),.5f,&face);
  // worry lines: uneven, higher over the raised brow
  put(blur(taper({{160,250},{170,247},{180,249},{192,245},{207,244}},1.4f),.4f),hex(0x8c5a42),.6f,&face);put(blur(taper({{168,256.5f},{178,255},{188,255},{201,251}},1.2f),.4f),hex(0x8c5a42),.5f,&face);
  if(!o.calm)put(taper({{178.5f,262},{179.5f,268},{177.5f,275}},1.3f),hex(0x80492f),.7f,&face);if(!o.calm)put(taper({{187,261},{186.4f,267},{188.4f,273}},1.2f),hex(0x80492f),.6f,&face);
  sh({{170,309},{160,316},{154,328}},2.6f,.9f,hex(0x7a4633),.6f);sh({{195,309},{205,316},{211,328}},2.2f,.9f,hex(0x8c563f),.6f);
  // nose
  {Mask n=blob({{183,298},{190,303},{195,309},{190,315},{183,317},{175,315},{170,309},{176,303}});put(blur(n,1.6f),hex(0xd4906d),.8f,&face);inner(n,1.5f,-3,2.4f,DARK,.55f);put(blur(ell(186,306,4,2.8f),1.2f),hex(0xffe3c8),.75f,&face);
   for(int s=-1;s<=1;s+=2){put(blur(ell(183+s*6.f,314.4f,2.5f,1.3f,-s*.3f),.4f),hex(0x35180f),.9f);put(blur(taper({{183+s*10.f,303},{183+s*13.f,309},{183+s*10.f,315}},1.6f),.4f),hex(0x7a4430),.7f,&face);}}
  // closed eyes: the shadow-side one is squeezed tighter
  for(int s=-1;s<=1;s+=2){float x=182+s*21,q=s<0&&!o.calm?.55f:1,y0=s<0&&!o.calm?284.5f:283;Mask lid=blob({{x-12,y0},{x-5,y0-7*q},{x+5,y0-7*q},{x+12,y0},{x+5,y0+3},{x-5,y0+3}});put(blur(lid,1),flat(s<0?hex(0x8f5a42):hex(0xe6ac8b)));if(s>0)put(blur(ell(x+2,280,6,2.2f),1.3f),hex(0xffdcbc),.7f);
   put(blur(taper({{x-12,y0-4*q},{x-4,y0-9*q},{x+5,y0-9*q},{x+12,y0-4*q}},1.2f),.4f),hex(0x74412d),.7f);
   put(taper({{x-12,y0+(s>0?1.6f:.2f)},{x-4,y0+3.4f},{x+5,y0+3.2f},{x+12,y0+(s>0?.2f:1.6f)}},2.2f,.35f),hex(0x4a241a),.92f);
   put(blur(taper({{x-9,y0+8},{x,y0+10.5f},{x+9,y0+8}},1.6f),.8f),hex(0x8a5038),.45f);
   for(int i=-1;i<=1;i++)put(blur(taper({{x+s*14,y0+1.5f+i*2.f},{x+s*18,y0+1.5f+i*3.4f},{x+s*21,y0+1+i*5.f}},.9f),.3f),hex(0x74412d),s<0?.65f:.4f,&face);
   // brows: pulled together, inner ends up on the lit side, pressed down on the other
   vector<Hair> b;for(int i=0;i<85*o.dens;i++){float t=rnd(),a=x-s*13+s*28*t,y=s>0||o.calm?264-(o.calm?0:3.5f)*(1-t)-6*sinf(2.4f*t)*.6f+5*t*t:270.5f-5*t*(1.4f-t)*1.6f;y+=rnd(-2.1f,2.1f);b.push_back({{{a,y},{a+s*3,y-1.2f},{a+s*6.5f,y-.2f+rnd(-.8f,.8f)}},o.wide*rnd(.9f,1.5f),mix(hex(0x6a6057),hex(0xc9bfb0),rnd()*(s<0?.4f:1)),.6f});}strands(b,nullptr,.3f*o.wide);}
  turn.dx=0;edge(face,LINE,.6f,2);
  // beard and moustache
  turn.dx=1.5f;
  {Mask bd=blob({{134,284},{140,302},{150,314},{163,318},{172,320},{183,321.5f},{194,320},{203,318},{215,314},{225,302},{231,284},{234,304},{230,332},{216,358},{198,376},{182,382},{166,376},{148,358},{135,332},{131,304}});
   put(blur(bd,4),hex(0x120a07),.55f,nullptr,-1,7);Mask bs=blur(bd,1.1f);put(bs,[](float x,float y){return mix(hex(0x3f3a37),hex(0x988d7f),ss(136,218,x)*(1-.35f*ss(345,384,y)));});
   vector<Hair> h;vector<Hair> f;for(int i=0;i<900*o.dens;i++){float x=rnd(130,234),y=rnd(284,376),d=(x-182)/52,l=rnd(7,17);float ang=1.57f-d*.75f+rnd(-.25f,.25f);if(y>318&&y<332&&fabsf(x-182)<16)continue;float cu=rnd(-2.2f,2.2f);float g=rnd()*ss(125,215,x);
     h.push_back({{{x,y},{x+cosf(ang)*l*.5f+cu,y+sinf(ang)*l*.5f},{x+cosf(ang)*l,y+sinf(ang)*l}},o.wide*(i%3?rnd(1.6f,3.2f):rnd(.45f,.8f)),mix(hex(0x38322e),hex(0xfff3e0),g*.95f+.04f),i%3?.52f:.42f});if(i%3==0){f.push_back(h.back());h.pop_back();}}
   Mask cp=blur(blob({{132,282},{140,301},{150,313},{163,317},{183,320},{203,317},{215,313},{226,301},{233,282},{238,304},{233,335},{219,362},{200,381},{182,388},{164,381},{145,362},{131,335},{127,304}}),.8f);strands(h,&cp,.27f*o.wide);strands(f,&cp);
   put(blur(blob({{170,319},{183,317},{196,319},{199,332},{183,335},{167,332}}),1.4f),skin(140,205),.9f);
   Mask mo=blob({{168,335},{176,331.5f},{182,333},{189,331},{198,334},{190,340},{182,341.5f},{174,340.5f}});put(blur(mo,.9f),[](float x,float){return mix(hex(0x7d4335),hex(0xcf8a72),ss(170,198,x));});put(blur(ell(187,337.6f,5.5f,1.4f),.8f),hex(0xf0b8a0),.55f);put(o.calm?taper({{162,331.5f},{170,335},{182,336.2f},{194,334.6f},{204,330}},1.75f,.35f):taper({{165,338},{172,334.8f},{182,334.4f},{191,333},{200,335.5f}},1.75f,.35f),hex(0x4c241c),.88f);   // corners down, one lower
   vector<Hair> u;for(int i=0;i<210*o.dens;i++){int s=rng()&1?1:-1;float t=rnd(),x=182+s*(2+t*20),y=319+t*4+rnd(-2,4);float l=rnd(8,15);u.push_back({{{x,y},{x+s*l*.55f,y+l*.32f},{x+s*l*.85f,y+l*.8f}},o.wide*rnd(.9f,2),mix(hex(0x6b635a),hex(0xe6dccc),rnd()*(s<0?.4f:1)),.5f});}strands(u,nullptr,.45f*o.wide);turn.dx=0;}
  // hair: silver, swept back
  {Mask hr=blob({{134,276},{128,256},{128,230},{140,206},{162,192},{188,189},{212,196},{230,213},{238,236},{235,260},{231,276},{227,254},{218,238},{202,231},{184,234},{166,230},{148,238},{139,254}});
   put(blur(both(blur(hr,.1f),face),3.5f),hex(0x5a3423),.6f,&face,0,4);put(blur(hr,.8f),[](float x,float y){return mix(mix(hex(0x37322f),hex(0x978c7e),ss(134,226,x)),hex(0x24201e),.7f*ss(222,190,y)*.6f);});
   vector<Hair> h;vector<Hair> fn;for(int i=0;i<1900*o.dens;i++){float x=rnd(124,242),y=rnd(186,280);P tp=turn.at(x,y);if(hr.at(tp.x*S-OX,tp.y*S-OY)<.5f)continue;float dx=(x-183)*.62f,dy=y-306,q=hypotf(dx,dy),wv=3.2f*sinf(x*.16f+y*.07f);dx/=q;dy/=q;float l=rnd(9,22)*(1-.45f*ss(255,280,y));
     float cl_=.5f+.5f*sinf(atan2f(dy,dx)*34+noise(x*.1f,y*.1f)*4),g=(.25f+.75f*rnd())*(.3f+.7f*cl_)*(.28f+.72f*ss(128,214,x))*(1-.4f*ss(200,188,y));
     h.push_back({{{x-dx*l*.5f,y-dy*l*.5f},{x+wv*.35f,y},{x+dx*l*.5f+wv*.5f,y+dy*l*.5f}},o.wide*(i%3?rnd(1.6f,3.4f):rnd(.45f,.8f)),mix(hex(0x2c2723),hex(0xfff3e0),cl(g*1.15f)),i%3?.52f:.45f});if(i%3==0){fn.push_back(h.back());h.pop_back();}}
   Mask cp=blur(hr,1.1f);strands(h,&cp,.27f*o.wide);strands(fn,&cp);
   vector<Hair> f;for(int i=0;i<16;i++){float a=rnd(3.3f,6.1f);float x=183+53*cosf(a),y=248+57*sinf(a),d=rnd(5,12);f.push_back({{{x,y},{x+cosf(a+.5f)*d*.6f,y+sinf(a+.5f)*d*.5f},{x+cosf(a+1)*d,y+sinf(a+1)*d*.7f}},.55f,mix(hex(0x5a524b),hex(0xe0c49a),ss(170,235,x)),.5f});}strands(f,nullptr);
   for(int s=-1;s<=1;s+=2)put(blur(taper({{183+s*49.f,240},{183+s*48.f,258},{183+s*50.f,276}},5),2.4f),hex(0x5a3a2a),.35f,&face);
   inner(hr,-4,5,4,hex(0xffd9a0),.22f);inner(hr,3,1,2,hex(0x8fa8cc),.16f);}
  turn=Turn();
}
void armChest(){
  // ===== arm at left: hand on chest =====
  {Mask a=fade(tube({{106,408,20},{84,440,24},{74,478,23},{92,484,21},{116,456,17},{127,442,14.5f}}),[](float x,float y){return ss(9,36,hypotf(x-108,y-398));});put(blur(a,5),hex(0x050403),.65f,nullptr,3,6);cloth(a,50,150,.9f);
   put(blur(taper({{98,440},{100,460},{88,472}},7),3),hex(0x0e1315),.75f,&a);put(blur(taper({{70,452},{84,462},{98,460}},4),2),hex(0x0e1315),.6f,&a);edge(a,hex(0x262a28),.45f,1.7f,[](float x,float y){return ss(24,44,hypotf(x-108,y-398));});
   Mask cf=poly({{105,440},{119,427},{144,452},{130,467},{126,470}});cloth(cf,95,150,-.75f);inner(cf,-2,3,3,hex(0x8d9a90),.25f);edge(cf,hex(0x262a28),.5f,1.7f);
   Mask hand=blob({{126,428},{136,415},{150,406},{162,403.5f},{168,406},{169.5f,413},{171,421},{170,429},{167,436},{158,442},{146,447},{136,450},{128,444}});
   auto fg=[&](vector<K> k){finger(k,true,0);};fg({{150,416,7.4f},{157,403,6.5f},{164,394,5.7f},{170,388,5}});
   fg({{158,433,5.4f},{176,438,5},{190,440,4.4f},{197,440.5f,3.9f}});fg({{160,426,6},{181,428.5f,5.4f},{200,430,4.7f},{209,430.5f,4.3f}});fg({{160,418,6.2f},{182,417,5.6f},{203,417,4.9f},{212,417.5f,4.5f}});fg({{158,410,6.2f},{178,406,5.6f},{197,403.5f,4.9f},{205,404,4.5f}});
   put(blur(hand,2.5f),hex(0x120a07),.45f,nullptr,1,3);put(hand,skin(120,172));inner(hand,3,-4,6,DARK,.65f);edge(hand,LINE,.8f,2);
   for(int i=0;i<4;i++){put(blur(ell(163.5f+(i==1||i==2)*1.5f,409.5f+i*8,3,2.6f),1.3f),hex(0xffdfc2),.6f,&hand);put(blur(taper({{140+i*1.f,429+i*4.f},{150,419+i*6.f},{159,412+i*7.5f}},2.2f),1.2f),DARK,.22f,&hand);}
   vector<Hair> h;for(int i=0;i<14;i++){float x=rnd(132,158),y=rnd(414,440);h.push_back({{{x,y},{x+1.8f,y+.8f},{x+3.4f,y+2.3f}},.5f,hex(0x7a4f3c),.5f});}strands(h,&hand);
   Mask r=shape([](cairo_t*c){cairo_move_to(c,181,412);cairo_curve_to(c,183,415,183,419,181.5,422.5);cairo_set_line_width(c,2.4);cairo_stroke(c);});put(r,flat(hex(0xc9a055)));put(line({{182.3f,414},{182.7f,417}},.8f),hex(0xfff0c8),.9f);edge(r,hex(0x5a3a1c),.6f,1.1f);}
}
void tableThings(){
  // ===== table things =====
  auto touch=[&](float x,float y,float rx,float ry){put(blur(ell(x-4,y+1,rx,ry),3),hex(0x050302),.8f,&tb);};
  // sand timer
  {touch(150,540,27,7);
   Mask gls=blob({{137,483},{135,497},{144,508},{147.5f,512},{144,516},{135,527},{137,537},{163,537},{165,527},{156,516},{152.5f,512},{156,508},{165,497},{163,483}});
   put(gls,hex(0x9fb0b4),.26f);Mask s1=both(gls,poly({{130,497},{172,496},{172,512},{130,512}})),s2=both(gls,blob({{134,540},{140,530},{150,521},{160,530},{167,540}}));for(auto*m:{&s1,&s2}){put(*m,[](float x,float){return mix(hex(0xa9713a),hex(0xedc07c),ss(136,160,x));});edge(*m,hex(0x7c4f28),.4f,1.2f);}
   put(line({{150,510},{150,523}},.9f),hex(0xedc07c));put(blur(taper({{160.5f,486},{161.5f,497},{155,506}},1.8f),.35f),hex(0xfffaf0),.9f);put(blur(taper({{139,519},{137.5f,527},{139,534}},1.4f),.35f),hex(0xc4d6ee),.7f);edge(gls,hex(0xd8d2c0),.55f,1.3f);
   for(float x:{134.f,166.f}){Mask p=rrect(x-1.6f,481,3.2f,58,1);put(p,flat(hex(0x6b4322)));inner(p,-1,0,1,hex(0xe0a968),.55f);edge(p,hex(0x22130a),.55f,1.3f);}
   for(float y:{478.f,537.f}){Mask d=rrect(129,y,42,7.5f,3);put(d,[](float x,float){return mix(hex(0x4a2c16),hex(0x9b6836),ss(130,168,x));});inner(d,0,3,2,hex(0xf0c07c),.4f);inner(d,0,-3,2.4f,hex(0x1c0e06),.6f);edge(d,hex(0x22130a),.75f,1.8f);}reflect(rrect(129,478,42,66.5f,3),544.5f,.66f,46,tb);}
  // saucer with lemon and ginger
  {touch(66,560,56,13);Mask p=ell(66,551,54,15.5f);put(p,[](float x,float){return mix(hex(0x8d877e),hex(0xeee4d2),ss(10,100,x));});inner(p,0,-3,3,hex(0x2c2621),.6f);Mask q=ell(66,549.5f,39,10);put(q,[](float x,float){return mix(hex(0x7c766e),hex(0xd8cdb9),ss(24,104,x));});edge(q,hex(0x3b342d),.55f,1.6f);edge(p,hex(0x2a2019),.75f,2);reflect(p,563,.60f,24,tb);
   Mask g=blob({{84,546},{90,538},{98,541},{104,535},{109,540},{105,548},{96,551},{88,552}});put(blur(g,2),hex(0x1a120c),.6f,nullptr,-2,3);put(g,flat(hex(0xa9804f)));inner(g,2,-3,3,hex(0x4a2f18),.7f);edge(g,hex(0x4a2e1a),.8f,1.8f);for(float x:{90.f,96.f,102.f})put(blur(taper({{x,540},{x+1.5f,544},{x+.5f,549}},.9f),.25f),hex(0x5e3d22),.7f,&g);
   for(int i=0;i<3;i++){float x=36+i*16,y=544-i*1.5f,rx=13,ry=9.5f;Mask sl=ell(x-1,y+2.4f,rx,ry),fc=ell(x,y,rx,ry),in=ell(x,y,rx*.8f,ry*.8f);put(blur(sl,2),hex(0x14100a),.6f,nullptr,-2,3);put(sl,flat(hex(0x9a6a1e)));put(fc,flat(hex(0xd9a63c)));edge(sl,hex(0x4a3014),.7f,1.7f);put(in,flat(hex(0xe9d69a)));
     for(int k=0;k<8;k++){float a=k*.785f+.2f+i;Mask w=shape([=](cairo_t*c){cairo_translate(c,x,y);cairo_scale(c,rx*.74f,ry*.74f);cairo_move_to(c,.12*cos(a+.39),.12*sin(a+.39));cairo_arc(c,0,0,1,a+.07,a+.71);cairo_close_path(c);cairo_fill(c);});put(w,flat(hex(0xe3b445)));inner(w,.5f,.5f,1,hex(0xf8e08a),.5f);}inner(fc,2,-1,4,hex(0x5c3a12),.45f);put(blur(ell(x+4,y-3,3,1.2f,.2f),.7f),hex(0xfffbe4),.65f);}}
}
void armMug(){
  auto touch=[&](float x,float y,float rx,float ry){put(blur(ell(x-4,y+1,rx,ry),3),hex(0x050302),.8f,&tb);};
  // ===== mug and the arm at right =====
  {touch(244,538,34,8);
   Mask a=fade(tube({{258,408,20},{286,438,24},{314,474,24},{324,500,22},{306,512,18},{293,514,16}}),[](float x,float y){return ss(9,36,hypotf(x-256,y-398));});put(blur(a,5),hex(0x050302),.7f,nullptr,-4,8);cloth(a,230,330,1.0f);put(blur(taper({{300,470},{308,484},{304,498}},8),3),hex(0x0e1315),.7f,&a);put(blur(taper({{288,452},{304,456},{318,450}},4),2),hex(0x0e1315),.5f,&a);edge(a,hex(0x262a28),.45f,1.7f,[](float x,float y){return ss(24,44,hypotf(x-256,y-398));});
   Mask cf=poly({{311,494},{289,496.5f},{287,513},{289,531},{311,531.5f},{313,513}});cloth(cf,270,320,1.5f);inner(cf,-2,3,3,hex(0x9aa79a),.3f);edge(cf,hex(0x262a28),.5f,1.7f);
   Mask mg=blob({{221,488},{221,510},{224,532},{230,540},{244,542},{258,540},{264,532},{267,510},{267,488},{244,486}});put(mg,[](float x,float y){return mix(hex(0x3c4e5e),hex(0x8fa3ac),ss(222,262,x)*(1-.3f*ss(500,542,y)));});inner(mg,3,0,6,hex(0x141c24),.7f);
   put(blur(rrect(218,521,60,3,1),.3f),hex(0xd9cbb0),.55f,&mg);put(blur(rrect(218,527,60,1.6f,.6f),.3f),hex(0xd9cbb0),.45f,&mg);edge(mg,hex(0x18130f),.75f,2.2f);
   Mask rim=ell(244,488,23.5f,6.8f),tea=ell(244,489.2f,20.4f,5);put(rim,[](float x,float){return mix(hex(0x5e707c),hex(0xc6d2d2),ss(222,264,x));});put(tea,[](float x,float){return mix(hex(0x4a230f),hex(0xa8602a),ss(226,262,x));});put(blur(ell(252,489,7,1.3f),.8f),hex(0xffd49a),.7f,&tea);edge(rim,hex(0x1c1713),.7f,1.8f);edge(tea,hex(0x24150d),.6f,1.3f);
   auto fg=[&](float y,float x1,float r){finger({{284,y+1,r+.6f},{270,y,r+.2f},{254,y,r-.3f},{x1,y+.8f,r-1}},true,0);};fg(529,246,5.2f);fg(520,240,5.8f);fg(510.5f,237,6);fg(500.5f,240,5.8f);
   finger({{284,500,7},{277,490,6.2f},{269,483,5.3f},{261,480.5f,4.7f}},true,0);
   Mask hd=blob({{296,501},{288,494},{279,492},{272,495.5f},{270.5f,503},{269,511},{270,520},{271,528},{275,534},{284,533.5f},{293,528},{297,516}});put(blur(hd,2.5f),hex(0x100806),.45f,nullptr,-1,3);put(hd,skin(250,318));inner(hd,2,-4,6,DARK,.55f);edge(hd,LINE,.8f,2);
   for(int i=0;i<4;i++)put(blur(ell(275,501+i*9.4f,3,2.6f),1.3f),hex(0xffdfc2),.55f,&hd);
   reflect(mg,541,.62f,36,tb);}
}
void steam(){
  // steam
  {Mask s1=blur(taper({{240,484},{230,462},{244,440},{234,416},{246,392},{238,366}},7,.05f),2.6f),s2=blur(taper({{252,484},{262,464},{250,444},{262,424},{256,404}},5,.05f),2.2f);put(s1,hex(0xe9dfd0),.34f);put(s2,hex(0xe9dfd0),.28f);}
}
// room = the warm and cool light of the cabin. Ends in plain picture units, ready for captions
void grade(bool room=true){
  // ===== light over everything, then the dark bands (style.md section 5) =====
  if(room){glow(blur(ell(330,260,40,60),46),hex(0xc97a34),.16f);glow(blur(ell(30,262,34,70),38),hex(0x46597a),.34f);}
  screen();
  const float band[33]={.10,.11,.13,.16,.20,.27,.38,.54,.74,.90,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,.96,.88,.76,.64,.52,.43,.36,.32};
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float t=y/(float)H*32;int i=min(31,(int)t);float k=mixf(band[i],band[i+1],t-i),fx=x/S;k*=1-.16f*ss(110,185,fabsf(fx-180));C&d=img[size_t(y)*W+x];C fl=hex(0x120d0a);d={fl.r*(1-k)*.35f+d.r*k+fl.r*.25f*k,fl.g*(1-k)*.35f+d.g*k+fl.g*.25f*k,fl.b*(1-k)*.35f+d.b*k+fl.b*.25f*k};float gy=.2126f*d.r+.7152f*d.g+.0722f*d.b;d=mix({gy,gy,gy},d,.89f);}
}
// style.md section 6. Words split by spaces; / starts line 2; ~ in front = already said (thin, grey), # in front = keyword box
void caption(const std::string&s,const char*fp="Figtree.ttf"){
  static Font f(fp);const float Z=24.2f;struct Wd{std::string t;char k;};vector<vector<Wd>> L(1);std::string w;for(char ch:s+" "){if(ch!=' '){w+=ch;continue;}if(w=="/")L.push_back({});else if(!w.empty()){char k=w[0];L.back().push_back(k=='~'||k=='#'?Wd{w.substr(1),k}:Wd{w,' '});}w.clear();}
  for(size_t n=0;n<L.size();n++){float X=0,y=127+28*n,sp=f.width(" ",Z,300);auto wd=[&](Wd&q){return f.width(q.t,Z,q.k=='~'?300:700)+(q.k=='#'?7:0);};for(auto&q:L[n])X+=wd(q)+sp;X=180-(X-sp)/2;
    for(auto&q:L[n]){float ww=wd(q),x=X;if(q.k=='#'){Mask b=rrect(X,y-21,ww,28,.4f);put(b,hex(0x001130),.72f);put(shape([&](cairo_t*c){cairo_rectangle(c,X,y-21,ww,28);cairo_set_line_width(c,1);cairo_stroke(c);}),hex(0x3a6fd0));x+=3.5f;}
      Mask m=shape([&](cairo_t*c){f.draw(c,q.t,x,y,Z,q.k=='~'?300:700);});put(blur(m,1.6f),hex(0x000000),.35f,nullptr,0,.6f);put(m,q.k=='~'?hex(0x787370):hex(0xffffff));
      if(q.k=='#')for(P h:{P{X,y-21},P{X+ww,y+7}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}X+=ww+sp;}}
}
void save(const char*p){
  FILE*o=fopen(p,"wb");fprintf(o,"P6\n%d %d\n255\n",W,H);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=img[size_t(y)*W+x];float n=(hash(x,y)-.5f)*1.6f;unsigned char q[3]={(unsigned char)cl(c.r*255+n+.5f,0,255),(unsigned char)cl(c.g*255+n+.5f,0,255),(unsigned char)cl(c.b*255+n+.5f,0,255)};fwrite(q,1,3,o);}fclose(o);
}
void start(float scale){S0=S=scale;W=360*S;H=640*S;img.assign(size_t(W)*H,{0,0,0});}
