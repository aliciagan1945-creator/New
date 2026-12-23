// Original picture in the measured style: an old boatman resting in his cabin on a rainy night, one hand on his chest, tea in the other.
// Build and run: sh build.sh
#include "paint.hpp"
const C LINE=hex(0x5e3a2a), LIT=hex(0xf3c09a), MID=hex(0xcf9069), DARK=hex(0x744632), KNIT=hex(0x5a6660), KNITL=hex(0x8b968c), KNITD=hex(0x2a3132), LAMP=hex(0xffcf8a), COOL=hex(0x9fb6d6);
Paint flat(C c){return[c](float,float){return c;};}
Mask fade(Mask m,const std::function<float(float,float)>&w){for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)m.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]*=w(x/S,y/S);return m;}
Paint skin(float x0,float x1){return[=](float x,float y){return mix(MID,LIT,ss(x0,x1,x)*(.92f+.08f*fbm(x*.3f,y*.3f)));};}   // light comes from the lamp at right
void finger(vector<K> k,bool nailTip,float fadeLen=11){                       // k[0] is the root, melts into the hand
  Mask m=tube(k);P a{k[0].x,k[0].y};auto w=[=](float x,float y){return ss(k[0].r*.9f,k[0].r*.9f+fadeLen,hypotf(x-a.x,y-a.y));};
  Mask f=m;for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)f.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]*=w(x/S,y/S);
  put(blur(f,1.8f),hex(0x25140e),.5f,nullptr,-.6f,2.4f);
  put(f,skin(a.x-30,a.x+45));inner(f,.8f,-2.f,2.2f,DARK,.62f);inner(f,0,2.2f,1.8f,hex(0xf4cba9),.35f);
  int n=k.size();K t=k[n-1],q=k[n-2];float an=atan2f(t.y-q.y,t.x-q.x);
  for(int j=1;j<n-1;j++)for(int s=-1;s<=1;s++){float px=k[j].x+s*1.5f,py=k[j].y,r=k[j].r*.55f;put(blur(line({{px+sinf(an)*r,py-cosf(an)*r},{px+.7f,py},{px-sinf(an)*r,py+cosf(an)*r}},.45f),.25f),DARK,.55f,&f);}
  edge(m,LINE,.85f,2.0f,w);
  if(nailTip){float nx=t.x+cosf(an)*t.r*.12f,ny=t.y+sinf(an)*t.r*.12f-.5f;Mask nl=ell(nx,ny,t.r*.78f,t.r*.58f,an);put(nl,[=](float x,float){return mix(hex(0xd99b82),hex(0xf6d3c0),ss(nx-3,nx+4,x));});put(blur(ell(nx+1,ny-1,t.r*.35f,t.r*.14f,an),.4f),hex(0xfff0e4),.8f,&nl);edge(nl,hex(0x8a5540),.6f,1.2f);}
}
void knit(const Mask&m,float ang,float x0,float y0,float x1,float y1){        // rib lines of the cardigan
  vector<Hair> h;float dx=cosf(ang),dy=sinf(ang);for(float u=-260;u<260;u+=3.4f){vector<P> p;for(float v=-240;v<=240;v+=24){float x=180+u*-dy+v*dx,y=440+u*dx+v*dy;p.push_back({x+2.2f*noise(x*.05f,y*.05f),y});}h.push_back({p,.9f,KNITD,.28f});for(auto&q:p)q.x+=1.2f;h.push_back({p,.6f,KNITL,.16f});}
  strands(h,&m);(void)x0;(void)y0;(void)x1;(void)y1;
}
void cloth(const Mask&m,float lx0,float lx1,float ang){put(m,[=](float x,float y){return mix(mix(KNITD,KNIT,.55f),mix(KNIT,KNITL,.45f),ss(lx0,lx1,x)*(.8f+.2f*fbm(x*.08f,y*.08f)));});knit(m,ang,0,0,0,0);inner(m,-3,-4,9,hex(0x14191b),.75f);inner(m,4,2,4,hex(0x7f94a8),.22f);}
int main(int ac,char**av){
  if(ac<2){fprintf(stderr,"usage: man_and_tea out.ppm [scale=3]\n");return 1;} if(ac>2)S=atof(av[2]);W=360*S;H=640*S;img.assign(size_t(W)*H,{0,0,0});
  // ===== cabin wall: boards, lit from the lamp =====
  Mask all=shape([](cairo_t*c){cairo_paint(c);});
  put(all,[](float x,float y){float d=hypotf(x-318,(y-250)*.8f);C c=mix(hex(0x98744a),hex(0x4f3c29),ss(10,290,d));float g=fbm(x*.09f+floorf(x/46)*9,y*.013f);return mul(c,.82f+.36f*g);});
  for(int i=0;i<9;i++){float x=2+i*46;put(blur(line({{x,-5},{x+.6f,480}},1.6f),.5f),hex(0x120b06),.75f);put(blur(line({{x+1.8f,-5},{x+2.2f,480}},.9f),.5f),hex(0xc99a5c),.16f);}
  // shelf with jars, far right and behind him
  {Mask sh=rrect(222,340,150,8,1);put(blur(sh,5),hex(0x0c0704),.7f,nullptr,0,9);
   const int jc[4]={0x6f4a2c,0x7d7a5a,0x8b5a34,0x5c6a62};float jx[4]={236,262,287,322};float jw[4]={9,11,10,13},jh[4]={27,34,24,36};
   for(int i=0;i<4;i++){Mask j=rrect(jx[i]-jw[i],340-jh[i],jw[i]*2,jh[i],3.5f);put(j,flat(hex(jc[i])));inner(j,3,0,4,hex(0x1c120b),.75f);inner(j,-3,0,2,hex(0xffd79a),.35f);Mask l=rrect(jx[i]-jw[i]*.85f,340-jh[i]-5,jw[i]*1.7f,6,1.5f);put(l,flat(hex(0x3a2a1c)));inner(l,-2,2,2,hex(0xd8aa6a),.5f);}
   put(sh,flat(hex(0x5a3d24)));inner(sh,0,-3,3,hex(0x1a0f08),.7f);put(rrect(222,340,150,1.4f,.4f),hex(0xc08f55),.6f);}
  // round porthole-style window with rain, cool light
  {float cx=62,cy=262,R=54;Mask fr=ell(cx,cy,R+9,R+9),gl=ell(cx,cy,R,R);put(blur(fr,5),hex(0x0a0604),.7f,nullptr,2,5);
   put(fr,[](float x,float y){return mix(hex(0x7d5a30),hex(0x3b2817),ss(30,120,y-190+(62-x)*.5f));});inner(fr,-3,3,3,hex(0xe2b273),.4f);inner(fr,3,-3,3,hex(0x150c06),.6f);
   for(int i=0;i<8;i++){float a=i*.785f+.39f;Mask b=ell(cx+(R+4.6f)*cosf(a),cy+(R+4.6f)*sinf(a),1.9f,1.9f);put(b,flat(hex(0xb48a50)));edge(b,hex(0x2a1a0e),.7f,1.1f);}
   put(gl,[=](float x,float y){C c=mix(hex(0x54688a),hex(0x141c2a),ss(200,312,y));return mix(c,hex(0x8ea6c8),.55f*ss(52,0,hypotf(x-46,y-232)));});
   put(blur(poly({{0,290},{30,281},{52,286},{84,276},{130,288},{130,330},{0,330}}),1.6f),hex(0x0d141e),.85f,&gl);
   vector<Hair> r;for(int i=0;i<70;i++){float x=rnd(4,120),y=rnd(200,316),l=rnd(6,20);r.push_back({{{x,y},{x-l*.12f,y+l*.5f},{x-l*.2f,y+l}},rnd(.4f,.9f),hex(0xc6d6ec),rnd(.12f,.45f)});}strands(r,&gl);
   for(int i=0;i<26;i++){float x=rnd(12,112),y=rnd(214,312),q=rnd(.7f,1.7f);Mask d=ell(x,y,q,q*1.25f);put(d,hex(0x22304a),.55f,&gl);put(ell(x-.3f*q,y-.4f*q,q*.4f,q*.4f),hex(0xe6f0ff),.8f,&gl);}
   Mask bar=line({{cx,cy-R},{cx,cy+R}},5);put(bar,flat(hex(0x4a321c)));inner(bar,1.5f,0,1.5f,hex(0x8fa4c2),.35f);edge(gl,hex(0x160d07),.85f,3);}
  // hanging rope coil under the window
  for(int i=0;i<4;i++){Mask r=shape([=](cairo_t*c){cairo_translate(c,34+i*1.5f,396+i*1.f);cairo_rotate(c,i*.05);cairo_scale(c,23-i*4.2f,32-i*4.4f);cairo_arc(c,0,0,1,0,6.2832);cairo_identity_matrix(c);cairo_set_line_width(c,3.4f*S);cairo_stroke(c);});put(blur(r,2),hex(0x0d0805),.5f,nullptr,2,3);put(r,flat(hex(0x7a6040)));inner(r,1.4f,-1.4f,1.2f,hex(0x2b1d10),.7f);edge(r,hex(0x1c120a),.8f,1.6f);}
  blurImage(1.15f);                                                         // the room is a little out of focus
  // lamp: brass storm lantern
  {glow(blur(ell(318,232,34,40),30),hex(0xffb45e),.62f);glow(blur(ell(318,232,14,20),11),hex(0xffd9a0),.8f);
   put(blur(line({{318,-4},{318,176}},1.6f),.4f),hex(0x1a110a),.9f);
   Mask hd=line({{300,214},{303,186},{318,176},{333,186},{336,214}},2);put(hd,flat(hex(0x4a3118)));
   Mask g=blob({{302,216},{299,234},{305,254},{318,258},{331,254},{337,234},{334,216},{318,212}});put(g,[](float x,float y){return mix(hex(0xfff3d6),hex(0xe39a48),ss(4,30,hypotf(x-318,(y-238)*.8f)));});
   Mask fl=blob({{318,222},{323,236},{321,246},{315,246},{313,236}});put(blur(fl,1),hex(0xffffff),.95f);
   Mask tp=blob({{298,214},{306,204},{318,200},{330,204},{338,214},{318,219}}),bt=rrect(299,254,38,13,3);for(auto*m:{&tp,&bt}){put(*m,flat(hex(0x5b3e1e)));inner(*m,0,4,3,hex(0xe0a75a),.5f);inner(*m,0,-4,3,hex(0x180f07),.75f);edge(*m,hex(0x22150b),.7f,1.8f);}
   edge(g,hex(0x8a5a28),.6f,1.6f);blurImage(.35f);}
  // ===== table =====
  const float TY=478;Mask tb=rrect(-10,TY,380,200,.1f);
  put(tb,[](float x,float y){float t=(y-478)/162,u=(x-180)/(1+t*.9f);C c=mix(hex(0x614933),hex(0x33241a),ss(0,1,t));float g=fbm(u*.18f+floorf((u+400)/44)*5,y*.02f+u*.01f)*.6f+.4f*noise(u*1.4f,y*.05f);c=mul(c,.68f+.62f*g);return mix(c,hex(0xb07f49),.34f*ss(110,0,hypotf(x-316,(y-500)*1.4f)));});
  for(int i=-6;i<=6;i++){float u=i*44+14;put(blur(line({{180+u,TY},{180+u*1.9f,640}},1.3f),.35f),hex(0x0e0704),.7f,&tb);put(blur(line({{181.6f+u,TY},{181.6f+u*1.9f,640}},.7f),.3f),hex(0xa87a4c),.2f,&tb);}
  // ===== body =====
  Mask torso=blob({{146,372},{118,388},{88,402},{74,440},{76,500},{180,512},{290,500},{294,440},{280,404},{250,388},{218,372},{182,382}});
  Mask above=rrect(-20,-20,420,498.6f,.1f);torso=both(torso,above);
  put(blur(torso,7),hex(0x080504),.6f,nullptr,-6,4);cloth(torso,80,270,1.45f);
  put(blur(taper({{104,410},{100,440},{106,476}},9),4),hex(0x12181a),.6f,&torso);put(blur(taper({{262,408},{262,440},{254,476}},9),4),hex(0x12181a),.55f,&torso);
  edge(torso,hex(0x14100d),.55f,2);
  // cream undershirt in the opening, then neck, then shawl collar
  Mask shirt=blob({{150,376},{160,420},{178,482},{190,482},{206,420},{216,376},{182,368}});shirt=both(shirt,above);
  put(shirt,[](float x,float y){return mix(hex(0x9a8468),hex(0xd6bf9c),ss(155,205,x)*(1-.35f*ss(400,480,y)));});
  put(blur(taper({{170,400},{176,440},{178,478}},4),2),hex(0x5e4a36),.6f,&shirt);put(blur(taper({{200,396},{194,430},{190,470}},4),2),hex(0x6a543e),.5f,&shirt);put(line({{183.5f,398},{184,480}},.8f),hex(0x6f5a44),.8f,&shirt);
  for(float y:{406.f,424.f}){Mask b=ell(187.5f,y,2,2);put(b,flat(hex(0x6a4a30)));put(ell(188.2f,y-.6f,.6f,.6f),hex(0xf0d6b0),.8f);edge(b,hex(0x3a271a),.6f,1);}
  Mask neck=blob({{154,334},{154,366},{160,388},{182,398},{206,388},{212,366},{212,334}});put(neck,skin(150,225));put(blur(blob({{140,330},{150,364},{182,384},{214,364},{226,330}}),5),hex(0x4b2a1d),.85f,&neck);inner(neck,3,-1,6,DARK,.7f);edge(neck,LINE,.6f,2);
  Mask cl1=blob({{150,360},{138,374},{138,400},{152,440},{170,484},{182,484},{172,440},{162,404},{158,376}}),cl2=blob({{214,360},{227,374},{228,400},{214,440},{198,484},{186,484},{196,440},{204,404},{207,376}});
  for(auto*m:{&cl1,&cl2}){Mask k=both(*m,above);put(blur(k,3),hex(0x100c0a),.6f,nullptr,m==&cl1?3:-3,2);cloth(k,120,250,m==&cl1?1.2f:1.95f);inner(k,-2,2,3,hex(0x9aa79a),.28f);edge(k,hex(0x15120f),.7f,2.2f);}
  // ===== head =====
  for(int s=-1;s<=1;s+=2){Mask e=blob({{182+s*46.f,270},{182+s*54.f,268},{182+s*57.f,280},{182+s*53.f,298},{182+s*46.f,304}});put(e,flat(s<0?mix(MID,DARK,.35f):LIT));inner(e,s*-1.f,-2,3,DARK,.55f);put(blur(taper({{182+s*50.f,274},{182+s*53.f,282},{182+s*49.f,296}},2.6f),.8f),DARK,.7f,&e);edge(e,LINE,.8f,2);}
  Mask face=blob({{182,218},{208,223},{226,240},{231,268},{229,298},{221,326},{205,350},{182,360},{159,350},{143,326},{135,298},{133,268},{138,240},{156,223}});
  put(blur(face,5),hex(0x160b07),.6f,nullptr,-2,7);put(face,skin(128,216));
  inner(face,7,0,13,DARK,.72f);inner(face,2,0,3,hex(0x8fa0b8),.30f);
  // planes of the face
  auto sh=[&](vector<P> p,float w,float b,C c,float a){put(blur(taper(p,w),b),c,a,&face);};
  sh({{146,272},{160,267},{174,273}},13,4,DARK,.5f);sh({{190,273},{204,267},{218,272}},12,4,DARK,.42f);   // eye sockets
  sh({{173,270},{170,290},{168,306}},7,3,DARK,.42f);sh({{182,262},{184,286},{185,302}},6,2.2f,hex(0xf6d0ad),.6f);sh({{192,280},{193,296},{195,306}},4,2,DARK,.22f);
  put(blur(ell(209,300,12,9),4.5f),hex(0xe08d6c),.42f,&face);put(blur(ell(152,302,10,9),4.5f),hex(0xa8573f),.38f,&face);put(blur(ell(211,293,8,4),2.4f),hex(0xffdcbc),.5f,&face);
  put(blur(ell(196,240,20,8),6),hex(0xf8d2ae),.42f,&face);
  for(auto q:{P{246,.6f},P{252.5f,.5f}}){float y=q.x;put(blur(taper({{156,y+2},{170,y},{184,y+1.4f},{198,y},{211,y+2}},1.3f),.35f),hex(0x8c5a42),q.y,&face);}
  sh({{170,309},{160,316},{154,328}},2.6f,.9f,hex(0x7a4633),.6f);sh({{195,309},{205,316},{211,328}},2.2f,.9f,hex(0x8c563f),.6f);
  // nose
  {Mask n=blob({{183,298},{190,303},{195,309},{190,315},{183,317},{175,315},{170,309},{176,303}});put(blur(n,1.6f),hex(0xd4906d),.8f,&face);inner(n,1.5f,-3,2.4f,DARK,.55f);put(blur(ell(186,306,4,2.8f),1.2f),hex(0xffe3c8),.75f,&face);
   for(int s=-1;s<=1;s+=2){put(blur(ell(183+s*6.f,314.4f,2.5f,1.3f,-s*.3f),.4f),hex(0x35180f),.9f);put(blur(taper({{183+s*10.f,303},{183+s*13.f,309},{183+s*10.f,315}},1.6f),.4f),hex(0x7a4430),.7f,&face);}}
  // closed eyes, resting
  for(int s=-1;s<=1;s+=2){float x=182+s*21;Mask lid=blob({{x-12,284},{x-5,277},{x+5,277},{x+12,284},{x+5,288.5f},{x-5,288.5f}});put(blur(lid,.9f),flat(s<0?hex(0xb87c5e):hex(0xdda384)));put(blur(ell(x+2,281,6,2.2f),1.2f),hex(0xf5cdae),s<0?.35f:.65f);
   put(blur(taper({{x-12,280},{x-4,274.6f},{x+5,274.6f},{x+12,280}},1.2f),.3f),hex(0x7a4632),.75f);
   put(taper({{x-12.5f,284.5f},{x-5,288.6f},{x+5,288.6f},{x+12.5f,284.5f}},2.3f,.35f),hex(0x4a241a),.95f);
   vector<Hair> l;for(int i=0;i<11;i++){float t=i/10.f,a=x-11+22*t,y=284.8f+4*sinf(3.14f*t);l.push_back({{{a,y},{a+(t-.5f)*2,y+1.8f},{a+(t-.5f)*4,y+2.8f}},.6f,hex(0x3a1c14),.85f});}strands(l,nullptr);
   put(blur(taper({{x-9,293},{x,296},{x+9,293}},1.6f),.7f),hex(0x8a5038),.5f);
   for(int i=-1;i<=1;i++)put(blur(taper({{x+s*14,285+i*2.f},{x+s*18,285+i*3.4f},{x+s*22,284+i*5.5f}},.8f),.25f),hex(0x7a4632),.6f,&face);
   vector<Hair> b;for(int i=0;i<150;i++){float t=rnd(),a=x-s*13+s*28*t,y=268-5.5f*sinf(2.5f*t+.2f)+rnd(-2.4f,2.4f);float g=rnd();b.push_back({{{a,y},{a+s*3,y-1.4f},{a+s*6.5f,y-.6f+rnd(-1,1)}},rnd(.5f,.95f),mix(hex(0x5d544c),hex(0xd5cbbd),g*(s<0?.55f:.95f)),.85f});}strands(b,nullptr);}
  edge(face,LINE,.7f,2.2f);
  // beard and moustache
  {Mask bd=blob({{134,284},{140,302},{150,314},{163,318},{172,320},{183,321.5f},{194,320},{203,318},{215,314},{225,302},{231,284},{234,304},{230,332},{216,358},{198,376},{182,382},{166,376},{148,358},{135,332},{131,304}});
   put(blur(bd,4),hex(0x120a07),.55f,nullptr,-1,7);Mask bs=blur(bd,1.1f);put(bs,[](float x,float y){return mix(hex(0x3f3a37),hex(0x8d8478),ss(136,218,x)*(1-.35f*ss(345,384,y)));});
   vector<Hair> h;for(int i=0;i<2300;i++){float x=rnd(130,234),y=rnd(284,376),d=(x-182)/52,l=rnd(7,17);float ang=1.57f-d*.75f+rnd(-.25f,.25f);if(y>318&&y<332&&fabsf(x-182)<16)continue;float cu=rnd(-2.2f,2.2f);float g=rnd()*ss(125,215,x);
     h.push_back({{{x,y},{x+cosf(ang)*l*.5f+cu,y+sinf(ang)*l*.5f},{x+cosf(ang)*l,y+sinf(ang)*l}},rnd(.4f,.95f),rnd()<.3f?hex(0x2c2826):mix(hex(0x6f685f),hex(0xe6ddcd),g),rnd(.45f,.85f)});}
   Mask cp=blur(blob({{132,282},{140,301},{150,313},{163,317},{183,320},{203,317},{215,313},{226,301},{233,282},{238,304},{233,335},{219,362},{200,381},{182,388},{164,381},{145,362},{131,335},{127,304}}),.8f);strands(h,&cp);
   put(blur(blob({{170,319},{183,317},{196,319},{199,332},{183,335},{167,332}}),1.4f),skin(140,205),.9f);
   Mask mo=blob({{167,334},{176,330.5f},{182,332},{189,330.5f},{198,334},{190,341},{182,343},{174,341}});put(blur(mo,.8f),[](float x,float){return mix(hex(0x8f4f3f),hex(0xc67f69),ss(168,195,x));});put(blur(ell(186,338.5f,6,1.6f),.8f),hex(0xe9ad95),.6f);put(taper({{165,334},{174,333.4f},{182,334.6f},{190,333.4f},{200,334}},2.3f,.3f),hex(0x46201a),.9f);
   vector<Hair> u;for(int i=0;i<520;i++){int s=rng()&1?1:-1;float t=rnd(),x=182+s*(2+t*20),y=319+t*4+rnd(-2,4);float l=rnd(8,15);u.push_back({{{x,y},{x+s*l*.55f,y+l*.32f},{x+s*l*.85f,y+l*.8f}},rnd(.5f,1),rnd()<.25f?hex(0x3a3431):mix(hex(0x847b70),hex(0xf0e7d8),rnd()*(s<0?.55f:1)),.8f});}strands(u,nullptr);}
  // hair: silver, swept back
  {Mask hr=blob({{134,276},{128,256},{128,230},{140,206},{162,192},{188,189},{212,196},{230,213},{238,236},{235,260},{231,276},{227,254},{218,238},{202,231},{184,234},{166,230},{148,238},{139,254}});
   put(blur(both(blur(hr,.1f),face),3.5f),hex(0x5a3423),.6f,&face,0,4);put(blur(hr,.8f),[](float x,float y){return mix(mix(hex(0x37322f),hex(0x90877b),ss(134,226,x)),hex(0x24201e),.7f*ss(222,190,y)*.6f);});
   vector<Hair> h;for(int i=0;i<5200;i++){float x=rnd(124,242),y=rnd(186,280);if(hr.at(x*S,y*S)<.5f)continue;float dx=(x-183)*.62f,dy=y-306,q=hypotf(dx,dy),wv=3.2f*sinf(x*.16f+y*.07f);dx/=q;dy/=q;float l=rnd(9,22)*(1-.45f*ss(255,280,y));
     float cl_=.5f+.5f*sinf(atan2f(dy,dx)*34+noise(x*.1f,y*.1f)*4),g=(.25f+.75f*rnd())*(.3f+.7f*cl_)*(.28f+.72f*ss(128,214,x))*(1-.4f*ss(200,188,y));
     h.push_back({{{x-dx*l*.5f,y-dy*l*.5f},{x+wv*.35f,y},{x+dx*l*.5f+wv*.5f,y+dy*l*.5f}},rnd(.4f,.95f),rnd()<.24f?hex(0x211d1b):mix(hex(0x4f4842),hex(0xf4eadb),g),rnd(.5f,.9f)});}
   Mask cp=blur(hr,1.3f);strands(h,&cp);
   vector<Hair> f;for(int i=0;i<34;i++){float a=rnd(3.3f,6.1f);float x=183+53*cosf(a),y=248+57*sinf(a),d=rnd(5,12);f.push_back({{{x,y},{x+cosf(a+.5f)*d*.6f,y+sinf(a+.5f)*d*.5f},{x+cosf(a+1)*d,y+sinf(a+1)*d*.7f}},.55f,mix(hex(0x5a524b),hex(0xe0c49a),ss(170,235,x)),.5f});}strands(f,nullptr);
   for(int s=-1;s<=1;s+=2)put(blur(taper({{183+s*49.f,240},{183+s*48.f,258},{183+s*50.f,276}},5),2.4f),hex(0x5a3a2a),.35f,&face);
   inner(hr,-4,5,4,hex(0xffd9a0),.22f);inner(hr,3,1,2,hex(0x8fa8cc),.16f);}
  // ===== arm at left: hand on chest =====
  {Mask a=fade(tube({{106,408,20},{84,440,24},{74,478,23},{92,484,21},{116,456,17},{127,442,14.5f}}),[](float x,float y){return ss(9,36,hypotf(x-108,y-398));});put(blur(a,5),hex(0x050403),.65f,nullptr,3,6);cloth(a,50,150,.9f);
   put(blur(taper({{98,440},{100,460},{88,472}},7),3),hex(0x0e1315),.75f,&a);put(blur(taper({{70,452},{84,462},{98,460}},4),2),hex(0x0e1315),.6f,&a);edge(a,hex(0x14110e),.65f,2.2f,[](float x,float y){return ss(24,44,hypotf(x-108,y-398));});
   Mask cf=poly({{105,440},{119,427},{144,452},{130,467},{126,470}});cloth(cf,95,150,-.75f);inner(cf,-2,3,3,hex(0x8d9a90),.25f);edge(cf,hex(0x14110e),.7f,2.2f);
   Mask hand=blob({{126,428},{136,414},{150,404},{165,401},{175,408},{176,426},{168,440},{148,447},{136,450},{128,444}});
   put(blur(hand,4),hex(0x120a07),.65f,nullptr,2,6);finger({{146,416,7.8f},{153,403,6.8f},{161,394,5.9f},{168,388,5.1f}},true,9);
   put(hand,skin(120,178));inner(hand,3,-4,6,DARK,.65f);edge(hand,LINE,.85f,2.1f,[](float x,float){return 1-ss(150,164,x);});
   for(int i=0;i<4;i++)put(blur(taper({{138+i*1.f,428+i*4.f},{150,417+i*7.f},{164,409+i*8.f}},2.2f),1.1f),i&1?DARK:hex(0xf0c3a0),.4f,&hand);
   finger({{154,434,5.6f},{178,440,5},{192,442,4.4f},{199,442.5f,3.9f}},true);finger({{154,427,6},{183,429,5.4f},{200,430,4.7f},{209,430.5f,4.3f}},true);finger({{154,419,6.2f},{184,417,5.6f},{203,417,4.9f},{212,417.5f,4.5f}},true);finger({{154,411,6.2f},{180,405,5.6f},{197,403.5f,4.9f},{205,404,4.5f}},true);
   for(int i=0;i<4;i++)put(blur(ell(168,409.5f+i*8.6f,3.2f,2.4f),1.3f),hex(0xf6d0b2),.5f);
   vector<Hair> h;for(int i=0;i<46;i++){float x=rnd(130,166),y=rnd(410,442);h.push_back({{{x,y},{x+1.8f,y+.8f},{x+3.4f,y+2.3f}},.45f,hex(0x6b4433),.6f});}strands(h,&hand);
   Mask r=shape([](cairo_t*c){cairo_move_to(c,181,412);cairo_curve_to(c,183,415,183,419,181.5,422.5);cairo_set_line_width(c,2.4);cairo_stroke(c);});put(r,flat(hex(0xc9a055)));put(line({{182.3f,414},{182.7f,417}},.8f),hex(0xfff0c8),.9f);edge(r,hex(0x5a3a1c),.6f,1.1f);}
  // ===== table things =====
  auto touch=[&](float x,float y,float rx,float ry){put(blur(ell(x-4,y+1,rx,ry),3),hex(0x050302),.8f,&tb);};
  // sand timer
  {touch(150,540,27,7);put(blur(rrect(134,544,30,34,4),4),hex(0x6b4a2c),.28f,&tb);
   Mask gls=blob({{137,483},{135,497},{144,508},{147.5f,512},{144,516},{135,527},{137,537},{163,537},{165,527},{156,516},{152.5f,512},{156,508},{165,497},{163,483}});
   put(gls,hex(0x9fb0b4),.26f);Mask s1=both(gls,poly({{130,497},{172,496},{172,512},{130,512}})),s2=both(gls,blob({{134,540},{140,530},{150,521},{160,530},{167,540}}));for(auto*m:{&s1,&s2}){put(*m,[](float x,float){return mix(hex(0xa9713a),hex(0xedc07c),ss(136,160,x));});edge(*m,hex(0x7c4f28),.4f,1.2f);}
   put(line({{150,510},{150,523}},.9f),hex(0xedc07c));put(blur(taper({{160.5f,486},{161.5f,497},{155,506}},1.8f),.35f),hex(0xfffaf0),.9f);put(blur(taper({{139,519},{137.5f,527},{139,534}},1.4f),.35f),hex(0xc4d6ee),.7f);edge(gls,hex(0xd8d2c0),.55f,1.3f);
   for(float x:{134.f,166.f}){Mask p=rrect(x-1.6f,481,3.2f,58,1);put(p,flat(hex(0x6b4322)));inner(p,-1,0,1,hex(0xe0a968),.55f);edge(p,hex(0x22130a),.55f,1.3f);}
   for(float y:{478.f,537.f}){Mask d=rrect(129,y,42,7.5f,3);put(d,[](float x,float){return mix(hex(0x4a2c16),hex(0x9b6836),ss(130,168,x));});inner(d,0,3,2,hex(0xf0c07c),.4f);inner(d,0,-3,2.4f,hex(0x1c0e06),.6f);edge(d,hex(0x22130a),.75f,1.8f);}}
  // saucer with lemon and ginger
  {touch(66,560,56,13);Mask p=ell(66,551,54,15.5f);put(p,[](float x,float){return mix(hex(0x6e6a64),hex(0xc6bdac),ss(20,118,x));});inner(p,0,-3,3,hex(0x2c2621),.6f);Mask q=ell(66,549.5f,39,10);put(q,[](float x,float){return mix(hex(0x5e5a55),hex(0xb0a694),ss(24,104,x));});edge(q,hex(0x3b342d),.55f,1.6f);edge(p,hex(0x2a2019),.75f,2);
   Mask g=blob({{84,546},{90,538},{98,541},{104,535},{109,540},{105,548},{96,551},{88,552}});put(blur(g,2),hex(0x1a120c),.6f,nullptr,-2,3);put(g,flat(hex(0xa9804f)));inner(g,2,-3,3,hex(0x4a2f18),.7f);edge(g,hex(0x4a2e1a),.8f,1.8f);for(float x:{90.f,96.f,102.f})put(blur(taper({{x,540},{x+1.5f,544},{x+.5f,549}},.9f),.25f),hex(0x5e3d22),.7f,&g);
   for(int i=0;i<3;i++){float x=36+i*16,y=544-i*1.5f,rx=13,ry=9.5f;Mask sl=ell(x-1,y+2.4f,rx,ry),fc=ell(x,y,rx,ry),in=ell(x,y,rx*.8f,ry*.8f);put(blur(sl,2),hex(0x14100a),.6f,nullptr,-2,3);put(sl,flat(hex(0x9a6a1e)));put(fc,flat(hex(0xd9a63c)));edge(sl,hex(0x4a3014),.7f,1.7f);put(in,flat(hex(0xe9d69a)));
     for(int k=0;k<8;k++){float a=k*.785f+.2f+i;Mask w=shape([=](cairo_t*c){cairo_translate(c,x,y);cairo_scale(c,rx*.74f,ry*.74f);cairo_move_to(c,.12*cos(a+.39),.12*sin(a+.39));cairo_arc(c,0,0,1,a+.07,a+.71);cairo_close_path(c);cairo_fill(c);});put(w,flat(hex(0xe3b445)));inner(w,.5f,.5f,1,hex(0xf8e08a),.5f);}inner(fc,2,-1,4,hex(0x5c3a12),.45f);put(blur(ell(x+4,y-3,3,1.2f,.2f),.7f),hex(0xfffbe4),.65f);}}
  // ===== mug and the arm at right =====
  {touch(244,538,34,8);put(blur(rrect(226,540,36,34,6),4),hex(0x8a7a66),.2f,&tb);
   Mask a=fade(tube({{258,408,20},{286,438,24},{314,474,24},{324,500,22},{306,512,18},{293,514,16}}),[](float x,float y){return ss(9,36,hypotf(x-256,y-398));});put(blur(a,5),hex(0x050302),.7f,nullptr,-4,8);cloth(a,230,330,1.0f);put(blur(taper({{300,470},{308,484},{304,498}},8),3),hex(0x0e1315),.7f,&a);put(blur(taper({{288,452},{304,456},{318,450}},4),2),hex(0x0e1315),.5f,&a);edge(a,hex(0x14110e),.65f,2.2f,[](float x,float y){return ss(24,44,hypotf(x-256,y-398));});
   Mask cf=poly({{311,494},{289,496.5f},{287,513},{289,531},{311,531.5f},{313,513}});cloth(cf,270,320,1.5f);inner(cf,-2,3,3,hex(0x9aa79a),.3f);edge(cf,hex(0x14110e),.7f,2.2f);
   Mask hd=blob({{294,502},{284,492},{272,489},{262,494},{260,512},{264,528},{276,533},{290,528},{296,518}});put(blur(hd,3),hex(0x100806),.6f,nullptr,-2,5);put(hd,skin(235,290));inner(hd,2,-4,6,DARK,.6f);edge(hd,LINE,.85f,2.1f,[](float x,float y){return ss(268,278,x)*1.f;});
   Mask mg=blob({{221,488},{221,510},{224,532},{230,540},{244,542},{258,540},{264,532},{267,510},{267,488},{244,486}});put(mg,[](float x,float y){return mix(hex(0x3c4e5e),hex(0x8fa3ac),ss(222,262,x)*(1-.3f*ss(500,542,y)));});inner(mg,3,0,6,hex(0x141c24),.7f);
   put(blur(rrect(218,521,60,3,1),.3f),hex(0xd9cbb0),.55f,&mg);put(blur(rrect(218,527,60,1.6f,.6f),.3f),hex(0xd9cbb0),.45f,&mg);edge(mg,hex(0x18130f),.75f,2.2f);
   Mask rim=ell(244,488,23.5f,6.8f),tea=ell(244,489.2f,20.4f,5);put(rim,[](float x,float){return mix(hex(0x5e707c),hex(0xc6d2d2),ss(222,264,x));});put(tea,[](float x,float){return mix(hex(0x4a230f),hex(0xa8602a),ss(226,262,x));});put(blur(ell(252,489,7,1.3f),.8f),hex(0xffd49a),.7f,&tea);edge(rim,hex(0x1c1713),.7f,1.8f);edge(tea,hex(0x24150d),.6f,1.3f);
   auto fg=[&](float y,float x1,float r){finger({{287,y+1.5f,r+.8f},{270,y,r+.2f},{254,y,r-.3f},{x1,y+.8f,r-1}},true,17);};fg(529,246,5.2f);fg(520,240,5.8f);fg(510.5f,237,6);fg(500.5f,240,5.8f);
   finger({{284,499,7.4f},{276,489,6.4f},{268,482.5f,5.4f},{260,480,4.8f}},true,9);}
  // steam
  {Mask s1=blur(taper({{240,484},{230,462},{244,440},{234,416},{246,392},{238,366}},7,.05f),2.6f),s2=blur(taper({{252,484},{262,464},{250,444},{262,424},{256,404}},5,.05f),2.2f);put(s1,hex(0xe9dfd0),.34f);put(s2,hex(0xe9dfd0),.28f);}
  // ===== light over everything, then the dark bands (style.md section 5) =====
  glow(blur(ell(330,260,40,60),46),hex(0xc97a34),.16f);glow(blur(ell(30,262,34,70),38),hex(0x46597a),.34f);
  const float band[33]={.10,.11,.13,.16,.20,.27,.38,.54,.74,.90,1,1,1,1,1,1,1,1,1,1,1,1,1,1,.97,.90,.80,.68,.56,.46,.38,.32,.30};
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float t=y/(float)H*32;int i=min(31,(int)t);float k=mixf(band[i],band[i+1],t-i),fx=x/S;k*=1-.16f*ss(110,185,fabsf(fx-180));C&d=img[size_t(y)*W+x];C fl=hex(0x120d0a);d={fl.r*(1-k)*.35f+d.r*k+fl.r*.25f*k,fl.g*(1-k)*.35f+d.g*k+fl.g*.25f*k,fl.b*(1-k)*.35f+d.b*k+fl.b*.25f*k};float gy=.2126f*d.r+.7152f*d.g+.0722f*d.b;d=mix({gy,gy,gy},d,.89f);}
  // ===== caption (style.md section 6) =====
  {Font f("Figtree.ttf");const float Z=24.2f;std::string a="Breathe in for ",b="4",c="seconds.";float wa=f.width(a,Z,300),wb=f.width(b,Z,700),x=180-(wa+wb+7)/2,bx=x+wa+3.5f;
   auto txt=[&](const std::string&t,float X,float Y,int w,C col,float al){Mask m=shape([&](cairo_t*c){f.draw(c,t,X,Y,Z,w);});put(blur(m,1.6f),hex(0x000000),.35f,nullptr,0,.6f);put(m,col,al);};
   txt(a,x,127,300,hex(0x787370),1);Mask bf=rrect(bx-3.5f,106,wb+7,28,.4f);put(bf,hex(0x001130),.72f);Mask bs=shape([&](cairo_t*q){cairo_rectangle(q,bx-3.5,106,wb+7,28);cairo_set_line_width(q,1);cairo_stroke(q);});put(bs,hex(0x3a6fd0));
   txt(b,bx,127,700,hex(0xffffff),1);for(P h:{P{bx-3.5f,106},P{bx+wb+3.5f,134}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}
   txt(c,180-f.width(c,Z,700)/2,155,700,hex(0xffffff),1);}
  FILE*o=fopen(av[1],"wb");fprintf(o,"P6\n%d %d\n255\n",W,H);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=img[size_t(y)*W+x];float n=(hash(x,y)-.5f)*1.6f;unsigned char q[3]={(unsigned char)cl(c.r*255+n+.5f,0,255),(unsigned char)cl(c.g*255+n+.5f,0,255),(unsigned char)cl(c.b*255+n+.5f,0,255)};fwrite(q,1,3,o);}fclose(o);
}
