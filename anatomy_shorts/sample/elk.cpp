// Original anatomy frame (bull elk, mountain meadow) in C++17, built from anatomy_shorts/style.md.
// Everything is code: meshes, trees, mountains, grass, sky, a BVH path tracer and the caption.
// Needs stb_truetype.h (github.com/nothings/stb) and ArchivoBlack-Regular.ttf (Google Fonts, OFL).
// Build: g++ -O3 -march=native -ffast-math -std=c++17 -pthread -I<folder with stb_truetype.h> elk.cpp -o elk
// Run:   ./elk out.ppm ArchivoBlack.ttf [scale=1] [samples=36]      scale 1 = 1080x1920
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <thread>
#include <atomic>
#include <string>
#include <functional>
#define STB_TRUETYPE_IMPLEMENTATION
#include "stb_truetype.h"
using namespace std;
struct V{float x,y,z;V(float a=0):x(a),y(a),z(a){}V(float a,float b,float c):x(a),y(b),z(c){}float&operator[](int i){return(&x)[i];}float operator[](int i)const{return(&x)[i];}};
#define OP(o) inline V operator o(V a,V b){return{a.x o b.x,a.y o b.y,a.z o b.z};}
OP(+)OP(-)OP(*)OP(/)
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline float len(V a){return sqrtf(dot(a,a));} inline V nrm(V a){return a*(1/max(len(a),1e-9f));}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} inline float mx(float a,float b,float t){return a+(b-a)*t;} inline V mx(V a,V b,float t){return a+(b-a)*t;}
inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
inline float s2l(float c){return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);} inline float l2s(float c){return c<=.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;}
inline V hex(int h){return{s2l((h>>16&255)/255.f),s2l((h>>8&255)/255.f),s2l((h&255)/255.f)};}
inline float hs(int x,int y=0,int z=0){unsigned h=x*374761393u+y*668265263u+z*1440662683u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return((h^(h>>13))&0xffffff)/16777215.f;}
float ns(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mx(mx(hs(i,j),hs(i+1,j),u),mx(hs(i,j+1),hs(i+1,j+1),u),v);}
float fb(float x,float y,int o=4){float s=0,a=.5f,n=0;for(int i=0;i<o;i++){s+=a*ns(x,y);n+=a;x=x*2.03f+17.3f;y=y*2.03f+9.1f;a*=.5f;}return s/n;}
struct Rng{uint32_t s;float f(){s^=s<<13;s^=s>>17;s^=s<<5;return(s>>8)/16777216.f;}};
// ------------------------------------------------ numbers taken from style.md (Camel, frame 195-200)
const V SKY_TOP=hex(0x7f96b8),SKY_MID=hex(0xa6afbc),SKY_HOR=hex(0xb9bbbc);
const float SUN_AZ=31,SUN_EL=57;          // light from screen right, slightly to the front
const float CAP_LETTER=18.57f,CAP_STROKE=3.47f,CAP_Y=.722f;       // px at 360 wide, share of height
const V CAP_YEL=hex(0xf6d042);
// ------------------------------------------------ mesh
enum{MUSCLE,BONE,FAT,GROUND,LEAF,BARK,ROCK,GRASS,FLOWER,DARK,EYE,HOOF,ANTLER};
struct Vert{V p,n,c;}; struct Tri{int a,b,c;uint8_t m;};
vector<Vert> VS; vector<Tri> TS;
int vtx(V p,V c,V n=V(0)){VS.push_back({p,n,c});return VS.size()-1;}
void tri(int a,int b,int c,int m){TS.push_back({a,b,c,(uint8_t)m});}
void smooth(size_t v0,size_t t0){for(size_t i=v0;i<VS.size();i++)VS[i].n=V(0);for(size_t i=t0;i<TS.size();i++){auto&t=TS[i];V n=cross(VS[t.b].p-VS[t.a].p,VS[t.c].p-VS[t.a].p);VS[t.a].n=VS[t.a].n+n;VS[t.b].n=VS[t.b].n+n;VS[t.c].n=VS[t.c].n+n;}for(size_t i=v0;i<VS.size();i++)VS[i].n=nrm(VS[i].n);}
void grid(int nu,int nv,int m,bool wrap,function<Vert(float,float)>f){size_t v0=VS.size(),t0=TS.size();for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){Vert v=f(i/(float)nu,j/(float)nv);VS.push_back(v);}
  for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){int a=v0+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;tri(a,b,d,m);tri(a,d,c,m);}smooth(v0,t0);
  if(wrap)for(int j=0;j<=nv;j++){V&a=VS[v0+j*(nu+1)].n,&b=VS[v0+j*(nu+1)+nu].n;a=b=nrm(a+b);}}
V cat(const vector<V>&P,float t){int n=P.size()-1;float s=t*n;int i=min((int)s,n-1);s-=i;V a=P[max(i-1,0)],b=P[i],c=P[i+1],d=P[min(i+2,n)];return(b*2+(c-a)*s+(a*2-b*5+c*4-d)*(s*s)+(b*3-a-c*3+d)*(s*s*s))*.5f;}
// tube along a curve, radius from function, colour from function
void tube(const vector<V>&P,function<float(float)>r,function<V(float,float)>col,int m,int nv=40,int nu=16,float bump=0,float zs=1){
  vector<V>N(nv+1),B(nv+1),C(nv+1);V up(0,0,1);for(int j=0;j<=nv;j++){float t=j/(float)nv;C[j]=cat(P,t);V T=nrm(cat(P,min(1.f,t+.01f))-cat(P,max(0.f,t-.01f)));V b=cross(T,up);if(len(b)<.05f)b=cross(T,V(0,1,0));b=nrm(b);N[j]=b;B[j]=nrm(cross(T,b));}
  grid(nu,nv,m,true,[&](float u,float t){int j=lroundf(t*nv);float a=u*6.2831853f,R=r(t)*(1+bump*(fb(cosf(a)*2+t*3+P[0].x*9,sinf(a)*2+t*14,3)-.5f)*2);return Vert{C[j]+N[j]*(cosf(a)*R)+B[j]*(sinf(a)*R*zs),V(0),col(u,t)};});}
