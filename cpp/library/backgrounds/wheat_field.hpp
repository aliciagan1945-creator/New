// BACKGROUND: golden wheat field, endless flat ground. Origin: on the ground.
#pragma once
#include "../core/core.hpp"
struct WheatField : Item {
  void shape(Hit&h,V q) const override { add(h,q.y,0); }
  Mat paint(const Hit&,V p) const override { float s=sinf((p.x*.55f+.5f*sinf(p.z*.10f))*6.2832f); float n=fbm(p.x*1.4f,p.z*.55f); V c=mix(hex(0xd99a35),hex(0xf0bd55),ss(-.25f,.25f,s)); c=mix(c,hex(0xb8782a),ss(.55f,.68f,n)*.55f); return{c,BG_SH,false,false,false,false,true}; }
  Frame frame() const override { return{{0,0,0},10,false}; }
};
