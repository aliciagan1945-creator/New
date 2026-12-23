// OBJECT: loose wooden plank. Origin: its middle. "size" is half the length, height and depth.
#pragma once
#include "../core/core.hpp"
struct Plank : Item {
  V size; Plank(V s={.62f,.09f,.05f}):size(s){}
  void shape(Hit&h,V q) const override { add(h,box(q,{0,0,0},size,.02f),0); }
  Mat paint(const Hit&,V) const override { return{hex(0xa06638),BG_SH}; }
  Frame frame() const override { return{{0,0,0},.72f,false}; }
};
