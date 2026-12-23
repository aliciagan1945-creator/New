// OBJECT: a hot dog on a long roasting fork. Origin: where the hand holds it. state: 0 = cold with frost, 1 = cooked.
#pragma once
#include "../core/core.hpp"
struct HotdogFork : Item { float cooked=0; bool dog=true,stick=true,bun=true; enum { STEEL, WOOD, BUN, SAUSAGE, SAUCE, ICE };
  void shape(Hit&h,V q) const override { if(stick){ add(h,cap(q,{0,-.30f,0},{0,.14f,0},.030f,.030f),WOOD); float d=cap(q,{0,.10f,0},{0,.66f,0},.017f,.017f); d=min(d,cap(q,{-.075f,.66f,0},{.075f,.66f,0},.017f,.017f)); for(int i=-1;i<=1;i++) d=min(d,cap(q,{i*.075f,.66f,0},{i*.075f,.99f,0},.017f,.010f)); add(h,d,STEEL); } if(dog) hotdog(h,q-V(0,.80f,0)); }
  void hotdog(Hit&h,V q) const { float b=.035f*q.x*q.x/.06f; V p{q.x,q.y-b,q.z}; if(bun) add(h,smin(cap(p,{-.215f,-.045f,-.015f},{.215f,-.045f,-.015f},.098f,.098f),cap(p,{-.215f,.02f,-.075f},{.215f,.02f,-.075f},.088f,.088f),.03f),BUN); add(h,cap(p,{-.285f,.045f,.035f},{.285f,.045f,.035f},.074f,.074f),SAUSAGE);
    float z=.022f*sinf(p.x*38); add(h,hypotf(hypotf(p.y-.080f-z,p.z-.092f),max(0.f,fabsf(p.x)-.235f))-.017f,SAUCE);
    if(cooked<.5f) for(int i=0;i<5;i++) add(h,cap(p,{-.19f+i*.095f,-.12f,.03f},{-.19f+i*.095f,-.19f-.05f*(i%2),.03f},.022f,.003f),ICE); }
  Mat paint(const Hit&h,V q) const override { int id=h.id; const V S=CLOTH_SH; if(id==STEEL) return{hex(0xc9ccd8),S}; if(id==WOOD) return{hex(0xb5482f),S}; if(id==ICE) return{hex(0xd6f2ff),{.8f,.86f,.95f}}; if(id==SAUCE) return{hex(0xffcf3a),S};
    V c=id==BUN?mix(hex(0xe9c08a),hex(0xe39a45),cooked):mix(hex(0xc97f86),hex(0xa9341e),cooked); if(id==SAUSAGE&&cooked>.5f){ float s=(q.x+q.y*.5f)*9; s-=floorf(s); if(s<.16f) c=hex(0x5e1a14); } if(cooked<.5f){ float n=fbm(q.x*9+3,q.y*9); c=mix(c,hex(0xe6f7ff),ss(.50f,.56f,n+(q.y-.80f)*1.2f)); } return{c,{.74f,.64f,.68f}}; }
  Frame frame() const override { return{{0,.36f,0},.72f,true}; } Frame ball() const override { return{{0,.36f,0},.75f,true}; } };
