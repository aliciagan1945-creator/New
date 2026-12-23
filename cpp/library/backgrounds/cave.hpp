// BACKGROUND: inside of a big cave. Origin: floor, middle. The way out is behind (far side), slightly to the right. open = size of the way out.
#pragma once
#include "../core/core.hpp"
struct Cave : Item { float open=1; enum { FLOOR, WALL, SPIKE };
  void shape(Hit&h,V q) const override { float bump=.22f*sinf(q.x*.9f+1)*sinf(q.y*1.1f+q.z*.6f)+.12f*sinf(q.y*2.2f+q.x*1.3f)*sinf(q.z*1.7f); add(h,q.y+.03f*sinf(q.x*1.4f)*sinf(q.z*1.2f),FLOOR); float d=-ell(q,{0,1.2f,-.5f},{6.8f,5.6f,9.5f})*.75f+bump*.6f; if(open>0) d=max(d,-ell(q,{2.1f,1.5f,-9.f},V(1.7f,2.2f,3.f)*open)*.8f);
    struct Sp{V a,b;float r0,r1;}; static const std::vector<Sp> sp=[]{ std::vector<Sp> v; for(int i=0;i<9;i++){ float x=-4.6f+i*1.15f,z=-5.2f+2.2f*sinf(i*2.1f),y=6.4f-.13f*x*x-.02f*z*z; v.push_back({{x,y,z},{x,y-1.9f-.8f*sinf(i*3.7f),z},.42f,.02f}); if(i%3==0) v.push_back({{x*1.1f,0,z-.6f},{x*1.1f,1.1f+.3f*sinf(i),z-.6f},.36f,.05f}); } return v; }();
    for(auto&k:sp){ if(k.r0>.4f){ if(q.y<=2) continue; float dx=q.x-k.a.x,dz=q.z-k.a.z,m=min(h.d,d)*1.12f+2.4f; if(dx*dx+dz*dz>m*m) continue; d=smin(d,min(cap(q,k.a,k.b,k.r0,k.r1),cap(q,k.a,k.a+V(0,7.f,0),.42f,1.0f))*.9f,1.30f*ss(-1.7f,.3f,q.y-k.a.y)+.01f); }      // hanging spikes grow out of the ceiling
      else { float dx=q.x-k.a.x,dz=q.z-k.a.z,m=h.d*1.12f+.42f; if(dx*dx+dz*dz>m*m) continue; add(h,cap(q,k.a,k.b,k.r0,k.r1)*.9f,SPIKE); } }
    add(h,d,WALL); }
  Mat paint(const Hit&h,V q) const override { if(h.id==FLOOR){ float n=fbm(q.x*.9f+3,q.z*.9f),p=fbm(q.x*3.1f,q.z*3.3f); V c=mix(hex(0xa9835f),hex(0x92694c),ss(.50f,.53f,n)); c=mix(c,hex(0xc6a47c),ss(.68f,.70f,p)); Mat m{c,BG_SH}; m.ground=true; return m; }
    float a=atan2f(q.x,-q.z-.5f),y=q.y+.35f*sinf(a*3)+.25f*fbm(a*4,q.y),b=y*1.15f; b-=floorf(b); float n=fbm(a*5+2,q.y*1.4f); V c=mix(hex(0x8f6a5c),hex(0xa37a62),ss(.45f,.50f,b)*(1-ss(.92f,1.f,b))); c=mix(c,hex(0x74535a),ss(.56f,.60f,n)); if(h.id==SPIKE) c=c*V(1.12f,1.08f,1.06f); Mat m{c,BG_SH}; m.jump=.3f; return m; }
  Frame frame() const override { return{{0,2,0},7,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
