// OBJECT: grey headquarters building with a flat roof and a low wall around it. Origin: ground, middle. s = half width, height, half depth.
#pragma once
#include "../core/core.hpp"
struct Building : Item { V s{4,6,2.5f}; V col=hex(0xb9a890); Building(V z={4,6,2.5f}):s(z){}
  void shape(Hit&h,V q) const override { add(h,box(q,{0,s.y*.5f,0},{s.x,s.y*.5f,s.z},.02f),0); float o=box(q,{0,s.y+.05f,0},{s.x+.12f,.42f,s.z+.12f},.03f),i=box(q,{0,s.y+.5f,0},{s.x-.22f,.52f,s.z-.22f},.02f); add(h,max(o,-i),1); add(h,box(q,{0,1.15f,s.z},{.70f,1.15f,.06f},.02f),2); add(h,box(q,{0,2.45f,s.z+.25f},{1.05f,.08f,.35f},.02f),1); }
  Mat paint(const Hit&h,V q) const override { float n=fbm(q.x*.9f+2,q.y*.9f+q.z); V c=mix(col,col*.88f,ss(.51f,.55f,n)); if(h.id==1) c=col*.80f; if(h.id==2) c=fabsf(q.x)<.02f?hex(0x3a2a26):hex(0x7a4a32); if(h.id==0){ bool side=fabsf(q.x)>s.x-.03f; if(!side&&q.y>s.y-.03f) return{hex(0x8f877c),BG_SH}; float u=(side?q.z:q.x)/1.5f+.5f,v=(q.y-.55f)/1.75f; float fu=(u-floorf(u)-.5f)*1.5f,fv=(v-floorf(v)-.5f)*1.75f; if(v>0&&q.y<s.y-.4f&&!(fabsf(q.x)<1.1f&&q.y<2.7f&&!side)){ if(fabsf(fu)<.42f&&fabsf(fv)<.55f) c=fabsf(fu)>.35f||fabsf(fv)>.48f||fabsf(fu)<.03f||fabsf(fv+.1f)<.03f?hex(0xe9dcc0):mix(hex(0x5a6f88),hex(0x86a0b4),ss(-.2f,.2f,fu+fv)); } }
    Mat m{c,BG_SH}; m.jump=.4f; return m; }
  Frame frame() const override { return{{0,s.y*.5f,0},max(s.x,s.y*.6f),false}; } Frame ball() const override { return{{0,s.y*.5f,0},sqrtf(s.x*s.x+s.y*s.y*.36f+s.z*s.z)+.6f,false}; } };
