// Facebook pictures for the page "Easy Remedy". usage: page profile|cover out.ppm   (run from cpp/ice_cube_style, or: sh page.sh)
#include "../../episodes/dont_breathe_out_yet/anatomy.hpp"
void leaf(float x,float y,float a,float l,float w,float lit=1){auto P2=[&](float u,float v){return P{x+cosf(a)*u*l-sinf(a)*v*w,y+sinf(a)*u*l+cosf(a)*v*w};};Mask m=blob({P2(0,0),P2(.25f,-.42f),P2(.6f,-.42f),P2(1,0),P2(.6f,.42f),P2(.25f,.42f)});
  put(blur(m,1.5f),hex(0x0a0d06),.5f,nullptr,-1,2.5f);put(m,[=](float px,float py){float v=(-(px-x)*sinf(a)+(py-y)*cosf(a))/w;return mul(mix(hex(0x4c7a3a),hex(0xa9cf74),ss(.4f,-.4f,v)),lit);});inner(m,1,-1.5f,3,hex(0x1f3a18),.55f);put(blur(line({P2(.03f,0),P2(.5f,.03f),P2(.93f,0)},.9f),.3f),hex(0xdff0b4),.7f,&m);
  for(int i=1;i<5;i++)for(int s=-1;s<=1;s+=2)put(blur(line({P2(i*.18f,0),P2(i*.18f+.13f,s*.32f)},.5f),.25f),hex(0xdff0b4),.45f,&m);edge(m,hex(0x20351a),.7f,1.5f);}
