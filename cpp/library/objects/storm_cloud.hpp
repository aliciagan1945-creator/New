// OBJECT: storm cloud bank. Origin: lower left of the bank.
#pragma once
#include "../core/core.hpp"
struct StormCloud : Item {
  std::vector<K> puffs;
  StormCloud(){ auto rn=[](int i,int s){return hash(i,s,7);}; for(int i=0;i<34;i++) puffs.push_back({{9.5f*rn(i,6),1.2f*rn(i,7),-3*rn(i,8)},.75f+.85f*rn(i,9)}); }
  void shape(Hit&h,V q) const override { for(auto&k:puffs) add(h,len(q-k.c)-k.r,0); }
  Mat paint(const Hit&,V) const override { return{hex(0x9d91a8),{.74f,.72f,.82f},false}; }
  Frame frame() const override { return{{4.75f,.6f,-1.5f},6.6f,false}; }
};
