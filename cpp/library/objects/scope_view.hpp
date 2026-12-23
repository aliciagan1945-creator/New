// OBJECT: the view through a rifle scope: a black plate with a round hole and thin cross lines. Put it right in front of the camera; r = size of the hole.
#pragma once
#include "../core/core.hpp"
struct ScopeView : Item { float r=.12f; ScopeView(float R=.12f):r(R){}
  void shape(Hit&h,V q) const override { float l=hypotf(q.x,q.y); add(h,max(r-l,fabsf(q.z)-.002f),0); float a=fabsf(q.x),b=fabsf(q.y); float c=min(max(a-.0006f,.018f-b),max(b-.0006f,.018f-a)); for(int i=1;i<3;i++) c=min(c,max(min(fabsf(a-i*.035f),9.f)-.0005f,b-.006f)); add(h,max(max(c,l-r),fabsf(q.z)-.0006f),1); }
  Mat paint(const Hit&h,V q) const override { float l=hypotf(q.x,q.y); Mat m{h.id?hex(0x2a1c20):l<r*1.05f?hex(0x4a4450):hex(0x120e14),V(1)}; m.glow=true; m.ink=false; return m; }
  Frame frame() const override { return{{0,0,0},r*1.6f,true}; } Frame ball() const override { return{{0,0,0},1.0f,true}; } };
