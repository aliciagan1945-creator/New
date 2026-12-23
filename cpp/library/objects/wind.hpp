// OBJECT: three thin curved lines of blown air. They leave point a (the lips) and spread out at point b. q = 0 starts, 1 has gone past.
#pragma once
#include "../core/core.hpp"
struct Wind : Item { V a,b; float q=0,wide=.11f; Wind(V from=V(0,0,0),V to=V(1,0,0),float time=.5f):a(from),b(to),q(time){}
  V P(int j,float k) const { return mix(a,b,k)+V(0,(j*wide)*powf(k,.8f)+.035f*sinf(k*8-q*9+j*2)*k,.02f*j); }
  void shape(Hit&h,V p) const override { for(int j=-1;j<=1;j++){ float e=q*1.55f-.12f*fabsf((float)j),s=e-.75f,d=1e9f; const int N=9; for(int i=0;i<N;i++){ float u=i/(float)N,w=(i+1)/(float)N,k0=s+(e-s)*u,k1=s+(e-s)*w; if(k1<=0||k0>=1) continue; k0=max(0.f,k0); k1=min(1.f,k1); float r0=.012f*sinf(3.1416f*u),r1=.012f*sinf(3.1416f*w); d=min(d,cap(p,P(j,k0),P(j,k1),r0+.002f,r1+.002f)); } if(d<1e8f) add(h,d*.9f,j+1); } }
  Mat paint(const Hit&,V) const override { Mat m{hex(0xfaf6f0),V(1)}; m.glow=true; m.line=0xb9a9a6; m.fine=true; return m; }
  Frame frame() const override { return{(a+b)*.5f,len(b-a)*.5f+wide+.08f,true}; } Frame ball() const override { return frame(); } };
