// Painted-daylight sky: flat blue gradient and puffy cumulus built from lit spheres.
#pragma once
#include "vec.hpp"
#include "../objects/cloud.hpp"
struct Sky{ std::vector<Cloud> cl; std::vector<V3> map;int W=4096,H=1024;
  void add(float cx,float cy,float w,float h,int n,uint32_t seed){Rng g(seed);Cloud c;for(int i=0;i<n;i++){float t=g.r(-1,1);float prof=std::pow(1-t*t,.7f)*(.65f+.35f*vnoise(V3(t*3+seed,0,1)));float r=g.r(.10f,.30f)*h*(1.2f-.55f*std::fabs(t));c.p.push_back({cx+t*w*.5f,cy+g.f()*prof*h-.25f*h,r});}c.x0=c.y0=9;c.x1=c.y1=-9;for(auto&q:c.p){c.x0=std::min(c.x0,q.x-q.r*1.6f);c.x1=std::max(c.x1,q.x+q.r*1.6f);c.y0=std::min(c.y0,q.y-q.r*1.6f);c.y1=std::max(c.y1,q.y+q.r*1.6f);}cl.push_back(c);}
  V3 eval(V3 d)const{ float el=std::asin(clampf(d.y,-1,1)),az=std::atan2(d.x,-d.z); float t=clampf(el/.55f);V3 c=mix(hex(0x9cc8fd),hex(0x3179f2),std::pow(t,.55f)); if(el<0)return mix(hex(0xa9cdfb),hex(0x3c6f78),clampf(-el*6));
    float cov=0;V3 cc(0); for(auto&k:cl){if(az<k.x0||az>k.x1||el<k.y0||el>k.y1)continue; V3 col;float a=k.shade(az,el,col);if(a<=0)continue;cc=mix(cc,col,a);cov=cov+(1-cov)*a;}
    return cov>0?mix(c,cc/1.f,cov):c; }
  void bake(){map.resize(W*H);
#pragma omp parallel for schedule(dynamic,8)
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){float az=(i+.5f)/W*6.2831853f-3.1415927f,el=(j+.5f)/H*1.5707963f;map[j*W+i]=eval(V3(std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el)));}}
  V3 look(V3 d)const{float el=std::asin(clampf(d.y,-1,1)),az=std::atan2(d.x,-d.z);if(el<0)return mix(hex(0xa9cdfb),hex(0x3c6f78),clampf(-el*6));int i=std::clamp(int((az+3.1415927f)/6.2831853f*W),0,W-1),j=std::clamp(int(el/1.5707963f*H),0,H-1);return map[j*W+i];}
};
