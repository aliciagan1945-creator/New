// BACKGROUND: beach. shore: z of the water's edge; the sea lies behind it (towards -z) and runs away when shore gets smaller. The wet sand stays dark up to wet.
#pragma once
#include "../core/core.hpp"
struct Beach : Item { float shore=1.5f,wet=1.5f,t=0; enum { SAND, SEA, FOAM }; float edge(float x) const { return shore+.35f*sinf(x*.8f+t)+.18f*sinf(x*2.1f-t*1.4f); }
  void shape(Hit&h,V q) const override { add(h,q.y+.05f*sinf(q.x*.9f)*sinf(q.z*.8f)+.03f*max(0.f,-q.z)*(q.z<0?1:0),SAND); float e=q.z-edge(q.x),y=.17f+.05f*sinf(q.z*1.7f+t*2)*sinf(q.x*.6f+t); float d=max(q.y-y,e*.7f); add(h,d*.85f,e>-.30f?FOAM:SEA); }
  Mat paint(const Hit&h,V q) const override { if(h.id==FOAM) return{hex(0xfdf8ee),{.76f,.82f,.92f}}; if(h.id==SEA){ float n=fbm(q.x*.7f+t*.2f,q.z*2.2f-t*.5f); V c=mix(hex(0x3fa8c4),hex(0x2f8db2),ss(.48f,.52f,n)); if(n>.60f) c=hex(0xbfeaf0); Mat m{c,BG_SH}; m.jump=30; return m; } float n=fbm(q.x*.8f+2,q.z*.8f),p=fbm(q.x*7,q.z*7); V c=mix(hex(0xf6d99a),hex(0xe9c680),ss(.50f,.53f,n)); if(q.z<wet+.3f*sinf(q.x*.8f)+.2f) c=mix(hex(0xc9a068),hex(0xb98e58),ss(.50f,.53f,n)); if(p>.68f) c=c*.90f; Mat m{c,BG_SH}; m.ground=true; return m; }
  Frame frame() const override { return{{0,0,0},6,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
