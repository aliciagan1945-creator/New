// OBJECT: a lightning bolt from the sky to the origin. seed changes its shape.
#pragma once
#include "../core/core.hpp"
struct Bolt : Item { int seed=0; float tall=9; V P(int i) const { float k=i/8.f; return{(i%2?1:-1)*(.18f+.55f*k)*(.6f+.6f*hash(i,seed))*(i>0),tall*k,0}; }
  void shape(Hit&h,V q) const override { float d=1e9f; for(int i=0;i<8;i++) d=min(d,cap(q,P(i),P(i+1),.05f+.022f*i,.07f+.022f*i)); d=min(d,min(cap(q,P(4),P(4)+V(1.3f,-1.0f,0),.09f,.05f),cap(q,P(4)+V(1.3f,-1.0f,0),P(4)+V(1.1f,-2.0f,0),.05f,.01f))); add(h,d,0,d); }
  Mat paint(const Hit&,V) const override { Mat m{hex(0xfffbe0),V(1)}; m.glow=true; m.line=0xffc93a; return m; }
  Frame frame() const override { return{{0,tall/2,0},tall*.56f,false}; } Frame ball() const override { return{{0,tall/2,0},tall*.58f,false}; } };
