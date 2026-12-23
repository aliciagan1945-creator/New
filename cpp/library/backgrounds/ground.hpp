// BACKGROUND: endless ground with soft bumps. Set a and b (two colours) and tufts for grass.
#pragma once
#include "../core/core.hpp"
struct Ground : Item { V a=hex(0xd2a765),b=hex(0xb98a4e); bool tufts=true; float slope=0;           // slope: a hilltop that falls away
  void shape(Hit&h,V q) const override { float r2=q.x*q.x+q.z*q.z; add(h,(q.y+slope*r2/(1+.12f*sqrtf(r2))+.06f*sinf(q.x*.7f)*sinf(q.z*.6f))*(slope>0?.6f:1.f),0); }
  Mat paint(const Hit&,V q) const override { float n=fbm(q.x*.5f+7,q.z*.5f),p=fbm(q.x*2.4f+1,q.z*2.0f); V c=mix(a,b,ss(.50f,.53f,n)); if(tufts) c=mix(c,hex(0x8f9a48),ss(.63f,.65f,p)); else c=mix(c,b*.8f,ss(.66f,.68f,p)); Mat m{c,BG_SH}; m.ground=true; return m; }
  Frame frame() const override { return{{0,0,0},6,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
