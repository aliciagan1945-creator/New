// OBJECT: wooden fence rail with one post. Origin: middle of the rail.
#pragma once
#include "../core/core.hpp"
struct Fence : Item {
  enum { RAIL, POST };
  void shape(Hit&h,V p) const override { V q=rotZ(p,-.02f); add(h,box(q,{0,0,0},{3,.135f,.10f},.025f)+.004f*sinf(q.x*7),RAIL); add(h,box(p,{-.70f,-.05f,-.06f},{.10f,.42f,.09f},.03f),POST); }
  Mat paint(const Hit&h,V p) const override { int id=h.id; p=p+V(0,-1,.62f); float g=fbm(p.x*2.2f+(id==POST?9:0),p.y*26+(id==POST?p.x*30:0)); return{mix(hex(0x9a5f38),hex(0x6f3f26),ss(.52f,.60f,g)*.8f),CLOTH_SH,true};  }
  Frame frame() const override { return{{0,0,0},3.1f,true}; }
};
