// Tuft of blades: short grass, five variants (0-4).
#pragma once
#include "../core/vec.hpp"
namespace lake{
inline Mesh tuft(uint32_t seed,int n,float h,float lean,V3 c0,V3 c1){Mesh m;m.mat=M_LEAF;Rng g(seed);for(int i=0;i<n;i++){float a=g.f()*6.283f,r=g.f()*h*.35f;V3 b(std::cos(a)*r,-.01f,std::sin(a)*r);V3 d(g.r(-1,1)*lean,0,g.r(-1,1)*lean);float L=h*g.r(.6f,1.2f),w=h*.028f*g.r(.7f,1.3f);V3 s=norm(V3(g.r(-1,1),0,g.r(-1,1)));V3 c=mix(c0,c1,g.f());uint32_t q0=0;for(int k=0;k<=4;k++){float t=k/4.f;V3 p=b+V3(0,L*(t-.18f*t*t*len(d)),0)+d*(L*t*t);float ww=w*(1-t*.92f);uint32_t v=m.v(p-s*ww,norm(V3(d.x,1,d.z+.6f)),c*(.45f+.65f*t),.6f);m.v(p+s*ww,norm(V3(d.x,1,d.z+.6f)),c*(.45f+.65f*t),.6f);if(k){m.t(q0,q0+1,v+1);m.t(q0,v+1,v);}q0=v;}}return m;}
inline Mesh grass(int i){return tuft(50+i,46,.20f,.13f,hex(0x7e8a30),hex(0xb9bb55));}
}
