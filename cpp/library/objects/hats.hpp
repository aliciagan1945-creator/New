// OBJECTS: officer's cap and steel helmet, alone (lying, flying, in a hand). The soldier wears the same shapes. Origin: the head's chin point would be .55 below; the hat's own middle is at 0,0.
#pragma once
#include "../core/core.hpp"
namespace hats {
enum { CROWN=0, BAND, VISOR, BADGE, SHELL=0, INSIDE };
inline void cap(Hit&h,V q,int id){ float r=hypotf(q.x,q.z+.01f); add(h,(hypotf(max(r-.375f,0.f),max(fabsf(q.y-.045f)-.05f,0.f))-.018f),id+BAND); { V c=q-V(0,.17f+.10f*q.z,-.01f); add(h,ell(c,{0,0,0},{.475f,.115f,.465f})*.8f,id+CROWN); } add(h,max(ell(rotX(q-V(0,-.015f,.30f),.42f),{0,0,0},{.30f,.028f,.24f}),.02f-(q.z-.18f))*.8f,id+VISOR); add(h,ell(q,{0,.055f,.40f},{.045f,.045f,.02f}),id+BADGE); }
inline void helmet(Hit&h,V q,int id){ float a=atan2f(fabsf(q.x),q.z),e=-.03f-.13f*ss(.7f,1.5f,a); V c{0,-.10f,-.02f}; float o=ell(q,c,{.435f,.44f,.435f}),flare=.035f*ss(.10f,.0f,q.y-e); add(h,max(max(o-flare,e-q.y),-(ell(q,c,{.40f,.405f,.40f})))*.75f,q.y<e+.01f||o<-.02f?id+INSIDE:id+SHELL); }
inline V tone(int part,bool steel,V col,V band){ if(steel) return part==INSIDE?hex(0x1c1518):col; return part==CROWN?col:part==BAND?band:part==VISOR?hex(0x2a2026):hex(0xe6b84a); } }
struct Hat : Item { bool steel=true; V col=hex(0x6d7566),band=hex(0x8d3a30); float squash=1; Hat(bool s=true):steel(s){}
  void shape(Hit&h,V q) const override { q.y/=squash; Hit g; steel?hats::helmet(g,q,0):hats::cap(g,q,0); g.d*=min(1.f,squash); h=g; }
  Mat paint(const Hit&h,V) const override { Mat m{hats::tone(h.id,steel,col,band),CLOTH_SH}; m.flat=steel&&h.id==hats::INSIDE; return m; }
  Frame frame() const override { return{{0,.08f,0},.56f,true}; } Frame ball() const override { return{{0,.06f,.03f},.62f,true}; } };