void ball(V c,V r,V col,int m,int n=24,float bump=0){grid(n,n/2,m,true,[&](float u,float v){float a=u*6.2831853f,b=(v-.5f)*3.14159265f;V d(cosf(a)*cosf(b),sinf(b),sinf(a)*cosf(b));float k=1+bump*(fb(d.x*2.5f+c.x*31+5,d.y*2.5f+d.z*2+c.z*17,3)-.5f)*2;if(m==ROCK)for(int f=0;f<13;f++){V h=nrm(V(hs(f,7,c.x*99)-.5f,hs(f,8,c.x*99)-.35f,hs(f,9,c.x*99)-.5f));float o=.72f+.20f*hs(f,3,c.z*99);k=min(k,o/max(.05f,dot(d,h)));}return Vert{c+d*r*k,V(0),col*(1-.25f*bump+.5f*bump*fb(d.x*6+9,d.y*6+d.z*5))};});}
// ------------------------------------------------ body volume of the elk (metres, facing +x, camera side = -z)
inline float smin(float a,float b,float k){float h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}
inline float cap(V p,V a,V b,float r1,float r2){V d=b-a,q=p-a;float h=cl(dot(q,d)/dot(d,d));return len(q-d*h)-mx(r1,r2,h);}
float legs(V p){p.z=fabsf(p.z);float d=cap(p,{.44f,1.06f,.17f},{.49f,.60f,.17f},.135f,.052f);
  float h=cap(p,{-.72f,1.10f,.15f},{-.60f,.84f,.18f},.20f,.12f);h=smin(h,cap(p,{-.60f,.84f,.18f},{-.80f,.55f,.18f},.115f,.046f),.06f);return min(d,h);}
float core(V p){V q=p;q.z*=1.12f;float d=cap(q,{-.58f,1.19f,0},{.40f,1.17f,0},.275f,.315f);d=smin(d,len(q-V(-.72f,1.23f,0))-.275f,.12f);d=smin(d,cap(q,{.34f,1.36f,0},{.52f,1.20f,0},.235f,.25f),.12f);
  d=smin(d,cap(q,{.55f,1.27f,0},{.86f,1.56f,0},.225f,.155f),.14f);d=smin(d,cap(q,{.86f,1.56f,0},{1.05f,1.87f,0},.155f,.112f),.10f);
  d=smin(d,cap(q,{1.10f,1.94f,0},{1.27f,1.86f,0},.112f,.098f),.05f);d=smin(d,cap(q,{1.27f,1.86f,0},{1.56f,1.70f,0},.092f,.052f),.05f);d=smin(d,cap(q,{1.18f,1.84f,0},{1.46f,1.68f,0},.07f,.034f),.04f);
  return smin(d,legs(p),.07f);}
V grad(V p){const float e=.004f;return nrm({core(p+V(e,0,0))-core(p-V(e,0,0)),core(p+V(0,e,0))-core(p-V(0,e,0)),core(p+V(0,0,e))-core(p-V(0,0,e))});}
V snap(V p){for(int i=0;i<5;i++)p=p-grad(p)*(core(p)*.9f);return p;}
V shoot(float x,float y){V p(x,y,-.7f);for(int i=0;i<60;i++){float d=core(p);if(d<.0015f)break;p.z+=max(d*.8f,.001f);if(p.z>0){p.z=-.01f;break;}}return snap(p);}
const V M_DEEP=V(.105f,.009f,.007f),M_RED=V(.335f,.040f,.034f),M_PINK=V(.66f,.29f,.24f),BONEC=V(.70f,.60f,.49f);
int mid=0;
// one muscle: a sheet that hugs the body, swells in the middle, with fibre ridges and pale tendon ends
void muscle(float layer,float w,float h,vector<V>P,float te0=.10f,float te1=.10f,int kind=MUSCLE){
  int id=++mid;const int nu=kind==BONE?12:52,nv=84;vector<V>C(nv+1),T(nv+1),N(nv+1),B(nv+1);
  for(int j=0;j<=nv;j++){V q=cat(P,j/(float)nv);C[j]=shoot(q.x,q.y);}
  for(int k=0;k<6;k++){auto D=C;for(int j=1;j<nv;j++)C[j]=(D[j-1]+D[j]*2+D[j+1])*.25f;} for(auto&c:C)c=snap(c);
  for(int j=0;j<=nv;j++){T[j]=nrm(C[min(j+1,nv)]-C[max(j-1,0)]);N[j]=grad(C[j]);B[j]=nrm(cross(T[j],N[j]));}
  int nf=max(3.f,2*w/.0235f);
  for(int side=0;side<2;side++)grid(nu,nv,kind,false,[&](float u,float t){int j=lroundf(t*nv);float s=u*2-1;float en=sqrtf(max(0.f,sinf(3.14159f*mx(.055f,.945f,t))));float pr=kind==BONE?mx(.30f,1,powf(en,.7f))*(1+.25f*(fb(t*7+id,3.3f)-.5f)):mx(.10f,1,powf(en,1.15f));
    pr*=1+.10f*(ns(t*5+id*3.1f,s>0?2.f:7.f)-.5f);V q=snap(C[j]+B[j]*(w*pr*s));V n=grad(q);float dome=sqrtf(max(0.f,1-s*s*.985f))-.12f;
    float a=s*nf*.5f+id*.37f+.5f*(ns(t*4+id,s*2+9)-.5f),f=a-floorf(a),ridge=1-powf(fabsf(f*2-1),1.6f);int fi=floorf(a);
    float lift=layer*.010f+h*pr*dome+(kind==BONE?0:.0050f*ridge*pr);
    float te=max(1-ss(te0*.10f,te0*1.35f,t+.09f*(hs(fi,id)-.5f)),ss(1-te1*1.35f,1-te1*.10f,t+.09f*(hs(fi,id,5)-.5f)));
    float st=fb(s*nf*1.6f+id*7,t*3.2f+id,3),thin=ns(s*nf*3.3f+id*5,t*2.f);V c=mx(M_DEEP,M_RED,cl(.25f+.95f*ridge));c=mx(c,M_PINK,cl(ss(.52f,.84f,st)*.60f+ss(.60f,.92f,thin)*.55f)*ridge);c=c*(.62f+.72f*hs(fi,id,2))*(.80f+.40f*hs(id,77));
    c=mx(c,mx(M_PINK,BONEC,cl(te*1.3f))*(.80f+.3f*thin),kind==BONE?1:cl(te*(.62f+.5f*hs(fi,id,8))));if(kind==BONE)c=BONEC*(.8f+.35f*fb(s*3+id,t*11+id));
    V p=q+n*lift;if(side)p.z=-p.z;return Vert{p,V(0),c};});
}
void coreMesh(){ // surface nets
  const float h=.0125f;V o(-1.15f,.45f,-.42f);int nx=2.85f/h,ny=1.72f/h,nz=.84f/h;auto id=[&](int i,int j,int k){return(size_t)(k*ny+j)*nx+i;};vector<float>F((size_t)nx*ny*nz);
  vector<thread>th;atomic<int>K{0};for(int t=0;t<4;t++)th.emplace_back([&]{for(int k;(k=K++)<nz;)for(int j=0;j<ny;j++)for(int i=0;i<nx;i++)F[id(i,j,k)]=core(o+V(i,j,k)*h);});for(auto&t:th)t.join();
  vector<int>I(F.size(),-1);size_t v0=VS.size(),t0=TS.size();
  for(int k=0;k<nz-1;k++)for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){int c=0;for(int q=0;q<8;q++)c+=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))]<0;if(c==0||c==8)continue;V p=snap(o+V(i+.5f,j+.5f,k+.5f)*h);p=p-grad(p)*.004f;float st=fb(p.x*9,p.y*38+p.x*20,3);bool lo=false;I[id(i,j,k)]=vtx(p,mx(M_DEEP*.8f,M_RED,ss(.3f,.75f,st))*(lo?.5f:1));}
  auto quad=[&](int a,int b,int c,int d,bool f){if(a<0||b<0||c<0||d<0)return;if(f)swap(b,d);tri(a,b,c,MUSCLE);tri(a,c,d,MUSCLE);};
  for(int k=1;k<nz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++){bool a=F[id(i,j,k)]<0;if(a!=(F[id(i+1,j,k)]<0))quad(I[id(i,j-1,k-1)],I[id(i,j,k-1)],I[id(i,j,k)],I[id(i,j-1,k)],!a);if(a!=(F[id(i,j+1,k)]<0))quad(I[id(i-1,j,k-1)],I[id(i-1,j,k)],I[id(i,j,k)],I[id(i,j,k-1)],!a);if(a!=(F[id(i,j,k+1)]<0))quad(I[id(i-1,j-1,k)],I[id(i,j-1,k)],I[id(i,j,k)],I[id(i-1,j,k)],!a);}
  smooth(v0,t0);
}
void lowerLeg(float x0,float y0,float x1,float y1,float z,bool hind){V bc=BONEC;auto bone=[&](float u,float t){return bc*(.72f+.42f*fb(u*7+x0*9,t*5+z*8))*(1-.35f*ss(.44f,.5f,u)*(1-ss(.5f,.56f,u)));};
  V a(x0,y0,z),b(x1,y1,z);ball(a+V(0,.012f,0),{.060f,.040f,.052f},bc*.97f,BONE,28,.10f);ball(a+V(-.005f,-.050f,0),{.056f,.030f,.050f},bc,BONE,28,.12f);if(hind)ball(a+V(-.05f,.05f,0),{.034f,.06f,.03f},bc,BONE,24,.1f);
  for(int k=0;k<5;k++)ball(a+V(-.045f+.022f*k,-.018f,-.036f),V(.013f),bc*.95f,BONE,12,.1f);
  tube({a+V(0,-.05f,0),mx(a,b,.35f),mx(a,b,.7f),b+V(0,.01f,0)},[](float t){return .040f-.012f*sinf(3.14f*t)+.006f*t;},bone,BONE,40,22,.05f,.85f);
  tube({a+V(-.028f,-.05f,-.012f),mx(a,b,.5f)+V(-.030f,0,-.012f),b+V(-.026f,.01f,-.008f)},[](float){return .012f;},[&](float u,float t){return bc*1.05f;},BONE,30,10,.05f);
  // pastern: small red muscle, then a two-toed hoof
  V f=b+V(.035f,-.095f,0);for(int s=-1;s<=1;s+=2)tube({b+V(-.004f,.02f,s*.012f),b+V(.004f,-.03f,s*.016f),f+V(0,.012f,s*.018f)},[](float t){return .025f-.004f*sinf(6.28f*t);},[](float u,float t){float r=.5f+.5f*sinf(u*50);return mx(mx(M_DEEP,M_RED,r),BONEC,ss(.7f,1,t)*.6f);},MUSCLE,24,20,.03f);
  for(int s=-1;s<=1;s+=2)grid(22,14,HOOF,true,[&](float u,float v){float a=u*6.2831853f,k=v<.86f?1:sqrtf(max(0.f,1-(v-.86f)*(v-.86f)/.0196f));if(v<.05f)k=v/.05f;float hh=.062f*cl((v-.05f)/.95f);float L=mx(.062f,.036f,v)*k,W=mx(.030f,.022f,v)*k;float cx=cosf(a);return Vert{V(f.x+.012f-.018f*v+cx*L*(cx>0?1.15f:.85f),hh+.004f,z+s*.030f+sinf(a)*W),V(0),V(.52f,.44f,.36f)*(.75f+.4f*fb(v*9,u*3+x0))};});
  ball(b+V(-.035f,-.055f,0),{.014f,.022f,.020f},V(.2f,.15f,.11f),HOOF,14);}
