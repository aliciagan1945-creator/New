// OBJECT: round hay bale. Origin: its middle.
#pragma once
#include "../core/core.hpp"
struct HayBale : Item {
  void shape(Hit&h,V q) const override { float r=sqrtf(q.x*q.x+q.y*q.y); V w{max(r-.42f,0.f),max(fabsf(q.z)-.34f,0.f),0}; add(h,len(w)-.05f+min(max(r-.42f,fabsf(q.z)-.34f),0.f),0,r); }
  Mat paint(const Hit&h,V) const override { float f=h.u*9;f-=floorf(f); return{f<.18f?hex(0xb07a26):hex(0xe8b448),BG_SH}; }
  Frame frame() const override { return{{0,0,0},.68f,false}; }
};
