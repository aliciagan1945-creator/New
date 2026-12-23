// OBJECT: a cartoon flame. Origin: its base. About 1 unit tall; use the size in at(). Set t every frame.
#pragma once
#include "../core/core.hpp"
struct Flame : Item { float t=0; int seed=0; float wide=1; Flame(float time=0,int s=0,float w=1):t(time),seed(s),wide(w){}
  V tip(int j) const { float a=t*(7+j*1.7f)+seed*2.3f+j*2.1f; float hh=(j==1?1.f:.66f)*(.88f+.12f*sinf(a*1.3f)); return{((j-1)*.27f+.10f*sinf(a)*(j==1?1.f:.8f))*wide,hh,0}; }
  void shape(Hit&h,V q) const override { float d=1e9f; for(int j=0;j<3;j++){ V b{(j-1)*.17f*wide,.13f,0},e=tip(j),m=mix(b,e,.45f)+V((j-1)*.09f*wide+.04f*sinf(t*9+j*2+seed),0,0); d=smin(d,smin(cap(q,b,m,.19f,.135f),cap(q,m,e,.135f,.008f),.05f),.07f); } add(h,d*.85f,0); }
  Mat paint(const Hit&,V q) const override { V b{0,.10f,0},e=tip(1)*.72f; float a=cap(q*V(1/wide,1,.35f),b,e,.155f,.01f),c=cap(q*V(1/wide,1,.35f),b,e*.62f,.085f,.005f); Mat m{c<0?hex(0xfff08a):a<0?hex(0xffb52e):hex(0xf4662a),V(1)}; m.glow=true; m.line=0xb8401c; return m; }
  Frame frame() const override { return{{0,.5f,0},.62f,true}; } Frame ball() const override { return{{0,.48f,0},.66f+.25f*(wide-1),true}; } };
