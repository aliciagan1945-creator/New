// Mossy rock, six variants (0-5): even are light, odd are dark.
#pragma once
#include "../core/vec.hpp"
namespace lake{
inline Mesh rock(uint32_t seed,V3 c){Mesh m;const int A=72,S=48;for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/S,th=a*6.28318f/A;V3 n(std::sin(ph)*std::cos(th),std::cos(ph),std::sin(ph)*std::sin(th));Wor w=worley(n*1.6f+V3(seed*3.1f));float r=.75f+.35f*w.f1+.22f*fbm(n*2.2f+V3(seed),4)+.03f*fbm(n*13.f,3);V3 p=n*r;p.y*=.62f;float e=fbm(n*5.f+V3(seed),4);V3 col=c*(1+.5f*e);col=mix(col,hex(0x7c7d36),sstep(.55f,.95f,n.y+.3f*e)*.75f);m.v(p,norm(n+V3(fbm(n*4.f+V3(1),4),fbm(n*4.f+V3(5),4),fbm(n*4.f+V3(9),4))*.9f),col,.85f);}for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=i*A+a,q=i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}return m;}
inline Mesh rockN(int i){return rock(i+3,i%2?hex(0x5b4b40):hex(0x77664f));}
}
