// Electric eel: long brown body with an orange throat. The body follows a line of points, head first.
#pragma once
#include "../core/sculpt.hpp"
#include "../core/solids.hpp"
namespace eel{
inline void build(std::vector<Mesh>&out,const std::vector<V3>&p,float size=1,V3 look=V3(0),V3 heading=V3(1,0,0)){ // heading = which way the face points
  Mesh m;auto R=[=](float t){return size*(.085f*std::pow(clampf(t*14+.12f),.45f)*(t>.35f?1-.92f*std::pow((t-.35f)/.65f,1.6f):1));};
  V3 d=norm(norm(heading)+norm(p[0]-p[2])*.35f),vent=norm(V3(d.x,-.55f,d.z));
  solid::hose(m,p,R,[=](float t,V3 n){V3 c=mix(hex(0x4a4032),hex(0x7a6a50),clampf(.5f+fbm(V3(t*30,n.x*3,n.y*3),3)));c=mix(c,hex(0xc97434),.80f*sstep(.10f,.75f,-n.x)*sstep(.75f,.25f,t));return c;},.18f,28,norm(cross(V3(0,1,0),V3(d.x,0,d.z+.001f))));
  V3 x=norm(cross(V3(0,1,0),d)),y=cross(d,x);V3 h=p[0];solid::ball(m,h-d*.01f*size,V3(.052f,.048f,.052f)*size,hex(0x6a5a42),.2f,18);
  Mesh fin;V3 q=p[0];(void)q;solid::sheet(fin,60,3,[&](float u,float v){int S=p.size();float f=.18f*(S-1)+u*.80f*(S-1);int i=std::min(int(f),S-2);V3 a=mix(p[i],p[i+1],f-i);return a+vent*0.f+norm(V3(-d.x,0,-d.z))*(R(f/(S-1))*.9f+v*.05f*size*(1-u*.5f)*sstep(0,.45f,u)-.02f*size*(1-sstep(0,.2f,u)));},[](float u,float v,V3){return mix(hex(0x5a4a38),hex(0x8a6a48),v);},.3f);fin.mat=M_LEAF;
  for(int s=1;s>=-1;s-=2){V3 e=p[1]+(p[2]-p[1])*.4f+x*(.052f*s*size)+y*(.045f*size);V3 l=look.x==0&&look.y==0&&look.z==0?norm(d+x*(1.2f*s)):norm(look-e);out.push_back(eyeball(e,.026f*size,l,hex(0xbfe6ff),hex(0x3a7aa0),.30f,false));}
  Mesh lip;std::vector<V3> L;for(int i=0;i<=14;i++){float a=(i/14.f-.5f)*2.6f;L.push_back(p[1]*.0f+h+d*(.050f*size*std::cos(a)-.012f*size)+x*(.054f*size*std::sin(a))-y*(.012f*size));}solid::hose(lip,L,[=](float){return .007f*size;},[](float,V3){return hex(0x2a1c14);},.4f,8);
  out.push_back(m);out.push_back(fin);out.push_back(lip);}
}
