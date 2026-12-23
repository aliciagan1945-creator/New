// OBJECT: red lunch box. Origin: its handle.
#pragma once
#include "../core/core.hpp"
struct LunchBox : Item { void shape(Hit&h,V q) const override { add(h,box(q,{0,-.27f,0},{.30f,.19f,.13f},.05f),0); add(h,hypotf(hypotf(q.x,max(0.f,q.y+.10f)*1.4f)-.13f,q.z)*.8f-.020f,1); add(h,box(q,{0,-.16f,.135f},{.04f,.05f,.015f},.01f),2); }
  Mat paint(const Hit&h,V q) const override { V c=h.id==0?hex(0xcf3a30):h.id==1?hex(0x4a3a40):hex(0xe6b84a); if(h.id==0&&fabsf(q.y+.20f)<.012f) c=c*.6f; if(h.id==0&&q.z>.1f&&fabsf(q.y+.33f)<.055f&&fabsf(q.x)<.24f) c=hex(0xf7ebcb); return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,-.2f,0},.36f,true}; } Frame ball() const override { return{{0,-.2f,0},.42f,true}; } };
