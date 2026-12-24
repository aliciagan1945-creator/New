// Old stone cottage: thatched roof, timber beams, door and lit windows. About 2 units wide, 2.9 tall, front at +z.
#pragma once
#include "../core/solids.hpp"
#include "../core/canvas.hpp"
namespace cottage{
inline Mesh body(uint32_t id=1){Mesh m;Rng q(id);V3 wood=hex(0x3a281c);auto stone=[](V3 p){Wor w=worley(V3(p.x*4.2f,p.y*6.2f,p.z*4.2f),.85f);return mix(hex(0x6e675e),hex(0xa89f90),h01(w.id))*(1-.5f*sstep(.42f,.62f,w.f1))*(.85f+.3f*vnoise(p*30.f));};
  for(int s=-1;s<=1;s+=2){solid::sheet(m,90,90,[=](float u,float v){float x=u*2-1;return V3(x,(1.75f+(1-std::fabs(x))*.84f)*v,.8f*s);},[=](float,float,V3 p){return p.y>1.72f?mix(hex(0xb8a888),hex(0x8a7a60),.5f+.5f*fbm(p*6.f,3)):stone(p);},.95f);solid::sheet(m,60,60,[=](float u,float v){return V3(1.f*s,1.75f*v,(u*2-1)*.8f);},[=](float,float,V3 p){return stone(p);},.95f);}
  for(size_t i=0;i<m.n.size();i++){V3 o=std::fabs(m.p[i].z)>.799f&&std::fabs(m.n[i].z)>.5f?V3(0,0,m.p[i].z):V3(m.p[i].x,0,0);if(dot(m.n[i],o)<0)m.n[i]=-m.n[i];}
  // thatch: a solid layer with thousands of thin straws laid downhill in courses
  V3 T(0,2.70f,0);for(int s=-1;s<=1;s+=2){V3 d=norm(V3(s*1.30f,-1.10f,0)),n=norm(V3(s*1.10f,1.30f,0));float L=1.70f;lake::box(m,T+d*(L*.5f)-n*.010f,d*(L*.5f),n*.050f,V3(0,0,.98f),hex(0x5a4628),.95f);
    for(int k=0;k<15;k++)for(int i=0;i<620;i++){float a=(k+q.r(-.35f,.35f))/15,z=q.r(-1.f,1.f),l=q.r(.16f,.30f),w=q.r(.0035f,.0075f),h=.046f+.022f*q.f();V3 o=T+d*(L*std::max(0.f,a))+V3(0,0,z)+n*h,e=norm(d+V3(0,0,q.r(-.10f,.10f)));V3 col=mix(hex(0x6e5a34),hex(0xc0a566),q.f())*(.65f+.35f*q.f());uint32_t b=m.p.size();for(int j=0;j<3;j++){V3 p=o+e*(l*j*.5f)+n*(.012f*std::sin(1.57f*j)-.012f*(j==2));V3 nn=norm(n+V3(0,0,q.r(-.3f,.3f)));m.v(p-V3(0,0,w),nn,col*(j==2?.75f:1.f),.95f);m.v(p+V3(0,0,w),nn,col*(j==2?.75f:1.f),.95f);}for(int j=0;j<2;j++){m.t(b+j*2,b+j*2+1,b+j*2+3);m.t(b+j*2,b+j*2+3,b+j*2+2);}}}
  {std::vector<V3> r;for(int i=0;i<=20;i++)r.push_back(V3(0,2.76f+.012f*std::sin(i*1.7f),-1.02f+2.04f*i/20));solid::hose(m,r,[](float){return .085f;},[](float t,V3){return mix(hex(0x6a5534),hex(0x9a824e),.5f+.5f*std::sin(t*60));},.95f,14);solid::ball(m,r[0],V3(.085f),hex(0x7a6440),.95f,14);solid::ball(m,r[20],V3(.085f),hex(0x7a6440),.95f,14);}
  auto beam=[&](V3 c,V3 a,V3 b){lake::box(m,c,a,b,V3(0,0,.028f),wood*(.8f+.5f*h01(hsh(int(c.x*50+c.y*90)+200))),.9f,.007f,id+int(c.x*50));};beam({0,1.76f,.82f},{1.02f,0,0},{0,.055f,0});for(int s=-1;s<=1;s+=2){beam({s*.97f,.88f,.82f},{.055f,0,0},{0,.88f,0});}beam({0,2.18f,.82f},{.045f,0,0},{0,.42f,0});
  lake::box(m,{0,.55f,.83f},{.26f,0,0},{0,.55f,0},{0,0,.03f},hex(0x4a3220),.85f,.010f,id+3);beam({0,1.13f,.84f},{.33f,0,0},{0,.045f,0});for(int s=-1;s<=1;s+=2)beam({s*.30f,.56f,.84f},{.04f,0,0},{0,.57f,0});solid::ball(m,{.17f,.56f,.875f},V3(.025f),hex(0x2a2a2c),.4f,10);
  for(int s=-1;s<=1;s+=2){V3 c(s*.63f,1.02f,.835f);beam(c,{.016f,0,.004f},{0,.20f,0});beam(c,{.17f,0,0},{0,.014f,0});for(int k=-1;k<=1;k+=2){beam(c+V3(k*.18f,0,0),{.026f,0,0},{0,.22f,0});beam(c+V3(0,k*.21f,0),{.20f,0,0},{0,.026f,0});}}
  lake::box(m,{.52f,2.62f,-.35f},{.15f,0,0},{0,.52f,0},{0,0,.15f},hex(0x7a7268),.95f,.015f,id+7);lake::box(m,{.52f,3.15f,-.35f},{.19f,0,0},{0,.04f,0},{0,0,.19f},hex(0x5e574f),.95f,.012f,id+8);return m;}
inline Mesh lights(){Mesh g;g.mat=M_GLOW;for(int s=-1;s<=1;s+=2)lake::box(g,{s*.63f,1.02f,.812f},{.17f,0,0},{0,.20f,0},{0,0,.006f},V3(1.25f,.62f,.18f),1.4f,.0f,1);return g;}
}
