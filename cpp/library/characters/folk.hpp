// CHARACTER: everyday people: family in front of the TV, scientists in lab coats, a surfer. Built on the soldier's body. Origin: bottom of the chin, feet 1.95 below; children: use scale .62.
#pragma once
#include "soldier.hpp"
struct Folk : Soldier { enum Kind { SWEATER, LAB, SURFER, DRESS }; Kind kind=SWEATER; bool glasses=false,longHair=false,bald=false; V shirt=hex(0xf3e4c4),stripe=hex(0xf3e4c4); enum { LOCKS=50, GLASS };
  Folk(int s=0,Kind k=SWEATER):Soldier(s){ kind=k; hat=BARE; longCoat=k==LAB||k==DRESS; const int C[5]={0xc9583e,0x3f7f8e,0xd9a03c,0x7a5a9a,0x5a8a4e}; coat=k==LAB?hex(0xf4efe2):k==SURFER?hex(0x2f5f86):hex(C[s%5]); legs=k==SURFER?coat:hex(0x4e5570); face=neutral(); }
  void sit(){ for(int k=0;k<2;k++) AN[k]={(k?1:-1)*.20f,-1.52f,.62f}; }      // seat .55 above the feet
  void shape(Hit&h,V p) const override { Soldier::shape(h,p); V q=toHead(p); if(len(q-V(0,.3f,0))>1.f) return;
    if(longHair) add(h,max(smin(ell(q,{0,.40f,-.10f},{.45f,.46f,.40f}),ell(q,{0,.02f,-.20f},{.42f,.34f,.24f}),.12f),q.z-.10f+.25f*ss(.55f,.75f,q.y)*(-1))*.8f,LOCKS);
    if(glasses) for(int s=-1;s<=1;s+=2){ add(h,hypotf(hypotf(q.x-s*.137f,q.y-.345f)-.125f,q.z-.345f)*.9f-.014f,GLASS); add(h,cap(q,{s*.26f,.36f,.33f},{s*.37f,.36f,.05f},.012f,.012f),GLASS); } }
  Mat paint(const Hit&h,V p) const override { int id=h.id; if(id==LOCKS) return{hair,{.64f,.58f,.66f}}; if(id==GLASS) return{hex(0x2a2430),CLOTH_SH}; if(id==HAIR&&bald&&toHead(p).y>.62f) return{skin,{.94f,.82f,.80f}};
    if(id==COAT){ V c=coat; if(kind==LAB){ if(p.z>0){ float v=p.y+.20f; if(fabsf(p.x)<.05f+.13f*clampf((v+.75f)/.75f)) c=fabsf(p.x)<.032f?hex(0x3f6f8e):hex(0xdce6ea); else if(fabsf(p.x-.20f)<.075f&&fabsf(p.y+.56f)<.07f) c=p.y>-.50f&&fabsf(p.x-.20f)<.05f?hex(0xc9403a):coat*.88f; } } else if(kind==SURFER){ if(fabsf(p.x)>.20f) c=hex(0xf0b03a); } else { float y=p.y/.20f; y-=floorf(y); if(kind==SWEATER&&y<.34f&&p.y<-.3f) c=stripe; if(kind==DRESS&&fabsf(p.y+.93f)<.04f) c=stripe; } return{c,CLOTH_SH}; }
    if(id==ARML||id==ARMR||id==CUFFL||id==CUFFR||id==COLLAR){ Mat m{id==COLLAR||id==CUFFL||id==CUFFR?coat*.86f:coat,CLOTH_SH}; m.jump=.2f; return m; } if((id==BOOTL||id==BOOTR)&&kind==SURFER) return{skin,CLOTH_SH}; return Soldier::paint(h,p); } };
