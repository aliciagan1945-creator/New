// Small round city car, front at -x, 3.6 long. Give it a colour.
#pragma once
#include "../core/sculpt.hpp"
#include "../core/solids.hpp"
namespace street{
inline Mesh car(V3 paint){auto rb=[](V3 p,V3 h,float r){V3 q(std::fabs(p.x)-h.x+r,std::fabs(p.y)-h.y+r,std::fabs(p.z)-h.z+r);return len(V3(std::max(q.x,0.f),std::max(q.y,0.f),std::max(q.z,0.f)))+std::min(std::max({q.x,q.y,q.z}),0.f)-r;};auto cab=[=](V3 p){V3 q=p-V3(.12f,1.02f,0);float s=1-.30f*clampf((q.y+.3f)/.7f);return rb(V3(q.x/s,q.y,q.z/(.45f+.55f*s)),{1.0f,.42f,.70f},.24f)*.75f;};
  auto f=[=](V3 p){float d=smin(rb(p-V3(0,.58f,0),{1.78f,.34f,.80f},.24f),cab(p),.12f);for(int i=-1;i<=1;i+=2)d=smax(d,-(std::max(std::hypot(p.x-i*1.10f,p.y-.34f)-.40f,.50f-std::fabs(p.z))),.03f);return d;};
  Mesh m=meshSDF({-1.95f,.15f,-.95f},{1.95f,1.6f,.95f},.024f,f,f,[=](V3 p,V3 n,V3&c,float&r){c=paint;r=.16f;V3 q=p-V3(.12f,1.02f,0);bool gl=q.y>-.10f&&q.y<.28f&&std::fabs(n.y)<.75f&&(std::fabs(n.z)>.6f?std::fabs(q.x)<.70f&&std::fabs(q.x-.05f)>.05f:std::fabs(p.z)<.56f);if(gl){c=hex(0x16222b);r=.06f;}if(p.y<.36f)c=hex(0x1c1f22);if(p.x<-1.70f&&std::fabs(p.y-.52f)<.05f&&std::fabs(p.z)<.4f){c=hex(0x15181b);}});
  for(int i=-1;i<=1;i+=2)for(int s=-1;s<=1;s+=2){V3 o(i*1.10f,.34f,s*.70f);Mesh w;solid::lathe(w,{0,0,0},{{0,.10f},{.19f,.095f},{.20f,.11f},{.31f,.11f},{.34f,.08f},{.34f,-.08f},{.31f,-.11f},{0,-.10f}},hex(0x17181a),.7f,40);for(size_t k=0;k<w.p.size();k++)if(std::hypot(w.p[k].x,w.p[k].z)<.195f){w.c[k]=hex(0xc9ced2);w.r[k]=.2f;}for(auto*v:{&w.p,&w.n})for(auto&p:*v)p=rotX(p,1.5708f*s);for(auto&p:w.p)p=p+o;solid::join(m,w);}
  for(int s=-1;s<=1;s+=2){solid::ball(m,{-1.72f,.70f,s*.55f},{.07f,.12f,.14f},hex(0xfdf6dc),.05f,24);solid::ball(m,{1.74f,.72f,s*.60f},{.05f,.10f,.10f},hex(0xc8241c),.1f,20);}return m;}
}
