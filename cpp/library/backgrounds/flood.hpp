// BACKGROUND: rushing flood water. Origin: water level. t = time, wave = height of the waves, speed = how fast it runs to the right.
#pragma once
#include "../core/core.hpp"
struct Flood : Item { float t=0,wave=.25f,speed=4; float front=1e9f;                              // front: the water has reached this x
  float top(float x,float z) const { float X=x-speed*t; float y=wave*(sinf(X*.9f+z*.35f)+.5f*sinf(X*1.9f-z*.8f+1)); float e=front-x+.5f*sinf(z*1.3f); return y*ss(0,3,e)+(e<2.2f?.9f*sinf(3.1416f*clampf(e/2.2f)):0)-2.5f*(e<0?min(1.f,-e*3):0); }
  void shape(Hit&h,V q) const override { add(h,(q.y-top(q.x,q.z))*(fabsf(front-q.x)<3.2f?.22f:.55f),0); }
  Mat paint(const Hit&,V q) const override { float X=q.x-speed*t,n=fbm(X*.55f,q.z*1.5f),f=fbm(X*.9f+5,q.z*2.6f+3); V c=mix(hex(0x3f93b8),hex(0x2f78a2),ss(.48f,.51f,n)); c=mix(c,hex(0x7cc6d8),ss(.57f,.59f,f)); c=mix(c,hex(0xf4fbf6),ss(.66f,.68f,f+.10f*ss(.1f,.3f,q.y))); { float e=.27f*ss(.2f,3.2f,front-q.x+.8f*(n-.5f)); if(front-q.x<4) c=mix(c,hex(0xf4fbf6),ss(.44f+e,.47f+e,f)); } Mat m{c,BG_SH}; m.ground=true; return m; }
  Frame frame() const override { return{{0,0,0},6,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
