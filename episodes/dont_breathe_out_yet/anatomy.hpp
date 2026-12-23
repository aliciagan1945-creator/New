// See-through body parts: lungs with their air tubes, ribs, heart, air sacs, nerve. Every part takes a centre and a size.
#pragma once
#include "../../cpp/ice_cube_style/boatman.hpp"
const C BONE=hex(0xeadec4), NERVE=hex(0xfc9160), GOLD=hex(0xe3aa70), LUNG=hex(0xe29e8c), ART=hex(0x9d3739), VEIN=hex(0x4d5f8c), AIR=hex(0x9cc4ee);
inline vector<P> at(vector<P> v,float cx,float cy,float s){for(auto&p:v)p={cx+p.x*s,cy+p.y*s};return v;}
inline Mask all(){return shape([](cairo_t*c){cairo_paint(c);});}
inline Mask join(const Mask&a,const Mask&b){Mask m;m.x0=max(0,min(a.x0,b.x0));m.y0=max(0,min(a.y0,b.y0));m.x1=min(W,max(a.x1,b.x1));m.y1=min(H,max(a.y1,b.y1));m.v.resize(size_t(m.x1-m.x0)*(m.y1-m.y0));for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)m.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]=max(a.at(x,y),b.at(x,y));return m;}
inline Mask lungR(float x,float y,float s){return blob(at({{-15,-58},{-30,-80},{-47,-66},{-61,-26},{-70,24},{-73,68},{-54,72},{-28,58},{-15,40},{-12,0}},x,y,s));}
inline Mask lungL(float x,float y,float s){return blob(at({{15,-58},{30,-80},{47,-66},{61,-26},{70,24},{73,70},{54,74},{34,62},{38,40},{24,20},{13,0}},x,y,s));}
// one air tube that keeps splitting
inline void branch(vector<Hair>&h,float x,float y,float a,float len,float w,int n,C c,float al){P e{x+cosf(a)*len,y+sinf(a)*len},m{(x+e.x)/2+rnd(-1,1)*len*.08f,(y+e.y)/2+rnd(-1,1)*len*.08f};h.push_back({{{x,y},m,e},w,c,al});if(!n)return;for(int s=-1;s<=1;s+=2)branch(h,e.x,e.y,a+s*rnd(.32f,.62f),len*rnd(.66f,.86f),w*.68f,n-1,c,al);}
inline void lungs(float x,float y,float s,C tint,float alpha,float air=0,C airC=AIR){
  Mask m[2]={lungR(x,y,s),lungL(x,y,s)};
  for(int k=0;k<2;k++){glow(blur(m[k],7*s),mul(tint,.8f),.38f*alpha);put(m[k],[=](float px,float py){float n=fbm(px*.09f/s,py*.09f/s);return mix(mul(tint,.62f),tint,ss(y+80*s,y-70*s,py)*.6f+.5f*n);},alpha);
    vector<Hair> t;for(int i=0;i<170;i++){float px=x+(k?1:-1)*rnd(12,74)*s,py=y+rnd(-80,74)*s;t.push_back({{{px,py},{px+rnd(-3,3)*s,py+rnd(-3,3)*s},{px+rnd(-6,6)*s,py+rnd(-6,6)*s}},.8f*s,mix(tint,hex(0xffe6da),.6f),.28f});}strands(t,&m[k],.4f*s);
    put(blur(line(at(k?vector<P>{{20,-14},{40,6},{70,34}}:vector<P>{{-13,-8},{-38,-2},{-66,2}},x,y,s),1.3f*s),.5f*s),hex(0x6b3a30),.55f*alpha,&m[k]);if(!k)put(blur(line(at({{-13,18},{-34,34},{-60,62}},x,y,s),1.3f*s),.5f*s),hex(0x6b3a30),.5f*alpha,&m[k]);
    if(air>0){vector<Hair> q;for(int i=0;i<150;i++){float px=x+(k?1:-1)*rnd(14,70)*s,py=y+rnd(-70,68)*s,r=rnd(.5f,2)*s;q.push_back({{{px,py},{px+.1f,py},{px+.2f,py}},r*2,airC,.5f});}strands(q,&m[k],1.0f*s);glow(blur(m[k],3*s),airC,air*.3f);}
    inner(m[k],0,-3*s,8*s,hex(0x3a1c18),.5f*alpha);inner(m[k],0,2*s,3*s,hex(0xffe9dc),.4f*alpha);edge(m[k],hex(0xf0cdbd),.75f*alpha,1.6f);}
}
inline void airTubes(float x,float y,float s,C c,float top=-150){
  auto g=rng;rng.seed(5);vector<Hair> h;for(int k=-1;k<=1;k+=2){branch(h,x+k*17*s,y-30*s,1.5708f-k*1.05f,17*s,5*s,5,c,.8f);branch(h,x+k*17*s,y-30*s,1.5708f-k*.35f,24*s,4.2f*s,5,c,.8f);branch(h,x+k*14*s,y-34*s,1.5708f-k*2.0f,14*s,3.6f*s,4,c,.75f);}
  Mask in=join(lungR(x,y,s*.97f),lungL(x,y,s*.97f));strands(h,&in,.25f*s);rng=g;
  Mask t=tube({{x,y+top*s,7*s},{x,y-90*s,7*s},{x,y-52*s,7*s}}),a=tube({{x,y-54*s,6*s},{x-9*s,y-40*s,5*s},{x-19*s,y-28*s,4*s}}),b=tube({{x,y-54*s,6*s},{x+9*s,y-40*s,5*s},{x+19*s,y-28*s,4*s}});t=join(t,join(a,b));
  put(t,[=](float px,float){return mix(mul(c,.6f),c,ss(x-8*s,x+6*s,px));},.93f);for(float v=top+6;v<-56;v+=7)put(blur(taper({{x-7*s,y+v*s},{x,y+(v+2.4f)*s},{x+7*s,y+v*s}},1.8f*s,.6f),.35f*s),hex(0x6a5138),.6f,&t);inner(t,0,-1*s,3*s,hex(0x4a3524),.4f);edge(t,hex(0xfff3dc),.7f,1.4f);
}
inline void ribs(float x,float y,float s,float a){
  for(int i=0;i<8;i++){float v=-78+i*19.f,w=44+i*5.5f-(i>5?(i-5)*3:0);for(int k=-1;k<=1;k+=2){Mask r=shape([&](cairo_t*c){auto q=curve(at({{k*7.f,v+8-i*1.5f},{k*w*.55f,v+4+i*1.6f},{k*w,v+9+i*1.2f},{k*(w+15),v+24},{k*(w+19),v+37}},x,y,s));trace(c,q);cairo_set_line_width(c,5.2f*s);cairo_stroke(c);});put(r,[=](float px,float){return mix(mul(BONE,.62f),BONE,ss(x-80*s,x+80*s,px));},.42f*a);edge(r,hex(0xfff1d6),.65f*a,1.2f);}}
  Mask st=blob(at({{-7,-84},{0,-82},{7,-84},{8,-60},{5,-40},{7,10},{4,40},{0,50},{-4,40},{-7,10},{-5,-40},{-8,-60}},x,y,s));put(st,BONE,.4f*a);edge(st,hex(0xfff1d6),.6f*a,1.2f);
  for(int k=-1;k<=1;k+=2){Mask c=tube({{x+k*8*s,y-84*s,4*s},{x+k*36*s,y-92*s,3.2f*s},{x+k*74*s,y-88*s,3.8f*s}});put(c,BONE,.45f*a);edge(c,hex(0xfff1d6),.6f*a,1.2f);}
}
inline void heart(float x,float y,float s,float al=1){
  auto vess=[&](vector<K> k,C c){for(auto&q:k)q={x+q.x*s,y+q.y*s,q.r*s};Mask m=tube(k);put(blur(m,2*s),hex(0x0c0505),.5f*al,nullptr,-1*s,2*s);put(m,[=](float px,float){return mix(mul(c,.6f),mix(c,hex(0xffd0b8),.22f),ss(x-24*s,x+30*s,px));},al);inner(m,.5f*s,-1.5f*s,3*s,hex(0x2a0d0e),.5f*al);inner(m,-1*s,1*s,1.4f*s,hex(0xffd9c4),.35f*al);edge(m,hex(0x541f1c),.7f*al,1.8f);return m;};
  vess({{-17,-60,5.5f},{-18,-38,6},{-17,-14,7}},hex(0x5c6a94));vess({{-16,26,6},{-17,44,5.4f},{-18,58,5}},hex(0x5c6a94));
  vess({{2,-14,8},{-3,-36,8},{8,-50,8},{22,-42,7.4f},{26,-20,6.4f}},hex(0xb8463f));for(float k:{0.f,9.f,17.f})vess({{1+k,-48,3},{1+k*1.2f,-62,2.8f},{k*1.7f-1,-74,2.6f}},hex(0xb8463f));
  vess({{12,-4,8},{14,-22,7.6f},{25,-32,6},{36,-34,5}},hex(0x6d7199));
  Mask h=blob(at({{-20,-18},{-6,-24},{10,-20},{26,-19},{37,-6},{39,14},{33,34},{22,52},{12,56},{-2,46},{-17,32},{-27,14},{-28,-4}},x,y,s));
  put(blur(h,4*s),hex(0x080303),.6f*al,nullptr,-3*s,4*s);put(h,[=](float px,float py){return mix(hex(0x7c2c2a),hex(0xd97a62),ss(x-30*s,x+34*s,px)*(.75f+.35f*fbm(px*.1f/s,py*.1f/s)));},al);
  vector<Hair> f;for(int i=0;i<260;i++){float px=x+rnd(-28,38)*s,py=y+rnd(-22,56)*s,a=2.0f+rnd(-.2f,.2f)-(px-x)/s*.012f;f.push_back({{{px,py},{px+cosf(a)*5*s,py+sinf(a)*5*s},{px+cosf(a)*10*s,py+sinf(a)*10*s}},1.1f*s,rnd()<.5f?hex(0xf0a088):hex(0x6d2422),.18f});}strands(f,&h,.4f*s);
  Mask fat=line(at({{-25,2},{-8,4},{12,-4},{34,-8}},x,y,s),7*s);put(blur(fat,1.5f*s),hex(0xe8c37e),.6f*al,&h);
  auto cor=[&](vector<P> p,float w,C c){auto q=at(p,x,y,s);put(blur(taper(q,w*s*1.5f),.5f*s),hex(0x3c1010),.5f*al,&h,0,.8f*s);put(taper(q,w*s),c,al,&h);};
  cor({{8,-10},{14,6},{15,24},{17,42},{14,54}},2.4f,hex(0xc23c36));cor({{14,10},{22,18},{26,30}},1.6f,hex(0xc23c36));cor({{15,22},{6,30},{2,40}},1.5f,hex(0xc23c36));cor({{-14,-6},{-18,10},{-14,26},{-2,38}},2.1f,hex(0xc23c36));cor({{11,-8},{18,8},{20,26},{21,44}},1.4f,hex(0x56669a));cor({{-16,12},{-6,18},{2,20}},1.2f,hex(0x56669a));cor({{20,16},{30,16},{35,24}},1.3f,hex(0xc23c36));
  inner(h,2*s,-5*s,10*s,hex(0x32100f),.7f*al);put(blur(ell(x+23*s,y+2*s,7*s,4*s,-.4f),2.4f*s),hex(0xffd8c4),.6f*al,&h);put(blur(ell(x+30*s,y+18*s,2.4f*s,6*s,.2f),1.3f*s),hex(0xffe6d8),.45f*al,&h);edge(h,hex(0x541f1c),.8f*al,2.1f);
}
// a nerve: pale cord with orange signals running along it
inline void nerve(const vector<P>&p,float w,float sig=1){put(blur(line(p,w*1.5f),1),hex(0x0a0504),.5f,nullptr,0,1.5f);Mask m=line(p,w);put(m,hex(0xe9c9a4));edge(m,hex(0x8d6844),.6f,1.2f);glow(blur(line(p,w*1.6f),w*1.4f),NERVE,.5f*sig);auto q=curve(p);float d=0;for(size_t i=1;i<q.size();i++){d+=hypotf(q[i].x-q[i-1].x,q[i].y-q[i-1].y);if(d>w*3.6f){d=0;glow(blur(ell(q[i].x,q[i].y,w*.75f,w*.75f),w*.7f),hex(0xff9a50),.95f*sig);put(blur(ell(q[i].x,q[i].y,w*.32f,w*.32f),w*.15f),hex(0xfff0d0),.95f*sig);}}}
// one air sac. open 0 = flat and wrinkled, 1 = round and full
inline void sac(float x,float y,float r,float open){
  vector<P> v;for(int i=0;i<16;i++){float a=i*.3927f,k=mixf(.80f+.10f*sinf(a*3+x)-.16f*ss(.7f,0,fabsf(a-4.7f)),1,open);v.push_back({x+cosf(a)*r*k*(open<.5f?1.05f:1),y+sinf(a)*r*k*mixf(.62f,1,open)});}Mask m=blob(v);C a=mix(hex(0x6b4a4e),hex(0xb35a50),open),b=mix(hex(0xb58d8c),hex(0xf6bfa9),open);
  put(blur(m,r*.16f),hex(0x140708),.6f,nullptr,-r*.06f,r*.14f);put(m,[=](float px,float py){return mix(b,a,ss(.15f,1.15f,hypotf(px-(x+r*.32f),py-(y-r*.36f))/r));});
  vector<Hair> h;for(int i=0;i<(open>.5f?15:7);i++){float t=rnd(0,6.28f),q=rnd(.1f,.9f)*r,px=x+cosf(t)*q,py=y+sinf(t)*q,u=rnd(0,6.28f);C c=i%2?hex(0xc0403c):hex(0x5a6ea6);vector<P> p{{px,py}};for(int k=0;k<4;k++){u+=rnd(-.8f,.8f);px+=cosf(u)*r*.24f;py+=sinf(u)*r*.24f;p.push_back({px,py});}h.push_back({p,r*.055f,c,.35f+.4f*open});}strands(h,&m,r*.012f);
  if(open<.5f)for(int i=-1;i<=1;i++)put(blur(taper({{x-r*.6f,y+i*r*.2f},{x,y+i*r*.26f+r*.05f},{x+r*.6f,y+i*r*.16f}},r*.07f),r*.03f),hex(0x4a2a2e),.6f,&m);
  inner(m,r*.05f,-r*.12f,r*.26f,mix(hex(0x2a2024),hex(0x6b2622),open),.7f);inner(m,-r*.06f,r*.06f,r*.08f,hex(0xffe9de),.4f*open+.1f);if(open>.5f){put(blur(ell(x+r*.36f,y-r*.42f,r*.26f,r*.15f,.6f),r*.07f),hex(0xfffaf4),.8f,&m);}edge(m,mix(hex(0x4a2c2e),hex(0x7c3a32),open),.7f,2);
}
// small tag beside a body part
inline void tag(const char*t,float x,float y,bool right=false,float z=9.5f,C c=hex(0xffffff),int w=800){static Font f("Figtree.ttf");std::string s=t;float sp=z*.09f,wd=f.width(s,z,w)+sp*s.size();if(right)x-=wd;Mask m=shape([&](cairo_t*q){float X=x;for(char ch:s){std::string o(1,ch);f.draw(q,o,X,y,z,w);X+=f.width(o,z,w)+sp;}});put(blur(m,2),hex(0x000000),.7f);put(m,c);}
inline void text(const std::string&t,float x,float y,float z,int w,C c,float a=1,int align=0){static Font f("Figtree.ttf");x-=f.width(t,z,w)*align/2.f;put(shape([&](cairo_t*q){f.draw(q,t,x,y,z,w);}),c,a);}
