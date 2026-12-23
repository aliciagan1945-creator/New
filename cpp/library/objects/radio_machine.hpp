// OBJECT: army radio with a typewriter keyboard. Origin: middle of its foot (stands on a desk), faces +z. press: 0..1 moving keys (time), lit: glow of the round screen, socket() = where the cable leaves.
#pragma once
#include "../core/letters.hpp"
struct RadioMachine : Item { float t=0,lit=1; bool typing=false; enum { BODY, KEYS, SCREEN, KNOB, SLOPE, GRILL, RING }; V socket() const { return{.86f,.72f,.0f}; }
  void shape(Hit&h,V q) const override { add(h,box(q,{0,.55f,-.10f},{.82f,.55f,.30f},.08f),BODY); V p=rotX(q-V(0,.13f,.44f),-.30f); add(h,box(p,{0,0,0},{.72f,.10f,.32f},.05f)*.95f,SLOPE);
    { float ix=clampf(roundf(p.x/.165f),-3,3),iz=clampf(roundf(p.z/.165f),-1,1); float dn=typing?.045f*ss(.55f,.9f,hash((int)ix+9,(int)iz+5,(int)(t*11))):0; add(h,cyl(p,{ix*.165f,.08f-dn,iz*.165f},{ix*.165f,.150f-dn,iz*.165f},.056f)*.8f-.008f,KEYS); }
    add(h,cyl(q,{-.38f,.74f,.18f},{-.38f,.74f,.235f},.235f),SCREEN); add(h,hypotf(hypotf(q.x+.38f,q.y-.74f)-.245f,q.z-.21f)-.028f,RING); for(int i=0;i<3;i++) add(h,cyl(q,{.10f+i*.24f,.88f,.18f},{.10f+i*.24f,.88f,.27f},.075f)-.008f,KNOB); add(h,box(q,{.36f,.58f,.20f},{.36f,.13f,.03f},.02f),GRILL); add(h,cyl(q,{.80f,.72f,0},{.90f,.72f,0},.075f),KNOB); }
  Mat paint(const Hit&h,V q) const override { V c=hex(0x66785a); if(h.id==BODY){ if(q.z>.15f&&fabsf(q.y-1.02f)<.02f) c=c*.75f; } if(h.id==SLOPE) c=hex(0x54644a); if(h.id==KEYS){ V p=rotX(q-V(0,.13f,.44f),-.30f); float ix=roundf(p.x/.165f),iz=roundf(p.z/.165f); char s[2]={(char)('A'+((int)(ix+3+(iz+1)*7))%26),0}; c=hex(0xf6e8cb); if(p.y>.12f&&inkOf(s,p.x-ix*.165f,-(p.z-iz*.165f),.055f)<.008f) c=hex(0x2a2026); }
    if(h.id==KNOB){ c=hex(0xc83a30); } if(h.id==RING) c=hex(0xd9b04a); if(h.id==GRILL){ float y=q.y/.052f; y-=floorf(y); c=y<.45f?hex(0x2e2a30):hex(0xc9a86a); }
    if(h.id==SCREEN){ float x=q.x+.38f,y=q.y-.74f; V g=mix(hex(0x2c4a3a),hex(0x8af0a0),lit*.45f); float w=.09f*sinf(x*26-t*14)*sinf(t*5+x*6); if(fabsf(y-w)<.018f) g=mix(g,hex(0xe6ffe0),lit); Mat m{g,V(1)}; m.glow=true; return m; } return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,.52f,.1f},.95f,true}; } Frame ball() const override { return{{0,.52f,.1f},1.22f,true}; } };
