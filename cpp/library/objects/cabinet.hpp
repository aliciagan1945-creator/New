// OBJECT: filing cabinet with four drawers. Origin: floor, middle of its back half; faces +z. open[i] = how far a drawer is pulled out (0..1), 0 = top.
#pragma once
#include "../core/core.hpp"
struct Cabinet : Item { float open[4]={0,0,0,0}; V col=hex(0x6e8a80);
  void shape(Hit&h,V q) const override { add(h,box(q,{0,1.25f,-.1f},{.50f,1.25f,.42f},.04f),0); for(int i=0;i<4;i++){ float y=2.18f-i*.60f,z=.34f+open[i]*.62f; add(h,box(q,{0,y,z},{.44f,.265f,.035f},.02f),1+i); add(h,box(q,{0,y+.02f,z+.07f},{.13f,.03f,.03f},.02f),9); if(open[i]>.02f){ float b=box(q,{0,y-.05f,(z+.2f)*.5f},{.40f,.19f,(z-.2f)*.5f},.02f); add(h,b,5); add(h,box(q,{0,y+.13f,(z+.2f)*.5f},{.35f,.08f,(z-.24f)*.5f},.01f),6); } } }
  Mat paint(const Hit&h,V q) const override { V c=col; if(h.id>=1&&h.id<=4){ c=col*1.08f; float y=2.18f-(h.id-1)*.60f; if(fabsf(q.x)<.16f&&fabsf(q.y-y-.15f)<.05f) c=hex(0xf7ebcb); } if(h.id==9) c=hex(0xd9b04a); if(h.id==5) c=col*.75f; if(h.id==6){ float z=q.z/.05f; z-=floorf(z); c=z<.3f?hex(0xc9a878):hex(0xf7ebcb); } return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,1.25f,0},1.35f,true}; } Frame ball() const override { return{{0,1.25f,.2f},1.65f,true}; } };