void elk(){coreMesh();
  // ---- ribs and belly
  for(int i=0;i<8;i++){float x=-.40f+i*.074f;muscle(.35f,.0135f,.013f,{{x+.05f,1.43f,0},{x-.02f,1.24f,0},{x-.01f,1.08f,0},{x+.035f,.955f,0}},.1f,.1f,BONE);}
  muscle(.9f,.060f,.020f,{{.30f,.90f,0},{.02f,.875f,0},{-.28f,.90f,0},{-.56f,1.0f,0}}); muscle(.6f,.052f,.02f,{{.40f,.865f,0},{.05f,.85f,0},{-.30f,.875f,0},{-.55f,.95f,0}});
  muscle(1.5f,.018f,.013f,{{.02f,.955f,0},{-.18f,.955f,0},{-.42f,1.0f,0}},.1f,.1f,BONE);
  muscle(1.2f,.045f,.02f,{{-.02f,1.03f,0},{-.26f,1.03f,0},{-.52f,1.12f,0}}); muscle(1.1f,.036f,.018f,{{.18f,.99f,0},{.0f,1.0f,0},{-.2f,.985f,0}});
  // ---- back
  muscle(1.0f,.070f,.030f,{{-.90f,1.42f,0},{-.50f,1.47f,0},{-.05f,1.47f,0},{.30f,1.57f,0}});muscle(1.5f,.052f,.022f,{{-.62f,1.44f,0},{-.30f,1.405f,0},{.02f,1.42f,0},{.26f,1.50f,0}});
  muscle(1.8f,.070f,.025f,{{.33f,1.10f,0},{.12f,1.26f,0},{-.14f,1.36f,0},{-.42f,1.41f,0}},.08f,.16f);muscle(2.1f,.066f,.025f,{{.33f,1.19f,0},{.17f,1.34f,0},{-.05f,1.42f,0},{-.24f,1.45f,0}},.08f,.16f);muscle(1.5f,.058f,.022f,{{.32f,1.01f,0},{.14f,1.13f,0},{-.10f,1.24f,0},{-.34f,1.32f,0}},.08f,.2f);
  for(int i=0;i<4;i++)muscle(1.3f,.028f,.015f,{{.22f-.095f*i,.93f+.01f*i,0},{.13f-.095f*i,1.00f+.012f*i,0},{.04f-.095f*i,1.09f+.012f*i,0}},.2f,.2f);
  // ---- shoulder and fore leg
  muscle(2.0f,.085f,.035f,{{.28f,1.60f,0},{.36f,1.47f,0},{.44f,1.30f,0},{.47f,1.16f,0}});muscle(2.4f,.066f,.040f,{{.22f,1.52f,0},{.30f,1.38f,0},{.40f,1.22f,0},{.45f,1.10f,0}},.14f,.12f);
  muscle(2.5f,.070f,.042f,{{.45f,1.58f,0},{.51f,1.44f,0},{.53f,1.28f,0},{.51f,1.13f,0}},.10f,.12f);muscle(3.6f,.017f,.016f,{{.35f,1.57f,0},{.42f,1.42f,0},{.475f,1.27f,0},{.49f,1.15f,0}},.1f,.1f,BONE);
  muscle(3.0f,.078f,.048f,{{.15f,1.36f,0},{.21f,1.22f,0},{.32f,1.05f,0},{.42f,.92f,0}},.14f,.12f);muscle(3.7f,.058f,.042f,{{.26f,1.26f,0},{.31f,1.14f,0},{.37f,1.02f,0},{.43f,.91f,0}},.12f,.14f);
  muscle(3.9f,.062f,.042f,{{.40f,1.22f,0},{.43f,1.12f,0},{.45f,1.01f,0},{.46f,.91f,0}},.14f,.14f);muscle(3.6f,.056f,.040f,{{.53f,1.20f,0},{.54f,1.10f,0},{.52f,1.00f,0},{.49f,.91f,0}},.12f,.14f);
  muscle(2.6f,.060f,.035f,{{.74f,1.22f,0},{.68f,1.08f,0},{.58f,.98f,0},{.47f,.90f,0}});muscle(2.0f,.055f,.030f,{{.68f,1.02f,0},{.54f,.93f,0},{.38f,.885f,0},{.2f,.88f,0}});
  for(int i=0;i<4;i++)muscle(2.0f+.4f*(i%2),.034f,.022f,{{.375f+.055f*i,.94f,0},{.40f+.044f*i,.82f,0},{.435f+.032f*i,.70f,0},{.462f+.018f*i,.60f,0}},.08f,.24f);
  // ---- hind quarter
  muscle(1.8f,.095f,.040f,{{-.42f,1.45f,0},{-.58f,1.39f,0},{-.72f,1.27f,0},{-.78f,1.12f,0}},.16f,.1f);muscle(2.0f,.085f,.045f,{{-.76f,1.48f,0},{-.90f,1.36f,0},{-.94f,1.18f,0},{-.86f,.98f,0}},.12f,.1f);
  muscle(2.7f,.080f,.050f,{{-.86f,1.34f,0},{-.88f,1.16f,0},{-.81f,.99f,0},{-.68f,.83f,0}},.1f,.14f);muscle(3.0f,.070f,.046f,{{-.70f,1.32f,0},{-.74f,1.16f,0},{-.71f,1.0f,0},{-.64f,.84f,0}},.18f,.14f);
  muscle(2.6f,.080f,.044f,{{-.44f,1.33f,0},{-.47f,1.18f,0},{-.54f,1.02f,0},{-.60f,.86f,0}},.12f,.14f);muscle(3.4f,.058f,.040f,{{-.56f,1.24f,0},{-.58f,1.12f,0},{-.60f,1.0f,0},{-.62f,.86f,0}},.14f,.14f);
  muscle(3.9f,.016f,.014f,{{-.66f,1.24f,0},{-.67f,1.12f,0},{-.655f,1.0f,0},{-.64f,.90f,0}},.1f,.1f,BONE);
  muscle(1.8f,.052f,.030f,{{-.52f,.93f,0},{-.57f,.82f,0},{-.67f,.69f,0},{-.77f,.56f,0}},.08f,.25f);muscle(2.2f,.050f,.032f,{{-.64f,.92f,0},{-.67f,.80f,0},{-.74f,.68f,0},{-.80f,.555f,0}},.12f,.25f);muscle(1.9f,.042f,.030f,{{-.73f,.90f,0},{-.77f,.80f,0},{-.80f,.68f,0},{-.825f,.56f,0}},.12f,.3f);
  // ---- neck
  muscle(1.6f,.062f,.030f,{{1.02f,1.92f,0},{.86f,1.71f,0},{.66f,1.52f,0},{.42f,1.56f,0}},.08f,.08f);muscle(2.0f,.056f,.030f,{{1.06f,1.88f,0},{.92f,1.66f,0},{.74f,1.46f,0},{.54f,1.36f,0}},.08f,.1f);
  muscle(1.8f,.060f,.032f,{{1.09f,1.83f,0},{.99f,1.60f,0},{.83f,1.38f,0},{.62f,1.22f,0}},.1f,.1f);muscle(2.1f,.056f,.032f,{{1.13f,1.80f,0},{1.05f,1.60f,0},{.92f,1.38f,0},{.70f,1.10f,0}},.1f,.1f);
  {vector<V>K={{1.07f,1.85f,0},{.955f,1.63f,0},{.785f,1.42f,0},{.60f,1.29f,0}};float a[]={.03f,.21f,.33f,.52f,.71f,.86f},l[]={.20f,.10f,.21f,.17f,.13f,.10f},w[]={.021f,.014f,.018f,.023f,.017f,.026f};
    for(int i=0;i<6;i++){auto q=[&](float t){return cat(K,min(1.f,a[i]+l[i]*t))+V(0,.012f*sinf(i*2.4f+t*2),0);};muscle(3.2f,w[i],.011f,{q(0),q(.35f),q(.7f),q(1)},.1f,.1f,BONE);}}
  for(int s=-1;s<=1;s+=2){float z=s;tube({V(1.06f,1.985f,z*.085f),V(1.00f,2.035f,z*.125f),V(.935f,2.07f,z*.165f),V(.875f,2.085f,z*.185f)},[](float t){return .012f+.034f*sinf(3.14159f*cl(t*.93f+.10f))*(1-.25f*t);},[](float u,float t){return mx(BONEC*.95f,V(.52f,.16f,.13f),ss(.30f,.42f,u)*(1-ss(.58f,.70f,u))*.8f);},BONE,40,24,.05f,.42f);}
  // ---- head
  muscle(1.2f,.058f,.026f,{{1.05f,1.94f,0},{1.10f,1.86f,0},{1.17f,1.79f,0},{1.27f,1.745f,0}},.1f,.12f);muscle(1.6f,.040f,.022f,{{1.10f,1.90f,0},{1.17f,1.84f,0},{1.25f,1.79f,0},{1.33f,1.76f,0}},.1f,.12f);
  muscle(1.0f,.036f,.020f,{{1.02f,1.98f,0},{1.09f,2.015f,0},{1.17f,2.01f,0},{1.23f,1.96f,0}},.1f,.1f);muscle(1.6f,.013f,.011f,{{1.19f,1.86f,0},{1.29f,1.845f,0},{1.40f,1.785f,0}},.1f,.1f,BONE);
  muscle(1.1f,.026f,.014f,{{1.29f,1.93f,0},{1.38f,1.865f,0},{1.47f,1.80f,0},{1.56f,1.745f,0}},.1f,.2f);muscle(1.3f,.022f,.013f,{{1.33f,1.86f,0},{1.42f,1.81f,0},{1.50f,1.755f,0},{1.575f,1.71f,0}},.1f,.2f);muscle(1.1f,.022f,.013f,{{1.30f,1.78f,0},{1.39f,1.745f,0},{1.47f,1.71f,0},{1.55f,1.675f,0}},.15f,.15f);muscle(1.0f,.020f,.012f,{{1.24f,1.755f,0},{1.33f,1.70f,0},{1.42f,1.665f,0},{1.49f,1.65f,0}},.15f,.15f);
  for(int s=-1;s<=1;s+=2){V e=shoot(1.265f,1.905f);e.z*=-s;V n=nrm(V(.25f,.15f,(float)s));V c=e+n*.006f;ball(c,V(.027f),V(.012f,.007f,.005f),EYE,28);
    V a=nrm(cross(n,V(0,1,0))),b=cross(a,n);vector<V>R;for(int k=0;k<=16;k++){float w=k/16.f*6.2831853f;R.push_back(c+n*.012f+a*(cosf(w)*.033f)+b*(sinf(w)*.026f));}tube(R,[](float){return .0105f;},[](float u,float t){return mx(M_DEEP,M_RED,.5f+.5f*sinf(u*37));},MUSCLE,60,14);
    ball(V(1.60f,1.705f,s*.026f),V(.017f,.013f,.013f),V(.02f,.008f,.008f),DARK,16);}
  ball(V(1.588f,1.688f,0),V(.045f,.040f,.045f),V(.20f,.035f,.032f),MUSCLE,28,.05f);ball(V(1.50f,1.628f,0),V(.040f,.021f,.03f),M_RED*.8f,MUSCLE,24,.05f);
  // ---- antlers: six points a side
  for(int s=-1;s<=1;s+=2){float z=s;auto col=[&](float u,float t){float g=fb(u*9+z*3,t*4,3);return mx(V(.34f,.225f,.135f),V(.74f,.64f,.50f),cl(.25f+.45f*g+ss(.55f,1,t)*.55f));};
    ball(V(1.115f,2.045f,z*.062f),V(.036f,.026f,.034f),V(.36f,.25f,.16f),ANTLER,24,.2f);
    vector<V>M={{1.115f,2.04f,z*.06f},{1.03f,2.20f,z*.17f},{.86f,2.42f,z*.31f},{.67f,2.62f,z*.40f},{.55f,2.84f,z*.40f},{.55f,3.02f,z*.33f}};
    tube(M,[](float t){return .0275f*(1-.80f*t*t)+.001f;},col,ANTLER,90,18,.10f);
    float tt[]={.03f,.11f,.30f,.52f,.72f},L[]={.36f,.33f,.34f,.42f,.27f};
    for(int k=0;k<5;k++){V p=cat(M,tt[k]);float l=L[k];tube({p,p+V(.42f*l,.10f*l,z*.10f*l),p+V(.78f*l,.42f*l,z*.14f*l),p+V(.92f*l,.92f*l,z*.08f*l)},[=](float t){return .0205f*(1-.93f*powf(t,1.4f))*(k==3?1.12f:1)+.0008f;},col,ANTLER,44,14,.08f);}}
  // ---- tail, lower legs
  tube({{-.985f,1.36f,0},{-1.045f,1.30f,0},{-1.065f,1.20f,0}},[](float t){return .030f*(1-.75f*t)+.003f;},[](float u,float t){return mx(mx(M_DEEP,M_RED,.5f+.5f*sinf(u*44)),BONEC,ss(.75f,1,t));},MUSCLE,30,20);
  lowerLeg(.49f,.575f,.49f,.150f,-.17f,false);lowerLeg(.55f,.575f,.575f,.150f,.17f,false);lowerLeg(-.805f,.535f,-.745f,.150f,-.18f,true);lowerLeg(-.805f,.535f,-.70f,.150f,.18f,true);}
