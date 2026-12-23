// OBJECT: hot desk lamp with a green shade that points up and forward. Origin: its foot. The bulb is at bulb().
#pragma once
#include "../core/core.hpp"
struct DeskLamp : Item { float on=1; enum { FOOT, ARM, SHADE, BULB }; V a{0,.05f,0},b{-.16f,.36f,0},c{.02f,.66f,0},d=norm(V(.35f,.75f,.30f)); V bulb() const { return c+d*.17f; }
  void shape(Hit&h,V q) const override { add(h,cyl(q,{0,0,0},{0,.05f,0},.17f)-.01f,FOOT); add(h,min(cap(q,a,b,.022f,.022f),cap(q,b,c,.022f,.022f)),ARM); V p=q-c; float y=dot(p,d),r=len(p-d*y),R=.075f+.17f*ss(.0f,.24f,y); float o=max(fabsf(r-R)-.010f,fabsf(y-.10f)-.13f); o=min(o,max(r-.09f,fabsf(y+.02f)-.03f)); add(h,o*.7f,SHADE); add(h,len(q-bulb())-.075f,BULB); }
  Mat paint(const Hit&h,V q) const override { if(h.id==BULB){ Mat m{mix(hex(0xd9cfae),hex(0xfff6c0),on),V(1)}; m.glow=true; m.line=0xd9902a; return m; } V p=q-c; float y=dot(p,d),r=len(p-d*y); if(h.id==SHADE) return{r<.07f+.17f*ss(0,.24f,y)?mix(hex(0xd8cfa8),hex(0xffd98a),on):hex(0x2f7a58),CLOTH_SH}; return{hex(0xc99a3e),CLOTH_SH}; }
  Frame frame() const override { return{{0,.45f,0},.55f,true}; } Frame ball() const override { return{{0,.45f,.03f},.66f,true}; } };
