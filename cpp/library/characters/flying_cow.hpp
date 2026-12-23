// CHARACTER: the surprised cow. Origin: middle of the body. Roll it to make it tumble.
#pragma once
#include "../core/core.hpp"
struct Cow : Item {
  enum { BODY, HEAD, MUZZLE, EAR, LEG, TAIL=20, TUFT };
  void shape(Hit&h,V q) const override {
    if(len(q)>2.2f) add(h,len(q)-1.6f,BODY); else {
    add(h,smin(ell(q,{0,0,0},{.72f,.44f,.42f}),ell(q,{-.45f,.05f,0},{.36f,.38f,.38f}),.12f),BODY);
    add(h,ell(q,{.88f,.30f,.06f},{.30f,.27f,.25f}),HEAD); add(h,ell(q,{1.10f,.18f,.10f},{.17f,.15f,.19f}),MUZZLE);
    for(int s=-1;s<=1;s+=2){ add(h,ell(q,{.72f,.50f,s*.24f},{.10f,.06f,.15f}),EAR); add(h,cap(q,{-.45f,-.30f,s*.2f},{-.80f,-.78f,s*.26f},.10f,.085f),LEG+1+s); add(h,cap(q,{.40f,-.30f,s*.2f},{.72f,-.74f,s*.26f},.10f,.085f),LEG+5+s);}
    add(h,cap(q,{-.78f,.12f,0},{-1.18f,.42f,0},.03f,.025f),TAIL); add(h,sph(q,{-1.22f,.47f,0},.085f),TUFT); }
  }
  Mat paint(const Hit&h,V q) const override { int id=h.id; const V S=BG_SH;
    if(id==BODY){ return{noise(q.x*2.7f+3.4f,q.y*2.9f+1)>.56f?hex(0x3a2c34):hex(0xfaf0dd),S,true}; }
    if(id==HEAD){ V c=hex(0xfaf0dd); float e=1e9f; for(int s=0;s<2;s++) e=min(e,hypotf(q.x-(.84f+.17f*s),q.y-.36f)); if(e<.075f)c=V(1); if(e<.075f&&e>.055f)c=hex(0x241a22); if(e<.028f)c=hex(0x241a22); return{c,S,true}; }
    if(id==MUZZLE) return{hex(0xf0a08c),S}; return{id==EAR||id==TUFT?hex(0x3a2c34):hex(0xfaf0dd),S}; }
  Frame frame() const override { return{{0,-.12f,0},1.45f,false}; }
};
