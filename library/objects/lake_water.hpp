// Lake surface: wave height at (x,z), with rings around the point cr.
#pragma once
#include "../core/vec.hpp"
namespace lake{
inline float wave(float x,float z,V3 cr){ float d=-z; float far=sstep(3,13,d);V3 w(x,0,z);w.x+=.25f*vnoise(V3(x*.6f,1,z*.8f));w.z+=.2f*vnoise(V3(x*.5f,5,z*.7f)); float h=.046f*fbm(V3(w.x*.95f,.3f,w.z*1.9f),3)+.020f*fbm(V3(w.x*2.2f,2.3f,w.z*5.2f),3)+.0045f*fbm(V3(w.x*7.f,4.3f,w.z*15.f),3); float r=std::hypot((x-cr.x),(z-cr.z)*1.15f);h+=.012f*std::exp(-r*.55f)*std::sin(r*9.5f+.7f*vnoise(V3(x*2,0,z*2)))*sstep(.3f,1.f,r); h+=.030f*sstep(4.2f,1.6f,d)*fbm(V3(w.x*3.2f,7.3f,w.z*5.5f),3); return h*mixf(1,.75f,far); }
}