// ------------------------------------------------ place: dry meadow, spruces, snowy range
float gh(float x,float z){float d=ss(2.f,14.f,hypotf(x-.2f,z));return .025f*(fb(x*1.7f+3,z*1.7f)-.5f)+d*.55f*(fb(x*.10f+4,z*.10f+9)-.5f)+d*ss(8,60,z)*.9f*(fb(x*.03f,z*.03f+2)-.42f);}
V gcol(float x,float z){float a=fb(x*.9f+2,z*1.9f,4),b=fb(x*7,z*13,3),c=ss(.45f,.72f,fb(x*.35f+8,z*.5f+3,3));V k=mx(V(.43f,.262f,.158f),V(.50f,.312f,.192f),a);k=mx(k,V(.37f,.265f,.135f),c*.35f);return k*(.80f+.36f*b);}
void place(){
  auto g=[&](float x0,float x1,float z0,float z1,int nx,int nz,float p){grid(nx,nz,GROUND,false,[&](float u,float v){float z=z0+(z1-z0)*powf(v,p),x=mx(x0,x1,u)*(1+max(0.f,z)*.05f);return Vert{V(x,gh(x,z)+.012f*(ns(x*14,z*22)-.5f)*(1-ss(3,20,z)),z),V(0),gcol(x,z)};});};
  g(-6,6,-13,400,700,1500,2.6f);
  // grass: short dry tufts, denser near the trees, thin around the animal
  Rng r{77};for(int i=0;i<60000;i++){float z=-8.4f+powf(r.f(),1.7f)*47,x=(r.f()-.5f)*(5+max(0.f,z+8)*.62f)+.2f;float dn=fb(x*.5f+31,z*.5f,3);float near=ss(-2.2f,-5.5f,z);if(dn<.53f+.10f*r.f())continue;if(fabsf(z)<.9f&&x>-1.4f&&x<1.3f&&r.f()<.8f)continue;float y=gh(x,z),H=(.035f+.085f*r.f())*mx(.75f,1.35f,ss(2,12,z));V c=mx(V(.47f,.30f,.155f),V(.31f,.245f,.105f),r.f()*.8f)*(.7f+.45f*r.f());
    for(int b=0;b<5;b++){float a=r.f()*6.283f,l=H*(.5f+.7f*r.f());V d(cosf(a)*.5f*l,l,sinf(a)*.5f*l),w=V(-sinf(a),0,cosf(a))*(.0028f+.00022f*max(0.f,z));V p(x+cosf(a)*.014f,y-.004f,z+sinf(a)*.014f);V n=nrm(V(cosf(a)*.3f,1,sinf(a)*.3f));int q=vtx(p-w,c*.6f,n),s=vtx(p+w,c*.6f,n),t=vtx(p+d,c*1.15f,n);tri(q,s,t,GRASS);}}
  for(int i=0;i<62;i++){float z=-5.5f+r.f()*16,x=(r.f()-.5f)*(4+max(0.f,z+8)*.6f)+.2f;if(fb(x*.7f+3,z*.7f+5,2)<.55f||(fabsf(z)<1.2f&&x>-1.5f&&x<1.5f))continue;float y=gh(x,z),H=.09f+.10f*r.f();tube({V(x,y,z),V(x+.01f,y+H*.6f,z),V(x+.02f*(r.f()-.5f),y+H,z)},[](float){return .0032f;},[](float,float){return V(.13f,.19f,.05f);},LEAF,6,6);for(int k=0;k<7;k++){float a=k*2.4f;ball(V(x+cosf(a)*.011f,y+H+.006f*k-.016f,z+sinf(a)*.011f),V(.009f,.015f,.009f),V(.72f,.06f,.035f)*(.8f+.4f*r.f()),FLOWER,8);}}
  float RK[][4]={{1.42f,2.6f,.24f},{1.75f,3.0f,.15f},{-1.62f,1.8f,.17f},{-1.95f,2.2f,.27f},{1.18f,-3.0f,.075f},{-1.0f,-3.6f,.06f},{.35f,-4.6f,.04f},{2.8f,9,.55f},{-2.6f,12,.6f}};for(auto&k:RK)ball(V(k[0],gh(k[0],k[1])+k[2]*.28f,k[1]),V(k[2]*1.25f,k[2]*.72f,k[2]),V(.27f,.215f,.18f),ROCK,96,.17f);
  // spruces
  auto spruce=[&](float x,float z,float H,int seed){Rng q{(uint32_t)seed*7919u+13};float y=gh(x,z)-.05f;tube({V(x,y,z),V(x,y+H*.5f,z),V(x,y+H*.97f,z)},[=](float t){return H*.017f*(1-.93f*t);},[](float u,float t){return V(.16f,.10f,.062f)*(.7f+.6f*fb(u*9,t*30));},BARK,20,10,.1f);
    int tiers=H*7.5f;for(int i=0;i<tiers;i++){float t=(i+.6f)/tiers,yy=y+H*(.10f+.89f*t),R=H*.205f*powf(1-t,.82f)+.035f;int nb=12+(1-t)*13;for(int b=0;b<nb;b++){float a=6.283f*(b+q.f()*.9f)/nb+i*1.7f,l=R*(.70f+.42f*q.f());V d(cosf(a),0,sinf(a)),s(-sinf(a),0,cosf(a));V c=mx(V(.022f,.070f,.026f),V(.062f,.145f,.045f),q.f());float w=l*.20f+.012f;int pn=-1,po=-1,pm=-1;
      for(int k=0;k<=5;k++){float u=k/5.f;V m=V(x,yy,z)+d*(l*u)+V(0,-l*(.52f*u-.30f*u*u*u),0);float ww=w*(u<.2f?.45f+u*2.6f:1.12f*(1-u)+.04f)*(k%2?1.25f:.72f);V up=nrm(V(d.x*.35f,1,d.z*.35f));int A=vtx(m-s*ww-V(0,ww*.45f,0),c*(.65f+.6f*u),nrm(up-s*.5f)),M=vtx(m+V(0,.006f,0),c*(.8f+.6f*u),up),B=vtx(m+s*ww-V(0,ww*.45f,0),c*(.65f+.6f*u),nrm(up+s*.5f));if(k){tri(pn,pm,M,LEAF);tri(pn,M,A,LEAF);tri(pm,po,B,LEAF);tri(pm,B,M,LEAF);}pn=A;pm=M;po=B;}}}};
  float TR[][3]={{2.10f,9.5f,2.75f},{2.95f,12,3.3f},{1.35f,17,2.6f},{3.6f,17,3.5f},{-2.75f,12.5f,3.1f},{-3.7f,17,3.6f},{-1.95f,21,2.9f},{2.55f,24,3.3f},{-5.4f,26,3.7f},{5.2f,27,3.9f},{.2f,31,3.0f},{-3.2f,34,3.5f},{4.0f,37,3.6f},{-.9f,40,3.2f},{1.8f,43,3.4f},{-6.4f,42,4},{7.0f,44,4}};int k=0;for(auto&t:TR)spruce(t[0],t[1],t[2],++k);
  for(int i=0;i<150;i++){float z=60+r.f()*110,x=(r.f()-.5f)*z*.62f;spruce(x,z,3.0f+2.6f*r.f(),100+i);}
  // mountains: ridged height field
  auto rid=[](float x,float z){float s=0,a=.5f,f=1;for(int i=0;i<7;i++){float n=1-fabsf(2*ns(x*f+i*13.7f,z*f+i*5.1f)-1);s+=a*n*n;a*=.48f;f*=2.07f;}return s;};
  auto range=[&](float zc,float hgt,float W,vector<array<float,3>>pk,V rock,float seed){grid(520,170,ROCK,false,[&](float u,float v){float x=(u-.5f)*W,z=zc+(v-.35f)*hgt*3.2f;float e=0;for(auto&p:pk){float d=hypotf((x-p[0])/p[1],(z-zc-hgt*.55f)/(hgt*1.25f));e=max(e,p[2]*max(0.f,1-d));}
      float rr=rid(x/hgt*1.15f+seed,z/hgt*1.15f);float h=hgt*(e*(.62f+.62f*rr)+.05f*rr*cl(e*6));float sn=ss(.50f,.64f,h/hgt+.18f*(fb(x/hgt*9,z/hgt*9)-.5f)+.10f*(rr-.5f));V c=rock*(.78f+.45f*fb(x/hgt*5+seed,h/hgt*22,4));c=mx(c,V(.86f,.86f,.88f),sn);return Vert{V(x,h-6,z),V(0),c};});};
  range(900,120,1100,{{-118,95,.98f},{-55,70,.62f},{150,120,.72f},{62,58,.50f},{-250,120,.7f}},V(.46f,.36f,.30f),3.1f);range(1600,150,2000,{{70,190,.80f},{-60,130,.60f},{260,200,.85f},{-330,240,.9f}},V(.44f,.36f,.32f),11.7f);
}
// ------------------------------------------------ BVH
struct Box{V a=V(1e30f),b=V(-1e30f);void add(V p){for(int i=0;i<3;i++){a[i]=min(a[i],p[i]);b[i]=max(b[i],p[i]);}}void add(const Box&o){add(o.a);add(o.b);}float area()const{V d=b-a;return d.x<0?0:d.x*d.y+d.y*d.z+d.z*d.x;}};
struct Node{V a;int l;V b;int n;};struct PT{V a,e1,e2;int id;};vector<Node>ND;vector<PT>PR;
void build(){int n=TS.size();vector<Box>B(n);vector<V>C(n);vector<int>I(n);for(int i=0;i<n;i++){B[i].add(VS[TS[i].a].p);B[i].add(VS[TS[i].b].p);B[i].add(VS[TS[i].c].p);C[i]=(B[i].a+B[i].b)*.5f;I[i]=i;}
  ND.reserve(2*n);ND.push_back({});vector<array<int,3>>st{{0,0,n}};while(st.size()){auto[k,s,e]=st.back();st.pop_back();Box b,c;for(int i=s;i<e;i++){b.add(B[I[i]]);c.add(C[I[i]]);}ND[k].a=b.a;ND[k].b=b.b;int m=e-s;float best=m*b.area();int ax=-1,sp=0;const int K=16;if(m>2)for(int x=0;x<3;x++){float w=c.b[x]-c.a[x];if(w<1e-9f)continue;Box q[K];int cn[K]={};for(int i=s;i<e;i++){int j=min(K-1,(int)((C[I[i]][x]-c.a[x])/w*K));q[j].add(B[I[i]]);cn[j]++;}float R[K];Box z;int t=0;for(int j=K-1;j>0;j--){z.add(q[j]);t+=cn[j];R[j]=t*z.area();}Box y;t=0;for(int j=0;j<K-1;j++){y.add(q[j]);t+=cn[j];float co=t*y.area()+R[j+1]+b.area()*.6f;if(co<best){best=co;ax=x;sp=j;}}}
    if(ax<0){if(m<=8){ND[k].l=PR.size();ND[k].n=m;for(int i=s;i<e;i++){auto&t=TS[I[i]];V a=VS[t.a].p;PR.push_back({a,VS[t.b].p-a,VS[t.c].p-a,I[i]});}continue;}ax=3;}
    int md;if(ax<3){float w=c.b[ax]-c.a[ax];md=partition(I.begin()+s,I.begin()+e,[&](int i){return min(K-1,(int)((C[i][ax]-c.a[ax])/w*K))<=sp;})-I.begin();}else md=(s+e)/2;if(md==s||md==e)md=(s+e)/2;int l=ND.size();ND.push_back({});ND.push_back({});ND[k].l=l;ND[k].n=0;st.push_back({l,s,md});st.push_back({l+1,md,e});}}
