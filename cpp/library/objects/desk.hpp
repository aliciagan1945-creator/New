// OBJECT: heavy wooden desk. Origin: floor, middle. size = half width, height, half depth.
#pragma once
#include "../core/core.hpp"
struct Desk : Item { V s{1.3f,1.0f,.6f}; V col=hex(0x9a6038); Desk(V z={1.3f,1.0f,.6f}):s(z){}
  void shape(Hit&h,V q) const override { add(h,box(q,{0,s.y-.06f,0},{s.x,.06f,s.z},.03f),0); add(h,min(box(V(fabsf(q.x),q.y,q.z),{s.x-.36f,(s.y-.12f)*.5f,0},{.28f,(s.y-.12f)*.5f,s.z-.10f},.02f),box(q,{0,s.y*.66f,-.05f},{s.x-.2f,.22f,s.z-.16f},.02f)),1); }
  Mat paint(const Hit&h,V q) const override { float n=noise(q.x*2.2f+q.z,q.y*9+q.z*8); V c=mix(col,col*.82f,ss(.52f,.60f,n)); if(h.id==1){ c=c*.90f; float y=(q.y-.06f)/.30f; float f=y-floorf(y); if(fabsf(q.x)>s.x-.60f&&q.z>0){ if(f<.05f) c=c*.6f; if(hypotf(fabsf(q.x)-(s.x-.36f),(f-.5f)*.30f)<.035f) c=hex(0xe6b84a); } } return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,s.y*.5f,0},max(s.x,s.y)*1.05f,true}; } Frame ball() const override { return{{0,s.y*.5f,0},sqrtf(s.x*s.x+s.y*s.y*.25f+s.z*s.z)+.05f,true}; } };
