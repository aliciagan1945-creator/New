// OBJECT: crown made of bones and teeth. Origin: middle of the ring. Fits a head at size 1.
#pragma once
#include "../core/core.hpp"
struct BoneCrown : Item { enum { BAND, BONE, GEM };
  void shape(Hit&h,V q) const override { float r=hypotf(q.x,q.z),a=atan2f(q.x,q.z); add(h,hypotf(max(fabsf(r-.40f)-.012f,0.f),max(fabsf(q.y)-.040f,0.f))-.020f,BAND); float s=a/6.2832f*9,i=roundf(s); float b=(i-0)/9*6.2832f; V p=rotY(q,-b); p.z-=.41f; add(h,min(cap(p,{0,0,0},{0,.20f+.05f*(((int)fabsf(i))%2),-.015f},.040f,.028f),min(sph(p,{-.030f,.235f+.05f*(((int)fabsf(i))%2),-.015f},.040f),sph(p,{.030f,.235f+.05f*(((int)fabsf(i))%2),-.015f},.040f)))*.9f,BONE); add(h,ell(q,{0,0,.44f},{.055f,.055f,.03f}),GEM); }
  Mat paint(const Hit&h,V) const override { return{h.id==BAND?hex(0x8a5230):h.id==BONE?hex(0xf6e8cb):hex(0xe2452f),CLOTH_SH}; }
  Frame frame() const override { return{{0,.1f,0},.52f,true}; } Frame ball() const override { return{{0,.1f,0},.56f,true}; } };
