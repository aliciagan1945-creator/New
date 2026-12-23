// CHARACTER: astronaut in a white suit with an open round helmet. captain() has the big moustache. Built on the soldier (same poses: stand, walk, run, reach, salute). Origin: bottom of the chin, feet 1.95 below.
// visorOff = no helmet. stripe: colour of the arm bands and chest box.
#pragma once
#include "soldier.hpp"
struct Astronaut : Soldier { V stripe=hex(0xe0702e); bool helmet=true; enum { SHELL=50, RIM, PACK, BOX_, HOSE };
  Astronaut(int s=0):Soldier(s){ hat=BARE; coat=hex(0xf2ead8); legs=hex(0xe9dfcb); const int C[3]={0xe0702e,0x3f7fae,0x5a9a5a}; stripe=hex(C[s%3]); face=scared(); }
  void shape(Hit&h,V p) const override { Soldier::shape(h,p);
    if(helmet){ V q=toHead(p)-V(0,.36f,-.01f); float o=len(q)-.60f,b=len(q)-.555f; V f=q-V(0,.0f,.50f); float hole=ell(f,{0,0,0},{.44f,.42f,.50f}); add(h,max(max(o,-b),-hole)*.8f,SHELL); { float r=len(q)-.585f; add(h,max(fabsf(r)-.030f,fabsf(hole)-.034f)*.6f,RIM); } add(h,hypotf(hypotf(p.x,p.z+.02f)-.30f,(p.y+.17f)*.9f)-.06f,HOSE); }
    add(h,box(p,{0,-.62f,-.42f},{.33f,.42f,.17f},.07f),PACK); add(h,box(p,{0,-.62f,.31f},{.17f,.11f,.055f},.03f),BOX_); for(int s=-1;s<=1;s+=2) add(h,cap(p,{s*.13f,-.70f,.33f},{s*.30f,-.95f,.22f},.026f,.026f),HOSE); }
  Mat paint(const Hit&h,V p) const override { int id=h.id; const V W{.72f,.70f,.80f};
    if(id==SHELL){ V q=toHead(p)-V(0,.36f,-.01f); return{fabsf(q.x)<.055f?stripe:len(q)<.575f?hex(0x9aa4b4):hex(0xfaf4e6),W}; } if(id==RIM) return{hex(0xd9b04a),CLOTH_SH}; if(id==PACK) return{hex(0xd6cdbb),W}; if(id==HOSE) return{hex(0xa8adb8),CLOTH_SH};
    if(id==BOX_){ float x=p.x/.10f,y=p.y+.62f; int i=(int)floorf(x+.5f); if(p.z>.34f&&hypotf((x-i)*.10f,y+.03f)<.030f&&abs(i)<2) return{i<0?hex(0xd23a30):i?hex(0x4a9a5a):hex(0xf0c04a),CLOTH_SH}; if(p.z>.34f&&fabsf(y-.055f)<.018f&&fabsf(p.x)<.12f) return{hex(0x3a3440),CLOTH_SH}; return{hex(0xb9bdc8),CLOTH_SH}; }
    if(id==COAT){ V c=coat; if(fabsf(p.y+.93f)<.05f) c=hex(0xa8adb8); else if(p.z>0&&fabsf(p.x)<.008f&&p.y<-.75f) c=coat*.75f; else if(p.z>0&&p.x>.13f&&p.x<.27f&&fabsf(p.y+.36f)<.045f) c=stripe; return{c,W}; }
    if(id==ARML||id==ARMR){ int k=id-ARML; float t1; float d1=cap(p,SA[k],SB[k],.11f,.11f,&t1),d2=cap(p,SB[k],SC[k],.10f,.10f); Mat m{d1<d2&&fabsf(t1-.62f)<.12f?stripe:coat,W}; m.jump=.2f; return m; }
    if(id==LEGL||id==LEGR) return{legs,W}; if(id==CUFFL||id==CUFFR||id==COLLAR) return{hex(0xa8adb8),CLOTH_SH}; if(id==BOOTL||id==BOOTR) return{hex(0x6e7686),CLOTH_SH}; if(id>=FIST&&id<20){ Mat m{hex(0xe6dcc8),W}; m.fine=true; return m; }
    return Soldier::paint(h,p); }
  Frame ball() const override { return{{0,-.42f,0},1.80f,true}; } };
inline Astronaut captain(){ Astronaut a(0); a.stache=Soldier::WALRUS; a.stacheSize=1.35f; a.hair=hex(0x8f8a88); a.face=angry(); return a; }
