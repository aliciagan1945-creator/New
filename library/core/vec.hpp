// Small vector maths, colour helpers and procedural noise.
#pragma once
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <vector>
#include <array>
struct V3 { float x=0,y=0,z=0; V3()=default; V3(float a):x(a),y(a),z(a){} V3(float a,float b,float c):x(a),y(b),z(c){}
  float& operator[](int i){return (&x)[i];} float operator[](int i)const{return (&x)[i];} };
inline V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};} inline V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
inline V3 operator*(V3 a,V3 b){return {a.x*b.x,a.y*b.y,a.z*b.z};} inline V3 operator*(V3 a,float s){return {a.x*s,a.y*s,a.z*s};} inline V3 operator*(float s,V3 a){return a*s;}
inline V3 operator/(V3 a,float s){return a*(1.f/s);} inline V3 operator-(V3 a){return {-a.x,-a.y,-a.z};}
inline V3& operator+=(V3&a,V3 b){a=a+b;return a;} inline V3& operator*=(V3&a,V3 b){a=a*b;return a;} inline V3& operator*=(V3&a,float b){a=a*b;return a;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline V3 cross(V3 a,V3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return std::sqrt(dot(a,a));} inline V3 norm(V3 a){float l=len(a);return l>1e-12f?a/l:V3(0,1,0);}
inline float clampf(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} inline float mixf(float a,float b,float t){return a+(b-a)*t;} inline V3 mix(V3 a,V3 b,float t){return a+(b-a)*t;}
inline float sstep(float a,float b,float x){float t=clampf((x-a)/(b-a));return t*t*(3-2*t);}
inline float lum(V3 c){return .2126f*c.x+.7152f*c.y+.0722f*c.z;}
inline float s2l(float c){return c<=.04045f?c/12.92f:std::pow((c+.055f)/1.055f,2.4f);} inline float l2s(float c){c=clampf(c);return c<=.0031308f?c*12.92f:1.055f*std::pow(c,1/2.4f)-.055f;}
inline V3 hex(uint32_t h){return {s2l(((h>>16)&255)/255.f),s2l(((h>>8)&255)/255.f),s2l((h&255)/255.f)};}
inline V3 rotY(V3 p,float a){float c=std::cos(a),s=std::sin(a);return {c*p.x+s*p.z,p.y,-s*p.x+c*p.z};} inline V3 rotZ(V3 p,float a){float c=std::cos(a),s=std::sin(a);return {c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
inline V3 rotX(V3 p,float a){float c=std::cos(a),s=std::sin(a);return {p.x,c*p.y-s*p.z,s*p.y+c*p.z};}
inline float smin(float a,float b,float k){float h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;} inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline uint32_t hsh(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
inline uint32_t hsh3(int x,int y,int z){return hsh(uint32_t(x)*73856093u^hsh(uint32_t(y)*19349663u^hsh(uint32_t(z)*83492791u)));}
inline float h01(uint32_t h){return (h>>8)*(1.f/16777216.f);}
inline float vnoise(V3 p){int X=(int)std::floor(p.x),Y=(int)std::floor(p.y),Z=(int)std::floor(p.z);float fx=p.x-X,fy=p.y-Y,fz=p.z-Z;auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};fx=q(fx);fy=q(fy);fz=q(fz);
  auto g=[&](int a,int b,int c){return h01(hsh3(X+a,Y+b,Z+c));};return mixf(mixf(mixf(g(0,0,0),g(1,0,0),fx),mixf(g(0,1,0),g(1,1,0),fx),fy),mixf(mixf(g(0,0,1),g(1,0,1),fx),mixf(g(0,1,1),g(1,1,1),fx),fy),fz)*2-1;}
inline float fbm(V3 p,int o=5,float g=.5f){float a=1,s=0,n=0;for(int i=0;i<o;i++){s+=a*vnoise(p);n+=a;a*=g;p=V3(p.y*2.03f+11.3f,p.z*2.01f-7.1f,p.x*2.02f+3.7f);}return s/n;}
struct Wor{float f1,f2;uint32_t id;};
inline Wor worley(V3 p,float jit=.85f){int X=(int)std::floor(p.x),Y=(int)std::floor(p.y),Z=(int)std::floor(p.z);Wor w{9,9,0};
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hsh3(X+i,Y+j,Z+k);V3 c(X+i+.5f+jit*(h01(h)-.5f),Y+j+.5f+jit*(h01(hsh(h+1))-.5f),Z+k+.5f+jit*(h01(hsh(h+2))-.5f));float d=dot(c-p,c-p);if(d<w.f1){w.f2=w.f1;w.f1=d;w.id=h;}else if(d<w.f2)w.f2=d;}
  w.f1=std::sqrt(w.f1);w.f2=std::sqrt(w.f2);return w;}
struct Rng{uint64_t s;Rng(uint64_t a=1):s(a*0x9E3779B97F4A7C15ull+0x1234567){} uint32_t u(){s=s*6364136223846793005ull+1442695040888963407ull;uint32_t x=uint32_t(((s>>18)^s)>>27),r=uint32_t(s>>59);return(x>>r)|(x<<((32-r)&31));} float f(){return (u()>>8)*(1.f/16777216.f);} float r(float a,float b){return a+(b-a)*f();}};
enum Mat{M_STD=0,M_WATER=1,M_LEAF=2,M_EYE=3,M_DROP=4,M_XRAY=5,M_GLOW=6,M_SILVER=7}; // M_SILVER: shiny silver feathers // last two: see-through x-ray skin, things that shine
struct Mesh{std::vector<V3>p,n,c;std::vector<float>r;std::vector<std::array<uint32_t,3>>f;int mat=M_STD;
  uint32_t v(V3 P,V3 N,V3 C,float R){p.push_back(P);n.push_back(N);c.push_back(C);r.push_back(R);return uint32_t(p.size()-1);} void t(uint32_t a,uint32_t b,uint32_t d){f.push_back({a,b,d});}};
// position, turn and size of an object
struct Xf{V3 x{1,0,0},y{0,1,0},z{0,0,1},t{0,0,0};V3 vec(V3 a)const{return x*a.x+y*a.y+z*a.z;}V3 pt(V3 a)const{return vec(a)+t;}};
inline Xf xf(V3 pos,float s,float yaw){return {rotY(V3(s,0,0),yaw),V3(0,s,0),rotY(V3(0,0,s),yaw),pos};}
