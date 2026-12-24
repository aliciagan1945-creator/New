// Palm tree, 4 units tall, leaning a little towards +x.
#pragma once
#include "../core/solids.hpp"
namespace beach{
struct Palm{Mesh wood,leaf;};
inline Palm palm(uint32_t sd=1){Palm P;P.leaf.mat=M_LEAF;Rng g(sd);std::vector<V3> p;for(int i=0;i<=60;i++){float t=i/60.f;p.push_back({.9f*t*t,3.9f*t,.10f*std::sin(t*3+sd)});}solid::hose(P.wood,p,[](float t){return mixf(.16f,.085f,t)*(1+.10f*std::fabs(std::sin(t*62)));},[](float t,V3 n){return mix(hex(0x7a6248),hex(0xa98c66),.5f+.5f*std::sin(t*62+n.x));},.95f,16,{1,0,.1f});V3 T=p.back();for(int i=0;i<4;i++)solid::ball(P.wood,T+V3(std::cos(i*1.6f)*.13f,-.10f,std::sin(i*1.6f)*.13f),V3(.10f),hex(0x5a3a22),.7f,16);
  for(int k=0;k<15;k++){float a=k*2.39996f,el=g.r(-.1f,.75f),L=g.r(1.5f,2.0f);V3 d(std::cos(a)*std::cos(el),std::sin(el),std::sin(a)*std::cos(el));V3 q=T;V3 side=norm(cross(d,V3(0,1,0)));for(int i=0;i<26;i++){float t=i/26.f;V3 n=norm(d+V3(0,-1.6f*t*t,0));V3 e=q+n*(L/26);solid::tube(P.wood,q,e,.016f*(1-t)+.003f,.016f*(1-t)+.002f,hex(0x8a9a4a),5);float l=.42f*std::sin(3.14f*(.12f+.85f*t));V3 c=mix(hex(0x3c7a2c),hex(0x8ab83e),g.f());for(int s=-1;s<=1;s+=2){V3 o=norm(side*float(s)+n*.6f-V3(0,.35f,0));V3 nn=norm(cross(o,n))*float(s);if(nn.y<0)nn=-nn;uint32_t b=P.leaf.v(q-n*.022f,nn,c,.5f);P.leaf.v(q+n*.028f,nn,c,.5f);P.leaf.v(q+o*l,nn,c*1.15f,.5f);P.leaf.t(b,b+1,b+2);}q=e;}}
  return P;}
}
