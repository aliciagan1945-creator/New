// CHARACTER: caveman. Change skin, hair, fur, face, arms and legs to make a whole tribe. chief = true adds a bone crown and a tooth necklace.
// Origin: bottom of the chin, feet 1.95 below. Same size and face pieces as the bandana boy.
#pragma once
#include "bandana_boy/expressions.hpp"
struct Caveman : Item {
  V skin=hex(0xe0a070),hair=hex(0x4a2c26),fur=hex(0xc98a3c); bool chief=false,beard=true; int seed=0; Expression face=neutral(); float turn=0,nod=0; V SA[2],SB[2],SC[2],AN[2];
  enum { FACE, NOSE, HAIR, BEARD, EARL, EARR, NECK, ARML, ARMR, FIST=10, LEGL=20, LEGR, FOOTL, FOOTR, FUR, CHEST, CROWNB, TOOTH, STRING };
  Caveman(int s=0){ seed=s; const int S[4]={0xe0a070,0xd08f62,0xeab184,0xc88458},H[4]={0x4a2c26,0x7a3a22,0x2e2430,0x96582c},F[4]={0xc98a3c,0x8d6a86,0xb5643a,0x9c8a5a}; skin=hex(S[s%4]);hair=hex(H[(s*3+1)%4]);fur=hex(F[(s+2)%4]); beard=s%3!=2; stand(); }
  void stand(){ for(int k=0;k<2;k++){ int s=k?1:-1; SA[k]={s*.30f,-.32f,-.02f}; reach(k,{s*.52f,-1.02f,.08f}); AN[k]={s*.17f,-1.80f,0}; } }
  void reach(int k,V w){ int s=k?1:-1; SC[k]=w; SB[k]=bend(SA[k],SC[k],.46f,.46f,{s*1.f,-.5f,-.25f}); }
  void run(float ph,bool panic=true){ for(int k=0;k<2;k++){ float a=ph+k*3.1416f; int s=k?1:-1; AN[k]={s*.16f,-1.80f+max(0.f,.34f*cosf(a)),.42f*sinf(a)}; if(panic) reach(k,{s*(.50f+.10f*sinf(ph*2+k)),.55f+.12f*sinf(ph*2+k*2),.10f}); else reach(k,{s*.45f,-.70f,-.40f*sinf(a)+.1f}); } }
  V palm(int k) const { V n=norm(SC[k]-SB[k]); return SC[k]+n*.05f+V(0,0,.03f); }
  V toHead(V p) const { p=rotX(rotY(p,-turn),-nod); return p; }
  void shape(Hit&h,V p) const override { float hb=len(p-V(0,.42f,0));
    if(hb>1.05f) add(h,hb-.78f,HAIR); else { V q=toHead(p); float a=atan2f(q.x,q.z);
      add(h,ell(q,{0,.37f,0},{.352f,.37f,.335f}),FACE); add(h,ell(q,{0,.225f,.325f},{.080f,.062f,.075f}),NOSE); for(int s=-1;s<=1;s+=2) add(h,ell(q,{s*.365f,.30f,-.02f},{.06f,.09f,.045f}),s<0?EARL:EARR);
      float z=fabsf(a)<3.2f?a*3.2f+seed*1.7f:0,tooth=fabsf(z-floorf(z)-.5f)*2,edge=.625f-.10f*tooth-.33f*ss(.75f,1.25f,fabsf(a))-.22f*ss(1.7f,2.3f,fabsf(a)); float tuft=.045f*sinf(a*7+seed)*sinf(q.y*9+seed*2)+.05f*fabsf(sinf(a*4+q.y*5+seed));
      add(h,max(ell(q,{0,.50f,-.04f},{.43f,.44f,.41f})-tuft,(edge-q.y)*.5f)*.8f,HAIR);
      if(beard||chief){ float L=chief?.20f:.05f,m=1-hypotf(q.x/.150f,(q.y-.118f)/.082f); float b=ell(q,{0,.10f-L*.6f,.02f},{.345f,.25f+L,.325f})-.02f*sinf(a*9+seed)*ss(.12f,.0f,q.y); b=max(b,(q.y-.245f+.10f*(1-ss(.10f,.32f,fabsf(q.x))))*.7f); if(q.z>0) b=max(b,m*.070f); add(h,b*.8f,BEARD); }
      if(chief){ V c=q-V(0,.70f,-.02f); float r=hypotf(c.x,c.z); add(h,hypotf(max(fabsf(r-.44f)-.02f,0.f),max(fabsf(c.y)-.05f,0.f))-.02f,STRING); float s=roundf(atan2f(c.x,c.z)/6.2832f*9),b=s/9*6.2832f; V t=rotY(c,-b); t.z-=.46f; add(h,cap(t,{0,0,0},{0,.36f-.05f*fabsf(s),.02f},.055f,.03f)*.9f,CROWNB); } }
    const bool up=p.y>.3f; if(up) add(h,p.y+.10f,FUR); else { add(h,cap(p,{0,.08f,-.03f},{0,-.20f,-.03f},.11f,.12f),NECK);
    { V q{p.x,p.y,p.z/.80f}; float a=atan2f(p.x,p.z),d=smin(cap(q,{0,-.36f,-.02f},{0,-1.02f,0},.285f,.36f),cap(p,{-.20f,-.29f,-.02f},{.20f,-.29f,-.02f},.13f,.13f),.10f)*.8f; float hem=-1.36f+.09f*fabsf(sinf(a*4+seed)); d=max(d,(hem-p.y)*.7f); add(h,d,p.y>-.46f+.75f*p.x&&p.x>-.34f?CHEST:FUR); }
    if(chief) for(int i=-3;i<=3;i++) add(h,cap(p,{i*.075f,-.34f-.10f*cosf(i*.5f),.27f-.012f*i*i},{i*.078f,-.44f-.10f*cosf(i*.5f),.285f-.012f*i*i},.028f,.004f),TOOTH); }
    for(int k=0;k<2;k++){ add(h,smin(cap(p,SA[k],SB[k],.100f,.088f),cap(p,SB[k],SC[k],.088f,.070f),.04f),ARML+k); V w=palm(k); if(len(p-w)>.35f) add(h,len(p-w)-.2f,FIST+k*5); else { add(h,ell(p,w,{.088f,.088f,.085f}),FIST+k*5); for(int i=0;i<4;i++) add(h,cap(p,w+V(-.055f,.052f-.036f*i,.062f),w+V(.055f,.052f-.036f*i,.062f),.026f,.026f),FIST+k*5+1+i); }
      if(up) continue; int s=k?1:-1; V an=AN[k],hp{s*.17f,-1.18f,0},kn=bend(hp,an,.33f,.33f,{s*.25f,.1f,1}); add(h,smin(cap(p,hp,kn,.135f,.105f),cap(p,kn,an,.105f,.085f),.04f),LEGL+k); add(h,ell(p,an+V(s*.02f,-.075f,.075f),{.115f,.075f,.19f}),FOOTL+k); } }
  Mat paint(const Hit&h,V p) const override { int id=h.id; const V SS_{.90f,.76f,.74f}; Mat m{skin,SS_};
    if(id==FACE){ V q=toHead(p); Ink2D k; if(q.z>.02f){ float x=q.x,y=q.y; for(int s=0;s<2;s++) paintEye(k,x,y,s?1:-1,face.eye[s],skin); for(int s=0;s<2;s++){ BrowLook b=face.brow[s]; for(float o:{-.012f,.014f}){ BrowLook c=b; c.yo+=o;c.yi+=o; auto P=[&](float t){return V(mixf(c.xo,c.xi*.55f,t),mixf(c.yo,c.yi,t)+c.arch*sinf(t*3.14f),0);}; float d=1e9f; for(int i=0;i<6;i++) d=min(d,segDist(x,y,P(i/6.f),P((i+1)/6.f))); k.line(d,.038f,hair*.8f); } } paintMouth(k,x,y,face.mouth); } m.c=k.on(skin); m.flat=true; return m; }
    if(id==HAIR||id==BEARD){ V q=toHead(p); float n=noise(atan2f(q.x,q.z)*11+seed,q.y*3); return{mix(hair,hair*1.45f+V(.03f),ss(.62f,.70f,n)),{.64f,.58f,.66f}}; }
    if(id==FUR){ float n=noise(p.x*7+seed*3,p.y*7+p.z*3); return{n>.66f?fur*.52f:fur,CLOTH_SH}; } if(id==CROWNB||id==TOOTH) return{hex(0xf6e8cb),CLOTH_SH}; if(id==STRING) return{hex(0x8a5230),CLOTH_SH};
    if(id==NOSE) m.c=mix(skin,hex(0xe0694a),.35f); if(id==NECK) m.c=skin*V(.95f,.86f,.84f); m.fine=id>=FIST&&id<20; if(id<20) m.jump=.2f; return m; }
  Frame frame() const override { return{{0,-.45f,0},1.6f,true}; } Frame ball() const override { return{{0,-.42f,0},1.72f,true}; } };
