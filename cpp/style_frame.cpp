// Original toon frame in pure C++17 (no libraries), built from the numbers in ../style.md.
// Build: g++ -O3 -march=native -ffast-math -std=c++17 -pthread style_frame.cpp -o style_frame
// Run:   ./style_frame out.ppm [scale]     scale 1 = 1080x1920, 0.5 = quick preview
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <thread>
#include <atomic>
#include <functional>
using std::max; using std::min;
// ---------- style.md numbers ----------
const float OUTLINE_PX = 4.9f;                 // section 3: constant on-screen outline at 1080x1920
const float EYE_RING = .0078f, LID_LINE = .0139f, BROW = .0263f, MOUTH = .0114f;   // section 3: x head height
const float LID_COVER = .51f;                  // section 3: 45-52 % of the eye
const float VIGNETTE_CORNER = .76f;            // section 4: Viking row
// ---------- math ----------
struct V { float x, y, z; V(float a=0):x(a),y(a),z(a){} V(float a,float b,float c):x(a),y(b),z(c){} };
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};} inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline float len(V a){return std::sqrt(dot(a,a));} inline V norm(V a){return a*(1/len(a));}
inline float clampf(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} inline float mixf(float a,float b,float t){return a+(b-a)*t;}
inline V mix(V a,V b,float t){return a+(b-a)*t;} inline float ss(float a,float b,float x){x=clampf((x-a)/(b-a));return x*x*(3-2*x);}
inline V hex(int h){return V((h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f);}
inline float smin(float a,float b,float k){float h=clampf(.5f+.5f*(b-a)/k);return mixf(b,a,h)-k*h*(1-h);}
inline V rotY(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}
inline V rotZ(V p,float a){float c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
inline V rotX(V p,float a){float c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}
inline float hash(int x,int y,int z=0){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
float noise(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mixf(mixf(hash(i,j),hash(i+1,j),u),mixf(hash(i,j+1),hash(i+1,j+1),u),v);}
float fbm(float x,float y){float s=0,a=.5f;for(int i=0;i<4;i++){s+=a*noise(x,y);x=x*2.03f+7;y=y*2.03f+3;a*=.5f;}return s/.9375f;}
// ---------- distance shapes ----------
inline float sph(V p,V c,float r){return len(p-c)-r;}
inline float ell(V p,V c,V r){p=p-c;V a{p.x/r.x,p.y/r.y,p.z/r.z},b{a.x/r.x,a.y/r.y,a.z/r.z};float k=len(a),m=len(b);return m<1e-6f?-min(r.x,min(r.y,r.z)):k*(k-1)/m;}
inline float cap(V p,V a,V b,float r1,float r2,float*t=nullptr){V d=b-a,q=p-a;float h=clampf(dot(q,d)/dot(d,d));if(t)*t=h;return len(q-d*h)-mixf(r1,r2,h);}
inline float box(V p,V c,V b,float r){p=p-c;V q{fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r};V m{max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)};return len(m)+min(max(q.x,max(q.y,q.z)),0.f)-r;}
struct Hit { float d=1e9f; int id=0; float u=0; };
inline void add(Hit&h,float d,int id,float u=0){if(d<h.d){h.d=d;h.id=id;h.u=u;}}
// ---------- ids ----------
enum { NONE, FACE, HAIR, BANDANA, HEM, KNOT, TAIL1, TAIL2, EARL, EARR, NECK, COLLAR, FLAPL, FLAPR, SHIRT, SLEEVEL, SLEEVER, CUFFL, CUFFR, TEE, BUCKET, RIM, RAIL, RAIL2, POST, PALML, PALMR, FINGER=30, KERNEL=60,
       GROUND=200, HILL1, HILL2, BARN, BARNW, BARND, ROOF, ROOFFLY, TWIST, PUFF, CLOUD, COW, COWH, COWL, MUZZLE, HAY, MILL, MILLW, TREE, TRUNK, PLANK };
// ---------- hero ----------
const V HP{0,.04f,0}; const float YAW=.20f, ROLL=-.055f, PITCH=.03f;
inline V toHead(V p){p=p-HP;p=rotZ(p,-ROLL);p=rotY(p,-YAW);p=rotX(p,-PITCH);return p+HP;}
float around(V q){return atan2f(fabsf(q.x),q.z+.02f);}                  // 0 = front of the head, pi = back
float bandEdge(float a){return .612f-.115f*ss(.45f,1.7f,a)-.06f*ss(1.7f,2.8f,a);}   // lower edge of the bandana
float hairEdge(V q){ float a=around(q),x=atan2f(q.x,q.z+.02f)*2.55f+.32f,t=fabsf(x-floorf(x)-.5f)*2; return bandEdge(a)-.012f-.062f*t*(.75f+.4f*sinf(x*2.1f))*(1-.62f*ss(.07f,.11f,q.x)*ss(.27f,.23f,q.x))-.055f*ss(.95f,1.25f,a)-.20f*ss(1.75f,2.3f,a); }
const V KN{-.385f,.500f,-.045f};                                      // bandana knot
const V SA[2]={{-.285f,-.335f,-.02f},{.285f,-.335f,-.02f}},SB[2]={{-.500f,-.80f,.16f},{.575f,-.84f,.14f}},SC[2]={{-.300f,-.40f,.52f},{.485f,-.66f,.56f}}; // shoulder, elbow, wrist
const V BK{.23f,-.62f,.66f}; const float BB=-.86f, BT=-.36f;           // popcorn bucket
const V COWP{-2.25f,6.75f,-27};
struct K{V c;float r;}; std::vector<K> kern;
const V HL{-.235f,-.215f,.60f};                                       // raised hand
Hit hero(V p,bool shadow=false){
  Hit h; float bs=len(p-V(0,.5f,0));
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
  // bucket
  { V q=p-V(BK.x,0,BK.z); float r=sqrtf(q.x*q.x+q.z*q.z),t=clampf((p.y-BB)/(BT-BB)),R=mixf(.150f,.215f,t); add(h,max((r-R)*.98f,max(BB-p.y,p.y-BT)),BUCKET,atan2f(q.x,q.z));
    float dr=r-.217f; add(h,sqrtf(dr*dr+(p.y-BT)*(p.y-BT))-.014f,RIM); add(h,ell(p,{BK.x,-.36f,BK.z},{.200f,.075f,.200f}),KERNEL+98); }
  { V c{BK.x,-.30f,BK.z}; float b=len(p-c); if(b>.52f) add(h,b-.34f,KERNEL); else for(size_t i=0;i<kern.size();i++){ const K&k=kern[i]; float d=len(p-k.c)-k.r*1.9f; if(d>h.d)continue; float s=i*2.4f; V a{cosf(s)*k.r*.62f,sinf(s*1.7f)*k.r*.5f,sinf(s)*k.r*.62f};
      d=smin(smin(sph(p,k.c+a,k.r*.72f),sph(p,k.c-a,k.r*.68f),.012f),sph(p,k.c+V(a.z,k.r*.55f,-a.x)*.9f,k.r*.66f),.012f); add(h,d,KERNEL+i%100); } }
  { V c=HL+V(.128f,.112f,.075f); float r=.034f; add(h,smin(smin(sph(p,c+V(.018f,0,0),r),sph(p,c+V(-.016f,.012f,.01f),r*.9f),.012f),sph(p,c+V(.004f,.030f,0),r*.9f),.012f),KERNEL+99); }
  // fence
  { V q=rotZ(p-V(0,-1.0f,.62f),-.02f); add(h,box(q,{0,0,0},{3,.135f,.10f},.025f)+.004f*sinf(q.x*7),RAIL); }
  add(h,box(p,{-.70f,-1.05f,.56f},{.10f,.42f,.09f},.03f),POST);
  return h; }
// ---------- background ----------
inline float gy(float x,float z){return -2.7f;}
float twistC(float y){return 4.35f+.50f*sinf(y*.42f+.6f)+.18f*sinf(y*1.15f);} float twistR(float y){float t=max(0.f,y+2.7f);return .30f+.075f*t+.0125f*t*t;}
std::vector<K> puffs,clouds;
Hit back(V p){
  Hit h; add(h,p.y+2.7f,GROUND);
  add(h,ell(p,{-14,-4.0f,-70},{26,5.2f,12}),HILL1); add(h,ell(p,{17,-4.0f,-64},{24,4.3f,10}),HILL2);
  { V q=rotY(p-V(-4.55f,-2.7f,-33),-.42f); float b=max(box(q,{0,2.0f,0},{1.75f,2.4f,2.3f},.02f),(q.y-3.05f+fabsf(q.x)*.80f-.85f)*.78f);
    int id=BARN; if(b<.05f&&q.z>2.2f){ float ax=fabsf(q.x); if(ax<.72f&&q.y<1.75f) {id=BARND; float u=q.x/.72f,v=(q.y-.875f)/.875f; if(ax>.62f||q.y>1.63f||fabsf(fabsf(u)-fabsf(v))<.13f) id=BARNW;} else if(ax>1.60f) id=BARNW; if(ax<.34f&&fabsf(q.y-2.65f)<.34f) id=(ax>.25f||fabsf(q.y-2.65f)>.25f||ax<.04f)?BARNW:BARND; }
    add(h,b,id);
    // left roof half still on, right half torn away
    V r=rotZ(q-V(-.95f,3.20f,0),-.675f); add(h,box(r,{0,0,0},{1.30f,.07f,2.55f},.03f),ROOF); }
  { V q=rotZ(rotY(p-V(1.05f,6.55f,-30),.5f),.45f); add(h,box(q,{0,0,0},{1.05f,.07f,.75f},.03f),ROOFFLY); }
  { float y=p.y,dx=p.x-twistC(y),dz=p.z+36; float r=sqrtf(dx*dx+dz*dz),a=atan2f(dx,dz); float R=twistR(y); float u=a/6.2832f+y*.42f; float d=(r-R-.10f*R*sinf(6.2832f*u*2))*.55f; add(h,max(d,-2.75f-y),TWIST,u); }
  auto grp=[&](std::vector<K>&v,int id){ for(auto&k:v){float d=len(p-k.c)-k.r; add(h,d,id);} }; grp(puffs,PUFF); grp(clouds,CLOUD);
  // cow in flight
  { V q=rotZ(rotY(p-COWP,.35f),.38f); if(len(q)>2.2f) add(h,len(q)-1.6f,COW); else {
    add(h,smin(ell(q,{0,0,0},{.72f,.44f,.42f}),ell(q,{-.45f,.05f,0},{.36f,.38f,.38f}),.12f),COW);
    add(h,ell(q,{.88f,.30f,.06f},{.30f,.27f,.25f}),COWH); add(h,ell(q,{1.10f,.18f,.10f},{.17f,.15f,.19f}),MUZZLE);
    for(int s=-1;s<=1;s+=2){ add(h,ell(q,{.72f,.50f,s*.24f},{.10f,.06f,.15f}),COWL); add(h,cap(q,{-.45f,-.30f,s*.2f},{-.80f,-.78f,s*.26f},.10f,.085f),COWL+100+s); add(h,cap(q,{.40f,-.30f,s*.2f},{.72f,-.74f,s*.26f},.10f,.085f),COWL+104+s);}
    add(h,cap(q,{-.78f,.12f,0},{-1.18f,.42f,0},.03f,.025f),COWL+110); add(h,sph(q,{-1.22f,.47f,0},.085f),COWL+111); } }
  { V q=rotZ(rotY(p-V(4.7f,1.55f,-27),.7f),.5f); float r=sqrtf(q.x*q.x+q.y*q.y); V w{max(r-.42f,0.f),max(fabsf(q.z)-.34f,0.f),0}; add(h,len(w)-.05f+min(max(r-.42f,fabsf(q.z)-.34f),0.f),HAY,r); }
  { V q=rotZ(rotY(p-V(2.35f,.35f,-27),.3f),-.7f); add(h,box(q,{0,0,0},{.62f,.09f,.05f},.02f),PLANK); q=rotZ(p-V(4.65f,4.2f,-28),1.0f); add(h,box(q,{0,0,0},{.55f,.09f,.05f},.02f),PLANK+200); q=rotZ(p-V(-4.25f,4.75f,-29),.75f); add(h,box(q,{0,0,0},{.50f,.08f,.05f},.02f),PLANK+201); }
  struct T{float x,z,s;}; static const T tr[]={{-9.2f,-50,1.5f},{-6.9f,-52,1.1f},{8.6f,-50,1.3f},{1.2f,-54,1.0f},{2.8f,-55,.8f}};
  for(auto&t:tr){ V b{t.x,-2.7f,t.z}; if(len(p-b)>5*t.s) {add(h,len(p-b)-3.4f*t.s,TREE);continue;} add(h,cap(p,b,b+V(0,1.2f*t.s,0),.16f*t.s,.12f*t.s),TRUNK); add(h,smin(ell(p,b+V(.15f*t.s,1.75f*t.s,0),V(.95f,.75f,.8f)*t.s),sph(p,b+V(.45f*t.s,2.3f*t.s,0),.6f*t.s),.2f),TREE); }
  return h; }
// ---------- colour ----------
struct Mat{V c;V sh;bool ink;};                               // colour, shadow tint, inked edge
const V CLOTH_SH{.56f,.53f,.63f}, SKIN_SH{.985f,.915f,.87f}, BG_SH{.72f,.70f,.80f};
V facePaint(V q,V skin){            // drawn lines scale with the head: 1 unit = head height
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
Mat heroMat(const Hit&h,V p){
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
  if(id==BUCKET){ float a=h.u*7/3.14159f; float f=a-floorf(a/2)*2; return{f<1?hex(0x5b3f8c):hex(0xfbeed2),{.70f,.64f,.74f},true}; }
  if(id==RIM) return{hex(0xfbeed2),{.7f,.64f,.74f},true};
  if(id>=KERNEL) { float n=noise(p.x*38,p.y*38+p.z*20); return{mix(hex(0xfff3d3),hex(0xf6c65a),ss(.60f,.80f,n)),{.86f,.74f,.66f},true}; }
  float g=fbm(p.x*2.2f+(id==POST?9:0),p.y*26+(id==POST?p.x*30:0)); return{mix(hex(0x9a5f38),hex(0x6f3f26),ss(.52f,.60f,g)*.8f),CLOTH_SH,true}; }
Mat backMat(const Hit&h,V p){
  int id=h.id; const V S=BG_SH;
  if(id==GROUND){ float s=sinf((p.x*.55f+.5f*sinf(p.z*.10f))*6.2832f); float n=fbm(p.x*1.4f,p.z*.55f); V c=mix(hex(0xd99a35),hex(0xf0bd55),ss(-.25f,.25f,s)); c=mix(c,hex(0xb8782a),ss(.55f,.68f,n)*.55f); return{c,S,false}; }
  if(id==HILL1) return{mix(hex(0x8d8a62),hex(0x9f9a66),ss(.45f,.55f,fbm(p.x*.4f,p.y))),S,true}; if(id==HILL2) return{hex(0xa39a5e),S,true};
  if(id==BARN){ V q=rotY(p-V(-4.55f,-2.7f,-33),-.42f); float f=q.x*2.6f; f-=floorf(f); return{hex(0xb2382c)*(f<.07f?.72f:1),S,true}; }
  if(id==BARNW) return{hex(0xf4e4c8),S,true}; if(id==BARND) return{hex(0x57211f),S,true}; if(id==ROOF||id==ROOFFLY) return{hex(0x5d5568),S,true};
  if(id==TWIST){ float f=h.u*2;f-=floorf(f); V c=mix(hex(0x978ba4),hex(0xc6b7c0),ss(.12f,.22f,f)*(1-ss(.60f,.72f,f))); c=mix(c,hex(0xe8d6cc),ss(.30f,.36f,f)*(1-ss(.44f,.50f,f))); return{c,{.80f,.77f,.86f},true}; }
  if(id==PUFF) return{hex(0xe0bd8c),{.80f,.70f,.70f},false}; if(id==CLOUD) return{hex(0x9d91a8),{.74f,.72f,.82f},false};
  if(id==COW){ V q=rotZ(rotY(p-COWP,.35f),.38f); return{noise(q.x*2.7f+3.4f,q.y*2.9f+1)>.56f?hex(0x3a2c34):hex(0xfaf0dd),S,true}; }
  if(id==COWH){ V q=rotZ(rotY(p-COWP,.35f),.38f); V c=hex(0xfaf0dd); float e=1e9f; for(int s=0;s<2;s++) e=min(e,hypotf(q.x-(.84f+.17f*s),q.y-.36f)); if(e<.075f)c=V(1); if(e<.075f&&e>.055f)c=hex(0x241a22); if(e<.028f)c=hex(0x241a22); return{c,S,true}; }
  if(id==MUZZLE) return{hex(0xf0a08c),S,true}; if(id>=COWL&&id<COWL+1) return{hex(0x3a2c34),S,true}; if(id>=COWL+99&&id<=COWL+115) return{id==COWL+111?hex(0x3a2c34):hex(0xfaf0dd),S,true};
  if(id==HAY){ float f=h.u*9;f-=floorf(f); return{f<.18f?hex(0xb07a26):hex(0xe8b448),S,true}; }
  if(id==TREE) return{hex(0x6f8a3e),S,true}; if(id==TRUNK) return{hex(0x6b452c),S,true}; return{hex(0xa06638),S,true}; }
V sky(V d){ float t=clampf(d.y/.36f); V c=mix(hex(0xffdfae),hex(0xd0b8c4),ss(0,.55f,t)); c=mix(c,hex(0x8d83a8),ss(.45f,1.f,t)); float n=fbm(d.x*7+2,d.y*17); c=mix(c,hex(0xf3d9c0),ss(.52f,.62f,n)*.55f*(1-t*.6f)); c=mix(c,hex(0x7c6f90),ss(.42f,.32f,n)*.45f); return c; }
// ---------- render one layer ----------
struct Img{int w,h;std::vector<V>c;std::vector<float>a;Img(int w,int h):w(w),h(h),c(w*h),a(w*h){}};
void par(int n,const std::function<void(int)>&f){std::atomic<int>i{0};std::vector<std::thread>t;int k=max(1u,std::thread::hardware_concurrency());for(int j=0;j<k;j++)t.emplace_back([&]{for(int q;(q=i++)<n;)f(q);});for(auto&x:t)x.join();}
const float DIST=5.5f,CAMY=.19f,TANF=.2493f,CAMX=.045f; const V L=norm({.55f,.72f,.78f});   // key: front, camera right, ~37 deg up
Img layer(int W,int H,float px,bool front){                 // px = outline width in this layer's pixels
  Img I(W,H); std::vector<int>id(W*H); std::vector<float>Z(W*H,1e9f); std::vector<unsigned char>noink(W*H);
  auto map=[&](V p){return front?hero(p):back(p);};
  par(H,[&](int j){ for(int i=0;i<W;i++){ V d=norm({(i+.5f-W*.5f)/(H*.5f)*TANF,-(j+.5f-H*.5f)/(H*.5f)*TANF,-1}),o{CAMX,CAMY,DIST}; float t=front?3.6f:22.f,tm=front?7.2f:110.f; Hit h; bool ok=false; if(!front&&d.y<0) t=min(t,2.0f/-d.y);
      for(int s=0;s<(front?150:220)&&t<tm;s++){ h=map(o+d*t); if(h.d<(front?.0004f:.0008f*t*.1f+.001f)){ok=true;break;} t+=h.d*(front?.72f:.85f); }
      int k=j*W+i; if(!ok){ if(!front){ if(d.y<0){float tt=(CAMY+2.7f)/-d.y; V p=o+d*tt; Hit g; g.id=GROUND; I.c[k]=mix(backMat(g,p).c,hex(0xf0c890),ss(60,130,tt)*.7f); id[k]=GROUND; Z[k]=tt; noink[k]=1; } else { I.c[k]=sky(d); noink[k]=1; } I.a[k]=1; } continue; }
      V p=o+d*t; float e=front?.0009f:.004f; V n=norm({map(p+V(e,0,0)).d-map(p-V(e,0,0)).d,map(p+V(0,e,0)).d-map(p-V(0,e,0)).d,map(p+V(0,0,e)).d-map(p-V(0,0,e)).d});
      Mat m=front?heroMat(h,p):backMat(h,p); float nl=dot(n,L),vis=1; bool skin=front&&(h.id==FACE);
      if(nl>-.05f&&!skin){ float q=front?.02f:.15f; for(int s=0;s<46&&q<(front?1.6f:14.f);s++){ float r=map(p+n*(front?.006f:.03f)+L*q).d; vis=min(vis,clampf(.5f+.5f*r*(front?60:14)/q)); if(vis<.01f)break; q+=clampf(r,front?.012f:.08f,front?.12f:1.2f); } }
      float w=skin?.10f:.06f,k1=ss(-w+.06f,w+.06f,nl)*(front?ss(.25f,.75f,vis):mixf(.25f,1,ss(.25f,.75f,vis)));
      V c=m.c*mix(m.sh,V(1),k1); c=c*(1+.055f*ss(.62f,.72f,nl)*k1);                       // soft shadow band + one lit band
      if(front){ float rim=ss(.60f,.85f,1+dot(n,d))*ss(.1f,.5f,dot(n,norm({-.8f,.35f,-.2f}))); c=c+hex(0xffc9b0)*(.13f*rim); }
      float tx=fbm(p.x*(front?9:1.1f)+n.y*2,p.y*(front?9:1.1f)+p.z*(front?4:.3f)); c=c*(1+.11f*(tx-.5f));                // painterly mottling
      if(!front) c=mix(c,hex(0xe9c9a8),ss(28,95,t)*.55f);                                   // haze
      I.c[k]=c; I.a[k]=1; id[k]=h.id; Z[k]=t; noink[k]=!m.ink; } });
  // constant-width ink: a disc on every edge between parts, or on a depth jump inside one part
  std::vector<unsigned char> E(W*H); par(H-1,[&](int j){ for(int i=0;i<W-1;i++){ int k=j*W+i; for(int q:{k+1,k+W}){ bool e=id[k]!=id[q]||fabsf(Z[k]-Z[q])>(front?((id[k]==PALML||id[k]==PALMR)?.20f:.055f):.9f)*(Z[k]>1e8f&&Z[q]>1e8f?1e20f:1); if(!e) continue; int f=Z[k]<Z[q]?k:q; if(noink[f]) continue; if((id[k]==GROUND||id[q]==GROUND)&&(!front)&&fabsf(Z[k]-Z[q])<2.5f) continue; int g=f==k?q:k; bool tw=id[f]==TWIST; int a=id[f],b=id[g]; bool fine=a>=FINGER&&a<200&&b>=FINGER&&b<200; E[k]=tw?2:fine?3:1; } } });
  std::vector<float> A(W*H),T(W*H); float R=px*.5f; int r=ceilf(R+1);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++) if(int e=E[j*W+i]){ float rr=e==3?R*.66f:R; for(int y=max(0,j-r);y<=min(H-1,j+r);y++)for(int x=max(0,i-r);x<=min(W-1,i+r);x++){ float v=clampf(rr+.5f-hypotf(x-i-.5f,y-j-.5f)); int q=y*W+x; if(v>A[q]){A[q]=v;T[q]=e==2;} } }
  const V INK=hex(0x21171f),LIL=hex(0x6d6079); for(int k=0;k<W*H;k++) if(A[k]>0){ V c=T[k]>.5f?LIL:INK; I.c[k]=I.a[k]>0?mix(I.c[k],c,A[k]):c; I.a[k]=max(I.a[k],A[k]); }
  return I; }
void blur(std::vector<V>&c,int W,int H,float s){ int r=ceilf(s*2.6f); if(r<1)return; std::vector<float>k(2*r+1); float S=0; for(int i=-r;i<=r;i++)S+=k[i+r]=expf(-i*i/(2*s*s)); for(auto&x:k)x/=S; std::vector<V>t(W*H);
  par(H,[&](int y){for(int x=0;x<W;x++){V a;for(int i=-r;i<=r;i++)a=a+c[y*W+min(W-1,max(0,x+i))]*k[i+r];t[y*W+x]=a;}}); par(H,[&](int y){for(int x=0;x<W;x++){V a;for(int i=-r;i<=r;i++)a=a+t[min(H-1,max(0,y+i))*W+x]*k[i+r];c[y*W+x]=a;}}); }
int main(int ac,char**av){
  float sc=ac>2?atof(av[2]):1; int W=1080*sc,H=1920*sc;
  auto rn=[&](int i,int s){return hash(i,s,7);};
  for(int i=0;i<46;i++){ float a=i*2.39996f,r=.196f*sqrtf((i+.5f)/46); kern.push_back({{BK.x+r*cosf(a),-.338f+.105f*(1-r*r/.040f)+.018f*rn(i,1),BK.z+r*sinf(a)},.030f+.008f*rn(i,2)}); }
  for(int i=0;i<26;i++){ float a=i*2.4f,r=.35f+1.25f*rn(i,3); puffs.push_back({{twistC(-2.5f)+r*1.35f*cosf(a),-2.45f+.55f*rn(i,4),-35.f+r*sinf(a)},.30f+.42f*rn(i,5)}); }
  for(int i=0;i<34;i++){ clouds.push_back({{-1.5f+9.5f*rn(i,6),8.55f+1.2f*rn(i,7),-37.f-3*rn(i,8)},.75f+.85f*rn(i,9)}); }
  Img B=layer(W,H,OUTLINE_PX*sc,false); blur(B.c,W,H,.8f*sc);                       // background: same ink width, almost sharp
  const int SS=2; Img F=layer(W*SS,H*SS,OUTLINE_PX*sc*SS,true); std::vector<V> o(W*H);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){ V c;float a=0;for(int j=0;j<SS;j++)for(int i=0;i<SS;i++){int k=(y*SS+j)*W*SS+x*SS+i;c=c+F.c[k]*F.a[k];a+=F.a[k];} a/=SS*SS;c=c*(1.f/(SS*SS)); o[y*W+x]=c+B.c[y*W+x]*(1-a); }
  std::vector<V> g=o; blur(g,W,H,22*sc);
  std::vector<unsigned char> out(W*H*3);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){ V c=o[y*W+x],b=g[y*W+x]; c=V(1)-(V(1)-c)*(V(1)-b*.10f);                          // soft glow
    c=c*V(1.02f,.985f,.915f); { float l=dot(c,V(.2126f,.7152f,.0722f)); c=V(l)+(c-V(l))*1.15f; for(float*q:{&c.x,&c.y,&c.z}){ float t=clampf(*q); *q=mixf(t,t*t*(3-2*t),.30f); } } c=c*.965f+V(.018f,.010f,.014f);                                                              // warm grade, lifted blacks
    float u=(x+.5f)/W*2-1,v=(y+.5f)/H*2-1,r=sqrtf((u*u+v*v)*.5f); c=c*mixf(1,VIGNETTE_CORNER,ss(.35f,1.f,r));
    float gr=(hash(x,y,3)-.5f)*.022f; float q[3]={c.x+gr,c.y+gr,c.z+gr}; for(int i=0;i<3;i++)out[(y*W+x)*3+i]=(unsigned char)(clampf(q[i])*255+.5f); }
  FILE*f=fopen(ac>1?av[1]:"out.ppm","wb"); if(!f)return 1; fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(out.data(),1,out.size(),f); fclose(f); return 0; }
