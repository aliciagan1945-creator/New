// Ground pieces for the dragon film: sandy beach, sea, grassy plain, rocky cliff top and a big round boulder.
#pragma once
#include "../core/solids.hpp"
namespace land{
inline float beachY(float x,float z){float s=-z-4.2f+.5f*std::sin(x*.5f);return -.9f*sstep(0,3.5f,s)+.035f*fbm(V3(x*1.2f,1,z*1.2f),4)+.008f*fbm(V3(x*9,2,z*9),2)+.25f*sstep(3,12,z);}
inline Mesh grid(int N,float R,V3 o,const std::function<float(float,float)>&h,const std::function<V3(float,float,float)>&c,float r){Mesh m;auto w=[=](float t){float s=t*2-1;return R*s*(.12f+.88f*std::fabs(s)*std::fabs(s));};solid::sheet(m,N,N,[&](float u,float v){float x=o.x+w(u),z=o.z-w(v);return V3(x,h(x,z),z);},[&](float,float,V3 p){return c(p.x,p.z,p.y);},r);for(auto&n:m.n)if(n.y<0)n=-n;return m;}
inline Mesh beach(){return grid(420,60,{0,0,0},beachY,[](float x,float z,float y){float n=fbm(V3(x*2,1,z*2),4),g=vnoise(V3(x*40,1,z*40));V3 c=mix(hex(0xd9b67a),hex(0xf0d8a4),clampf(.5f+.7f*n+.15f*g));return mix(c,hex(0x9a7a4e),sstep(-.05f,-.30f,y));},.9f);}
inline Mesh sea(float y,V3 col){Mesh m=grid(120,900,{0,0,0},[=](float,float){return y;},[=](float x,float z,float){return col*(1+.25f*fbm(V3(x*.05f,1,z*.05f),3));},.1f);m.mat=M_WATER;return m;}
inline float plainY(float x,float z){float d=std::hypot(x,z);return .05f*fbm(V3(x*.7f,3,z*.7f),4)*sstep(1,4,d)+sstep(18,60,d)*2.2f*(.5f+.5f*fbm(V3(x*.06f,1,z*.06f),3));}
inline Mesh plain(V3 a,V3 b){return grid(420,140,{0,0,0},plainY,[=](float x,float z,float){float n=fbm(V3(x*.8f,1,z*.8f),4);return mix(a,b,clampf(.5f+.8f*n+.2f*vnoise(V3(x*17,1,z*17))));},.95f);}
// cliff: flat top for x > edge, straight drop towards -x
inline Mesh cliff(float H=30){Mesh m;const int U=260,V=300;solid::sheet(m,U,V,[=](float u,float v){float z=(v-.5f)*44;float e=.35f*std::sin(z*.9f)+.5f*fbm(V3(z*.7f,2,1),4);if(u<.45f){float t=u/.45f;float y=-H*(1-t);V3 p(e-1.2f*(1-t)*3+.9f*fbm(V3(y*.35f,z*.5f,3),5)*sstep(1,.93f,t),y,z);return p;}float t=(u-.45f)/.55f;float x=e+t*t*26;return V3(x,.05f*fbm(V3(x*1.3f,4,z*1.3f),4)*sstep(0,.1f,t)+.05f*x*sstep(5,20,x),z);},[](float u,float,V3 p){float n=fbm(p*.9f,5);V3 r=mix(hex(0x7a5c42),hex(0xb8936a),clampf(.5f+.8f*n+.15f*std::sin(p.y*3+2*n)));V3 g=mix(hex(0x77803a),hex(0xb0ab58),clampf(.5f+.8f*n));return u>.46f?mix(r,g,sstep(.0f,.35f,n*.6f+.35f)):r;},.95f);for(auto&n:m.n)if(n.x>.0f&&n.y<=0)n=-n;for(size_t i=0;i<m.n.size();i++)if(m.p[i].y>-.02f&&m.n[i].y<0)m.n[i]=-m.n[i];return m;}
}
