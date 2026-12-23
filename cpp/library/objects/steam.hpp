// OBJECT: three wavy lines of steam. Origin: the hot thing. Set t every frame.
#pragma once
#include "../core/core.hpp"
struct Steam : Item { float t=0,tall=.5f; Steam(float time=0,float h=.5f):t(time),tall(h){}
  void shape(Hit&h,V q) const override { for(int j=-1;j<=1;j++){ float d=1e9f,o=.10f*(j==0); auto P=[&](int i){ float k=i/8.f; return V(j*.16f+.045f*sinf(k*9-t*7+j*2),o+k*tall*(j?.8f:1.f),0); }; for(int i=0;i<8;i++){ float a=.030f*sinf(3.1416f*clampf((i+.3f)/8.6f)),b=.030f*sinf(3.1416f*clampf((i+1.3f)/8.6f)); d=smin(d,cap(q,P(i),P(i+1),a,b),.02f); } add(h,d*.85f,j+1); } }
  Mat paint(const Hit&,V) const override { Mat m{hex(0xf6f2f2),V(1)}; m.glow=true; m.line=0x8a8296; return m; } Frame frame() const override { return{{0,tall*.55f,0},tall*.7f+.1f,true}; } Frame ball() const override { return frame(); } };
