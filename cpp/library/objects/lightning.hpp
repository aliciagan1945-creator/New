// OBJECT: a lightning bolt from the sky to the origin. seed changes its shape.
#pragma once
#include "../core/core.hpp"
struct Bolt : Item { int seed=0; float tall=9; static const int N=13; V P(int i) const { float k=i/(float)N; return{(i%2?1:-1)*(.16f+.34f*hash(i,seed))*min(1.f,i*.6f)+.9f*k*(hash(3,seed)-.5f),tall*(k+(i%2?.018f:-.018f)*(i>0)),0}; }
  void shape(Hit&h,V q) const override { float d=1e9f; for(int i=0;i<N;i++) d=min(d,cap(q,P(i),P(i+1),.030f+.013f*i,.050f+.013f*i)); for(int b:{3,6,9}){ float s=b%2?1.f:-1.f; V a=P(b),m=a+V(s*.62f,-.18f,0),n=m+V(-s*.10f,-.40f,0),e=n+V(s*.42f,-.42f,0); d=min(d,min(cap(q,a,m,.055f,.042f),min(cap(q,m,n,.042f,.030f),cap(q,n,e,.030f,.004f)))); } add(h,d,0,d); }
  Mat paint(const Hit&,V) const override { Mat m{hex(0xfffbe0),V(1)}; m.glow=true; m.line=0xffc93a; return m; }
  Frame frame() const override { return{{0,tall/2,0},tall*.56f,false}; } Frame ball() const override { return{{0,tall/2,0},tall*.58f,false}; } };
