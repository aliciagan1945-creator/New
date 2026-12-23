// CHARACTER: the calm boy with the red bandana, green check shirt and cheek plaster.
// Poses: popcorn() = the approved picture (upper body); standing() = full body, arms down. Face: set "face" to any Expression.
// "part" draws one piece alone: BODY (no head), HEAD (empty face), or a single eye, eyebrow or mouth.
// Origin: bottom of the chin. 1 unit is about the head height with the bandana.
#pragma once
#include "bandana_boy/expressions.hpp"
namespace bandana_boy {
enum HandKind { HANG, GRIP, PINCH, FIST, SCISSORS, POINTING };      // FIST, SCISSORS (two fingers) and POINTING (one finger) point along the forearm
enum Part { ALL, BODY, HEAD, EYE_L, EYE_R, BROW_L, BROW_R, MOUTH_ };
enum { NONE, FACE, HAIR, BANDANA, HEM, KNOT, TAIL1, TAIL2, EARL, EARR, NECK, COLLAR, FLAPL, FLAPR, SHIRT, SLEEVEL, SLEEVER, CUFFL, CUFFR, TEE, PALML, PALMR, JEANSL, JEANSR, JCUFF, SHOE, TOE, SOLE, FINGER=30, KERNEL=60 };
const V SKIN_SH{.985f,.915f,.87f};
inline float around(V q){return atan2f(fabsf(q.x),q.z+.02f);}                  // 0 = front of the head, pi = back
inline float bandEdge(float a){return .612f-.115f*ss(.45f,1.7f,a)-.06f*ss(1.7f,2.8f,a);}   // lower edge of the bandana
inline float hairEdge(V q){ float a=around(q),x=atan2f(q.x,q.z+.02f)*2.55f+.32f,t=fabsf(x-floorf(x)-.5f)*2; return bandEdge(a)-.012f-.062f*t*(.75f+.4f*sinf(x*2.1f))*(1-.62f*ss(.07f,.11f,q.x)*ss(.27f,.23f,q.x))-.055f*ss(.95f,1.25f,a)-.20f*ss(1.75f,2.3f,a)-(.09f+.07f*t)*ss(2.05f,2.5f,a); }
// way around the bandana for its pattern; behind the ears it follows the real curve, so the dots stay round at the back
inline float wrap(V q){ const float z0=-.06f; if(q.z>=z0) return atan2f(q.x,q.z+.30f)*.62f; float r=hypotf(q.x,q.z+.015f),x0=sqrtf(max(1e-6f,r*r-(z0+.015f)*(z0+.015f))); float u=atan2f(x0,z0+.30f)*.62f+r*max(0.f,atan2f(fabsf(q.x),q.z+.015f)-atan2f(x0,z0+.015f)); return q.x<0?-u:u; }
const V KN{-.385f,.500f,-.045f};                                      // bandana knot
const V HL{-.235f,-.215f,.60f};                                       // raised hand
// The empty face: blush, sticking plaster, nose. Drawn lines scale with the head: 1 unit = head height.
inline void paintSkin(Ink2D&k,float x,float y){
  for(int s=-1;s<=1;s+=2){ float bx=(x-s*.222f)/.050f,by=(y-.205f)/.021f; k.over(hex(0xf08a6c),.55f*(1-ss(.75f,1.05f,sqrtf(bx*bx+by*by)))); }
  { float a=.45f,dx=x+.205f,dy=y-.150f,u=dx*cosf(a)+dy*sinf(a),v=-dx*sinf(a)+dy*cosf(a); float d=hypotf(max(fabsf(u)-.030f,0.f),v)-.0175f;
    if(d<.004f){ k.over(mix(hex(0xe9b98a),hex(0xfbe6c4),ss(.011f,.013f,fabsf(u))),1); k.line(fabsf(d),.0062f,FACE_INK); } }
  auto N=[](float t){return V(-.026f+.052f*t,.212f-.014f*sinf(t*3.14f),0);}; float no=1e9f; for(int i=0;i<8;i++) no=min(no,segDist(x,y,N(i/8.f),N((i+1)/8.f))); k.line(no,.0085f,hex(0xc4714c)); }
struct Boy : Item {
  Part part=ALL; Expression face=calm(); bool full=false;                                 // full = legs and relaxed hands
  V SA[2],SB[2],SC[2];                                                                    // shoulder, elbow, wrist
  V AN[2]; bool bent=false; float toe[2]={0,0}; HandKind hand[2]={PINCH,GRIP}; V skin=hex(0xf6bd8c); float soot=0; bool headOnly=false;      // headOnly: the finished head without the body
      // ankles (when bent), foot tilt, hands, skin colour
  float cY,sY,cR,sR,cP,sP;
  float stretch=1;                                                                        // head: above 1 = tall and thin, below 1 = squashed
  Boy(){ popcorn(); }
  void headTurn(float yaw,float roll,float pitch){ cY=cosf(yaw);sY=sinf(yaw);cR=cosf(roll);sR=sinf(roll);cP=cosf(pitch);sP=sinf(pitch); }
  void arms(V eL,V wL,V eR,V wR){ SA[0]={-.285f,-.335f,-.02f};SA[1]={.285f,-.335f,-.02f};SB[0]=eL;SC[0]=wL;SB[1]=eR;SC[1]=wR; }
  void reach(int k,V wrist){ int s=k?1:-1; SC[k]=wrist; SB[k]=bend(SA[k],SC[k],.52f,.54f,{s*.8f,-.55f,-.25f}); }          // arm to a point
  void leg(int k,V ankle,float tilt=0){ bent=true; AN[k]=ankle; toe[k]=tilt; }
  V gripPoint(int k) const { return SC[k]+V(k?-.10f:.10f,.04f,.205f); }                       // where a held stick goes
  void walk(float ph,float step=.26f){ standing(); for(int k=0;k<2;k++){ float a=ph+k*3.1416f,s=k?1:-1; leg(k,{s*.15f,-1.74f+max(0.f,.14f*cosf(a)),step*sinf(a)},-.35f*cosf(a)*(cosf(a)>0)); reach(k,{s*.46f,-1.06f,.05f-.30f*sinf(a)}); } }
  void sit(){ standing(); for(int k=0;k<2;k++) leg(k,{(k?1:-1)*.19f,-1.42f,.46f}); }                 // feet rest 1.67 below the chin
  void popcorn(){ full=bent=false; hand[0]=PINCH; hand[1]=GRIP; headTurn(.20f,-.055f,.03f); arms({-.500f,-.80f,.16f},{-.300f,-.40f,.52f},{.575f,-.84f,.14f},{.485f,-.66f,.56f}); }
  void standing(){ full=true; bent=false; hand[0]=hand[1]=HANG; headTurn(0,0,0); arms({-.440f,-.76f,-.03f},{-.475f,-1.10f,.05f},{.440f,-.76f,-.03f},{.475f,-1.10f,.05f}); }
  V toHead(V p) const { p.y-=.04f; p={cR*p.x+sR*p.y,-sR*p.x+cR*p.y,p.z}; p={cY*p.x-sY*p.z,p.y,sY*p.x+cY*p.z}; p={p.x,cP*p.y+sP*p.z,-sP*p.y+cP*p.z}; p.y+=.04f; if(stretch!=1){ float w=sqrtf(stretch); p={p.x*w,p.y/stretch,p.z*w}; } return p; }
  Ink2D facePiece(V q,V skin) const { Ink2D k; if(q.z<.02f) return k; bool all=part==ALL;
    if(all||part==HEAD) paintSkin(k,q.x,q.y);
    if(all||part==EYE_L) paintEye(k,q.x,q.y,-1,face.eye[0],skin); if(all||part==EYE_R) paintEye(k,q.x,q.y,1,face.eye[1],skin);
    if(all||part==BROW_L) paintBrow(k,q.x,q.y,face.brow[0]); if(all||part==BROW_R) paintBrow(k,q.x,q.y,face.brow[1]);
    if(all||part==MOUTH_) paintMouth(k,q.x,q.y,face.mouth); return k; }
  Mat colour(const Hit&h,V p) const {
  int id=h.id;
  if(id==FACE){ V fq=toHead(p),skin=this->skin; if(soot>0){ float n=fbm(fq.x*7+3,fq.y*7+1); skin=mix(skin,hex(0x6f6a70),soot*(.80f*ss(.55f,.58f,n)+.0f)); } Ink2D k=facePiece(fq,skin); if(part>=EYE_L){ Mat m{k.c,SKIN_SH,false}; m.cover=k.a; return m; } return{k.on(skin),SKIN_SH,true}; }
  if(id==JEANSL||id==JEANSR) return{hex(0x44649a),CLOTH_SH,true}; if(id==JCUFF) return{hex(0x86a3cc),CLOTH_SH,true};
  if(id==SHOE) return{hex(0xcf3a30),CLOTH_SH,true}; if(id==TOE||id==SOLE) return{hex(0xfbeed2),{.72f,.66f,.76f},true};
  if(id==NECK||id==PALML||id==PALMR||(id>=FINGER&&id<KERNEL)) return{id==NECK?skin*V(.99f,.88f,.83f):skin,SKIN_SH,true};
  if(id==EARL||id==EARR){ V q=toHead(p); float s=id==EARL?-1:1,d=hypotf((q.x-s*.372f)/.026f,(q.y-.315f)/.045f); return{mix(hex(0xdf8f66),skin,ss(.75f,1.05f,d)),SKIN_SH,true}; }
  if(id==HAIR){ V q=toHead(p); float n=noise(atan2f(q.x,q.z+.02f)*9+5,q.y*2.5f); return{mix(hex(0x3a2426),hex(0x5b3c38),ss(.60f,.72f,n)),{.66f,.60f,.68f},true}; }
  if(id==BANDANA||id==HEM||id==KNOT||id==TAIL1||id==TAIL2){ V q=toHead(p); const V RED=hex(0xcf3a30),CR=hex(0xfbeed2); V c=RED; const V SH{.66f,.52f,.60f};
    if(id==BANDANA||id==TAIL1||id==TAIL2){ float g=id==BANDANA?.105f:.062f,u=(id==BANDANA?wrap(q):q.x)/g+.25f,v=q.y/(g*.80f),R=id==BANDANA?.020f:.012f; float row=floorf(v); u+=.5f*(((int)row)&1); float dx=(u-floorf(u)-.5f)*g,dy=(v-row-.5f)*g*.80f,d=hypotf(dx,dy); c=mix(CR,c,ss(R-.0015f,R+.0015f,d)); if(id==BANDANA) c=mix(RED,c,ss(.0060f,.0085f,d)); }
    if(id==HEM){ float u=wrap(q)/.052f; u-=floorf(u); float v=(q.y-bandEdge(around(q))-.038f)/.017f,d=fabsf(u-.5f)*2.6f+fabsf(v); c=mix(CR,hex(0xb52f2a),ss(.90f,1.05f,d)); }
    return{c,SH,true}; }
  if(id==TEE||id==COLLAR) return{id==TEE?hex(0xfbefd6):hex(0xeed3a6),{.74f,.68f,.76f},true};
  if(id==SHIRT||id==SLEEVEL||id==SLEEVER||id==CUFFL||id==CUFFR||id==FLAPL||id==FLAPR){            // green flannel check
    float u=p.x,v=p.y; if(id==CUFFL||id==CUFFR) return{hex(0x2f6a48),CLOTH_SH,true};
    if(id==FLAPL||id==FLAPR){ v=p.y+.6f*p.x*(id==FLAPL?1:-1); u=p.x*1.2f; }
    if(id==SLEEVEL||id==SLEEVER){ int k=id-SLEEVEL; float t1,t2; V a=SA[k],b=SB[k],c=SC[k]; float d1=cap(p,a,b,.11f,.11f,&t1),d2=cap(p,b,c,.11f,.11f,&t2); V x=d1<d2?norm(b-a):norm(c-b),o=d1<d2?a:b; V n=norm(V(-x.y,x.x,0)); u=dot(p-o,n)+.03f; v=d1<d2?t1*len(b-a):len(b-a)+t2*len(c-b); }
    auto band=[](float x,float w){x/=.150f;x-=floorf(x);return x<w;}; int n=band(u,.46f)+band(v,.46f); V c=n==0?hex(0x5fa262):n==1?hex(0x3f8054):hex(0x2a5a41);
    auto thin=[](float x){x/=.150f;x-=floorf(x);return fabsf(x-.73f)<.035f;}; if(thin(u)||thin(v)) c=mix(c,hex(0xf3dfa8),.75f); return{c,CLOTH_SH,true}; }
  return{skin,SKIN_SH,true}; }
  void shape(Hit&h,V p) const override {
  if(part>=EYE_L){ add(h,ell(toHead(p),{0,.37f,0},{.352f,.37f,.335f}),FACE); return; }
  // far(c, r): the part inside this ball cannot be nearer than what was already found, so skip it
  auto far=[&](V c,float r){ return (len(p-c)-r)*.6f>h.d; };
  if(part!=HEAD&&!headOnly) body(h,p,far);
  float bs=len(p-V(0,.5f,0));
  if(part==BODY||far({0,.5f,0},.72f)); else if(bs>.95f) add(h,bs-.72f,HAIR); else {
    V q=toHead(p);
    add(h,ell(q,{0,.37f,0},{.352f,.37f,.335f}),FACE);
    add(h,max(min(ell(q,{0,.455f,-.025f},{.374f,.385f,.365f}),ell(q,{0,.37f,0},{.352f,.37f,.335f})-.020f+.12f*(1-ss(1.6f,2.2f,around(q)))),(hairEdge(q)-q.y)*.55f),HAIR);
    float e=bandEdge(around(q)), kd=len(q-KN), fold=.003f*sinf(9*atan2f(q.y-KN.y,q.z-KN.z+.35f*(q.x-KN.x)))*ss(.55f,.12f,kd);
    add(h,max(ell(q,{0,.478f,-.015f},{.393f,.408f,.386f})-fold,(e-q.y)*.8f),BANDANA);
    add(h,max(max(ell(q,{0,.478f,-.015f},{.408f,.420f,.401f}),(e-q.y)*.8f),(q.y-e-.078f)*.8f)-.004f,HEM);
    for(int s=-1;s<=1;s+=2) add(h,ell(q,{s*.362f,.315f,-.02f},{.055f,.085f,.042f}),s<0?EARL:EARR);
    V k=q-KN; add(h,ell(k,V(-.012f,0,0),{.052f,.060f,.055f}),KNOT);
    auto tail=[&](V a,V b,V c,V d){ V z=k; z.z*=1.9f; float m=min(cap(z,a,b,.020f,.050f),min(cap(z,b,c,.050f,.046f),cap(z,c,d,.046f,.006f))); return m*.55f; };
    add(h,tail({-.03f,.01f,0},{-.105f,.065f,0},{-.170f,.070f,-.02f},{-.255f,.135f,-.02f}),TAIL1);
    add(h,tail({-.03f,-.02f,0},{-.080f,-.085f,.03f},{-.135f,-.115f,.03f},{-.215f,-.095f,.03f}),TAIL2);
  }
  }
  template<class Far> void body(Hit&h,V p,Far far) const {
  add(h,cap(p,{0,.10f,-.03f},{0,-.20f,-.03f},.092f,.10f),NECK);
  { V q{p.x,p.y,p.z/.78f}; float d=cap(q,{0,-.36f,-.02f},{0,-1.35f,0},.255f,.40f)*.8f; d=smin(d,cap(p,{-.20f,-.29f,-.02f},{.20f,-.29f,-.02f},.115f,.115f),.10f); if(full) d=max(d,-1.13f-p.y);
    int id=(p.z>0&&fabsf(p.x)<.105f+.085f*ss(-.25f,-1.0f,p.y))?TEE:SHIRT; if(id==TEE&&hypotf(p.x,p.z+.03f)<.158f&&p.y>-.40f) id=COLLAR; add(h,d,id); }
  for(int s=-1;s<=1;s+=2){ V fc(s*(s<0?.150f:.165f),s<0?-.285f:-.262f,.150f); if(far(fc,.15f)) continue; V q=p-fc; q=rotZ(q,s*-.50f); q=rotX(q,.55f); add(h,box(q,{0,0,0},{.062f,.110f,.020f},.018f)*.9f,s<0?FLAPL:FLAPR); }
  for(int s=0;s<2;s++){ if(far(SB[s],.70f)) continue; V a=SA[s],b=SB[s],c=SC[s],d=norm(c-b),e=b+(c-b)*.30f;                       // rolled sleeve, bare forearm
    add(h,smin(cap(p,a,b,.114f,.110f),cap(p,b,e,.110f,.104f),.05f),SLEEVEL+s);
    add(h,cap(p,e-d*.015f,e+d*.040f,.118f,.116f),CUFFL+s); add(h,cap(p,b,c+d*.03f,.084f,.058f),PALML+s); }
  for(int s=-1;s<=1;s+=2){ int k=s>0; V w=SC[k]; if(hand[k]!=HANG||far(w,.30f)) continue;    // relaxed hands: they follow the forearm when the arm goes up
      const V p0=p; V p=p0; { V d=norm(SC[k]-SB[k]); d=norm(mix(V(0,-1,0),d,ss(-.6f,.1f,d.y))); float c=max(-.998f,-d.y); V x(d.z,0,-d.x),v=p0-w; p=w+v*c+V(x.y*v.z-x.z*v.y,x.z*v.x-x.x*v.z,x.x*v.y-x.y*v.x)+x*(dot(x,v)/(1+c)); }
      if(len(p-w)>.5f) add(h,len(p-w)-.30f,PALML+k); else { add(h,smin(ell(p,w+V(0,-.085f,.005f),{.046f,.075f,.062f}),cap(p,w,w+V(0,-.05f,0),.056f,.05f),.03f),PALML+k);
        for(int i=0;i<4;i++){ V b=w+V(-s*.5f,0,.87f)*((1.5f-i)*.034f)+V(0,-.125f+.006f*fabsf(i-1.3f),.005f),c=b+V(-s*.004f,-.062f,.004f),d=c+V(-s*.022f,-.045f+.008f*fabsf(i-1.f),-.002f); add(h,smin(cap(p,b,c,.024f,.022f),cap(p,c,d,.022f,.019f),.012f),FINGER+8*k+i); }
        add(h,smin(cap(p,w+V(-s*.022f,-.05f,.035f),w+V(-s*.040f,-.105f,.070f),.026f,.024f),cap(p,w+V(-s*.040f,-.105f,.070f),w+V(-s*.046f,-.155f,.076f),.024f,.019f),.012f),FINGER+8*k+4); } }
  if(full) for(int s=-1;s<=1;s+=2){ int k=s>0; if(far(bent?(V(s*.145f,-1.16f,-.01f)+AN[k])*.5f:V(s*.15f,-1.50f,0),.78f)) continue; if(bent){ V hp{s*.145f,-1.16f,-.01f},an=AN[k],kn=bend(hp,an,.31f,.31f,{s*.12f,.15f,1}),sh=norm(an-kn); add(h,smin(ell(p,{s*.10f,-1.13f,-.01f},{.20f,.15f,.20f}),smin(cap(p,hp,kn,.135f,.118f),cap(p,kn,an,.118f,.106f),.04f),.06f),JEANSL+k); add(h,cap(p,an-sh*.015f,an+sh*.015f,.120f,.120f),JCUFF); }
      else { add(h,smin(ell(p,{s*.10f,-1.13f,-.01f},{.20f,.15f,.20f}),cap(p,{s*.145f,-1.16f,-.01f},{s*.165f,-1.74f,-.01f},.135f,.108f),.06f),JEANSL+k);
      add(h,cap(p,{s*.165f,-1.725f,-.01f},{s*.165f,-1.755f,-.01f},.120f,.120f),JCUFF); }
      V q=bent?rotX(rotY(p-AN[k],-s*.22f),toe[k])+V(0,.25f,0):rotY(p-V(s*.165f,-1.99f,-.01f),-s*.22f); float u=smin(cap(q,{0,.22f,-.01f},{0,.11f,0},.086f,.088f),ell(q,{0,.075f,.09f},{.094f,.085f,.165f}),.06f); u=max(u,.03f-q.y); add(h,u,q.z>.165f?TOE:SHOE);
      float g=max(len(V(q.x,0,q.z-clampf(q.z,-.02f,.155f)))-.105f,fabsf(q.y-.032f)-.024f); add(h,g-.008f,SOLE); }
  for(int k=0;k<2;k++) if(hand[k]>=FIST&&!far(SC[k],.55f)){ V w=SC[k],n=norm(SC[k]-SB[k]),x=norm(V(n.y,-n.x,0)+V(1e-4f,0,0)),f=norm(V(0,0,1)-n*n.z+V(0,1e-4f,0)),c=w+n*.075f; int F=FINGER+8*k; add(h,smin(ell(p,c,{.074f,.074f,.066f}),cap(p,w,c,.058f,.060f),.03f),PALML+k);
      for(int i=0;i<4;i++){ V o=c+x*((i-1.5f)*.040f); if((hand[k]==SCISSORS&&(i==1||i==2))||(hand[k]==POINTING&&i==1)){ V e=o+n*.235f+x*(hand[k]==POINTING?0:(i==1?-1:1)*.055f); add(h,cap(p,o+n*.03f,e,.027f,.023f),F+i); } else add(h,smin(cap(p,o+n*.045f+f*.02f,o+n*.050f+f*.072f,.025f,.024f),cap(p,o+n*.050f+f*.072f,o-n*.012f+f*.080f,.024f,.021f),.012f),F+i); }
      add(h,cap(p,c-x*.070f-n*.01f+f*.03f,c+x*.01f+n*.004f+f*.108f,.026f,.021f),F+4); }
  const V at0{-.300f,-.40f,.52f},at1{.485f,-.66f,.56f},P0=p; for(int k=0;k<2;k++){ if(hand[k]==HANG||hand[k]>=FIST||far(SC[k],.42f)) continue; int home=hand[k]==GRIP; V p=P0-SC[k]; if(k!=home) p.x=-p.x; p=p+(home?at1:at0); const int F=FINGER+8*k,PA=PALML+k;
  if(!home){
  // raised hand pinching one popcorn
  if(len(p-HL)>.40f) add(h,len(p-HL)-.24f,PA); else {
    add(h,smin(ell(p,HL+V(-.005f,-.015f,-.01f),{.068f,.080f,.050f}),cap(p,HL+V(-.03f,-.09f,-.03f),HL,.052f,.05f),.03f),PA);
    V f[4][3]={{{.035f,.045f,.0f},{.055f,.115f,.045f},{.105f,.128f,.065f}},{{.005f,.060f,.0f},{.010f,.140f,.030f},{.060f,.172f,.045f}},{{-.028f,.058f,-.005f},{-.040f,.135f,.015f},{-.005f,.190f,.025f}},{{-.055f,.040f,-.01f},{-.085f,.105f,.0f},{-.075f,.158f,.01f}}};
    for(int i=0;i<4;i++) add(h,smin(cap(p,HL+f[i][0],HL+f[i][1],.024f,.022f),cap(p,HL+f[i][1],HL+f[i][2],.022f,.019f),.012f),F+i);
    add(h,smin(cap(p,HL+V(.035f,-.03f,.03f),HL+V(.085f,.025f,.06f),.027f,.024f),cap(p,HL+V(.085f,.025f,.06f),HL+V(.120f,.075f,.07f),.024f,.020f),.012f),F+4); }
  } else {     // gripping hand
   V o{.455f,-.62f,.665f}; if(len(p-o)>.45f) add(h,len(p-o)-.25f,PA); else {
    add(h,ell(p,o,{.062f,.078f,.060f}),PA);
    for(int i=0;i<4;i++){ float y=-.565f-.047f*i,k=.012f*i; add(h,smin(cap(p,{.455f-k*.5f,y,.70f},{.405f-k,y-.004f,.835f},.026f,.025f),cap(p,{.405f-k,y-.004f,.835f},{.310f-k+.02f*(i==3),y-.012f,.878f-k*.6f},.025f,.021f),.015f),F+i); }
    add(h,smin(cap(p,{.440f,-.56f,.66f},{.425f,-.475f,.75f},.028f,.026f),cap(p,{.425f,-.475f,.75f},{.375f,-.425f,.81f},.026f,.021f),.012f),F+4); } } }
  }
  Mat paint(const Hit&h,V p) const override { Mat m=colour(h,p); m.fine=h.id>=FINGER; m.flat=h.id==FACE; if(h.id==PALML||h.id==PALMR) m.jump=.20f; return m; }
  Frame frame() const override { return{{-.03f,-.03f,0},1.0f,true}; }
  Frame ball() const override { return full?Frame{{0,-.52f,.1f},1.72f,true}:Frame{{0,-.3f,.1f},1.65f,true}; }
};
}
using bandana_boy::Boy;
