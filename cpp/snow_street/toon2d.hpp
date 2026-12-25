// Small 2D toon drawing kit: colour maths, blur, layers and an inked pen (Cairo). Include after defining HEAD and INK.
#pragma once
#include <cairo/cairo.h>
#include <array>
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <thread>
#include <functional>
using std::vector; using std::max; using std::min;
const int W=1080,H=1920; const float PI=3.14159265f;
// ---------- small maths ----------
struct C{float r,g,b;}; static C hex(int h){return{(h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f};}
static float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} static float mx(float a,float b,float t){return a+(b-a)*t;} static C mx(C a,C b,float t){return{mx(a.r,b.r,t),mx(a.g,b.g,t),mx(a.b,b.b,t)};}
static float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static float hsh(int x,int y=0){unsigned h=x*374761393u+y*668265263u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
static float noi(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mx(mx(hsh(i,j),hsh(i+1,j),u),mx(hsh(i,j+1),hsh(i+1,j+1),u),v);}
static float fbm(float x,float y){float s=0,a=.5f;for(int i=0;i<4;i++){s+=a*noi(x,y);x=x*2.03f+7;y=y*2.03f+3;a*=.5f;}return s/.9375f;}
static void rows(std::function<void(int)> f){int n=max(1u,std::thread::hardware_concurrency());vector<std::thread> t;for(int k=0;k<n;k++)t.emplace_back([=]{for(int y=k;y<H;y+=n)f(y);});for(auto&a:t)a.join();}
// ---------- picture layers (premultiplied float) ----------
struct Img{vector<float> p; Img():p(W*H*4,0.f){} float*at(int x,int y){return&p[(y*W+x)*4];} const float*at(int x,int y)const{return&p[(y*W+x)*4];}};
struct Layer{cairo_surface_t*s;cairo_t*c; Layer(){s=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);c=cairo_create(s);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);} ~Layer(){cairo_destroy(c);cairo_surface_destroy(s);}
  Img img(){cairo_surface_flush(s);Img o;unsigned char*d=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);for(int y=0;y<H;y++)for(int x=0;x<W;x++){auto*q=d+y*st+x*4;float*z=o.at(x,y);z[0]=q[2]/255.f;z[1]=q[1]/255.f;z[2]=q[0]/255.f;z[3]=q[3]/255.f;}return o;}};
static void blur(Img&a,float s){ int r=ceilf(s*3); vector<float>k(2*r+1);float t=0;for(int i=-r;i<=r;i++)t+=k[i+r]=expf(-i*i/(2*s*s));for(auto&v:k)v/=t; Img b;
  rows([&](int y){for(int x=0;x<W;x++){float*o=b.at(x,y);for(int i=-r;i<=r;i++){const float*q=a.at(min(max(x+i,0),W-1),y);for(int c=0;c<4;c++)o[c]+=q[c]*k[i+r];}}});
  rows([&](int y){for(int x=0;x<W;x++){float s4[4]={0,0,0,0};for(int i=-r;i<=r;i++){const float*q=b.at(x,min(max(y+i,0),H-1));for(int c=0;c<4;c++)s4[c]+=q[c]*k[i+r];}for(int c=0;c<4;c++)a.at(x,y)[c]=s4[c];}});}
static void over(Img&d,const Img&s,float al=1){rows([&](int y){for(int x=0;x<W;x++){float*o=d.at(x,y);const float*q=s.at(x,y);float k=1-q[3]*al;for(int c=0;c<4;c++)o[c]=o[c]*k+q[c]*al;}});}
static void lightUp(Img&d,const Img&s,float k=1){rows([&](int y){for(int x=0;x<W;x++){float*o=d.at(x,y);const float*q=s.at(x,y);for(int c=0;c<3;c++)o[c]=1-(1-min(o[c],1.f))*(1-cl(q[c]*k));}});}   // screen
// ---------- pen ----------
typedef cairo_t*T; struct P{float x,y;};
static void col(T c,C a,float al=1){cairo_set_source_rgba(c,a.r,a.g,a.b,al);} static void col(T c,int h,float al=1){col(c,hex(h),al);}
const int BLACK=0x07060c;
static void poly(T c,const vector<P>&v,bool close=false){cairo_new_path(c);cairo_move_to(c,v[0].x,v[0].y);for(size_t i=1;i<v.size();i++)cairo_line_to(c,v[i].x,v[i].y);if(close)cairo_close_path(c);}
static void smooth(T c,const vector<P>&v,bool close=false){ int n=v.size();cairo_new_path(c);cairo_move_to(c,v[0].x,v[0].y);auto g=[&](int i){return close?v[(i+n)%n]:v[min(max(i,0),n-1)];};
  for(int i=0;i<(close?n:n-1);i++){P a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);cairo_curve_to(c,b.x+(d.x-a.x)/6,b.y+(d.y-a.y)/6,d.x-(e.x-b.x)/6,d.y-(e.y-b.y)/6,d.x,d.y);}if(close)cairo_close_path(c);}
static void line(T c,int h,float w,float al=1){col(c,h,al);cairo_set_line_width(c,w);cairo_stroke(c);}
static void inked(T c,C f,float ink=INK){col(c,f);cairo_fill_preserve(c);col(c,BLACK);cairo_set_line_width(c,ink);cairo_stroke(c);} static void inked(T c,int f,float ink=INK){inked(c,hex(f),ink);}
static void circ(T c,float x,float y,float r){cairo_new_path(c);cairo_arc(c,x,y,r,0,2*PI);}
static void ell(T c,float x,float y,float a,float b,float rot=0){cairo_new_path(c);cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,rot);cairo_scale(c,a,b);cairo_arc(c,0,0,1,0,2*PI);cairo_restore(c);}
static void rect(T c,float x,float y,float w,float h,float r=0){cairo_new_path(c);if(r<=0){cairo_rectangle(c,x,y,w,h);return;}cairo_arc(c,x+w-r,y+r,r,-PI/2,0);cairo_arc(c,x+w-r,y+h-r,r,0,PI/2);cairo_arc(c,x+r,y+h-r,r,PI/2,PI);cairo_arc(c,x+r,y+r,r,PI,1.5f*PI);cairo_close_path(c);}
static void limb(T c,const vector<P>&v,float w,C f,float ink=INK){poly(c,v);col(c,BLACK);cairo_set_line_width(c,w);cairo_stroke_preserve(c);col(c,f);cairo_set_line_width(c,w-2*ink);cairo_stroke(c);}
static void vgrad(T c,float y0,float y1,vector<std::pair<float,int>> s,float al=1){auto*p=cairo_pattern_create_linear(0,y0,0,y1);for(auto&a:s){C k=hex(a.second);cairo_pattern_add_color_stop_rgba(p,a.first,k.r,k.g,k.b,al);}cairo_set_source(c,p);cairo_pattern_destroy(p);}
static void rgrad(T c,float x,float y,float r,int h,float a){C k=hex(h);auto*p=cairo_pattern_create_radial(x,y,0,x,y,r);for(int i=0;i<=8;i++){float t=i/8.f;cairo_pattern_add_color_stop_rgba(p,t,k.r,k.g,k.b,a*powf(1-t,2.2f));}cairo_set_source(c,p);cairo_pattern_destroy(p);circ(c,x,y,r);cairo_fill(c);}
