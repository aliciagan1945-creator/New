// Small classroom: plank floor, painted walls, window, and a blackboard with a chalk fire. Open towards +z.
#pragma once
#include "../core/solids.hpp"
namespace school{
inline Mesh room(){Mesh m;Rng g(4);solid::box(m,{0,-.16f,1},{5,0,0},{0,.05f,0},{0,0,5},hex(0x3a2414),.9f);for(int i=0;i<34;i++){float x=-5+i*.3f+.15f;for(int k=0;k<4;k++){float z=-2.5f+k*2.2f+(i%2)*.9f;V3 c=mix(hex(0x8a5a32),hex(0xb67f49),g.f());solid::box(m,{x,-.05f,z},{.1495f,0,0},{0,.05f,0},{0,0,1.095f},c,.45f,0,i*7+k);}}
  V3 wall=hex(0xe9c98a),low=hex(0x3f8f8a);solid::box(m,{0,2.8f,-2.6f},{5,0,0},{0,2.0f,0},{0,0,.05f},wall,.9f);solid::box(m,{0,.42f,-2.58f},{5,0,0},{0,.42f,0},{0,0,.05f},low,.8f);solid::box(m,{0,.86f,-2.52f},{5,0,0},{0,.035f,0},{0,0,.05f},hex(0xf6ecd8),.6f);
  solid::box(m,{4.2f,2.0f,1},{.05f,0,0},{0,2.8f,0},{0,0,3.6f},wall,.9f);
  // paper letters
  const V3 pc[]={hex(0xe45b4a),hex(0xf2b33d),hex(0x4aa3d8),hex(0x62b35a)};for(int i=0;i<12;i++)solid::box(m,{-3.3f+i*.6f,3.12f,-2.53f},{.19f,0,0},{0,.19f,0},{0,0,.004f},pc[i%4],.9f,.012f,i);
  return m;}
inline float seg(float x,float y,float ax,float ay,float bx,float by){float px=x-ax,py=y-ay,qx=bx-ax,qy=by-ay,h=clampf((px*qx+py*qy)/(qx*qx+qy*qy));return std::hypot(px-qx*h,py-qy*h);}
inline Mesh blackboard(){Mesh m;const int U=560,V=280;solid::sheet(m,U,V,[](float u,float v){return V3((u-.5f)*3.2f,1.95f+(v-.5f)*1.6f,-2.50f);},[](float u,float v,V3){float x=(u-.5f)*3.2f,y=(v-.5f)*1.6f;float n=fbm(V3(x*3,y*5,1),4);V3 c=mix(hex(0x1f3d36),hex(0x35574d),clampf(.4f+.6f*n));float grit=.55f+.6f*vnoise(V3(x*90,y*90,2));
    auto chalk=[&](float d,float w,V3 k){c=mix(c,k,clampf(sstep(w,w*.35f,d)*grit));};auto flame=[&](float ox,float oy,float s,V3 k){static const float P[][2]={{0,-.62f},{-.30f,-.55f},{-.46f,-.30f},{-.44f,-.02f},{-.30f,.22f},{-.27f,.02f},{-.16f,.10f},{-.10f,.38f},{.04f,.66f},{.08f,.40f},{.20f,.18f},{.26f,.02f},{.33f,.24f},{.46f,-.05f},{.45f,-.32f},{.28f,-.55f},{0,-.62f}};float best=9;for(int i=0;i<16;i++)best=std::min(best,seg(x,y,ox+P[i][0]*s,oy+P[i][1]*s,ox+P[i+1][0]*s,oy+P[i+1][1]*s));chalk(best,.022f,k);};
    flame(.75f,.05f,1.02f,hex(0xf08a3a));flame(.75f,-.20f,.5f,hex(0xffd75a));
    // stick lizard and an arrow
    V3 w=hex(0xf2f2ea);chalk(seg(x,y,-1.30f,-.05f,-.62f,-.02f),.016f,w);chalk(seg(x,y,-1.30f,-.05f,-1.48f,.12f),.016f,w);chalk(std::fabs(std::hypot(x+.50f,y-.05f)-.12f),.016f,w);for(int i=0;i<2;i++){float a=-1.15f+i*.40f;chalk(seg(x,y,a,-.04f,a-.08f,-.28f),.016f,w);chalk(seg(x,y,a+.08f,-.04f,a+.14f,-.28f),.016f,w);}chalk(std::hypot(x+.47f,y-.08f),.022f,w);chalk(seg(x,y,-.28f,.02f,.05f,.02f),.016f,w);chalk(seg(x,y,.05f,.02f,-.04f,.09f),.016f,w);chalk(seg(x,y,.05f,.02f,-.04f,-.05f),.016f,w);
    chalk(std::fabs(y+.52f-.02f*std::sin(x*30))+(std::fabs(x)>1.1f?1:0),.012f,w);return c;},.8f);
  V3 wd=hex(0x9a6434);for(int s=-1;s<=1;s+=2){solid::box(m,{0,1.95f+s*.84f,-2.48f},{1.68f,0,0},{0,.045f,0},{0,0,.04f},wd,.5f);solid::box(m,{s*1.64f,1.95f,-2.48f},{.045f,0,0},{0,.84f,0},{0,0,.04f},wd,.5f);}solid::box(m,{0,1.09f,-2.42f},{1.6f,0,0},{0,.015f,0},{0,0,.08f},wd,.5f);solid::tube(m,{-.4f,1.12f,-2.40f},{-.28f,1.12f,-2.40f},.016f,.016f,hex(0xffffff));solid::tube(m,{.1f,1.12f,-2.41f},{.2f,1.12f,-2.39f},.016f,.016f,hex(0xf08a3a));solid::rbox(m,{.9f,1.13f,-2.41f},{.10f,.03f,.035f},.012f,hex(0x3a3f4a),.8f);return m;}
}
