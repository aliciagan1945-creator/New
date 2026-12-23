// CHARACTER: soldier. One figure for a whole army: officer (cap), guard (helmet), spy (hat and long coat), sniper, and hitler() = the small, angry fool of the World War Two episode.
// No party symbols on anybody. Origin: bottom of the chin, feet 1.95 below. Same size and face pieces as the bandana boy.
#pragma once
#include "bandana_boy/expressions.hpp"
#include "../objects/hats.hpp"
struct Soldier : Item {
  enum { BARE, CAP, HELMET, FEDORA }; enum { CLEAN, TOOTHBRUSH, WALRUS };
  V skin=hex(0xefb68c),hair=hex(0x5a3a2c),coat=hex(0x77806c),legs=hex(0x5f6658),hatCol=hex(0x77806c),band=hex(0x4c5348); int hat=CAP,stache=CLEAN,seed=0; bool longCoat=false,fringe=false,medals=false; float stacheSize=1; V stacheCol=hex(0x241a1c); Expression face=neutral(); float turn=0,nod=0,tilt=0; V SA[2],SB[2],SC[2],AN[2]; bool flat[2]={false,false};
  enum { FACE, NOSE, HAIR, STACHE, EARL, EARR, NECK, ARML, ARMR, FIST=10, LEGL=20, LEGR, BOOTL, BOOTR, COAT, COLLAR, CUFFL, CUFFR, HATS=30, BRIM=36, CROWN };
  Soldier(int s=0){ seed=s; const int S[4]={0xefb68c,0xe3a478,0xf4c39c,0xd99a70},H[4]={0x5a3a2c,0xa86f3a,0x3a2a2c,0x8f8a88}; skin=hex(S[s%4]); hair=hex(H[(s*3+1)%4]); stand(); }
  void stand(){ for(int k=0;k<2;k++){ int s=k?1:-1; SA[k]={s*.30f,-.32f,-.02f}; reach(k,{s*.46f,-1.10f,.06f}); AN[k]={s*.17f,-1.80f,0}; } }
  void reach(int k,V w){ int s=k?1:-1; SC[k]=w; SB[k]=bend(SA[k],SC[k],.46f,.46f,{s*1.f,-.5f,-.25f}); }
  void salute(float q=1){ flat[1]=q>.4f; reach(1,mix(V(.46f,-1.10f,.06f),V(.50f,.34f,.26f),q)); }                       // hand to the forehead
  void walk(float ph,float step=.30f){ for(int k=0;k<2;k++){ float a=ph+k*3.1416f; int s=k?1:-1; AN[k]={s*.16f,-1.80f+max(0.f,.16f*cosf(a)),step*sinf(a)}; reach(k,{s*.46f,-1.04f,.05f-.32f*sinf(a)}); } }
  void run(float ph,bool panic=true){ for(int k=0;k<2;k++){ float a=ph+k*3.1416f; int s=k?1:-1; AN[k]={s*.16f,-1.80f+max(0.f,.34f*cosf(a)),.42f*sinf(a)}; if(panic) reach(k,{s*(.50f+.10f*sinf(ph*2+k)),.55f+.12f*sinf(ph*2+k*2),.10f}); else reach(k,{s*.45f,-.70f,-.40f*sinf(a)+.1f}); } }
  V palm(int k) const { V n=norm(SC[k]-SB[k]); return SC[k]+n*.05f+V(0,0,.03f); }
  V toHead(V p) const { return rotZ(rotX(rotY(p,-turn),-nod),-tilt); }
  void shape(Hit&h,V p) const override { float hb=len(p-V(0,.42f,0));
    if(hb>1.10f) add(h,hb-.82f,HAIR); else { V q=toHead(p); float a=atan2f(q.x,q.z),aa=fabsf(a);
      add(h,ell(q,{0,.37f,0},{.352f,.37f,.335f}),FACE); add(h,ell(q,{0,.238f,.325f},{.066f,.052f,.070f}),NOSE); for(int s=-1;s<=1;s+=2) add(h,ell(q,{s*.365f,.30f,-.02f},{.055f,.085f,.042f}),s<0?EARL:EARR);
      float edge=.60f-.28f*ss(.85f,1.25f,aa)-.10f*ss(1.7f,2.3f,aa); if(fringe) edge-=.15f*ss(.62f,-.30f,a)*ss(-1.0f,-.45f,a)+.0f; float comb=.012f*sinf(a*22+q.y*6);
      add(h,max(ell(q,{0,.42f,-.03f},{.385f,.395f,.375f})-comb-(hat==BARE?.02f:0),(edge-q.y)*.6f)*.85f,HAIR);
      if(stache==TOOTHBRUSH) add(h,box(q,{0,.176f,.322f},V(.050f,.026f,.040f)*stacheSize,.012f)*.9f,STACHE); if(stache==WALRUS) for(int s=-1;s<=1;s+=2) add(h,cap(q,{s*.03f,.182f,.335f},{s*.17f,.160f,.285f},.036f*stacheSize,.010f)*.9f,STACHE);
      if(hat==CAP) hats::cap(h,q-V(0,.55f,0),HATS); if(hat==HELMET) hats::helmet(h,q-V(0,.55f,0),HATS+4);
      if(hat==FEDORA){ V b=q-V(0,.55f,0); float r=hypotf(b.x,b.z); float w=.07f*r*r; add(h,hypotf(max(r-.60f,0.f),max(fabsf(b.y-w+.10f*ss(.2f,.6f,b.z))-.008f,0.f))*.8f-.014f,BRIM); add(h,(max(ell(b,{0,.12f,0},{.40f,.36f,.41f}),b.y-.36f+.20f*fabsf(b.x)*(b.z>-1))*.8f)-.01f,CROWN); } }
    const bool up=p.y>.35f; if(up) add(h,p.y+.10f,COAT); else { add(h,cap(p,{0,.08f,-.03f},{0,-.20f,-.03f},.105f,.12f),NECK); add(h,hypotf(hypotf(p.x,p.z+.03f)-.145f,(p.y+.155f-.10f*p.z)*.8f)-.052f,COLLAR);
      V q{p.x,p.y,p.z/.80f}; float hem=longCoat?-1.62f:-1.32f; float d=smin(cap(q,{0,-.36f,-.02f},{0,hem+.2f,0},.275f,longCoat?.44f:.37f),cap(p,{-.21f,-.29f,-.02f},{.21f,-.29f,-.02f},.135f,.135f),.10f)*.8f; d+=.022f*(1-ss(.0f,.07f,fabsf(p.y+.93f))); add(h,max(d,(hem-p.y)*.8f),COAT); }
    for(int k=0;k<2;k++){ V w=palm(k),n=norm(SC[k]-SB[k]); if((len(p-SB[k])-.62f)*.6f>h.d) goto leg; add(h,smin(cap(p,SA[k],SB[k],.112f,.100f),cap(p,SB[k],SC[k]-n*.06f,.100f,.090f),.04f),ARML+k); add(h,cyl(p,SC[k]-n*.13f,SC[k]-n*.02f,.098f)-.006f,CUFFL+k);
      if(len(p-w)>.42f) add(h,len(p-w)-.28f,FIST+k*5); else if(flat[k]){ V t=norm(V(-SC[k].x*.55f,.16f,.10f)); add(h,ell(p,w,{.075f,.062f,.075f}),FIST+k*5); for(int i=0;i<4;i++){ V o=w+V(0,.040f-.030f*i,.02f*(i==1||i==2)); add(h,cap(p,o,o+t*(.20f-.02f*abs(i-1)),.024f,.020f),FIST+k*5+1+i); } } else { add(h,ell(p,w,{.085f,.085f,.082f}),FIST+k*5); for(int i=0;i<4;i++) add(h,cap(p,w+V(-.052f,.050f-.034f*i,.060f),w+V(.052f,.050f-.034f*i,.060f),.025f,.025f),FIST+k*5+1+i); }
      leg: if(up) continue; int s=k?1:-1; V an=AN[k],hp{s*.16f,-1.18f,0},kn=bend(hp,an,.33f,.33f,{s*.15f,.1f,1}); add(h,smin(cap(p,hp,kn,.150f,.128f),cap(p,kn,an,.128f,.105f),.04f),LEGL+k); { V b=an+(kn-an)*.70f; add(h,min(cap(p,b,an,.132f,.105f),max(ell(p,an+V(s*.02f,-.065f,.075f),{.118f,.10f,.21f}),an.y-.152f-p.y)),BOOTL+k); } } }
  Mat paint(const Hit&h,V p) const override { int id=h.id; const V SS_{.94f,.82f,.80f}; Mat m{skin,SS_};
    if(id==FACE){ V q=toHead(p); Ink2D k; if(q.z>.02f){ float x=q.x,y=q.y; for(int s=0;s<2;s++) paintEye(k,x,y,s?1:-1,face.eye[s],skin); for(int s=0;s<2;s++){ BrowLook c=face.brow[s]; auto P=[&](float t){return V(mixf(c.xo,c.xi*.8f,t),mixf(c.yo,c.yi,t)+c.arch*sinf(t*3.14f),0);}; float d=1e9f; for(int i=0;i<6;i++) d=min(d,segDist(x,y,P(i/6.f),P((i+1)/6.f))); k.line(d,.034f,hair*.75f); } paintMouth(k,x,y-(stache?-.018f:0),face.mouth); } m.c=k.on(skin); m.flat=true; return m; }
    if(id==HAIR){ V q=toHead(p); float n=noise(atan2f(q.x,q.z)*14+seed,q.y*3); return{mix(hair,hair*1.35f+V(.03f),ss(.62f,.70f,n)),{.64f,.58f,.66f}}; } if(id==STACHE) return{stache==TOOTHBRUSH?stacheCol:hair,{.64f,.58f,.66f}};
    if(id>=HATS&&id<HATS+4) return{hats::tone(id-HATS,false,hatCol,band),CLOTH_SH}; if(id>=HATS+4&&id<BRIM){ Mat r{hats::tone(id-HATS-4,true,hatCol,band),CLOTH_SH}; return r; } if(id==BRIM) return{hatCol,CLOTH_SH}; if(id==CROWN){ V q=toHead(p); return{q.y<.66f?hatCol*.45f:hatCol,CLOTH_SH}; }
    if(id==COAT){ V c=coat; float f=.62f*sqrtf(max(0.f,1-p.x*p.x*4)); (void)f; if(fabsf(p.y+.93f)<.052f) c=hex(0x4a2e24),c=p.z>0&&fabsf(p.x)<.062f?(fabsf(p.x)<.036f&&fabsf(p.y+.93f)<.028f?hex(0x4a2e24):hex(0xe6b84a)):c; else if(p.z>0){ float v=p.y+.20f; if(v>-.34f&&fabsf(p.x)<.05f+.10f*clampf((v+.34f)/.34f)&&!longCoat) c=hex(0xf3e4c4),c=fabsf(p.x)<.030f?hex(0x2e2630):c; else { float y=p.y/.17f; y-=floorf(y); float bx=longCoat?fabsf(p.x)-.11f:p.x; if(hypotf(bx,(y-.5f)*.17f)<.024f) c=hex(0xe6b84a); else if(!longCoat&&p.y<-.46f&&fabsf(fabsf(p.x)-.20f)<.085f&&fabsf(p.y+.56f)<.075f) c=fabsf(p.y+.515f)<.008f||fabsf(fabsf(p.x)-.20f)>.076f||p.y<-.627f?coat*.58f:coat*.92f; else if(fabsf(p.x)<.007f) c=coat*.6f; }
        if(medals&&p.x>.10f&&p.x<.34f&&p.y>-.47f&&p.y<-.33f){ float u=(p.x-.10f)/.08f; int i=(int)u; u-=i+.5f; float r=hypotf(u*.08f,p.y+.42f); if(r<.028f) c=i==1?hex(0xd9d4d0):hex(0xf0c04a); else if(fabsf(u)<.26f&&p.y>-.41f) c=i==0?hex(0xc23a34):i==1?hex(0x3a62a0):hex(0x4a8a4e); } } return{c,CLOTH_SH}; }
    if(id==COLLAR) return{coat*.80f,CLOTH_SH}; if(id==CUFFL||id==CUFFR) return{coat*.80f,CLOTH_SH}; if(id==ARML||id==ARMR){ Mat r{coat,CLOTH_SH}; r.jump=.2f; return r; } if(id==LEGL||id==LEGR) return{legs,CLOTH_SH}; if(id==BOOTL||id==BOOTR) return{hex(0x3a2c2e),CLOTH_SH};
    if(id==NOSE) m.c=mix(skin,hex(0xe0694a),.28f); if(id==NECK) m.c=skin*V(.95f,.86f,.84f); m.fine=id>=FIST&&id<20; return m; }
  Frame frame() const override { return{{0,-.45f,0},1.6f,true}; } Frame ball() const override { return{{0,-.42f,0},1.75f,true}; } };
