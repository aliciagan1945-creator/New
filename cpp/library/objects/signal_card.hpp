// OBJECT: the sniper's little card: two raised fingers = home. Origin: middle, faces +z.
#pragma once
#include "../core/letters.hpp"
struct SignalCard : Item { void shape(Hit&h,V q) const override { add(h,box(q,{0,0,0},{.46f,.27f,.012f},.008f),0); }
  Mat paint(const Hit&,V q) const override { V c=hex(0xf7ebcb); float x=q.x+.25f,y=q.y; V ink=hex(0x33262a); auto cp=[&](V a,V b,float r){ V d=b-a,t=V(x,y,0)-a; float k=clampf(dot(t,d)/dot(d,d)); return len(t-d*k)-r; }; float f=min(min(cp({-.02f,-.02f,0},{-.065f,.16f,0},.026f),cp({.02f,-.02f,0},{.065f,.16f,0},.026f)),cp({-.03f,-.07f,0},{.03f,-.07f,0},.062f)); if(f<0) c=hex(0xf0b888); if(fabsf(f)<.008f) c=ink; if(cp({-.05f,-.055f,0},{.045f,-.045f,0},.004f)<0) c=ink;
    if(inkOf("=",q.x+.045f,q.y,.15f)<.013f) c=ink; x=q.x-.265f; float roof=max(fabsf(x)*.62f+(y-.19f)*.78f,-(y-.02f)),wall=max(fabsf(x)-.10f,max(y-.03f,-.15f-y)); if(wall<0) c=hex(0x7fb5d6); if(roof<0) c=hex(0xc83a30); if(max(fabsf(x)-.032f,max(y+.03f,-.15f-y))<0) c=hex(0x8a5230); if(fabsf(min(roof,wall))<.007f) c=ink; if(max(fabsf(q.x)-.44f,fabsf(q.y)-.25f)>0) c=hex(0xc83a30); return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,0,0},.50f,true}; } Frame ball() const override { return{{0,0,0},.56f,true}; } };
