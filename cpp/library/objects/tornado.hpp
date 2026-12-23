// OBJECT: the tornado. Origin: the point where it touches the ground. It keeps widening upwards.
#pragma once
#include "../core/core.hpp"
struct Tornado : Item {
  static float axis(float y){ y-=2.7f; return .50f*sinf(y*.42f+.6f)+.18f*sinf(y*1.15f); }            // sideways sway at height y
  static float radius(float y){ float t=max(0.f,y); return .30f+.075f*t+.0125f*t*t; }
  void shape(Hit&h,V q) const override { float dx=q.x-axis(q.y),r=sqrtf(dx*dx+q.z*q.z),a=atan2f(dx,q.z),R=radius(q.y),u=a/6.2832f+(q.y-2.7f)*.42f; float d=(r-R-.10f*R*sinf(6.2832f*u*2))*.55f; add(h,max(d,-.05f-q.y),0,u); }
  Mat paint(const Hit&h,V) const override { float f=h.u*2;f-=floorf(f); V c=mix(hex(0x978ba4),hex(0xc6b7c0),ss(.12f,.22f,f)*(1-ss(.60f,.72f,f))); c=mix(c,hex(0xe8d6cc),ss(.30f,.36f,f)*(1-ss(.44f,.50f,f))); return{c,{.80f,.77f,.86f},true,false,true}; }
  Frame frame() const override { return{{.2f,6.2f,0},6.4f,false}; }
};