struct Hit{float t,u,v;int id;};
bool trace(V o,V d,float tm,Hit&h,bool any=false){V iv(1/d.x,1/d.y,1/d.z);h.t=tm;h.id=-1;int st[64],sp=0,k=0;auto bx=[&](const Node&n){float t0=0,t1=h.t;for(int i=0;i<3;i++){float a=(n.a[i]-o[i])*iv[i],b=(n.b[i]-o[i])*iv[i];t0=max(t0,min(a,b));t1=min(t1,max(a,b));}return t0<=t1?t0:1e30f;};
  for(;;){const Node&n=ND[k];if(n.n){for(int i=n.l;i<n.l+n.n;i++){const PT&p=PR[i];V q=cross(d,p.e2);float dt=dot(p.e1,q);if(fabsf(dt)<1e-14f)continue;float f=1/dt;V s=o-p.a;float u=dot(s,q)*f;if(u<0||u>1)continue;V r=cross(s,p.e1);float v=dot(d,r)*f;if(v<0||u+v>1)continue;float t=dot(p.e2,r)*f;if(t>1e-4f&&t<h.t){h={t,u,v,p.id};if(any)return true;}}}
    else{float a=bx(ND[n.l]),b=bx(ND[n.l+1]);int x=n.l,y=n.l+1;if(a>b){swap(a,b);swap(x,y);}if(a<1e30f){if(b<1e30f)st[sp++]=y;k=x;continue;}}
    if(!sp)return h.id>=0;k=st[--sp];}}
