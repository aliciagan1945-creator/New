// Cream and teal rowing boat with an oar.
#pragma once
#include "../core/shapes.hpp"
namespace lake{
inline Mesh boat(){Mesh m;const int N=80,K=26;float L=.72f;auto pt=[&](float t,float a,float in){float w=.235f*std::pow(std::max(0.f,1-std::pow(std::fabs(t),2.6f)),.62f)+.006f;float sh=.07f*t*t;float th=a*1.5708f;float s=std::sin(std::fabs(th));return V3(t*L,-.09f+(1-std::cos(th))*(.225f+sh)+in*.012f,(th<0?-1:1)*std::max(0.f,w-in*.018f)*std::pow(s,.7f));};
  for(int in=0;in<2;in++){uint32_t s=m.p.size();for(int j=0;j<=N;j++)for(int i=-K;i<=K;i++){float t=j/float(N)*2-1,a=i/float(K);V3 P=pt(t,a,in);float e=.01f;V3 dx=pt(std::min(1.f,t+e),a,in)-pt(std::max(-1.f,t-e),a,in),dy=pt(t,std::min(1.f,a+e),in)-pt(t,std::max(-1.f,a-e),in);V3 n=norm(cross(dy,dx));if(in==0?(n.z*P.z<0||(std::fabs(P.z)<.01f&&n.y>0)):(n.z*P.z>0||(std::fabs(P.z)<.01f&&n.y<0)))n=-n;float pl=std::fabs(a)*7;float gv=sstep(.10f,.0f,std::min(pl-std::floor(pl),1-(pl-std::floor(pl))));V3 c=in?hex(0x9a7a52):std::fabs(a)>.86f?hex(0xf0e6cc):std::fabs(a)>.70f?hex(0x2f8f9a):hex(0xece2c8);m.v(P,n,c*(1-.5f*gv)*(1+.12f*fbm(P*14.f,3)),.6f);}for(int j=0;j<N;j++)for(int i=0;i<2*K;i++){uint32_t p=s+j*(2*K+1)+i;m.t(p,p+1,p+2*K+2);m.t(p,p+2*K+2,p+2*K+1);}}
  for(float x:{-.28f,.10f,.42f})box(m,{x,.075f,0},{.05f,0,0},{0,.010f,0},{0,0,.19f-.08f*std::fabs(x)},hex(0x8a6a44));beam(m,{-.5f,.13f,.10f},{.62f,.19f,.27f},.012f,.012f,hex(0xb08a58));return m;}
}