void title(const std::string&t,float x,float y,float z,C c,int al){static Font f("Figtree.ttf");x-=f.width(t,z,800)*al/2;Mask m=shape([&](cairo_t*q){f.draw(q,t,x,y,z,800);});put(blur(m,z*.12f),hex(0x000000),.65f,nullptr,0,z*.03f);put(m,c);}
void finish(float k,float dark){screen();float w=W/S,h=H/S;for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=(x/S-w/2)/(w/2),v=(y/S-h/2)/(h/2),q=k*(1-dark*ss(.55f,1.35f,hypotf(u,v)));C&d=img[size_t(y)*W+x];d={cl(d.r*q),cl(d.g*q),cl(d.b*q)};}}
void profile(){                                              // words and a symbol only: mortar and pestle with fresh leaves
  start(3);H=W;img.assign(size_t(W)*H,{0,0,0});
  put(all(),[](float x,float y){return mix(hex(0x3f7a45),hex(0x0f2a1a),ss(10,200,hypotf(x-180,y-130)));});glow(blur(ell(180,120,70,60),30),hex(0xd8e88a),.30f);
  leaf(172,122,-2.45f,80,42);leaf(186,122,-.95f,66,36);leaf(178,124,-1.72f,94,46);
  Mask ps=tube({{196,140,8},{226,92,7},{250,52,10.5f}});put(blur(ps,4),hex(0x07140b),.6f,nullptr,-2,5);put(ps,[](float x,float y){return mix(hex(0xb98a55),hex(0xffe3b4),ss(-16,14,(x-226)*.8f+(y-92)*.5f));});inner(ps,2,-2,5,hex(0x6b421c),.5f);edge(ps,hex(0x3a220e),.75f,2.4f);
  Mask bw=blob({{102,124},{108,150},{124,176},{146,190},{180,194},{214,190},{236,176},{252,150},{258,124},{220,128},{180,130},{140,128}}),ft=blob({{146,186},{140,200},{150,206},{180,208},{210,206},{220,200},{214,186},{180,190}}),rm=rrect(94,112,172,19,9.5f);
  auto cream=[](float x,float y){return mix(hex(0xc79f6b),hex(0xfff1d6),ss(100,236,x)*(1-.25f*ss(130,200,y)));};
  for(auto*m:{&ft,&bw,&rm}){put(blur(*m,4),hex(0x07140b),.55f,nullptr,-1,5);put(*m,cream);inner(*m,2,-4,9,hex(0x7a4f24),.5f);edge(*m,hex(0x3a220e),.75f,2.4f);}
  put(blur(taper({{232,142},{224,162},{208,178}},8),2.4f),hex(0xffffff),.65f,&bw);leaf(180,172,-1.57f,34,20);
  screen();title("Easy",180,257,54,hex(0xffffff),1);title("Remedy",180,306,54,hex(0xffc06b),1);
}
void cover(){
  S0=S=2;W=1640;H=720;img.assign(size_t(W)*H,{0,0,0});camera(-12,369,.86f);Man o;o.calm=true;
  cabin();table();
  glow(blur(ell(-190,300,150,80),60),hex(0xc98a44),.22f);
  body(o);head(o);armChest();tableThings();armMug();steam();
  // honey jar
  {float x=-52;put(blur(ell(x-4,537,34,8),4),hex(0x050302),.8f,&tb);Mask j=blob({{x-26,470},{x-30,484},{x-31,512},{x-27,534},{x,539},{x+27,534},{x+31,512},{x+30,484},{x+26,470}});put(j,[=](float a,float b){return mix(hex(0xa35a12),hex(0xffc24a),ss(x-30,x+26,a)*(1-.35f*ss(480,540,b)));});inner(j,3,-3,8,hex(0x4a2206),.6f);put(blur(taper({{x+19,482},{x+22,502},{x+18,524}},5),1.6f),hex(0xfff2c4),.75f,&j);Mask lb=rrect(x-20,494,36,24,3);put(lb,hex(0xf3e3c8));edge(lb,hex(0x6a4a24),.5f,1);text("HONEY",x-2,509.5f,8.5f,800,hex(0x5a3414),1,1);edge(j,hex(0x3a1c08),.75f,2);
   Mask c=rrect(x-27,456,54,16,4);put(c,[=](float a,float){return mix(hex(0x4a2c16),hex(0xb07a40),ss(x-27,x+24,a));});inner(c,0,3,2,hex(0xf0c07c),.4f);edge(c,hex(0x22130a),.75f,1.8f);reflect(join(j,c),538,.5f,30,tb);}
  // bunch of mint tied with string, garlic
  {put(blur(ell(-176,522,66,9),5),hex(0x050302),.75f,&tb);for(int i=0;i<4;i++)put(line({{-128,512+i*3.f},{-108,510+i*4.f},{-92,506+i*6.f}},2.2f),hex(0x6b8a48));struct L{float x,y,a,l;};for(L q:vector<L>{{-206,512,2.75f,40},{-200,522,3.35f,42},{-186,506,2.35f,38},{-184,524,3.6f,36},{-166,508,2.1f,34},{-168,518,2.95f,44},{-150,510,2.5f,36},{-148,520,3.4f,38},{-132,512,2.8f,34}})leaf(q.x,q.y,q.a,q.l,19,.92f);put(line({{-126,506},{-123,515},{-126,524}},4),hex(0xd8b983));edge(line({{-126,506},{-123,515},{-126,524}},4),hex(0x5a4024),.6f,1);}
  {float x=-270,y=512;put(blur(ell(x-3,y+18,28,7),4),hex(0x050302),.8f,&tb);Mask g=blob({{x,y-30},{x+5,y-16},{x+22,y-6},{x+25,y+9},{x+12,y+19},{x-12,y+19},{x-25,y+9},{x-22,y-6},{x-5,y-16}});put(g,[=](float a,float){return mix(hex(0xb3a08c),hex(0xfff4e2),ss(x-24,x+18,a));});for(int i=-1;i<=1;i++)put(blur(taper({{x+i*3.f,y-18},{x+i*13.f,y},{x+i*7.f,y+18}},2),.7f),hex(0x9a7c86),.6f,&g);inner(g,2,-3,6,hex(0x5a4640),.5f);edge(g,hex(0x5a463a),.7f,1.7f);}
  glow(blur(ell(330,260,40,60),46),hex(0xc97a34),.16f);finish(1.12f,.55f);
  title("Easy",102,112,74,hex(0xffffff),0);title("Remedy",102,180,74,hex(0xffb765),0);text("Simple home tips to help you feel better",105,212,15.6f,600,hex(0xf0e2cd));
  leaf(284,102,-.55f,40,21);leaf(284,104,-1.75f,34,19);
}
int main(int c,char**v){if(c<3)return 1;if(v[1][0]=='p')profile();else cover();save(v[2]);}
