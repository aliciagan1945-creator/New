// OBJECT: caveman club. Origin: the handle, where the hand holds it.
#pragma once
#include "../core/core.hpp"
struct Club : Item { void shape(Hit&h,V q) const override { add(h,smin(cap(q,{0,-.25f,0},{0,.45f,0},.045f,.075f),cap(q,{0,.45f,0},{0,.85f,0},.13f,.165f),.10f),0); for(int i=0;i<5;i++) add(h,cap(q,{.12f*cosf(i*2.4f),.50f+i*.09f,.12f*sinf(i*2.4f)},{.22f*cosf(i*2.4f),.51f+i*.09f,.22f*sinf(i*2.4f)},.030f,.005f),1); }
  Mat paint(const Hit&h,V q) const override { return{h.id?hex(0xf6e8cb):mix(hex(0x94603a),hex(0x714326),ss(.52f,.58f,fbm(q.x*9,q.y*3))),CLOTH_SH}; } Frame frame() const override { return{{0,.36f,0},.7f,true}; } Frame ball() const override { return{{0,.36f,0},.72f,true}; } };
