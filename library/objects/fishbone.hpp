// Clean-picked fish skeleton: profile drawn in the x-z plane, head at -x, back at +z.
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh fishbone(){Mesh m;V3 b=hex(0xf4ecd8),d=hex(0xe2d6b8);solid::tube(m,{-.12f,0,0},{.18f,0,0},.010f,.006f,b,12);
  for(int i=0;i<7;i++){float x=-.075f+i*.036f,L=.088f*(1-.10f*i);solid::ball(m,{x,0,0},V3(.0125f-.0008f*i),b,.4f,12);for(int s=-1;s<=1;s+=2){V3 p{x,0,0},q{x+.022f,.004f,s*L*.6f},r{x+.052f,0,s*L};solid::tube(m,p,q,.0062f,.005f,b,8);solid::tube(m,q,r,.005f,.0015f,b,8);}}
  uint32_t k=m.p.size();solid::ball(m,{0,0,0},V3(1),d,.45f,40);for(size_t i=k;i<m.p.size();i++){V3 p=m.p[i];float t=(1-p.x)*.5f,h=.074f*std::pow(std::max(0.f,1-t),.45f)*(.55f+.45f*(1-t))+.004f;m.p[i]={-.170f+p.x*.072f,p.y*.026f*(1-.5f*t),p.z*h+.006f*t};}
  solid::tube(m,{-.130f,.004f,-.050f},{-.232f,.004f,-.052f},.013f,.006f,d,10); // lower jaw, hanging open
  for(int i=0;i<4;i++)solid::tube(m,{-.222f+i*.018f,.004f,-.046f},{-.224f+i*.018f,.004f,-.028f},.0032f,.0008f,b,6);
  for(int s=-1;s<=1;s+=2)solid::ball(m,{-.168f,.021f*s,.018f},{.021f,.010f,.021f},hex(0x120d0a),.6f,18);
  for(int s=-1;s<=1;s+=2)for(int i=0;i<3;i++)solid::tube(m,{.175f,0,0},{.255f-.018f*i,.0f,s*(.075f-.026f*i)},.007f,.0025f,b,8);return m;}
}