// ------------------------------------------------ light
V SUN;const V SUNC=V(1.0f,.93f,.84f)*2.10f,AMB=V(.80f,.92f,1.12f)*.14f;
V sky(V d){float e=asinf(cl(d.y,-1,1))*57.3f;V c=e<4.5f?mx(SKY_HOR,SKY_MID,ss(-1,4.5f,e)*.75f+.0f):mx(mx(SKY_HOR,SKY_MID,.75f),SKY_TOP,cl((e-4.5f)/6.5f));
  if(d.y>.03f){float x=d.x/d.y,z=d.z/d.y;float q=fb(x*.55f+3.1f,z*1.0f+1.7f,5),w=fb(x*.2f+7,z*.25f,2);c=mx(c,hex(0xc4cbd6),ss(.50f,.78f,q)*ss(.35f,.6f,w)*ss(5,10,e)*.75f);}return c;}
struct Mat{float ks,rough,tr;};Mat mat(int m){switch(m){case MUSCLE:return{.050f,.30f,0};case BONE:return{.030f,.42f,0};case EYE:return{.09f,.08f,0};case ANTLER:return{.03f,.45f,0};case HOOF:return{.03f,.5f,0};case DARK:return{.05f,.3f,0};case LEAF:return{.02f,.5f,.25f};case GRASS:return{0,1,.35f};default:return{0,1,0};}}
void onb(V n,V&a,V&b){a=nrm(fabsf(n.y)<.9f?cross(n,V(0,1,0)):cross(n,V(1,0,0)));b=cross(n,a);}
V cosd(V n,Rng&r){float u=r.f(),p=6.2831853f*r.f(),s=sqrtf(u);V a,b;onb(n,a,b);return nrm(a*(s*cosf(p))+b*(s*sinf(p))+n*sqrtf(max(0.f,1-u)));}
V haze(V c,float t){float k=1-expf(-max(0.f,t-16)/1150.f);return mx(c,hex(0xbdbab8),cl(k*1.02f));}
V shade(V o,V d,Rng&r,int depth){Hit h;if(!trace(o,d,1e6f,h))return depth?sky(d)*V(.40f,.40f,.42f):sky(d);const Tri&T=TS[h.id];const Vert&A=VS[T.a],&B=VS[T.b],&C=VS[T.c];float w=1-h.u-h.v;V n=nrm(A.n*w+B.n*h.u+C.n*h.v),c=A.c*w+B.c*h.u+C.c*h.v,gn=nrm(cross(B.p-A.p,C.p-A.p));if(dot(gn,d)>0)gn=gn*-1;if(dot(n,gn)<0)n=n*-1;V p=o+d*h.t;Mat m=mat(T.m);
  if(T.m==GROUND){float fd=1-ss(6,30,h.t-10);c=c*(1+fd*.22f*(fb(p.x*42,p.z*60,3)-.5f));n=nrm(n+V(ns(p.x*60,p.z*60)-.5f,0,ns(p.x*60+9,p.z*60)-.5f)*(.35f*fd));}
  if(T.m==MUSCLE){float f=fb(p.x*160+p.z*90,p.y*160,2)-.5f;n=nrm(n+V(f,f*.6f,-f)*.10f);}
  V q=p+gn*(2e-4f+h.t*1e-6f),L(0);V a,b;onb(SUN,a,b);float rr=sqrtf(r.f())*.020f,ph=6.283f*r.f();V l=nrm(SUN+a*(rr*cosf(ph))+b*(rr*sinf(ph)));float nl=dot(n,l);float dif=max(0.f,nl)+m.tr*max(0.f,-nl);Hit s;
  if(dif>0&&!trace(q,l,1e6f,s,true)){L=L+c*SUNC*(dif*.72f);if(m.ks>0&&nl>0){V hv=nrm(l-d);float nh=max(0.f,dot(n,hv)),a2=powf(m.rough,4),de=nh*nh*(a2-1)+1;float D=a2/(3.1416f*de*de),F=m.ks+(1-m.ks)*powf(1-max(0.f,dot(hv,l)),5);L=L+SUNC*(D*F*.25f/max(.12f,max(nl,-dot(n,d)))*nl);}}
  if(depth>=2)return haze(L+c*AMB,h.t);
  float F=m.ks?m.ks+(1-m.ks)*.6f*powf(1-cl(-dot(n,d)),5):0;V rd=nrm(d-n*(2*dot(n,d)));
  if(F>0){float pf=cl(F*2,.12f,.6f);if(r.f()<pf){V k=nrm(rd+cosd(n,r)*(m.rough*m.rough*1.6f));if(dot(k,gn)>0){V S=shade(q,k,r,2);for(int i=0;i<3;i++)S[i]=min(S[i],.9f);L=L+S*(F/pf);}return depth?L:haze(L,h.t);}V k=cosd(n,r);if(dot(k,gn)<0)k=k-gn*(2*dot(k,gn));L=L+c*shade(q,k,r,depth+1)*((1-F)/(1-pf));}
  else{V k=cosd(n,r);if(dot(k,gn)<0)k=k-gn*(2*dot(k,gn));L=L+c*shade(q,k,r,depth+1);}
  return depth?L:haze(L,h.t);}
