// Mossy lake bank: shoreline, ground height and the mesh.
#pragma once
#include "../core/vec.hpp"
namespace lake{
inline float shore(float x){return -14.6f-.55f*std::sin(x*.55f+.8f)-.35f*std::sin(x*1.3f)-.12f*vnoise(V3(x*2.2f,0,4));}
inline float ground(float x,float z){ float d=shore(x)-z; float h=-.9f; if(d<-.9f)return h; h=mixf(-.9f,.02f,sstep(-.9f,0,d)); if(d>0){ h+=.20f*sstep(0,.45f,d)+.045f*std::min(d,14.f); float m=std::exp(-((x+3.9f)*(x+3.9f))/5.5f)*sstep(.1f,2.6f,d)*std::exp(-std::max(0.f,d-3)*.12f); h+=.95f*m; float hill=std::exp(-((x-2.5f)*(x-2.5f))/7.f-((z+24.5f)*(z+24.5f))/14.f);h+=1.35f*hill; h+=.10f*fbm(V3(x*1.1f,0,z*1.1f),4)*sstep(0,1,d); } return h; }
inline Mesh terrain(){Mesh m;const int NX=520,NZ=420;for(int j=0;j<=NZ;j++)for(int i=0;i<=NX;i++){float t=j/float(NZ);float z=-12.5f-28*std::pow(t,1.5f);float x=(i/float(NX)*2-1)*(9+9*t);float h=ground(x,z),e=.03f;V3 n=norm(V3(ground(x-e,z)-ground(x+e,z),2*e,ground(x,z-e)-ground(x,z+e)));float d=shore(x)-z;float a=fbm(V3(x*1.7f,2,z*1.7f),4),b=fbm(V3(x*7,1,z*7),4);V3 c=mix(hex(0x85782c),hex(0xb8ab48),clampf(.5f+.7f*a+.35f*b));c=mix(c,hex(0x5d7a30),sstep(.05f,.45f,fbm(V3(x*.8f,8,z*.8f),3)));V3 mud=mix(hex(0x5a4630),hex(0x7d6a48),clampf(.5f+.6f*b));c=mix(mud,c,sstep(.05f,.42f,d+.2f*b));if(d<0)c=mud*.6f;m.v({x,h,z},n,c,.95f);}
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){uint32_t a=j*(NX+1)+i;m.t(a,a+1,a+NX+2);m.t(a,a+NX+2,a+NX+1);}return m;}
}
