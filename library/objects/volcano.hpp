// Far volcano island with a snow-free cone and green foot. Base radius about 26, height 14.
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh volcano(){Mesh m;solid::sheet(m,240,90,[](float u,float v){float a=u*6.28318f,r=26*std::pow(v,1.25f)+1.6f;V3 q(std::cos(a),std::sin(a),0);float h=14*std::pow(1-v,2.1f)+1.4f*fbm(V3(q.x*2.4f,q.y*2.4f,v*3),5)*sstep(0,.2f,v)*(1-v*.5f)-(.0f+1.0f*sstep(.9f,1,v));if(v<.03f)h=13.2f;float gul=std::fabs(std::sin(a*9+2*fbm(V3(q.x*3,q.y*3,v*2),3)));h-=.9f*gul*sstep(.05f,.35f,v)*sstep(1,.6f,v);return V3(std::cos(a)*r,h,std::sin(a)*r);},[](float,float v,V3 p){float n=fbm(p*.5f,4);V3 c=mix(hex(0x5a4a48),hex(0x7c6858),clampf(.5f+n));c=mix(c,hex(0x3f7a3a),sstep(.30f,.55f,v+.25f*n));c=mix(c,hex(0xb0482a),sstep(.06f,.02f,v));return c;},.95f);for(size_t i=0;i<m.n.size();i++)if(m.n[i].y<0)m.n[i]=-m.n[i];return m;}
}
