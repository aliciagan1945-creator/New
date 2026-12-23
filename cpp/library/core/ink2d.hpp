// Flat drawing on the face: a colour with coverage, so every face piece can also be saved alone on a see-through background.
#pragma once
#include "core.hpp"
struct Ink2D { V c; float a=0;
  void over(V col,float k){ float n=k+a*(1-k); if(n>0) c=(col*k+c*(a*(1-k)))*(1/n); a=n; }
  void line(float d,float w,V col){ over(col,1-ss(w*.5f-.0012f,w*.5f+.0012f,d)); }      // d = distance to the middle of the line
  V on(V base) const { return mix(base,c,a); } };
const V FACE_INK=hex(0x21171f);
inline float segDist(float x,float y,V a,V b){ V d=b-a,t=V(x,y,0)-a; float h=clampf(dot(t,d)/dot(d,d)); return len(t-d*h); }