// ------------------------------------------------ caption
void caption(vector<V>&I,int W,int H,const char*font,const char*txt,V fill){FILE*f=fopen(font,"rb");if(!f){puts("no font");return;}vector<unsigned char>D(1<<20);D.resize(fread(D.data(),1,D.size(),f));fclose(f);stbtt_fontinfo F;stbtt_InitFont(&F,D.data(),0);const int S=4;float k=W/360.f;int x0,y0,x1,y1;stbtt_GetCodepointBox(&F,'H',&x0,&y0,&x1,&y1);float sc=CAP_LETTER*k*S/(y1-y0);
  float w=0;for(const char*c=txt;*c;c++){int a,l;stbtt_GetCodepointHMetrics(&F,*c,&a,&l);w+=a*sc;}int BW=w+60*k*S,BH=60*k*S;vector<float>M(BW*BH);float x=30*k*S,by=BH*.5f+CAP_LETTER*k*S*.5f;
  for(const char*c=txt;*c;c++){int a,l;stbtt_GetCodepointHMetrics(&F,*c,&a,&l);int ax,ay,bx,byy;stbtt_GetCodepointBitmapBox(&F,*c,sc,sc,&ax,&ay,&bx,&byy);int gw=bx-ax,g=byy-ay;vector<unsigned char>b(max(1,gw*g));stbtt_MakeCodepointBitmap(&F,b.data(),gw,g,gw,sc,sc,*c);int ox=x+ax,oy=by+ay;for(int j=0;j<g;j++)for(int i=0;i<gw;i++)M[(oy+j)*BW+ox+i]=max(M[(oy+j)*BW+ox+i],b[j*gw+i]/255.f);x+=a*sc;}
  int R=CAP_STROKE*k*S;vector<float>E(M.size());for(int j=R+1;j<BH-R-1;j++)for(int i=R+1;i<BW-R-1;i++)if(M[j*BW+i]>.5f)for(int y=-R;y<=R;y++){int q=sqrtf(R*R-y*y);for(int z=-q;z<=q;z++)E[(j+y)*BW+i+z]=1;}
  int X=W/2-BW/S/2,Y=H*CAP_Y-BH/S/2;for(int j=0;j<BH/S;j++)for(int i=0;i<BW/S;i++){float a=0,b=0;for(int y=0;y<S;y++)for(int z=0;z<S;z++){a+=E[(j*S+y)*BW+i*S+z];b+=M[(j*S+y)*BW+i*S+z];}a/=S*S;b/=S*S;int px=X+i,py=Y+j;if(px<0||py<0||px>=W||py>=H)continue;V&c=I[py*W+px];c=c*(1-a);c=mx(c,fill,b);}}
