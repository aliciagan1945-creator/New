// Three hazy rows of far hills.
#pragma once
#include "../core/vec.hpp"
namespace lake{
inline Mesh hills(){Mesh m;const float D[]={48,66,90};const V3 C[]={hex(0x4c7a58),hex(0x5c8a86),hex(0x7ba6bf)};for(int l=0;l<3;l++){uint32_t s=m.p.size();const int N=500,K=24;for(int k=0;k<=K;k++)for(int i=0;i<=N;i++){float x=(i/float(N)*2-1)*D[l]*.62f;float r=(l==0?2.3f:l==1?4.6f:8.2f)*(.62f+.5f*fbm(V3(x*.055f+l*7,l*3.f,0),5)+.13f*fbm(V3(x*.5f,l*3.f,2),4));if(l==2)r+=3.0f*std::exp(-std::pow((x-2)/13,2.f));float t=k/float(K);float bump=.35f*fbm(V3(x*.6f,t*5,l*9.f),4);m.v({x,r*t-.3f,-D[l]-t*r*.9f+bump},norm(V3(-.5f*fbm(V3(x*.4f,t*3,1+l*2.f),4),.55f,1)),C[l]*(1+.45f*fbm(V3(x*.9f,t*7,l*5.f),5)),1);}
    for(int k=0;k<K;k++)for(int i=0;i<N;i++){uint32_t a=s+k*(N+1)+i;m.t(a,a+1,a+N+2);m.t(a,a+N+2,a+N+1);}}return m;}
}
