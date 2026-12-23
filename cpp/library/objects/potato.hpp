// OBJECTS: potato (Origin: middle, about .5 wide; bite: 0..1 takes a piece out of its right side; clod: earth on it) and a potato plant (Origin: ground).
#pragma once
#include "../core/core.hpp"
struct Potato : Item { float bite=0; bool leaves=false; int seed=0; Potato(int s=0):seed(s){}
  void shape(Hit&h,V q) const override { float b=.018f*(sinf(q.x*9+seed)*sinf(q.y*11+seed*2)+sinf(q.z*10+q.x*6)); float d=smin(ell(q,{-.07f,0,0},{.21f,.185f,.17f}),ell(q,{.10f,.025f,0},{.19f,.160f,.15f}),.08f)+b; if(bite>0){ float c=1e9f; for(int i=0;i<3;i++) c=min(c,len(q-V(.31f,.13f-.10f*i,.08f))-.105f*bite-.02f*(i==1)); if(-c>d) add(h,-c*.9f,1); else add(h,d*.85f,0); } else add(h,d*.85f,0);
    if(leaves){ add(h,cap(q,{-.02f,.15f,0},{.03f,.36f,0},.022f,.016f),2); for(int i=0;i<5;i++){ float a=-1.3f+i*.65f; V e{.03f+sinf(a)*.17f,.38f+cosf(a)*.15f,.03f*(i%2)}; V p=rotZ(q-e,a); add(h,ell(p,{0,0,0},{.055f,.115f,.022f})*.8f,3+i%2); } } }
  Mat paint(const Hit&h,V q) const override { V c=hex(0xc98f52); if(h.id==1) c=hex(0xf6e2a0); else if(h.id==2) c=hex(0x7a9a4a); else if(h.id>2) c=h.id==3?hex(0x5f9a48):hex(0x4a8240); else { float n=fbm(q.x*7+seed,q.y*7+q.z*4); c=mix(c,hex(0xa8703a),ss(.55f,.60f,n)); for(int i=0;i<5;i++){ V e{-.20f+.10f*i,.07f*sinf(i*2.4f),0}; if(q.z>0&&hypotf(q.x-e.x,(q.y-e.y)*1.8f)<.022f) c=hex(0x7a4a26); } } return{c,{.80f,.70f,.72f}}; }
  Frame frame() const override { return{{0,leaves?.15f:0,0},leaves?.42f:.30f,true}; } Frame ball() const override { return{{0,leaves?.15f:0,0},leaves?.50f:.34f,true}; } };
struct PotatoPlant : Item { int seed=0; float t=0; PotatoPlant(int s=0,float T=0):seed(s),t(T){}
  void shape(Hit&h,V q) const override { if(len(q-V(0,.25f,0))>.8f){ add(h,len(q-V(0,.25f,0))-.55f,0); return; } for(int i=0;i<9;i++){ float a=i*2.4f+seed,l=.16f+.05f*(i%3),y=.14f+.055f*i; V e{sinf(a)*l*(1.5f-i*.09f)+.02f*sinf(t*3+i),y,cosf(a)*l*(1.5f-i*.09f)}; V p=rotX(rotY(q-e,-a),.7f); add(h,ell(p,{0,0,0},{.085f,.035f,.15f})*.75f,i%2); } add(h,ell(q,{0,.03f,0},{.34f,.12f,.30f}),2); for(int i=0;i<2;i++) add(h,sph(q,{.05f-.12f*i,.58f+.03f*i,.05f},.045f),3); }
  Mat paint(const Hit&h,V) const override { return{h.id==2?hex(0x7a4c32):h.id==3?hex(0xfdf1e0):h.id?hex(0x4f8a44):hex(0x6ba552),CLOTH_SH}; }
  Frame frame() const override { return{{0,.3f,0},.45f,true}; } Frame ball() const override { return{{0,.28f,0},.60f,true}; } };
