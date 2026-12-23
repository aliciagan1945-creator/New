// OBJECT: flat blot of ink that faces +z at turn 0. Origin: its middle, size about 1 (use the size in at()). drip: 0..1 makes it run down. seed changes it.
#pragma once
#include "../core/core.hpp"
struct InkSplat : Item { int seed=0; float drip=0; V col=hex(0x231b33); InkSplat(int s=0,float d=0):seed(s),drip(d){}
  void shape(Hit&h,V q) const override { float d=1e9f; { float a=atan2f(q.y,q.x),r=hypotf(q.x,q.y); float R=.60f+.10f*sinf(a*3+seed)+.07f*sinf(a*7+seed*2.3f)+.05f*sinf(a*11+seed); d=(r-R)*.6f; } for(int i=0;i<9;i++){ float a=hash(i,seed)*6.283f,l=.70f+.28f*hash(i,seed+1); d=min(d,len(V(q.x-cosf(a)*l,q.y-sinf(a)*l,0))-.035f-.06f*hash(i,seed+2)); } for(int i=0;i<4;i++){ float x=-.42f+.28f*i,l=drip*(.5f+.7f*hash(i,seed+4)); if(l>.02f){ V a{x,-.3f,0},b{x,-.45f-l,0}; d=smin(d,cap(V(q.x,q.y,0),a,b,.05f,.075f),.05f); } } add(h,max(d,fabsf(q.z)-.02f),0); }
  Mat paint(const Hit&,V q) const override { float n=fbm(q.x*3+seed,q.y*3); Mat m{mix(col,col*1.9f+V(.02f),ss(.62f,.66f,n)),V(1)}; m.glow=true; m.line=0x140f1c; return m; }
  Frame frame() const override { return{{0,-.2f*drip,0},1.05f,true}; } Frame ball() const override { return{{0,-.4f*drip,0},1.12f+.75f*drip,true}; } };
