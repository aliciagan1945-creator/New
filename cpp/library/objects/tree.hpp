// OBJECT: round farm tree. Origin: foot of the trunk.
#pragma once
#include "../core/core.hpp"
struct Tree : Item {
  enum { LEAVES, TRUNK };
  void shape(Hit&h,V q) const override { if(len(q)>5){ add(h,len(q)-3.4f,LEAVES); return; }
    add(h,cap(q,{0,0,0},{0,1.2f,0},.16f,.12f),TRUNK); add(h,smin(ell(q,{.15f,1.75f,0},{.95f,.75f,.8f}),sph(q,{.45f,2.3f,0},.6f),.2f/scale),LEAVES); }
  Mat paint(const Hit&h,V) const override { return{h.id==TRUNK?hex(0x6b452c):hex(0x6f8a3e),BG_SH}; }
  Frame frame() const override { return{{.15f,1.45f,0},1.65f,false}; }
};
