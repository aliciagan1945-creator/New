// OBJECT: a jagged comic explosion star that faces the camera at turn 0. Origin: its middle, points reach 1 unit; use the size in at(). seed changes the points.
#pragma once
#include "../core/core.hpp"
struct Blast : Item { int seed=0,points=13; bool pale=false; Blast(int s=0,int n=13):seed(s),points(n){}
  float edge(float a) const { float u=(a/6.2832f+.5f)*points; int i=(int)floorf(u); float f=fabsf(u-i-.5f)*2; float lng=.80f+.20f*hash(i,seed); return mixf(lng,.52f+.06f*hash(i,seed+3),f); }
  void shape(Hit&h,V q) const override { float r=hypotf(q.x,q.y),d=(r-edge(atan2f(q.y,q.x)))*.38f; if(r>1.25f) d=max(d,r-1.02f); add(h,max(d,fabsf(q.z)-.03f),0); }
  Mat paint(const Hit&,V q) const override { float k=hypotf(q.x,q.y)/edge(atan2f(q.y,q.x)); Mat m{pale?(k<.62f?V(1):hex(0xfff0a8)):k<.42f?hex(0xfffbe0):k<.72f?hex(0xffc93a):hex(0xf4662a),V(1)}; m.glow=true; m.line=pale?0xb08a50:0xb8401c; return m; }
  Frame frame() const override { return{{0,0,0},1.02f,true}; } Frame ball() const override { return{{0,0,0},1.04f,true}; } };
