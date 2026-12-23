// OBJECT: round puffs for smoke, steam, dust, splashes and explosions. Fill v, then call fit().
#pragma once
#include "../core/core.hpp"
struct Puffs : Item { std::vector<K> v; V col=hex(0x8b8494),col2=hex(0x8b8494); bool shine=false,water=false; float melt=0; int ink=0x4a4250; V c; float r=1;
  Puffs&fit(){ v.erase(std::remove_if(v.begin(),v.end(),[](const K&k){return k.r<.004f;}),v.end()); if(v.empty()) v.push_back({{0,-50,0},.01f}); c=0; for(auto&k:v) c=c+k.c; c=c*(1.f/v.size()); r=0; for(auto&k:v) r=max(r,len(k.c-c)+k.r); return *this; }
  void shape(Hit&h,V q) const override { if(melt>0){ float d=1e9f; for(auto&k:v) d=smin(d,len(q-k.c)-k.r,melt); add(h,d*.9f,0,1); return; } for(size_t i=0;i<v.size();i++) add(h,len(q-v[i].c)-v[i].r,i%2,v[i].r); }
  Mat paint(const Hit&h,V q) const override { Mat m{h.id?col2:col,{.76f,.72f,.80f}}; if(water){ float n=fbm(q.x*4.f+3,(q.y-q.z)*.9f); m.c=mix(col,col*V(.72f,.80f,.86f),ss(.48f,.51f,n)); m.c=mix(m.c,col2,ss(.64f,.66f,fbm(q.x*5.5f+9,(q.y-q.z)*2.2f)+.05f*ss(1.2f,2.6f,q.y))); } m.glow=shine; m.line=ink; m.jump=.3f; return m; }
  Frame frame() const override { return{c,r,true}; } Frame ball() const override { return{c,r*1.02f,true}; } };
// turns every puff into a small cloud of 5
inline void lumpy(Puffs&p,float melt){ int n=p.v.size(); for(int i=0;i<n;i++){ K b=p.v[i]; for(int j=0;j<4;j++){ float a=j*1.7f+i*2.1f; p.v.push_back({b.c+V(cosf(a),.75f*sinf(a),.35f*sinf(a*2))*(b.r*.78f),b.r*(.48f+.18f*hash(i,j+20))}); } p.v[i].r*=.80f; } p.melt=melt; p.fit(); }
// smoke that rises from the origin: t = time, n = number of puffs, up = height, size = biggest puff
inline Puffs smoke(float t,int n,float up,float size,int seed=0){ Puffs p; for(int i=0;i<n;i++){ float k=t*.45f+hash(i,seed)+i*.137f; k-=floorf(k); p.v.push_back({{(.16f*sinf(k*7+i*2+seed)+.10f*k*sinf(i*5.f))*up*.6f,k*up,.1f*sinf(i*3.f)},size*sinf(3.1416f*powf(k,.7f))*(.6f+.4f*hash(i,seed+1))}); K b=p.v.back(); for(int j=0;j<4;j++){ float a=j*1.7f+i*2.1f+k*1.5f; p.v.push_back({b.c+V(cosf(a),.75f*sinf(a),.35f*sinf(a*2))*(b.r*.80f),b.r*(.50f+.16f*hash(i,j+20))}); } p.v[p.v.size()-5].r*=.80f; } p.melt=size*.12f; return p.fit(); }
// explosion: k = 0 to 1
inline Puffs burst(float k,int n,float R,float size,int seed=0){ Puffs p; float e=1-powf(1-clampf(k),3); for(int i=0;i<n;i++){ float a=hash(i,seed)*6.283f,b=hash(i,seed+1)*1.5f-.35f,q=.35f+.65f*hash(i,seed+2); p.v.push_back({V(cosf(a)*cosf(b),sinf(b)+.25f,sinf(a)*cosf(b)*.7f)*(R*e*q),size*(.5f+.5f*hash(i,seed+3))*sinf(3.1416f*min(1.f,.12f+k*.88f))}); } return p.fit(); }
