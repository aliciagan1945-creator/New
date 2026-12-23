// BACKGROUND: two far hills. Origin: on the ground, under the camera.
#pragma once
#include "../core/core.hpp"
struct Hills : Item {
  void shape(Hit&h,V q) const override { add(h,max(ell(q,{-14,-1.3f,-70},{26,5.2f,12}),-q.y),0); add(h,max(ell(q,{17,-1.3f,-64},{24,4.3f,10}),-q.y),1); }
  Mat paint(const Hit&h,V q) const override { return{h.id==0?mix(hex(0x8d8a62),hex(0x9f9a66),ss(.45f,.55f,fbm(q.x*.4f,q.y-2.7f))):hex(0xa39a5e),BG_SH}; }
  Frame frame() const override { return{{0,1.5f,-67},42,false}; }
};
