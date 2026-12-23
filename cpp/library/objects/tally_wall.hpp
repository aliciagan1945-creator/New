// OBJECT: cave wall with charcoal marks counting minutes. marks: how many are drawn (may be a fraction). Origin: middle of the wall.
#pragma once
#include "../core/core.hpp"
struct TallyWall : Item { float marks=9;
  void shape(Hit&h,V q) const override { add(h,(q.z+.10f*sinf(q.x*1.3f+1)*sinf(q.y*1.7f)+.05f*sinf(q.x*3.1f)*sinf(q.y*2.9f+2))*.85f,0); }
  Mat paint(const Hit&,V q) const override { float n=fbm(q.x*.9f+4,q.y*1.6f); V c=mix(hex(0xb98a63),hex(0xa27350),ss(.50f,.54f,n)); c=mix(c,hex(0xcfa178),ss(.42f,.36f,n)); float d=1e9f;
    auto seg=[&](V a,V b,float k){ if(k<=0) return; b=mix(a,b,min(1.f,k)); V dd=b-a,t=V(q.x,q.y,0)-a; float h=clampf(dot(t,dd)/max(1e-6f,dot(dd,dd))); d=min(d,len(t-dd*h)-.050f-.012f*noise(q.x*22,q.y*22)); };
    for(int i=0;i<9;i++){ float x=-1.55f+(i<4?i*.33f:(i<5?0:(i-5)*.33f+1.75f)),k=marks-i; if(i==4) seg({-1.75f,.25f,0},{-.35f,.75f,0},k); else seg({x,.86f+.03f*sinf(i*5.f),0},{x+.03f*sinf(i*3.f),.12f,0},k); }
    { float x=q.x+.95f,y=q.y+.75f; float f=hypotf(x/.24f,(y-.02f)/.30f); if(f<1&&y<.30f&&y>-.25f) c=hex(0xd6572c); if(hypotf(x/.12f,(y+.08f)/.16f)<1) c=hex(0xf0a63a); seg({-1.25f,-1.08f,0},{-.65f,-1.00f,0},1); seg({-1.25f,-1.00f,0},{-.65f,-1.08f,0},1);        // fire
      float mx=q.x-.2f; (void)mx; for(int s=0;s<2;s++){ float px=.25f+s*.62f; seg({px,-.62f,0},{px,-.86f,0},1); seg({px,-.86f,0},{px-.12f,-1.10f,0},1); seg({px,-.86f,0},{px+.12f,-1.10f,0},1); seg({px-.20f,-.52f,0},{px,-.72f,0},1); seg({px+.20f,-.52f,0},{px,-.72f,0},1); d=min(d,fabsf(hypotf(q.x-px,q.y+.50f)-.10f)-.03f); } }
    c=mix(c,hex(0x33232a),1-ss(-.006f,.006f,d)); return{c,BG_SH}; }
  Frame frame() const override { return{{0,0,0},2,true}; } Frame ball() const override { return{{0,0,0},-1,true}; } };
