// OBJECT: a big leaf, used as a napkin. Origin: top, where it is tucked in.
#pragma once
#include "../core/core.hpp"
struct Leaf : Item { void shape(Hit&h,V q) const override { float w=.17f*sqrtf(max(0.f,1-powf((q.y+.20f)/.24f,2))); add(h,max(max(fabsf(q.x)-w,fabsf(q.z-.4f*q.x*q.x)-.012f),fabsf(q.y+.20f)-.24f)*.55f-.006f,0); }
  Mat paint(const Hit&,V q) const override { float v=fabsf(q.x)*1.3f+q.y; v=v*11; v-=floorf(v); return{fabsf(q.x)<.010f||v<.10f?hex(0x9fd06a):hex(0x55a045),CLOTH_SH}; } Frame frame() const override { return{{0,-.2f,0},.28f,true}; } };
