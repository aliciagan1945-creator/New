// OBJECT: one piece of popcorn. Origin: its middle.
#pragma once
#include "../core/core.hpp"
inline Mat popcornPaint(V p){ float n=noise(p.x*38,p.y*38+p.z*20); return{mix(hex(0xfff3d3),hex(0xf6c65a),ss(.60f,.80f,n)),{.86f,.74f,.66f},true,true}; }
struct PopcornPiece : Item {
  void shape(Hit&h,V q) const override { float r=.034f; add(h,smin(smin(sph(q,V(.018f,0,0),r),sph(q,V(-.016f,.012f,.01f),r*.9f),.012f),sph(q,V(.004f,.030f,0),r*.9f),.012f),0); }
  Mat paint(const Hit&,V q) const override { return popcornPaint(q+V(-.107f,-.103f,.675f)); }     // the offset only picks the pattern of the butter spots
  Frame frame() const override { return{{0,.008f,0},.075f,true}; }
};
