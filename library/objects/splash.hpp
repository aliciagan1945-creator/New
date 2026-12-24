// White spray where something breaks the surface. Free-standing version: a ring of spray, radius R.
#pragma once
#include "../core/shapes.hpp"
namespace lake{
inline void spray(Mesh&m,V3 p,float r){ball(m,p,V3(r),hex(0xe9fbff),.3f,8);}
inline Mesh splash(float R=.45f,int n=2600,uint32_t seed=5){Mesh m;Rng g(seed);for(int i=0;i<n;i++){float a=g.f()*6.28318f,d=g.r(-.05f,.20f)*g.f();float lift=std::pow(g.f(),2.6f)*(.20f+.16f*vnoise(V3(std::cos(a)*3,std::sin(a)*3,1)))*std::exp(-std::fabs(d)*3);float q=R+d+lift*.35f;spray(m,V3(std::cos(a)*q,lift,std::sin(a)*q),.003f+.013f*std::pow(g.f(),4.f));}return m;}
}
