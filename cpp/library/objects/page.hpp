// OBJECT: sheet of paper. Origin: its middle, faces +z. reveal: 0 = blank, 1 = the secret map has come out in brown lines (from the middle outwards). bend: how much it curls. ink: 0..1 spilled ink.
#pragma once
#include "../core/letters.hpp"
struct Page : Item { float reveal=0,bend_=.10f,w=.36f,h_=.46f; Page(float r=0):reveal(r){}
  void shape(Hit&h,V q) const override { q.z-=bend_*(q.x*q.x/(w*w)*.5f-.25f); add(h,box(q,{0,0,0},{w,h_,.010f},.008f)*.8f,q.z>0?0:1); }
  Mat paint(const Hit&h,V q) const override { V c=hex(0xf7ebcb); if(h.id==1) return{hex(0xeadbb6),CLOTH_SH}; float x=q.x/w,y=q.y/h_; if(reveal>0){ float r=hypotf(x,y*1.1f),n=fbm(x*5+3,y*5+1),g=reveal*1.9f-r-.45f*n; float on=ss(0,.10f,g); V br=hex(0x7a4322); float hot=ss(.30f,.0f,fabsf(g-.05f))*(reveal<.99f); c=mix(c,hex(0xe8b46a),.55f*hot); c=mix(c,hex(0xe9cf9c),.6f*on);
      auto ln=[&](float d,float t,V col){ c=mix(c,col,on*(1-ss(t*.7f,t,d))); }; float k=fbm(x*1.6f+7,y*1.6f+2)-.5f; if(k>.035f) c=mix(c,hex(0xd8b06c),on*.8f); ln(fabsf(k-.035f)*.6f,.016f,br); ln(fabsf(k-.075f)*.8f,.008f,br); ln(fabsf(x+.25f+.16f*sinf(y*5)),.018f,hex(0x8a5a34));                       // coast, hills, river
      auto seg=[&](V a,V b){ return segD(x,y*h_/w,a,b); }; { V a{-.62f,-.72f,0},b{-.10f,.10f,0},e{.52f,.62f,0}; float t=y*3.2f; t-=floorf(t); if(t<.60f) ln(min(seg(a,b),seg(b,e)),.030f,hex(0xb5342a)); ln(min(seg(e,e+V(-.20f,-.02f,0)),seg(e,e+V(-.03f,-.21f,0))),.034f,hex(0xb5342a)); V m{.66f,.86f,0}; ln(min(seg(m+V(-.10f,-.10f,0),m+V(.10f,.10f,0)),seg(m+V(-.10f,.10f,0),m+V(.10f,-.10f,0))),.034f,hex(0xb5342a)); }
      for(int i=0;i<4;i++){ float px=(i%2?.45f:-.55f)+.1f*i,py=.75f-i*.42f,d=box(V(x-px,y-py,0),{0,0,0},{.085f,.055f,1},.01f); ln(fabsf(d),.012f,br); ln(seg(V(px,py*h_/w,0),V(px+.16f,py*h_/w+.05f,0)),.016f,br); }                                                    // little tanks
      ln(inkOf("SECRET",x-.05f,y*h_/w-1.08f,.17f),.022f,hex(0xb5342a)); }
    if(max(fabsf(x),fabsf(y))>.965f) c=c*.93f; Mat m{c,CLOTH_SH}; return m; }
  static float segD(float x,float y,V a,V b){ V d=b-a,t=V(x,y,0)-a; float k=clampf(dot(t,d)/dot(d,d)); return len(t-d*k); }
  Frame frame() const override { return{{0,0,0},.60f,true}; } Frame ball() const override { return{{0,0,0},hypotf(w,h_)+.06f,true}; } };
