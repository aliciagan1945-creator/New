// FACE PIECE: one eyebrow, a thick stroke from the outer end to the inner end.
#pragma once
#include "../../core/ink2d.hpp"
struct BrowLook { float xo,yo,xi,yi,arch; };      // outer end, inner end, how much it bends up
inline void paintBrow(Ink2D&k,float x,float y,const BrowLook&b){
  auto P=[&](float t){return V(mixf(b.xo,b.xi,t),mixf(b.yo,b.yi,t)+b.arch*sinf(t*3.14f),0);}; float d=1e9f; for(int i=0;i<8;i++) d=min(d,segDist(x,y,P(i/8.f),P((i+1)/8.f)));
  k.line(d,BROW,hex(0x351a20)); }