int main(int ac,char**av){float sc=ac>3?atof(av[3]):1;int spp=ac>4?atoi(av[4]):36;int W=lroundf(1080*sc),H=lroundf(1920*sc);
  {float a=SUN_AZ/57.2958f,e=SUN_EL/57.2958f;SUN=nrm({sinf(a)*cosf(e),sinf(e),-cosf(a)*cosf(e)});}
  elk();size_t et=TS.size();place();build();fprintf(stderr,"triangles: animal %zu, all %zu\n",et,TS.size());
  V cam(.36f,1.72f,-15.9f);float th=tanf(11.6f/57.2958f),pit=-1.95f/57.2958f;V fw(0,sinf(pit),cosf(pit)),rt(1,0,0),up=cross(fw,rt);const float FOC=15.8f,AP=.012f;
  vector<V>I(W*H);atomic<int>Y{0};vector<thread>T;for(int t=0;t<4;t++)T.emplace_back([&]{for(int y;(y=Y++)<H;)for(int x=0;x<W;x++){Rng r{(uint32_t)(y*W+x)*2654435761u+12345u};r.f();r.f();V s(0);int n=ceilf(sqrtf(spp));for(int k=0;k<n*n;k++){float px=(x+(k%n+r.f())/n)/W*2-1,py=1-(y+(k/n+r.f())/n)/H*2;V d=fw+rt*(px*th*W/H)+up*(py*th);float a=6.283f*r.f(),q=AP*sqrtf(r.f());V o=rt*(q*cosf(a))+up*(q*sinf(a));V c=shade(cam+o,nrm(d*FOC-o),r,0);for(int i=0;i<3;i++)c[i]=min(c[i],3.f);s=s+c;}I[y*W+x]=s/V(n*n);}});for(auto&t:T)t.join();
  for(auto&c:I)for(int i=0;i<3;i++){float v=c[i];c[i]=v<.55f?v:.55f+.45f*(1-expf(-(v-.55f)/.45f));}
  caption(I,W,H,av[2],"ANTLERS.",CAP_YEL);
  FILE*f=fopen(av[1],"wb");fprintf(f,"P6 %d %d 255\n",W,H);for(auto&c:I)for(int i=0;i<3;i++)fputc((int)(cl(l2s(cl(c[i])))*255+.5f),f);fclose(f);}
