// OBJECT: a rock or boulder. Origin: its middle. size = half width, height, depth. Roll it with the tilt in at().
#pragma once
#include "../core/core.hpp"
struct Rock : Item { V size,col; int seed; bool flat; Rock(V s=1,int sd=0,V c=hex(0x8d8296),bool f=false):size(s),col(c),seed(sd),flat(f){}
  void shape(Hit&h,V q) const override { float m=min(size.x,min(size.y,size.z)); V p{q.x/size.x,q.y/size.y,q.z/size.z}; float b=.055f*(sinf(p.x*3.1f+seed)*sinf(p.y*3.7f+seed*2)+sinf(p.z*3.3f+p.x*2+seed)); float d=flat?box(q,{0,0,0},size,m*.55f)+b*m*.6f:ell(q,{0,0,0},size)+b*m; add(h,d*.85f,0); }
  Mat paint(const Hit&,V q) const override { float m=max(size.x,size.y); float n=fbm(q.x/m*2.2f+seed,q.y/m*2.6f+q.z/m),k=fabsf(fbm(q.x/m*2.5f+seed*3+9,q.y/m*2.5f+q.z/m)-.5f); V c=mix(col,col*V(.80f,.78f,.84f),ss(.50f,.54f,n)); if(k<.008f) c=col*.5f; return{c,BG_SH}; }
  Frame frame() const override { return{{0,0,0},max(size.x,max(size.y,size.z))*(flat?1.35f:1.08f),true}; } Frame ball() const override { Frame f=frame(); f.r=flat?len(size)*1.05f:max(size.x,max(size.y,size.z))*1.14f; return f; } };
