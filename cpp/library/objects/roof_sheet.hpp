// OBJECT: torn-off piece of barn roof. Origin: its middle. "size" is half the length, height and depth.
#pragma once
#include "../core/core.hpp"
struct RoofSheet : Item {
  V size; RoofSheet(V s={1.05f,.07f,.75f}):size(s){}
  void shape(Hit&h,V q) const override { add(h,box(q,{0,0,0},size,.03f),0); }
  Mat paint(const Hit&,V) const override { return{hex(0x5d5568),BG_SH}; }
  Frame frame() const override { return{{0,0,0},1.4f,false}; }
};
