// OBJECT: straw hut with a tusk door. Origin: ground, middle. burnt: 0 to 1.
#pragma once
#include "../core/core.hpp"
struct Hut : Item { float burnt=0; enum { STRAW, WALL, DOOR, TUSK, POLE };
  void shape(Hit&h,V q) const override { float r=hypotf(q.x,q.z),a=atan2f(q.x,q.z); float roof=(r*.80f+(q.y-3.0f)*.60f)*.98f; roof=max(roof,.95f+.10f*fabsf(sinf(a*14))-q.y); add(h,roof*.8f-.03f,STRAW); add(h,max(r-1.18f,q.y-1.5f)-.02f,WALL); add(h,ell(q,{0,.55f,1.12f},{.46f,.85f,.16f}),DOOR);
    for(int s=-1;s<=1;s+=2) add(h,smin(cap(q,{s*.60f,0,1.28f},{s*.62f,.8f,1.32f},.085f,.07f),cap(q,{s*.62f,.8f,1.32f},{s*.20f,1.42f,1.34f},.07f,.025f),.05f),TUSK); for(int i=0;i<3;i++) add(h,cap(q,{0,2.75f,0},{.22f*cosf(i*2.1f),3.45f,.22f*sinf(i*2.1f)},.04f,.035f),POLE); }
  Mat paint(const Hit&h,V q) const override { V c; if(h.id==STRAW){ float a=atan2f(q.x,q.z),n=noise(a*16,q.y*1.2f),b=q.y*2.1f+.12f*sinf(a*14); b-=floorf(b); c=mix(hex(0xe8b650),hex(0xc48a34),ss(.52f,.60f,n)); if(b<.10f) c=hex(0x9a6426); } else c=h.id==WALL?mix(hex(0xb07a4c),hex(0x94623c),ss(.5f,.55f,fbm(atan2f(q.x,q.z)*8,q.y*2))):h.id==DOOR?hex(0x3a2430):h.id==TUSK?hex(0xf6e8cb):hex(0x7a4a2c); return{mix(c,hex(0x33262a),burnt*.85f),BG_SH}; }
  Frame frame() const override { return{{0,1.6f,0},1.95f,false}; } Frame ball() const override { return{{0,1.5f,0},2.35f,false}; } };
