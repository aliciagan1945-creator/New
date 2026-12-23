// "Don't breathe out yet": the 13 scenes. usage: scenes NUMBER out.ppm [scale]   (run from cpp/ice_cube_style, or use sh stills.sh)
#include "anatomy.hpp"
int PART=-1,LITF=4; inline bool on(int k){return PART<0||PART==k;}        // the film draws scenes in parts, so that each part can move
void dark(C warm,float wx,float wy,float r,float a){put(all(),[=](float x,float y){return mix(hex(0x120d0a),warm,a*ss(r,0,hypotf(x-wx,(y-wy)*.75f)));});}
void airStream(vector<P> p,float w,C c,float a){for(int i=0;i<5;i++){auto q=p;for(size_t k=0;k<q.size();k++){float t=1-k/(float)(q.size()-1);q[k].x+=(i-2)*w*.55f*t;q[k].y+=sinf(i*2.1f+k)*w*.3f*t;}glow(blur(taper(q,w*(.5f+.12f*(i%3)),.1f),w*.32f),c,a*.55f);put(blur(taper(q,w*.13f,.1f),w*.05f),mix(c,hex(0xffffff),.6f),a*.5f);}}
void wood(C a,C b,float px,float py,float r){Mask m=all();put(m,[=](float x,float y){float g=fbm(x*.012f+3,y*.16f),k=ss(r,0,hypotf(x-px,(y-py)*.8f));C c=mix(a,b,k);return mul(c,.72f+.5f*g);});vector<Hair> h;for(int i=0;i<150;i++){float x=rnd(-60,360),y=rnd(0,640),l=rnd(40,150);h.push_back({{{x,y},{x+l*.5f,y+rnd(-1.5f,1.5f)},{x+l,y+rnd(-1.5f,1.5f)}},rnd(.4f,1),rnd()<.6f?hex(0x120a05):hex(0xb98a58),.16f});}strands(h,nullptr,.2f);for(float y:{150.f,330.f,508.f})put(blur(line({{-5,y},{365,y+1}},1.3f),.4f),hex(0x0b0603),.7f);}
// ---- 1 and 11: close on nose and beard ----
void nose(bool second){
  Man o;o.dens=2.6f;o.wide=.52f;o.calm=second;cabin();body(o);head(o);
  vector<Hair> h;turn={182,372,.085f,0};Mask cp=blob({{150,262},{182,252},{216,262},{218,300},{182,312},{148,300}});for(int i=0;i<420;i++){float x=rnd(146,220),y=rnd(236,314);h.push_back({{{x,y},{x+.15f,y},{x+.3f,y+.1f}},rnd(.3f,.6f),rnd()<.75f?hex(0x9c5f45):hex(0xf6cfac),.15f});}strands(h,&cp,.12f);turn=Turn();
  if(!second){airStream({{104,398},{136,374},{160,342},{180,326},{182.5f,316}},9,AIR,.8f);airStream({{262,392},{232,368},{208,340},{196,326},{194,317.5f}},9,AIR,.8f);
    for(P p:{P{182.2f,314.8f},P{194.2f,316}})glow(blur(ell(p.x,p.y,3,2),2),hex(0xbfe0ff),.8f);}
  else {airStream({{188,337},{190,352},{198,372},{214,392},{240,408}},11,hex(0xffc58a),.75f);glow(blur(ell(188,336,7,3),4),hex(0xffb870),.5f);}
}
// ---- 2: chest turns to glass ----
void glassChest(){
  Man o;o.tall=true;o.calm=true;if(on(0))cabin();
  if(on(1)){
  body(o);
  for(int k=-1;k<=1;k+=2){Mask a=tube({{182+k*80.f,414,18},{182+k*99.f,452,21},{182+k*106.f,520,20},{182+k*104.f,640,18}});put(blur(a,6),hex(0x050403),.6f,nullptr,k*2,5);cloth(a,80,290,1.5f);edge(a,hex(0x262a28),.45f,1.7f);}
  }
  Mask g=blob({{150,384},{124,394},{108,412},{101,450},{102,510},{108,566},{140,588},{182,592},{226,588},{258,566},{265,510},{265,450},{258,412},{240,394},{214,384},{182,392}});Mask gs=blur(g,3);
  if(on(2)){put(gs,hex(0x140f0d),.93f);inner(g,0,0,14,hex(0x7d5e48),.45f);edge(g,hex(0xd9b79a),.8f,1.8f);}
  auto cx=184.f,cy=482.f;if(on(3)){lungs(cx,cy,.96f,hex(0xe79a83),.9f,.35f);airTubes(cx,cy,.96f,BONE,-128);ribs(cx,cy+2,.84f,.6f);}
  if(on(3)){
  Mask th=tube({{184,352,5},{184,366,5.5f},{184,384,6}});glow(blur(th,5),hex(0xffc58a),.55f);glow(blur(ell(184,470,40,50),26),hex(0xff9a62),.28f);
  }
  if(on(4))head(o);if(on(5))airStream({{187,338},{192,352},{206,368},{230,382},{262,388}},9,hex(0xffc58a),.85f);
}
// ---- 3: air sacs ----
void sacs(){
  if(on(0)){
  dark(hex(0x6b3a30),250,300,330,.8f);{vector<Hair> h;for(int i=0;i<60;i++){float x=rnd(0,360),y=rnd(150,560);h.push_back({{{x,y},{x+.2f,y},{x+.4f,y}},rnd(18,46),mix(hex(0x5a2c27),hex(0x9a5548),rnd()),.3f});}strands(h,nullptr,5);}
  Mask t=tube({{-20,150,30},{50,196,27},{104,246,23},{146,292,20}}),t2=tube({{110,250,17},{170,250,14},{214,238,13}});for(auto*m:{&t2,&t}){put(blur(*m,6),hex(0x0c0505),.6f,nullptr,-3,7);put(*m,[](float x,float y){return mix(hex(0xa9655a),hex(0xf0bfa8),ss(20,-26,(y-x*.75f-168)*.6f));});inner(*m,1,-5,9,hex(0x5a2320),.7f);}
  for(int i=0;i<9;i++){float k=i/9.f,x=-8+k*140,y=158+k*122,r=29-k*8;put(blur(taper({{x+r*.55f,y-r*.8f},{x+r*.25f,y+r*.1f},{x-r*.55f,y+r*.75f}},4.2f,.6f),1),hex(0x7a3a33),.55f,&t);}edge(t,hex(0x7c3a32),.7f,2.2f);edge(t2,hex(0x7c3a32),.7f,2);
  }
  if(on(1)){struct A{float x,y,r,o;};for(A a:vector<A>{{246,214,30,1},{292,250,34,1},{70,372,32,.0f},{318,318,33,1},{104,318,30,1},{58,436,34,0},{306,398,36,1},{116,474,37,.0f},{274,470,38,1},{196,506,40,1},{236,274,36,1},{160,322,33,1},{262,352,42,1},{112,408,40,1},{200,418,52,1}})sac(a.x,a.y,a.r,a.o);}
  // the big one is just popping open: rush of air, light round the edge
  if(on(2)){
  glow(blur(ell(200,418,56,56),13),AIR,.2f);airStream({{-6,146},{52,196},{108,250},{160,330},{192,384}},13,AIR,.7f);for(int i=0;i<12;i++){float a=i*.5236f+.2f;put(blur(taper({{200+cosf(a)*58,418+sinf(a)*58},{200+cosf(a)*64,418+sinf(a)*64},{200+cosf(a)*(70+i%3*4),418+sinf(a)*(70+i%3*4)}},2),.5f),hex(0xe6f3ff),.85f);}
  }
}
// ---- 4: stale air leaves both lungs ----
void stale(){
  if(on(0))dark(hex(0x3f3024),180,300,300,.9f);const float x=180,y=348,s=1.5f;
  if(on(0)){
  for(float r:{0.f,1.f}){Mask b=blob({{150,150},{152,196},{128,214},{70,228},{30,262},{16,340},{20,470},{34,600},{326,600},{340,470},{344,340},{330,262},{290,228},{232,214},{208,196},{210,150}});if(!r)put(b,hex(0x2b211b),.75f);else edge(b,hex(0xad8678),.75f,1.6f);}
  }
  if(on(1)){
  lungs(x,y,s,hex(0xdf9180),.92f,.25f,hex(0xb6d6f4));ribs(x,y,s,.38f);airTubes(x,y,s,BONE,-104);
  }
  // grey old air drawn up out of the lungs and the windpipe
  if(on(2)){
  C g=hex(0xb9b3ab);for(int k=-1;k<=1;k+=2){airStream({{x+k*72,y+66},{x+k*58,y+16},{x+k*34,y-30},{x+k*8,y-74},{x,y-120}},15,g,.55f);airStream({{x+k*88,y+10},{x+k*62,y-22},{x+k*30,y-46},{x,y-84}},12,g,.5f);}
  vector<Hair> h;for(int i=0;i<230;i++){float t=rnd(),px=x+rnd(-1,1)*(6+60*t),py=y-170+250*t;h.push_back({{{px,py},{px+.2f,py},{px+.3f,py}},rnd(1.2f,4),hex(0xd4cdc3),.45f*(1-.4f*t)});}strands(h,nullptr,.7f);airStream({{x,y-90},{x-3,y-130},{x+5,y-155},{x-6,y-182}},17,g,.7f);
  }
}
// ---- 5: heart and its nerve ----
void heartNerve(){
  if(on(0)){
  dark(hex(0x54302a),190,350,290,.95f);{Mask a=lungR(170,360,2.2f),b=lungL(180,360,2.2f);for(auto*m:{&a,&b}){put(blur(*m,5),hex(0x9a5e52),.42f);inner(blur(*m,3),0,-6,20,hex(0x160a08),.6f);}blurImage(2.4f);}
  }
  if(on(1))heart(172,362,2.15f);
  if(on(2)){
  nerve({{80,176},{84,196},{94,236},{112,280},{118,306},{132,330}},5.2f);nerve({{100,250},{124,268},{150,300},{178,318}},3.2f);nerve({{118,306},{112,340},{120,378},{142,406}},2.8f);nerve({{178,318},{204,336},{218,366}},2.2f);nerve({{132,330},{152,346},{164,372}},2.2f);
  for(P p:{P{142,406},P{218,366},P{164,372}})glow(blur(ell(p.x,p.y,7,7),5),hex(0xff9a50),.75f);
  }
}
// ---- 6: heartbeat drawn on paper ----
void beat(vector<P>&v,float x,float y,float k,float w){for(P p:{P{0,0},P{.16f,0},P{.22f,-.10f},P{.28f,0},P{.36f,0},P{.40f,.10f},P{.45f,-1},P{.50f,.28f},P{.55f,0},P{.66f,0},P{.74f,-.2f},P{.83f,0}})v.push_back({x+p.x*w,y+p.y*k});}
Mask trace2(const vector<P>&v,float w){return shape([&](cairo_t*c){trace(c,v);cairo_set_line_width(c,w);cairo_stroke(c);});}
void chart(){
  Mask pp=poly({{136,236},{372,228},{372,376},{136,370}});if(on(0))wood(hex(0x2a1a0f),hex(0x8a5f38),210,300,320);
  // recorder
  if(on(0)){
  Mask bx=rrect(-30,196,186,214,14);put(blur(bx,9),hex(0x050302),.75f,nullptr,8,10);put(bx,[](float x,float y){return mix(hex(0x5c645e),hex(0xb9bfb0),ss(-20,150,x)*(1-.4f*ss(200,410,y)));});inner(bx,-3,3,5,hex(0xe9ecdc),.4f);inner(bx,3,-4,8,hex(0x20261f),.65f);edge(bx,hex(0x1c211c),.7f,2.2f);
  Mask sl=rrect(120,222,30,162,5);put(sl,hex(0x15120f));for(float y:{250.f,302.f}){Mask k=ell(46,y,18,18);put(blur(k,3),hex(0x0c0e0b),.6f,nullptr,2,4);put(k,[=](float x,float yy){return mix(hex(0x2a2522),hex(0x7a6e62),ss(20,-20,(yy-y)-(x-46)*.5f));});edge(k,hex(0x120e0c),.7f,1.8f);put(line({{46,y-3},{52,y-13}},2.2f),hex(0xf2e4c8));for(int i=0;i<9;i++){float a=2.4f+i*.56f;put(line({{46+cosf(a)*22,y+sinf(a)*22},{46+cosf(a)*25,y+sinf(a)*25}},1),hex(0x2a2f29),.8f);}}
  Mask l=ell(46,356,6,6);put(l,hex(0xff781a));glow(blur(l,6),hex(0xff781a),.8f);
  }
  // paper strip
  if(on(0)){
  put(blur(pp,5),hex(0x050302),.7f,nullptr,2,7);put(pp,[](float x,float y){return mul(mix(hex(0xc9b08a),hex(0xf3e2c4),ss(136,250,x)),.95f+.08f*fbm(x*.1f,y*.1f));});
  for(float x=140;x<366;x+=7)put(line({{x,229},{x,376}},(int(x)%5?.4f:.8f)),hex(0xc98a6a),.4f,&pp);for(float y=230;y<378;y+=7)put(line({{136,y},{368,y}},.45f),hex(0xc98a6a),.4f,&pp);edge(pp,hex(0x6d5334),.6f,1.6f);
  }
  if(on(1)){
  vector<P> v{{144,316}};beat(v,154,316,54,56);beat(v,212,315,54,66);beat(v,282,314,54,80);v.push_back({372,313});put(trace2(v,2),hex(0x3a1c14),.95f,&pp);
  }
  // pen arm
  if(on(2)){
  put(blur(line({{128,300},{146,306},{156,316}},4),2),hex(0x050302),.6f,nullptr,1,4);Mask pn=line({{126,296},{142,303},{154,315}},3);put(pn,hex(0xb8bcb4));edge(pn,hex(0x2a2c28),.7f,1.3f);put(ell(154.5f,315.6f,2.6f,2.6f),hex(0xff781a));
  }
  // magnifying glass over one beat
  float X=236,Y=300,R=62;if(on(3)){Mask hd=tube({{X+48,Y+52,7},{X+80,Y+92,9},{X+104,Y+124,10}});put(blur(hd,5),hex(0x050302),.7f,nullptr,-3,8);put(hd,[](float x,float y){return mix(hex(0x2b160a),hex(0x9a6031),ss(10,-10,(y-x)*.6f-38));});inner(hd,0,-3,5,hex(0x140a05),.6f);edge(hd,hex(0x1a0e07),.7f,2);}
  Mask gl=ell(X,Y,R,R);if(on(3)){put(blur(gl,9),hex(0x050302),.6f,nullptr,-3,10);put(gl,[=](float x,float y){return mix(hex(0xfaf0dc),hex(0xbfa988),ss(.55f,1.1f,hypotf(x-X-10,y-Y+12)/R));});for(int i=-5;i<=5;i++){put(line({{X+i*13.f,Y-R},{X+i*13.f,Y+R}},.8f),hex(0xc98a6a),.4f,&gl);put(line({{X-R,Y+i*13.f},{X+R,Y+i*13.f}},.8f),hex(0xc98a6a),.4f,&gl);}}
  if(on(4)){
  vector<P> b{{X-80,Y+18}};beat(b,X-64,Y+18,58,140);b.push_back({X+90,Y+18});put(trace2(b,3.4f),hex(0x3a1c14),.95f,&gl);
  }
  if(on(5)){
  Mask rg=shape([&](cairo_t*c){cairo_arc(c,X,Y,R+2,0,6.2832);cairo_set_line_width(c,7);cairo_stroke(c);});put(rg,[=](float x,float y){return mix(hex(0x6d4c22),hex(0xf2cd86),ss(50,-60,(y-Y)-(x-X)*.6f));});edge(rg,hex(0x2a1a0b),.7f,1.8f);put(blur(taper({{X-46,Y-14},{X-36,Y-36},{X-12,Y-49}},6),1.6f),hex(0xffffff),.7f,&gl);
  }
}
// ---- 7: the study on a desk ----
void study(){
  if(on(0))wood(hex(0x24160d),hex(0x7a5230),90,280,340);
  Mask p=poly({{34,172},{350,152},{366,660},{52,672}});put(blur(p,9),hex(0x040201),.8f,nullptr,5,8);put(p,[](float x,float y){return mul(mix(hex(0xc3a988),hex(0xf5e6cc),ss(330,20,hypotf(x-150,(y-260)*.9f))),.96f+.06f*fbm(x*.08f,y*.08f));});edge(p,hex(0x6a5338),.6f,1.6f);
  turn={190,300,-.05f,0};text("REPORT",58,196,8,800,hex(0x8a5a2a));put(line({{58,203},{326,203}},.8f),hex(0x5a4a3a),.7f);
  if(on(1))put(rrect(56,236,211,19,2),hex(0xffb25a),.6f);if(on(0)){const char*T[4]={"Brief structured respiration","practices enhance mood and","reduce physiological arousal"};for(int i=0;i<3;i++)text(T[i],58,230+i*21,18.2f,800,hex(0x1e1713));text("Balban et al.  Cell Reports Medicine, 2023",58,292,10,600,hex(0x5a4a3a));}
  auto lines=[&](float x,float y,float w,int n){for(int i=0;i<n;i++){float e=i==n-1?w*.55f:w-rnd(0,3);vector<P> q;put(blur(rrect(x,y+i*6.4f,e,2.1f,.6f),.35f),hex(0x4a3e34),.5f);}};
  lines(58,306,268,6);lines(58,358,128,34);lines(198,466,128,17);lines(198,358,128,16);turn=Turn();
  // glasses
  for(float x:{74.f,150.f}){Mask r=shape([&](cairo_t*c){cairo_translate(c,x,470);cairo_scale(c,33,28);cairo_arc(c,0,0,1,0,6.2832);cairo_identity_matrix(c);cairo_set_line_width(c,3.4*S);cairo_stroke(c);});Mask g=ell(x,470,32,27);put(blur(r,3),hex(0x120b06),.6f,nullptr,3,5);put(g,hex(0xdfeaf2),.16f);put(blur(taper({{x-20,462},{x-10,452},{x+4,449}},4),1),hex(0xffffff),.6f,&g);put(r,[](float x,float y){return mix(hex(0x2a1a10),hex(0x8a5a30),fbm(x*.12f,y*.12f));});edge(r,hex(0x140b06),.6f,1.2f);}
  for(auto q:{vector<P>{{104,462},{112,456},{120,462}},vector<P>{{42,464},{14,500},{-20,528}},vector<P>{{182,464},{214,506},{228,560}}}){put(blur(line(q,4),2.5f),hex(0x120b06),.5f,nullptr,3,5);put(line(q,3.2f),hex(0x55351d));}
  // mug from above
  {float x=330,y=182;Mask m=ell(x,y,44,44),i=ell(x,y,37,37);put(blur(m,7),hex(0x050302),.8f,nullptr,4,8);put(m,[=](float a,float b){return mix(hex(0x49606e),hex(0xb7c8cc),ss(40,-40,(b-y)+(a-x)*.6f));});put(i,[=](float a,float b){return mix(hex(0x3a1a0b),hex(0xa35f2c),ss(34,-20,(b-y)+(a-x)*.4f));});inner(i,3,4,6,hex(0x120805),.7f);edge(m,hex(0x1a1713),.7f,2);edge(i,hex(0x1a0e08),.6f,1.6f);put(blur(ell(x-12,y-12,10,4,-.7f),2),hex(0xffe0b0),.6f,&i);}
}
// ---- 8: woman at home, side view, letting the long breath go ----
void profile(){
  if(on(0)){
  put(all(),[](float x,float y){return mix(hex(0x7d5c4c),hex(0x2d2430),ss(30,330,hypotf(x-20,(y-270)*.8f)));});
  // bedroom: window with evening sky, curtain, lamp, headboard
  {Mask w=rrect(250,150,150,210,2);put(w,[](float,float y){return mix(hex(0x5f76a8),hex(0xd9a690),ss(170,350,y));});for(auto m:{rrect(322,150,5,210,1),rrect(250,250,150,5,1),rrect(244,146,8,220,1),rrect(244,358,160,8,1)})put(m,hex(0xcdbcae));Mask c=poly({{218,120},{262,120},{268,250},{258,400},{212,400}});put(c,[](float x,float){return mix(hex(0x7f6a7c),hex(0xc7a9b0),.5f+.5f*sinf(x*.55f));});
   put(blur(rrect(-10,372,380,90,20),3),hex(0x4a3242));put(blur(rrect(-10,430,380,230,6),4),hex(0x8d95b5));glow(blur(ell(16,250,40,46),32),hex(0xffc07a),.75f);Mask l=poly({{-20,212},{34,212},{48,268},{-20,268}});put(l,hex(0xffe2ae));put(rrect(6,268,6,110,2),hex(0x6a4a34));blurImage(3.4f);}
  }
  // plait behind, body, neck
  auto skinW=[](float x,float y){return mix(hex(0xc58063),hex(0xf5c4a0),ss(100,225,x+(300-y)*.18f)*(.93f+.07f*fbm(x*.2f,y*.2f)));};
  if(on(1)){
  Mask bd=blob({{96,416},{128,400},{170,402},{206,416},{240,450},{262,524},{270,664},{20,664},{30,524},{52,454}});put(blur(bd,8),hex(0x120a10),.6f,nullptr,-4,5);put(bd,[](float x,float y){return mix(hex(0x7a5a86),hex(0xd9b8dc),ss(60,240,x)*(.75f+.3f*fbm(x*.05f,y*.05f)));});inner(bd,4,-3,14,hex(0x2f1f3a),.6f);
  for(auto q:{vector<P>{{84,444},{100,504},{96,584}},vector<P>{{206,442},{214,504},{206,584}},vector<P>{{150,464},{160,524},{150,604}}})put(blur(taper(q,8),3),hex(0x4d3659),.5f,&bd);for(int i=0;i<34;i++){int ro=i/6;float x=46+(i%6)*40+(ro%2)*20,y=482+ro*30;y-=30;put(ell(x,y,2.6f,2.6f),hex(0xfff0d2),.7f,&bd);}edge(bd,hex(0x3a2745),.6f,2);
  Mask nk=blob({{116,340},{114,380},{104,410},{128,430},{170,432},{194,412},{190,392},{193,372},{200,356},{160,330}});put(nk,skinW);put(blur(taper({{204,372},{180,388},{150,384},{128,364}},22),8),hex(0x6d3828),.7f,&nk);put(blur(taper({{136,392},{152,420},{176,446}},4),1.8f),hex(0x9a5a42),.55f,&nk);inner(nk,4,0,9,hex(0x7a402e),.6f);edge(nk,LINE,.6f,2);
  Mask cl=blob({{88,400},{112,414},{150,426},{196,412},{214,420},{200,444},{152,456},{96,438}});put(blur(cl,3),hex(0x1c1024),.5f,nullptr,0,-2);put(cl,[](float x,float){return mix(hex(0x9a78a6),hex(0xecd2ec),ss(90,205,x));});inner(cl,1,-3,5,hex(0x3a2745),.55f);edge(cl,hex(0x3a2745),.6f,1.8f);
  }
  // head: face line from brow to chin
  if(on(2)){
  Mask f=blob({{150,206},{190,208},{216,222},{228,244},{231,262},{229,270},{235,282},{246,298},{247,304},{239,309},{234,311},{237,317},{243,321},{241,326},{242,331},{236,335},{234,341},{236,350},{230,362},{216,369},{194,367},{170,356},{148,342},{126,320},{114,280},{122,232}});
  put(blur(f,6),hex(0x150a0a),.45f,nullptr,-3,6);put(f,skinW);inner(f,-1,-5,12,hex(0x8a4a36),.5f);put(blur(ell(196,312,19,13),7),hex(0xe07f68),.42f,&f);put(blur(ell(207,238,14,16),6),hex(0xffe4cc),.6f,&f);put(blur(taper({{234,280},{241,294},{243,300}},4),1.6f),hex(0xffeedd),.7f,&f);
  put(blur(taper({{168,352},{190,356},{214,352}},12),6),hex(0x9a5a44),.4f,&f);put(blur(ell(214,276,12,7),4),hex(0x9a5a44),.38f,&f);
  // eye closed with lashes, brow, nostril, lips
  put(blur(taper({{200,272},{209,266},{220,268}},1.6f),.5f),hex(0x8a4d38),.7f);put(taper({{199,278},{207,283.5f},{216,283.5f},{223,279}},2.5f,.4f),hex(0x43201a),.95f);for(int i=0;i<6;i++){float x=205+i*3.2f;put(taper({{x,283},{x+1.6f,286.5f},{x+3.8f,288.6f}},1.1f,.5f),hex(0x43201a),.85f);}
  {vector<Hair> b;for(int i=0;i<70;i++){float t=rnd(),x=196+t*27,y=259-6*sinf(t*2.6f)+rnd(-1.4f,1.4f);b.push_back({{{x,y},{x-3,y+.2f},{x-6,y+1.4f}},rnd(.8f,1.3f),hex(0x3c2218),.65f});}strands(b,nullptr,.3f);}
  put(blur(ell(236,306.5f,3.4f,1.5f,-.35f),.5f),hex(0x4a1f16),.85f);put(blur(taper({{227,297},{224,304},{229,310}},1.8f),.5f),hex(0x9a583f),.7f);
  {Mask u=blob({{222,322},{231,317.5f},{238,317},{243.5f,320.5f},{241,324.5f},{232,325}}),l=blob({{224,325},{234,326},{241,326},{242.5f,331},{236,335},{229,331.5f}});for(auto*m:{&u,&l})put(blur(*m,.5f),m==&u?hex(0xb35a54):hex(0xd07a70));put(blur(ell(237,329,3,1.3f),.7f),hex(0xffd9cc),.7f);put(taper({{220,323.5f},{230,325.2f},{241.5f,325.2f}},1.9f,.4f),hex(0x552019),.9f);}
  edge(f,LINE,.7f,2.1f,[](float x,float y){return ss(176,206,x)*ss(0,14,y-206+x*0)+.35f*ss(330,350,y);});
  // ear
  {Mask e=blob({{148,276},{160,270},{168,280},{165,296},{158,310},{149,310},{145,294}});put(blur(e,2),hex(0x5a2c20),.4f,nullptr,-1,2);put(e,skinW);inner(e,1,-2,4,hex(0x8a4a36),.6f);put(blur(taper({{151,281},{160,277},{162,288},{155,298}},2.6f),.7f),hex(0x8a4634),.7f,&e);edge(e,LINE,.75f,1.9f);Mask r=ell(153,316,2.6f,2.6f);put(r,hex(0xf0c46a));put(ell(153.8f,315.2f,.9f,.9f),hex(0xfff6dc));edge(r,hex(0x5a3a1c),.6f,1);}
  // hair: short dark bob swept behind the ear, green band
  {Mask h=blob({{214,216},{190,196},{158,186},{122,192},{94,216},{80,254},{78,298},{86,338},{100,362},{122,366},{136,350},{142,322},{146,296},{150,274},{168,256},{194,240},{216,232}});put(blur(h,4),hex(0x1a0b0a),.5f,nullptr,2,4);put(h,[](float x,float y){return mix(hex(0x160d0d),hex(0x54301f),ss(80,210,x)*(1-.4f*ss(260,370,y)));});
   vector<Hair> s,n;for(int i=0;i<1700;i++){float t=rnd(),u=rnd(),a=-.55f-t*2.75f,R=44+u*52;float x=152+cosf(a)*R*(.82f+.1f*u),y=280+sinf(a)*R;if(t>.8f){x=80+u*62;y=rnd(280,364);}float an=t>.8f?1.62f-u*.15f:a-1.5708f,l=rnd(10,22),g=rnd()*(.35f+.65f*(.5f+.5f*sinf(u*26)))*ss(76,190,x);(i%3?s:n).push_back({{{x-cosf(an)*l*.5f,y-sinf(an)*l*.5f},{x,y},{x+cosf(an)*l*.5f,y+sinf(an)*l*.5f}},i%3?rnd(1.4f,3):rnd(.4f,.8f),mix(hex(0x1c0f0d),hex(0xd49a62),g),.45f});}Mask c=blur(h,.7f);strands(s,&c,.35f);strands(n,&c);
   Mask bnd=line({{186,192},{172,212},{160,238},{150,268}},9);bnd=both(bnd,h);put(blur(bnd,2),hex(0x0c0605),.6f,&h,-2,2);put(bnd,[](float,float y){return mix(hex(0xa9c7a0),hex(0x4d7358),ss(196,268,y));});inner(bnd,1,-1,2.4f,hex(0x1f3427),.5f);edge(bnd,hex(0x1f3427),.6f,1.4f);edge(h,hex(0x1a0d0b),.55f,1.8f);}
  }
  if(on(3))airStream({{246,327},{270,328},{298,336},{326,332},{356,344}},17,hex(0xcfe2f6),.75f);
}
// ---- 9: mood chart ----
void face5(float x,float y,float r,float m,bool lit){Mask c=ell(x,y,r,r);put(c,lit?hex(0xffa24a):hex(0xf1dfc0));Mask e=shape([&](cairo_t*q){cairo_arc(q,x,y,r,0,6.2832);cairo_set_line_width(q,2);cairo_stroke(q);});put(e,hex(0x322510));for(int s=-1;s<=1;s+=2){put(ell(x+s*r*.36f,y-r*.18f,1.9f,2.6f),hex(0x322510));put(line({{x+s*r*.2f,y-r*.5f-(m<0?2.5f:0)},{x+s*r*.55f,y-r*.5f+(m<0?1:-1)}},1.5f),hex(0x322510));}put(line({{x-r*.48f,y+r*.42f-m*r*.2f},{x,y+r*.42f+m*r*.26f},{x+r*.48f,y+r*.42f-m*r*.2f}},2),hex(0x322510));}
void mood(){
  if(on(0))wood(hex(0x2a190e),hex(0x5d3e25),190,380,330);
  if(on(1)){
  text("1 month",22,232,25,700,hex(0xffffff));{text("MOOD",212,232,30,800,hex(0xff781a));Mask a=shape([](cairo_t*c){cairo_move_to(c,327,208);cairo_line_to(c,340,222);cairo_line_to(c,331.5,222);cairo_line_to(c,331.5,232);cairo_line_to(c,322.5,232);cairo_line_to(c,322.5,222);cairo_line_to(c,314,222);cairo_close_path(c);cairo_fill(c);});put(a,hex(0xff781a));}
  }
  auto bar=[&](const char*t,float y,float x1,C c){text(t,26,y-9,11.5f,700,c);put(blur(line({{26,y},{x1,y}},4),4),c,.25f);put(line({{26,y},{x1,y}},3.4f),c);put(shape([&](cairo_t*q){cairo_move_to(q,x1+11,y);cairo_line_to(q,x1-3,y-7);cairo_line_to(q,x1-3,y+7);cairo_close_path(q);cairo_fill(q);}),c);};
  if(on(2)){bar("Sighing",272,306,hex(0xff781a));bar("Meditation",306,196,hex(0xd8c9b4));}if(on(0))text("Balban et al., 2023. Arrows not to scale.",338,328,8.4f,500,hex(0xb5a48f),1,2);
  if(on(0)){
  Mask p=poly({{14,350},{344,344},{348,462},{18,470}});put(blur(p,7),hex(0x040201),.75f,nullptr,3,7);put(p,[](float x,float y){return mul(mix(hex(0xbfa684),hex(0xf3e3c8),ss(300,30,hypotf(x-150,(y-390)*1.2f))),.96f+.07f*fbm(x*.07f,y*.07f));});edge(p,hex(0x5d4830),.6f,1.6f);
  turn={180,405,-.02f,0};Mask in=shape([](cairo_t*c){cairo_rectangle(c,24,356,314,104);cairo_set_line_width(c,1);cairo_stroke(c);});put(in,hex(0x322510),.8f);const char*L[6]={"AWFUL","LOW","MEH","OKAY","GOOD","GREAT"};for(int i=0;i<6;i++){float x=52+i*51.6f;face5(x,392,20,-1+i*.4f,i==LITF);text(L[i],x,432,8,800,hex(0x322510),1,1);}text("How do you feel today?   (example card)",32,452,9,600,hex(0x5a4326));turn=Turn();
  // candle and matches
  {float x=292,y=536;Mask d=ell(x,y,62,44),q=ell(x,y,48,33);put(blur(d,8),hex(0x040201),.8f,nullptr,-2,9);put(d,[=](float a,float b){return mix(hex(0x6f675c),hex(0xe4dac8),ss(50,-40,(b-y)+(a-x)*.3f));});put(q,hex(0xb3a896));edge(d,hex(0x2a221a),.7f,2);edge(q,hex(0x5a5044),.6f,1.5f);Mask c=ell(x,y-6,25,20);put(blur(c,4),hex(0x201812),.6f,nullptr,-3,5);put(c,[=](float a,float b){return mix(hex(0xfff0c8),hex(0xe0a75e),ss(0,26,hypotf(a-x,b-y+8)));});edge(c,hex(0x8a5a2c),.6f,1.6f);if(on(4)){Mask fl=blob({{x,y-40},{x+6,y-24},{x+4,y-11},{x-4,y-11},{x-6,y-24}});glow(blur(ell(x,y-20,26,30),20),hex(0xffb050),.75f);put(blur(fl,.8f),[=](float,float b){return mix(hex(0xffffff),hex(0xffb347),ss(y-16,y-40,b));});}}
  }
}
// ---- 10: the approved picture ----
void tableScene(){cabin();table();body();head();armChest();tableThings();armMug();steam();}
// ---- 12: inside the chest, the beat slows ----
void reset(){
  if(on(0)){
  dark(hex(0x33211b),180,320,320,.9f);Mask mu=blob({{-60,-60},{180,-60},{420,-60},{420,340},{420,700},{180,700},{-60,700},{-60,340}});put(mu,[](float x,float y){return mix(hex(0x5a2824),hex(0xa85648),.3f+.6f*fbm(x*.03f,y*.09f));});
  }
  Mask cv=blob({{40,214},{110,196},{180,206},{250,196},{320,214},{342,300},{344,400},{318,446},{250,428},{180,420},{110,428},{42,446},{16,400},{18,300}});
  if(on(0)){
  for(int k=-1;k<=1;k+=2)for(int i=0;i<5;i++){float x=180+k*(163+i%2*3-(i==0?22:0)),y=226+i*48.f;Mask r=ell(x,y,13,10,k*.4f),q=ell(x,y,8.5f,6,k*.4f);put(blur(r,3),hex(0x200c0a),.6f,nullptr,0,3);put(r,hex(0xe9dbc0));put(q,[](float a,float b){return mix(hex(0xb0705a),hex(0xe0a88c),fbm(a*.5f,b*.5f));});inner(r,1,-2,3,hex(0x6a5038),.5f);edge(r,hex(0x5a3a2a),.7f,1.7f);}
  }
  if(on(0))put(blur(cv,3),hex(0x100807));if(on(1))lungs(180,318,1.66f,hex(0xe79a83),1,.2f);Mask vd=blob({{150,206},{180,214},{212,206},{226,300},{250,380},{214,420},{180,418},{146,418},{128,372},{140,300}});if(on(2))put(blur(vd,7),hex(0x1c0d0b),.88f);
  if(on(2)){
  Mask di=blob({{20,440},{60,410},{120,398},{180,408},{240,398},{300,410},{342,440},{342,470},{180,462},{18,470}});put(blur(di,4),hex(0x140606),.6f,nullptr,0,-3);put(di,[](float x,float y){return mix(hex(0xc7685a),hex(0x7a302b),ss(398,460,y)*(.7f+.4f*fbm(x*.2f,y*.05f)));});edge(di,hex(0x5a201c),.6f,2);
  }
  if(on(3))heart(176,322,1.42f);if(on(4))for(int i=0;i<3;i++){float r=74+i*20;Mask g=shape([&](cairo_t*c){cairo_arc(c,182,324,r,0,6.2832);cairo_set_line_width(c,2.2-.5*i);cairo_stroke(c);});glow(blur(g,1.6f),hex(0xffb070),.75f-.2f*i);glow(blur(g,6),hex(0xff8a3c),.6f-.16f*i);}
  if(on(4))nerve({{104,176},{114,226},{128,262},{146,290}},3.4f);
  if(on(4)){
  Mask b=rrect(18,452,324,70,6);put(blur(b,6),hex(0x000000),.7f,nullptr,0,4);put(b,hex(0x0a0908),.95f);edge(b,hex(0x5a4a3c),.7f,1.4f);vector<P> v{{26,502}};float x=30;for(float w:{38.f,42.f,50.f,64.f,84.f}){beat(v,x,502,36,min(w,44.f));x+=w;}v.push_back({x,502});Mask t=trace2(v,1.8f);glow(blur(t,3),hex(0xffd9a0),.7f);put(t,hex(0xfff4e0));glow(blur(ell(x,502,5,5),4),hex(0xff781a),1);put(ell(x,502,2.8f,2.8f),hex(0xff9a4a));
  }
}
#ifndef FILM
int main(int ac,char**av){
  if(ac<3){fprintf(stderr,"usage: scenes NUMBER out.ppm [scale=3]\n");return 1;}int n=atoi(av[1]);start(ac>3?atof(av[3]):3);rng.seed(7);
  auto body2=[&](float x,float y,float z,const std::function<void()>&f,bool room){camera(x,y,z);f();if(!room)screen();if(room){}};
  const char*cap="";bool room=false;
  switch(n){
   case 1: body2(189,298,3.1f,[]{nose(false);},true);cap="Take a #second / breath in";break;
   case 2: body2(182,344,1.0f,glassChest,true);cap="~then #sigh ~it / out slowly,";break;
   case 3: sacs();cap="opens #tiny / air sacs,";break;
   case 4: stale();cap="~clear out / more #stale air.";break;
   case 5: heartNerve();cap="calm the / #nerve running";break;
   case 6: chart();cap="Scientists / are #still working";break;
   case 7: study();cap="In #one trial,";break;
   case 8: profile();cap="~people practiced / this #sigh";break;
   case 9: mood();cap="~their mood / #rose more";break;
   case 10:tableScene();room=true;cap="~calm may be / one #sigh away.";break;
   case 11:body2(189,318,2.45f,[]{nose(true);},true);cap="That #sigh";break;
   case 12:reset();cap="It's your / #reset button.";break;
   case 13:body2(184,298,1.45f,[]{Man o;o.calm=true;o.dens=1.6f;o.wide=.75f;cabin();table();body(o);Mask r=both(tube({{260,410,20},{286,442,23},{300,480,23},{296,520,20}}),rrect(-20,-20,420,498.6f,.1f));put(blur(r,5),hex(0x050302),.6f,nullptr,-4,6);cloth(r,230,330,1.2f);edge(r,hex(0x262a28),.45f,1.7f,[](float x,float y){return ss(24,44,hypotf(x-256,y-398));});head(o);armChest();},true);cap="Save this / for #tonight.";break;
   default:fprintf(stderr,"scenes 1 to 13\n");return 1;}
  grade(room);
  if(n==1||n==2||n==12)tag("Illustration",18,n==12?541:534,false,7.5f,hex(0xa89a8c),500);
  if(n==3)tag("AIR SACS (ALVEOLI)",344,178,true);if(n==4)tag("STALE AIR OUT",206,190);if(n==5)tag("VAGUS NERVE",96,196);
  caption(cap);save(av[2]);
}
#endif
