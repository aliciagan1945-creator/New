// OBJECT: purple and cream striped popcorn bucket, full. Origin: middle of the bottom.
#pragma once
#include "popcorn_piece.hpp"
struct PopcornBucket : Item {
  enum { BUCKET, RIM, KERNEL=60 }; std::vector<K> kern;
  PopcornBucket(){ auto rn=[](int i,int s){return hash(i,s,7);}; for(int i=0;i<46;i++){ float a=i*2.39996f,r=.196f*sqrtf((i+.5f)/46); kern.push_back({{r*cosf(a),.522f+.105f*(1-r*r/.040f)+.018f*rn(i,1),r*sinf(a)},.030f+.008f*rn(i,2)}); } }
  void shape(Hit&h,V q) const override {
    float r=sqrtf(q.x*q.x+q.z*q.z),t=clampf(q.y/.5f),R=mixf(.150f,.215f,t); add(h,max((r-R)*.98f,max(-q.y,q.y-.5f)),BUCKET,atan2f(q.x,q.z));
    float dr=r-.217f; add(h,sqrtf(dr*dr+(q.y-.5f)*(q.y-.5f))-.014f,RIM); add(h,ell(q,{0,.50f,0},{.200f,.075f,.200f}),KERNEL+98);
    float b=len(q-V(0,.56f,0)); if(b>.52f) add(h,b-.34f,KERNEL); else for(size_t i=0;i<kern.size();i++){ const K&k=kern[i]; float d=len(q-k.c)-k.r*1.9f; if(d>h.d)continue; float s=i*2.4f; V a{cosf(s)*k.r*.62f,sinf(s*1.7f)*k.r*.5f,sinf(s)*k.r*.62f};
      d=smin(smin(sph(q,k.c+a,k.r*.72f),sph(q,k.c-a,k.r*.68f),.012f),sph(q,k.c+V(a.z,k.r*.55f,-a.x)*.9f,k.r*.66f),.012f); add(h,d,KERNEL+i%100); } }
  Mat paint(const Hit&h,V q) const override { const V S{.70f,.64f,.74f};
    if(h.id==BUCKET){ float a=h.u*7/3.14159f; float f=a-floorf(a/2)*2; return{f<1?hex(0x5b3f8c):hex(0xfbeed2),S}; }
    if(h.id==RIM) return{hex(0xfbeed2),S}; return popcornPaint(q+V(.23f,-.86f,.66f)); }
  Frame frame() const override { return{{0,.33f,0},.40f,true}; }
};
