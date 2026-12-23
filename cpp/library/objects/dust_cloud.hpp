// OBJECT: rolling dust at the foot of the tornado. Origin: ground, middle.
#pragma once
#include "../core/core.hpp"
struct Dust : Item {
  std::vector<K> puffs;
  Dust(){ auto rn=[](int i,int s){return hash(i,s,7);}; for(int i=0;i<26;i++){ float a=i*2.4f,r=.35f+1.25f*rn(i,3); puffs.push_back({{r*1.35f*cosf(a),.25f+.55f*rn(i,4),r*sinf(a)},.30f+.42f*rn(i,5)}); } }
  void shape(Hit&h,V q) const override { for(auto&k:puffs) add(h,len(q-k.c)-k.r,0); }
  Mat paint(const Hit&,V) const override { return{hex(0xe0bd8c),{.80f,.70f,.70f},false}; }
  Frame frame() const override { return{{0,.55f,0},2.7f,false}; }
};
