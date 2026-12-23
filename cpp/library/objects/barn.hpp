// OBJECT: red barn with half of its roof torn off. Origin: ground, middle of the barn.
#pragma once
#include "../core/core.hpp"
struct Barn : Item {
  enum { BARN, BARNW, BARND, ROOF };
  void shape(Hit&h,V q) const override {
    float b=max(box(q,{0,2.0f,0},{1.75f,2.4f,2.3f},.02f),(q.y-3.05f+fabsf(q.x)*.80f-.85f)*.78f);
    int id=BARN; if(b<.05f&&q.z>2.2f){ float ax=fabsf(q.x); if(ax<.72f&&q.y<1.75f) {id=BARND; float u=q.x/.72f,v=(q.y-.875f)/.875f; if(ax>.62f||q.y>1.63f||fabsf(fabsf(u)-fabsf(v))<.13f) id=BARNW;} else if(ax>1.60f) id=BARNW; if(ax<.34f&&fabsf(q.y-2.65f)<.34f) id=(ax>.25f||fabsf(q.y-2.65f)>.25f||ax<.04f)?BARNW:BARND; }
    add(h,b,id);
    // left roof half still on, right half torn away
    V r=rotZ(q-V(-.95f,3.20f,0),-.675f); add(h,box(r,{0,0,0},{1.30f,.07f,2.55f},.03f),ROOF); 
  }
  Mat paint(const Hit&h,V q) const override { const V S=BG_SH;
    if(h.id==BARN){ float f=q.x*2.6f; f-=floorf(f); return{hex(0xb2382c)*(f<.07f?.72f:1),S}; }
    return{h.id==BARNW?hex(0xf4e4c8):h.id==BARND?hex(0x57211f):hex(0x5d5568),S}; }
  Frame frame() const override { return{{-.1f,1.95f,0},3.3f,false}; }
};
