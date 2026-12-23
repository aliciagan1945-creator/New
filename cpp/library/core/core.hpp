// Shared base for the whole library: style numbers, maths, shapes, and the Item type every character and object is built on.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <thread>
#include <atomic>
#include <functional>
#include <memory>
#include <string>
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
inline float noise(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mixf(mixf(hash(i,j),hash(i+1,j),u),mixf(hash(i,j+1),hash(i+1,j+1),u),v);}
inline float fbm(float x,float y){float s=0,a=.5f;for(int i=0;i<4;i++){s+=a*noise(x,y);x=x*2.03f+7;y=y*2.03f+3;a*=.5f;}return s/.9375f;}
inline V bend(V s,V&w,float a,float b,V hint){ V d=w-s; float l=len(d); if(l<1e-4f){d={0,-1,0};l=1e-4f;} V n=d*(1/l); l=clampf(l,.08f,(a+b)*.998f); w=s+n*l; float x=(a*a-b*b+l*l)/(2*l),h=sqrtf(max(0.f,a*a-x*x)); return s+n*x+norm(hint-n*dot(hint,n))*h; }   // elbow or knee; pulls w into reach
inline float cyl(V p,V a,V b,float r,float*t=nullptr){ V ba=b-a,pa=p-a; float bb=dot(ba,ba),k=dot(pa,ba)/bb; if(t)*t=k; float l=sqrtf(bb),x=len(pa-ba*k)-r,y=(fabsf(k-.5f)-.5f)*l; return min(max(x,y),0.f)+hypotf(max(x,0.f),max(y,0.f)); }   // log with flat ends
// ---------- distance shapes ----------
inline float sph(V p,V c,float r){return len(p-c)-r;}
inline float ell(V p,V c,V r){p=p-c;V a{p.x/r.x,p.y/r.y,p.z/r.z},b{a.x/r.x,a.y/r.y,a.z/r.z};float k=len(a),m=len(b);return m<1e-6f?-min(r.x,min(r.y,r.z)):k*(k-1)/m;}
inline float cap(V p,V a,V b,float r1,float r2,float*t=nullptr){V d=b-a,q=p-a;float h=clampf(dot(q,d)/dot(d,d));if(t)*t=h;return len(q-d*h)-mixf(r1,r2,h);}
inline float box(V p,V c,V b,float r){p=p-c;V q{fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r};V m{max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)};return len(m)+min(max(q.x,max(q.y,q.z)),0.f)-r;}
struct Hit { float d=1e9f; int id=0; float u=0; };
inline void add(Hit&h,float d,int id,float u=0){if(d<h.d){h.d=d;h.id=id;h.u=u;}}
struct K{V c;float r;};
// How one point of a surface is painted and inked.
struct Mat { V c, sh; bool ink=true; bool fine=false; bool lilac=false; bool flat=false; bool ground=false; float jump=-1; float cover=1; bool glow=false; int line=0; };
//           colour, shadow tint; ink = gets outlines; fine = thinner lines between fine parts; lilac = soft lilac ink;
//           flat = no cast shadow (faces); ground = no line where things stand on it; jump = depth step that draws a line (-1 = default); cover = see-through amount; glow = shines by itself (fire); line = own outline colour as 0xRRGGBB
struct Frame { V c; float r; bool near; };       // preview framing: centre, half size, close-up quality
// One character or object. Coordinates inside shape() and paint() are its own; place it with at().
struct Item {
  V pos; float yaw=0, roll=0, scale=1, cy=1, sy=0, cz=1, sz=0, cx=1, sx=0;
  virtual ~Item(){}
  virtual void shape(Hit&h,V q) const = 0;        // distance to each part, with a part number (0-999)
  virtual Mat paint(const Hit&h,V q) const = 0;   // colour of that part
  virtual Frame frame() const = 0;
  virtual Frame ball() const { Frame f=frame(); f.r*=1.5f; return f; }      // a ball that holds the whole item (own coordinates); r < 0 = endless
  void at(V p,float y=0,float r=0,float s=1,float pitch=0){pos=p;yaw=y;roll=r;scale=s;cy=cosf(y);sy=sinf(y);cz=cosf(r);sz=sinf(r);cx=cosf(pitch);sx=sinf(pitch);}
  V world(V q) const { q=q*scale; q={cz*q.x+sz*q.y,-sz*q.x+cz*q.y,q.z}; if(sx!=0) q={q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z}; q={cy*q.x-sy*q.z,q.y,sy*q.x+cy*q.z}; return q+pos; }
  V local(V p) const { p=p-pos; p={cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z}; if(sx!=0) p={p.x,cx*p.y+sx*p.z,-sx*p.y+cx*p.z}; p={cz*p.x-sz*p.y,sz*p.x+cz*p.y,p.z}; return p*(1/scale); }
};
const V CLOTH_SH{.56f,.53f,.63f}, BG_SH{.72f,.70f,.80f};      // shadow tints: near things, far things
