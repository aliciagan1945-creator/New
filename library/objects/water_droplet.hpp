// One clear water droplet of radius r, stretched downwards by k.
#pragma once
#include "../core/shapes.hpp"
namespace lake{
inline void droplet(Mesh&m,V3 p,float r,float k,int A=16){m.mat=M_DROP;ball(m,p,V3(r,r*k,r),V3(1),0,A);}
}