// ---- the cast of the World War Two episode
inline Soldier hitler(){ Soldier s(2); s.skin=hex(0xf2bd96); s.hair=hex(0x2a1d20); s.coat=hex(0x9a7444); s.legs=hex(0x5c4a34); s.hatCol=hex(0x9a7444); s.band=hex(0x6a4a2c); s.stache=Soldier::TOOTHBRUSH; s.fringe=s.medals=true; s.face=angry(); return s; }
inline Soldier guard(){ Soldier s(1); s.hat=Soldier::HELMET; s.coat=hex(0x5f7480); s.legs=hex(0x4b5a66); s.hatCol=hex(0x56666f); s.face=angry(); return s; }
inline Soldier officer(int i){ Soldier s(i); const int C[3]={0x77806c,0x7b7f8c,0x6c7a80}; s.coat=s.hatCol=hex(C[i%3]); s.legs=s.coat*.80f; s.band=i%2?hex(0x7a3a34):hex(0x3f4a50); s.stache=i%3==1?Soldier::WALRUS:Soldier::CLEAN; s.medals=i%2==0; return s; }
inline Soldier spy(){ Soldier s(0); s.hat=Soldier::FEDORA; s.longCoat=true; s.coat=hex(0xc9a56e); s.legs=hex(0x4a4250); s.hatCol=hex(0x5a4a52); s.hair=hex(0x2e2430); s.face=suspicious(); return s; }
inline Soldier sniper(){ Soldier s(3); s.hat=Soldier::HELMET; s.coat=hex(0x6f7d4a); s.legs=hex(0x5a6440); s.hatCol=hex(0x66734a); s.hair=hex(0x7a3a22); return s; }
