// OBJECT: a rocky hill with a cave door in it. Origin: ground, at the door. lit: 0 = dark, 1 = firelight inside.
#pragma once
#include "../core/core.hpp"
struct CaveMouth : Item { float lit=0;
  void shape(Hit&h,V q) const override { float b=.16f*(sinf(q.x*1.5f+1)*sinf(q.y*1.9f)+sinf(q.y*2.3f+q.x)); add(h,smin(ell(q,{0,1.2f,-2.6f},{4.6f,4.3f,2.7f}),ell(q,{2.6f,.6f,-2.2f},{2.6f,2.3f,2.0f}),.4f)*.8f+b*.5f,0); add(h,ell(q,{0,1.25f,-.18f},{1.35f,1.95f,.62f}),1); for(int i=-3;i<=3;i++) add(h,cap(q,{i*.36f,3.02f-.07f*i*i,.30f},{i*.35f,2.62f-.09f*i*i-.12f*(i&1),.34f},.12f,.01f),2); }
  Mat paint(const Hit&h,V q) const override { if(h.id==1){ float r=hypotf(q.x/1.35f,(q.y-.6f)/1.6f); Mat m{mix(hex(0x20161f),mix(hex(0xffb347),hex(0x8a3a24),ss(.1f,.9f,r)),lit),V(1)}; m.glow=true; return m; } float n=fbm(q.x*.8f+2,q.y*1.3f); return{h.id==2?hex(0xb09a90):mix(hex(0xa08a86),hex(0x87726f),ss(.50f,.54f,n)),BG_SH}; }
  Frame frame() const override { return{{.3f,2.2f,-1.5f},5,false}; } Frame ball() const override { return{{.4f,1.4f,-2.4f},6.2f,false}; } };
