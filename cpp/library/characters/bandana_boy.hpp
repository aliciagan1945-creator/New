// CHARACTER: the calm boy with the red bandana, green check shirt and cheek plaster. Upper body, right hand raised, left hand gripping.
// Origin: bottom of the chin. 1 unit is about the head height with the bandana.
#pragma once
#include "../core/core.hpp"
namespace bandana_boy {
enum { NONE, FACE, HAIR, BANDANA, HEM, KNOT, TAIL1, TAIL2, EARL, EARR, NECK, COLLAR, FLAPL, FLAPR, SHIRT, SLEEVEL, SLEEVER, CUFFL, CUFFR, TEE, PALML, PALMR, FINGER=30, KERNEL=60 };
const V SKIN_SH{.985f,.915f,.87f};
const V HP{0,.04f,0}; const float YAW=.20f, ROLL=-.055f, PITCH=.03f;
inline V toHead(V p){p=p-HP;p=rotZ(p,-ROLL);p=rotY(p,-YAW);p=rotX(p,-PITCH);return p+HP;}
float around(V q){return atan2f(fabsf(q.x),q.z+.02f);}                  // 0 = front of the head, pi = back
float bandEdge(float a){return .612f-.115f*ss(.45f,1.7f,a)-.06f*ss(1.7f,2.8f,a);}   // lower edge of the bandana
float hairEdge(V q){ float a=around(q),x=atan2f(q.x,q.z+.02f)*2.55f+.32f,t=fabsf(x-floorf(x)-.5f)*2; return bandEdge(a)-.012f-.062f*t*(.75f+.4f*sinf(x*2.1f))*(1-.62f*ss(.07f,.11f,q.x)*ss(.27f,.23f,q.x))-.055f*ss(.95f,1.25f,a)-.20f*ss(1.75f,2.3f,a); }
const V KN{-.385f,.500f,-.045f};                                      // bandana knot
const V SA[2]={{-.285f,-.335f,-.02f},{.285f,-.335f,-.02f}},SB[2]={{-.500f,-.80f,.16f},{.575f,-.84f,.14f}},SC[2]={{-.300f,-.40f,.52f},{.485f,-.66f,.56f}}; // shoulder, elbow, wrist
const V HL{-.235f,-.215f,.60f};                                       // raised hand
inline V facePaint(V q,V skin){            // drawn lines scale with the head: 1 unit = head height
  V c=skin; const V INK=hex(0x21171f); float x=q.x,y=q.y;
  if(q.z<.02f) return c;
  auto line=[&](float d,float w,V col){ c=mix(c,col,1-ss(w*.5f-.0012f,w*.5f+.0012f,d)); };
  for(int s=-1;s<=1;s+=2){ float bx=(x-s*.222f)/.050f,by=(y-.205f)/.021f; c=mix(c,hex(0xf08a6c),.55f*(1-ss(.75f,1.05f,sqrtf(bx*bx+by*by)))); }
  { float a=.45f,dx=x+.205f,dy=y-.150f,u=dx*cosf(a)+dy*sinf(a),v=-dx*sinf(a)+dy*cosf(a); float d=hypotf(max(fabsf(u)-.030f,0.f),v)-.0175f;   // sticking plaster
    if(d<.004f){ c=mix(hex(0xe9b98a),hex(0xfbe6c4),ss(.011f,.013f,fabsf(u))); line(fabsf(d),.0062f,INK); } }
  for(int s=-1;s<=1;s+=2){ float ex=s*.152f,ey=.352f,rx=.119f,ry=.123f; float u=(x-ex)/rx,v=(y-ey)/ry,r=sqrtf(u*u+v*v); float R=(r-1)*min(rx,ry);
    if(r<1){ float lid=ey+ry*(1-2*LID_COVER)+.006f*(s*u)*-1; V w=mix(hex(0xfdf1d2),hex(0xeed9b4),ss(.2f,-1.f,v)*.6f); c=w;
      float px=ex+.036f,py=lid-.021f; float pu=(x-px)/.0290f,pv=(y-py)/.037f; c=mix(c,hex(0x1b1216),1-ss(.95f,1.05f,sqrtf(pu*pu+pv*pv)));
      c=mix(c,V(1),1-ss(.0062f,.0082f,hypotf(x-px-.006f,y-py-.002f)));
      if(y>lid) c=mix(hex(0xe79a72),skin*V(.985f,.93f,.88f),ss(0,.045f,y-lid));
      line(fabsf(y-lid),LID_LINE,INK); }
    line(fabsf(R),EYE_RING,INK); }
  auto seg=[&](V a,V b){V d=b-a,t=V(x,y,0)-a;float h=clampf(dot(t,d)/dot(d,d));return len(t-d*h);};
  float bl=1e9f,br=1e9f; for(int i=0;i<8;i++){ float a=i/8.f,b=(i+1)/8.f; auto L=[](float t){return V(-.215f+.125f*t,.512f+.012f*sinf(t*3.14f),0);}; auto Q=[](float t){return V(.085f+.130f*t,.522f+.030f*sinf(t*3.14f)-.004f*t,0);}; bl=min(bl,seg(L(a),L(b))); br=min(br,seg(Q(a),Q(b))); }
  line(bl,BROW,hex(0x351a20)); line(br,BROW,hex(0x351a20));
  float no=1e9f,mo=1e9f; for(int i=0;i<8;i++){ float a=i/8.f,b=(i+1)/8.f; auto N=[](float t){return V(-.026f+.052f*t,.212f-.014f*sinf(t*3.14f),0);}; auto M=[](float t){return V(-.060f+.125f*t,.108f-.018f*sinf(t*2.7f)+.018f*t,0);}; no=min(no,seg(N(a),N(b))); mo=min(mo,seg(M(a),M(b))); }
  line(no,.0085f,hex(0xc4714c)); mo=min(mo,seg({.055f,.134f,0},{.076f,.110f,0})); line(mo,MOUTH,INK);
  return c; }
inline Mat colour(const Hit&h,V p){
  int id=h.id; const V skin=hex(0xf6bd8c);
  if(id==FACE) return{facePaint(toHead(p),skin),SKIN_SH,true};
  if(id==NECK||id==PALML||id==PALMR||(id>=FINGER&&id<KERNEL)) return{id==NECK?skin*V(.99f,.88f,.83f):skin,SKIN_SH,true};
  if(id==EARL||id==EARR){ V q=toHead(p); float s=id==EARL?-1:1,d=hypotf((q.x-s*.372f)/.026f,(q.y-.315f)/.045f); return{mix(hex(0xdf8f66),skin,ss(.75f,1.05f,d)),SKIN_SH,true}; }
  if(id==HAIR){ V q=toHead(p); float n=noise(atan2f(q.x,q.z+.02f)*9+5,q.y*2.5f); return{mix(hex(0x3a2426),hex(0x5b3c38),ss(.60f,.72f,n)),{.66f,.60f,.68f},true}; }
  if(id==BANDANA||id==HEM||id==KNOT||id==TAIL1||id==TAIL2){ V q=toHead(p); const V RED=hex(0xcf3a30),CR=hex(0xfbeed2); V c=RED; const V SH{.66f,.52f,.60f};
    if(id==BANDANA||id==TAIL1||id==TAIL2){ float g=id==BANDANA?.105f:.062f,u=(id==BANDANA?atan2f(q.x,q.z+.30f)*.62f:q.x)/g+.25f,v=q.y/(g*.80f),R=id==BANDANA?.020f:.012f; float row=floorf(v); u+=.5f*(((int)row)&1); float dx=(u-floorf(u)-.5f)*g,dy=(v-row-.5f)*g*.80f,d=hypotf(dx,dy); c=mix(CR,c,ss(R-.0015f,R+.0015f,d)); if(id==BANDANA) c=mix(RED,c,ss(.0060f,.0085f,d)); }
    if(id==HEM){ float u=atan2f(q.x,q.z+.30f)*.62f/.052f; u-=floorf(u); float v=(q.y-bandEdge(around(q))-.038f)/.017f,d=fabsf(u-.5f)*2.6f+fabsf(v); c=mix(CR,hex(0xb52f2a),ss(.90f,1.05f,d)); }
    return{c,SH,true}; }
  if(id==TEE||id==COLLAR) return{id==TEE?hex(0xfbefd6):hex(0xeed3a6),{.74f,.68f,.76f},true};
  if(id==SHIRT||id==SLEEVEL||id==SLEEVER||id==CUFFL||id==CUFFR||id==FLAPL||id==FLAPR){            // green flannel check
    float u=p.x,v=p.y; if(id==CUFFL||id==CUFFR) return{hex(0x2f6a48),CLOTH_SH,true};
    if(id==FLAPL||id==FLAPR){ v=p.y+.6f*p.x*(id==FLAPL?1:-1); u=p.x*1.2f; }
    if(id==SLEEVEL||id==SLEEVER){ int k=id-SLEEVEL; float t1,t2; V a=SA[k],b=SB[k],c=SC[k]; float d1=cap(p,a,b,.11f,.11f,&t1),d2=cap(p,b,c,.11f,.11f,&t2); V x=d1<d2?norm(b-a):norm(c-b),o=d1<d2?a:b; V n=norm(V(-x.y,x.x,0)); u=dot(p-o,n)+.03f; v=d1<d2?t1*len(b-a):len(b-a)+t2*len(c-b); }
    auto band=[](float x,float w){x/=.150f;x-=floorf(x);return x<w;}; int n=band(u,.46f)+band(v,.46f); V c=n==0?hex(0x5fa262):n==1?hex(0x3f8054):hex(0x2a5a41);
    auto thin=[](float x){x/=.150f;x-=floorf(x);return fabsf(x-.73f)<.035f;}; if(thin(u)||thin(v)) c=mix(c,hex(0xf3dfa8),.75f); return{c,CLOTH_SH,true}; }
  return{skin,SKIN_SH,true}; }
struct Boy : Item {
  void shape(Hit&h,V p) const override {
  float bs=len(p-V(0,.5f,0));
  if(bs>.95f) add(h,bs-.72f,HAIR); else {
    V q=toHead(p);
    add(h,ell(q,{0,.37f,0},{.352f,.37f,.335f}),FACE);
    add(h,max(ell(q,{0,.455f,-.025f},{.374f,.385f,.365f}),(hairEdge(q)-q.y)*.55f),HAIR);
    float e=bandEdge(around(q)), kd=len(q-KN), fold=.003f*sinf(9*atan2f(q.y-KN.y,q.z-KN.z+.35f*(q.x-KN.x)))*ss(.55f,.12f,kd);
    add(h,max(ell(q,{0,.478f,-.015f},{.393f,.408f,.386f})-fold,(e-q.y)*.8f),BANDANA);
    add(h,max(max(ell(q,{0,.478f,-.015f},{.408f,.420f,.401f}),(e-q.y)*.8f),(q.y-e-.078f)*.8f)-.004f,HEM);
    for(int s=-1;s<=1;s+=2) add(h,ell(q,{s*.362f,.315f,-.02f},{.055f,.085f,.042f}),s<0?EARL:EARR);
    V k=q-KN; add(h,ell(k,V(-.012f,0,0),{.052f,.060f,.055f}),KNOT);
    auto tail=[&](V a,V b,V c,V d){ V z=k; z.z*=1.9f; float m=min(cap(z,a,b,.020f,.050f),min(cap(z,b,c,.050f,.046f),cap(z,c,d,.046f,.006f))); return m*.55f; };
    add(h,tail({-.03f,.01f,0},{-.105f,.065f,0},{-.170f,.070f,-.02f},{-.255f,.135f,-.02f}),TAIL1);
    add(h,tail({-.03f,-.02f,0},{-.080f,-.085f,.03f},{-.135f,-.115f,.03f},{-.215f,-.095f,.03f}),TAIL2);
  }
  add(h,cap(p,{0,.10f,-.03f},{0,-.20f,-.03f},.092f,.10f),NECK);
  { V q{p.x,p.y,p.z/.78f}; float d=cap(q,{0,-.36f,-.02f},{0,-1.35f,0},.255f,.40f)*.8f; d=smin(d,cap(p,{-.20f,-.29f,-.02f},{.20f,-.29f,-.02f},.115f,.115f),.10f);
    int id=(p.z>0&&fabsf(p.x)<.105f+.085f*ss(-.25f,-1.0f,p.y))?TEE:SHIRT; if(id==TEE&&hypotf(p.x,p.z+.03f)<.158f&&p.y>-.40f) id=COLLAR; add(h,d,id); }
  for(int s=-1;s<=1;s+=2){ V q=p-V(s*(s<0?.150f:.165f),s<0?-.285f:-.262f,.150f); q=rotZ(q,s*-.50f); q=rotX(q,.55f); add(h,box(q,{0,0,0},{.062f,.110f,.020f},.018f)*.9f,s<0?FLAPL:FLAPR); }
  for(int s=0;s<2;s++){ V a=SA[s],b=SB[s],c=SC[s],d=norm(c-b),e=b+(c-b)*.30f;                       // rolled sleeve, bare forearm
    add(h,smin(cap(p,a,b,.114f,.110f),cap(p,b,e,.110f,.104f),.05f),SLEEVEL+s);
    add(h,cap(p,e-d*.015f,e+d*.040f,.118f,.116f),CUFFL+s); add(h,cap(p,b,c+d*.03f,.084f,.058f),PALML+s); }
  // raised hand pinching one popcorn
  if(len(p-HL)>.40f) add(h,len(p-HL)-.24f,PALML); else {
    add(h,smin(ell(p,HL+V(-.005f,-.015f,-.01f),{.068f,.080f,.050f}),cap(p,HL+V(-.03f,-.09f,-.03f),HL,.052f,.05f),.03f),PALML);
    V f[4][3]={{{.035f,.045f,.0f},{.055f,.115f,.045f},{.105f,.128f,.065f}},{{.005f,.060f,.0f},{.010f,.140f,.030f},{.060f,.172f,.045f}},{{-.028f,.058f,-.005f},{-.040f,.135f,.015f},{-.005f,.190f,.025f}},{{-.055f,.040f,-.01f},{-.085f,.105f,.0f},{-.075f,.158f,.01f}}};
    for(int i=0;i<4;i++) add(h,smin(cap(p,HL+f[i][0],HL+f[i][1],.024f,.022f),cap(p,HL+f[i][1],HL+f[i][2],.022f,.019f),.012f),FINGER+i);
    add(h,smin(cap(p,HL+V(.035f,-.03f,.03f),HL+V(.085f,.025f,.06f),.027f,.024f),cap(p,HL+V(.085f,.025f,.06f),HL+V(.120f,.075f,.07f),.024f,.020f),.012f),FINGER+4); }
  // bucket hand
  { V o{.455f,-.62f,.665f}; if(len(p-o)>.45f) add(h,len(p-o)-.25f,PALMR); else {
    add(h,ell(p,o,{.062f,.078f,.060f}),PALMR);
    for(int i=0;i<4;i++){ float y=-.565f-.047f*i,k=.012f*i; add(h,smin(cap(p,{.455f-k*.5f,y,.70f},{.405f-k,y-.004f,.835f},.026f,.025f),cap(p,{.405f-k,y-.004f,.835f},{.310f-k+.02f*(i==3),y-.012f,.878f-k*.6f},.025f,.021f),.015f),FINGER+8+i); }
    add(h,smin(cap(p,{.440f,-.56f,.66f},{.425f,-.475f,.75f},.028f,.026f),cap(p,{.425f,-.475f,.75f},{.375f,-.425f,.81f},.026f,.021f),.012f),FINGER+12); } }
  }
  Mat paint(const Hit&h,V p) const override { Mat m=colour(h,p); m.fine=h.id>=FINGER; m.flat=h.id==FACE; if(h.id==PALML||h.id==PALMR) m.jump=.20f; return m; }
  Frame frame() const override { return{{-.03f,-.03f,0},1.0f,true}; }
};
}
using bandana_boy::Boy;
