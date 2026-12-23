// OBJECT: cartoon rifle with a big scope. Origin: under the scope, points to +z. eyepiece() = the back lens of the scope.
#pragma once
#include "../core/core.hpp"
struct Rifle : Item { V eyepiece() const { return{0,.20f,-.34f}; }
  void shape(Hit&h,V q) const override { add(h,smin(box(q,{0,-.02f,-.30f},{.045f,.06f,.32f},.03f),box(rotX(q-V(0,-.12f,-.72f),-.22f),{0,0,0},{.045f,.12f,.20f},.03f),.06f),0); add(h,min(cap(q,{0,.02f,0},{0,.02f,1.25f},.040f,.032f),cyl(q,{0,.02f,1.18f},{0,.02f,1.32f},.055f)),1); add(h,min(cyl(q,{0,.20f,-.24f},{0,.20f,.34f},.050f),min(cyl(q,{0,.20f,-.34f},{0,.20f,-.18f},.085f),cyl(q,{0,.20f,.26f},{0,.20f,.44f},.095f)))-.006f,2); add(h,min(box(q,{0,.10f,-.12f},{.02f,.08f,.03f},.01f),box(q,{0,.10f,.20f},{.02f,.08f,.03f},.01f)),1); }
  Mat paint(const Hit&h,V q) const override { V c=h.id==0?hex(0x9a5f36):h.id==1?hex(0x4e4a54):hex(0x3a3640); if(h.id==2){ float r=hypotf(q.x,q.y-.20f); if(q.z<-.335f&&r<.070f){ Mat m{hex(0x120e14),V(1)}; m.glow=true; return m; } if(q.z>.43f&&r<.080f) c=hex(0x8fd0e6); } return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,.05f,.2f},.95f,true}; } Frame ball() const override { return{{0,.05f,.2f},1.25f,true}; } };
