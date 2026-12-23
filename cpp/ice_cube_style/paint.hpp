// Small soft-brush painter: anti-aliased shapes from cairo, everything else (blur, soft shading, soft brown edges, grain) done here.
// All coordinates and sizes are in 360x640 units, the same units as reference/ice_cube_shorts/style.md.
#pragma once
#include <cairo/cairo.h>
#include <ft2build.h>
#include FT_FREETYPE_H
#include FT_OUTLINE_H
#include FT_MULTIPLE_MASTERS_H
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <functional>
#include <random>
#include <string>
#include <vector>
using std::max; using std::min; using std::vector;
struct P { float x, y; }; struct C { float r, g, b; };
inline C hex(int h){return{(h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f};}
inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}
inline float mixf(float a,float b,float t){return a+(b-a)*t;}
inline C mix(C a,C b,float t){return{mixf(a.r,b.r,t),mixf(a.g,b.g,t),mixf(a.b,b.b,t)};}
inline C mul(C a,float k){return{a.r*k,a.g*k,a.b*k};}
inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
inline float hash(int x,int y){unsigned h=x*374761393u+y*668265263u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
inline float noise(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mixf(mixf(hash(i,j),hash(i+1,j),u),mixf(hash(i,j+1),hash(i+1,j+1),u),v);}
inline float fbm(float x,float y){float s=0,a=.5f;for(int i=0;i<4;i++){s+=a*noise(x,y);x=x*2.03f+7;y=y*2.03f+3;a*=.5f;}return s/.9375f;}
float S=3,OX=0,OY=0,LZ=1; int W=1080,H=1920; vector<C> img; std::mt19937 rng(7);
// camera: world point (x,y) lands in the middle of the picture, zoom times bigger. screen() goes back to plain picture units
float S0=3; inline void camera(float x,float y,float zoom){S=S0*zoom;OX=x*S-W/2.f;OY=y*S-H/2.f;LZ=powf(zoom,.72f);} inline void screen(){S=S0;OX=OY=0;LZ=1;}
inline float rnd(float a=0,float b=1){return a+(b-a)*(rng()&0xffffff)/16777215.f;}
struct Mask { int x0=0,y0=0,x1=0,y1=0; vector<float> v; float at(int x,int y)const{return x<x0||y<y0||x>=x1||y>=y1?0:v[size_t(y-y0)*(x1-x0)+x-x0];} };
using Draw=std::function<void(cairo_t*)>; using Paint=std::function<C(float,float)>;
struct Turn{float cx=0,cy=0,a=0,dx=0;P at(float x,float y)const{float c=cosf(a),s=sinf(a);x+=dx-cx;y-=cy;return{cx+c*x-s*y,cy+s*x+c*y};}void set(cairo_t*k)const{cairo_translate(k,cx,cy);cairo_rotate(k,a);cairo_translate(k,dx-cx,-cy);}} turn;
bool PLACED=false; cairo_matrix_t PLACE;                 // optional move/turn/scale for a whole group of shapes
// In _(x,y,s,r,m): everything drawn while it lives is flipped (m=-1), scaled, turned and moved to (x,y). They nest.
struct In{cairo_matrix_t old;bool was;In(float x,float y,float s=1,float r=0,int m=1):old(PLACE),was(PLACED){cairo_matrix_t n;cairo_matrix_init_translate(&n,x,y);cairo_matrix_rotate(&n,r);cairo_matrix_scale(&n,s*m,s);if(was)cairo_matrix_multiply(&PLACE,&n,&old);else PLACE=n;PLACED=true;}~In(){PLACE=old;PLACED=was;}};
inline Mask shape(const Draw&d){                      // coverage of whatever d draws
  static cairo_surface_t*s=nullptr;static cairo_t*c=nullptr;static int sw=0,sh=0;if(sw!=W||sh!=H){if(s){cairo_destroy(c);cairo_surface_destroy(s);}s=cairo_image_surface_create(CAIRO_FORMAT_A8,W,H);c=cairo_create(s);sw=W;sh=H;}
  cairo_save(c);cairo_set_operator(c,CAIRO_OPERATOR_CLEAR);cairo_paint(c);cairo_restore(c);
  cairo_save(c);cairo_translate(c,-OX,-OY);cairo_scale(c,S,S);turn.set(c);if(PLACED)cairo_transform(c,&PLACE);cairo_new_path(c);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);d(c);cairo_restore(c);cairo_surface_flush(s);
  auto*p=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);Mask m;m.x0=W;m.y0=H;
  for(int y=0;y<H;y++){auto*q=p+y*st;int a=0,b=W;while(a+8<=W&&!*(unsigned long long*)(q+a))a+=8;while(a<W&&!q[a])a++;if(a==W)continue;while(!q[b-1])b--;m.x0=min(m.x0,a);m.x1=max(m.x1,b);m.y0=min(m.y0,y);m.y1=y+1;}
  if(m.x1<=m.x0){m.x0=m.y0=m.x1=m.y1=0;return m;}
  m.v.resize(size_t(m.x1-m.x0)*(m.y1-m.y0));for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++)m.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0]=p[y*st+x]/255.f;
  return m;
}
inline Mask blur(const Mask&a,float sig){              // gaussian (3 box passes); sig in 360 units
  sig*=S;int r=max(1,int(roundf(sig*.94f))),pad=3*r+1;Mask b;b.x0=a.x0-pad;b.y0=a.y0-pad;b.x1=a.x1+pad;b.y1=a.y1+pad;int w=b.x1-b.x0,h=b.y1-b.y0;b.v.assign(size_t(w)*h,0);
  for(int y=a.y0;y<a.y1;y++)memcpy(&b.v[size_t(y-b.y0)*w+a.x0-b.x0],&a.v[size_t(y-a.y0)*(a.x1-a.x0)],sizeof(float)*(a.x1-a.x0));
  vector<float> t(max(w,h));float k=1.f/(2*r+1);
  for(int n=0;n<3;n++){
    for(int y=0;y<h;y++){float*q=&b.v[size_t(y)*w],s=0;for(int i=0;i<=r&&i<w;i++)s+=q[i];for(int x=0;x<w;x++){t[x]=s*k;if(x+r+1<w)s+=q[x+r+1];if(x-r>=0)s-=q[x-r];}memcpy(q,t.data(),w*4);}
    vector<float> s(w,0),o(b.v.size());for(int i=0;i<=r&&i<h;i++)for(int x=0;x<w;x++)s[x]+=b.v[size_t(i)*w+x];
    for(int y=0;y<h;y++){for(int x=0;x<w;x++)o[size_t(y)*w+x]=s[x]*k;if(y+r+1<h)for(int x=0;x<w;x++)s[x]+=b.v[size_t(y+r+1)*w+x];if(y-r>=0)for(int x=0;x<w;x++)s[x]-=b.v[size_t(y-r)*w+x];}
    b.v.swap(o);
  } return b;
}
inline void put(const Mask&m,const Paint&col,float a=1,const Mask*clip=nullptr,float ox=0,float oy=0){
  int dx=roundf(ox*S),dy=roundf(oy*S);
  for(int y=max(0,m.y0+dy);y<min(H,m.y1+dy);y++)for(int x=max(0,m.x0+dx);x<min(W,m.x1+dx);x++){float k=m.at(x-dx,y-dy)*a;if(clip&&k>0)k*=clip->at(x,y);if(k>.002f){C&d=img[size_t(y)*W+x];d=mix(d,col((x+OX)/S,(y+OY)/S),min(1.f,k));}}
}
inline void put(const Mask&m,C c,float a=1,const Mask*clip=nullptr,float ox=0,float oy=0){put(m,[c](float,float){return c;},a,clip,ox,oy);}
inline void glow(const Mask&m,C c,float a){for(int y=max(0,m.y0);y<min(H,m.y1);y++)for(int x=max(0,m.x0);x<min(W,m.x1);x++){float k=m.at(x,y)*a;C&d=img[size_t(y)*W+x];d={1-(1-d.r)*(1-cl(k*c.r)),1-(1-d.g)*(1-cl(k*c.g)),1-(1-d.b)*(1-cl(k*c.b))};}}
// shade that hugs the side of a shape facing away from (dx,dy)
inline void inner(const Mask&m,float dx,float dy,float sig,C c,float a){Mask b=blur(m,sig);int ix=roundf(dx*S),iy=roundf(dy*S);for(int y=max(0,m.y0);y<min(H,m.y1);y++)for(int x=max(0,m.x0);x<min(W,m.x1);x++){float k=m.at(x,y)*cl((1-b.at(x-ix,y-iy))*1.25f)*a;if(k>.002f){C&d=img[size_t(y)*W+x];d=mix(d,c,k);}}}
// soft edge line. style.md section 4: median 2.2 px at 360, brown, never black. fade = optional weight
inline void edge(const Mask&m,C c,float a=.75f,float width=2.2f,const std::function<float(float,float)>&fade=nullptr){Mask b=blur(m,width/2.1f/LZ);for(int y=max(0,b.y0);y<min(H,b.y1);y++)for(int x=max(0,b.x0);x<min(W,b.x1);x++){float q=b.at(x,y),k=4*q*(1-q);k=k*k*(1.6f-.6f*k)*a;if(fade&&k>.002f)k*=fade((x+OX)/S,(y+OY)/S);if(k>.002f){C&d=img[size_t(y)*W+x];d=mix(d,c,k);}}}
// ---- curves ----
inline vector<P> curve(const vector<P>&p,bool closed=false,int n=14){vector<P> o;int N=p.size();auto g=[&](int i){return closed?p[(i%N+N)%N]:p[min(max(i,0),N-1)];};for(int i=0;i<(closed?N:N-1);i++){P a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(int k=0;k<n;k++){float t=k/(float)n,t2=t*t,t3=t2*t;auto f=[&](float A,float B,float C_,float D){return .5f*(2*B+(C_-A)*t+(2*A-5*B+4*C_-D)*t2+(3*B-A-3*C_+D)*t3);};o.push_back({f(a.x,b.x,c.x,d.x),f(a.y,b.y,c.y,d.y)});}}if(!closed)o.push_back(p.back());return o;}
inline void trace(cairo_t*c,const vector<P>&q){for(size_t i=0;i<q.size();i++)i?cairo_line_to(c,q[i].x,q[i].y):cairo_move_to(c,q[i].x,q[i].y);}
inline Mask blob(const vector<P>&p){auto q=curve(p,true);return shape([&](cairo_t*c){trace(c,q);cairo_close_path(c);cairo_fill(c);});}
inline Mask poly(const vector<P>&p){return shape([&](cairo_t*c){trace(c,p);cairo_close_path(c);cairo_fill(c);});}
inline Mask line(const vector<P>&p,float w){auto q=curve(p);return shape([&](cairo_t*c){trace(c,q);cairo_set_line_width(c,w);cairo_stroke(c);});}
inline Mask taper(const vector<P>&p,float w,float e=.15f){auto q=curve(p);return shape([&](cairo_t*c){int n=q.size();for(int i=0;i+1<n;i++){float t=i/(float)(n-1);cairo_set_line_width(c,w*(e+(1-e)*powf(sinf(3.1416f*cl(t,.02f,.98f)),.7f)));cairo_move_to(c,q[i].x,q[i].y);cairo_line_to(c,q[i+1].x,q[i+1].y);cairo_stroke(c);}});}
inline Mask ell(float x,float y,float rx,float ry,float rot=0){return shape([&](cairo_t*c){cairo_translate(c,x,y);cairo_rotate(c,rot);cairo_scale(c,rx,ry);cairo_arc(c,0,0,1,0,6.2832);cairo_fill(c);});}
inline Mask rrect(float x,float y,float w,float h,float r){return shape([&](cairo_t*c){cairo_arc(c,x+w-r,y+r,r,-1.5708,0);cairo_arc(c,x+w-r,y+h-r,r,0,1.5708);cairo_arc(c,x+r,y+h-r,r,1.5708,3.1416);cairo_arc(c,x+r,y+r,r,3.1416,4.7124);cairo_fill(c);});}
struct K{float x,y,r;};
inline Mask tube(const vector<K>&k){vector<P> a,b;for(auto&q:k){a.push_back({q.x,q.y});b.push_back({q.r,0});}auto p=curve(a,false,40),r=curve(b,false,40);return shape([&](cairo_t*c){for(size_t i=0;i<p.size();i++){cairo_new_sub_path(c);cairo_arc(c,p[i].x,p[i].y,r[i].x,0,6.2832);}cairo_fill(c);});}
inline Mask both(const Mask&a,const Mask&b){Mask m=a;for(int y=a.y0;y<a.y1;y++)for(int x=a.x0;x<a.x1;x++)m.v[size_t(y-a.y0)*(a.x1-a.x0)+x-a.x0]*=b.at(x,y);return m;}
// many thin strokes of different colours, kept inside clip
struct Hair{vector<P> p;float w;C c;float a;};
inline void strands(const vector<Hair>&h,const Mask*clip,float soft=0){
  cairo_surface_t*s=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);cairo_t*c=cairo_create(s);cairo_translate(c,-OX,-OY);cairo_scale(c,S,S);turn.set(c);if(PLACED)cairo_transform(c,&PLACE);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);
  for(auto&k:h){auto q=curve(k.p,false,8);int n=q.size();cairo_set_source_rgba(c,k.c.r,k.c.g,k.c.b,k.a);for(int j=0;j<3;j++){int a=n*j/3,b=min(n-1,n*(j+1)/3);cairo_set_line_width(c,k.w*(j==1?1:.6f));cairo_move_to(c,q[a].x,q[a].y);for(int i=a+1;i<=b;i++)cairo_line_to(c,q[i].x,q[i].y);cairo_stroke(c);}}
  cairo_surface_flush(s);auto*p=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);
  if(soft>0){int x0=W,y0=H,x1=0,y1=0;for(int y=0;y<H;y++){auto*q=(unsigned*)(p+y*st);for(int x=0;x<W;x++)if(q[x]){x0=min(x0,x);x1=max(x1,x+1);y0=min(y0,y);y1=max(y1,y+1);}}
    if(x1>x0){Mask m[4];for(int k=0;k<4;k++){Mask&a=m[k];a.x0=x0;a.x1=x1;a.y0=y0;a.y1=y1;a.v.resize(size_t(x1-x0)*(y1-y0));for(int y=y0;y<y1;y++)for(int x=x0;x<x1;x++)a.v[size_t(y-y0)*(x1-x0)+x-x0]=(((unsigned*)(p+y*st))[x]>>(k*8)&255)/255.f;a=blur(a,soft);}
      for(int y=max(0,m[3].y0);y<min(H,m[3].y1);y++)for(int x=max(0,m[3].x0);x<min(W,m[3].x1);x++){float k=clip?clip->at(x,y):1,a=m[3].at(x,y)*k;if(a<=.002f)continue;C&d=img[size_t(y)*W+x];d={d.r*(1-a)+m[2].at(x,y)*k,d.g*(1-a)+m[1].at(x,y)*k,d.b*(1-a)+m[0].at(x,y)*k};}}}
  else for(int y=0;y<H;y++){auto*q=(unsigned*)(p+y*st);for(int x=0;x<W;x++)if(q[x]){float k=clip?clip->at(x,y):1;if(k<=0)continue;float a=(q[x]>>24)/255.f*k;C&d=img[size_t(y)*W+x];d={d.r*(1-a)+(q[x]>>16&255)/255.f*k,d.g*(1-a)+(q[x]>>8&255)/255.f*k,d.b*(1-a)+(q[x]&255)/255.f*k};}}
  cairo_destroy(c);cairo_surface_destroy(s);
}
inline void blurImage(float sig){for(int ch=0;ch<3;ch++){Mask m;m.x1=W;m.y1=H;m.v.resize(size_t(W)*H);Mask one=m;for(size_t i=0;i<img.size();i++){m.v[i]=(&img[i].r)[ch];one.v[i]=1;}m=blur(m,sig);one=blur(one,sig);for(int y=0;y<H;y++)for(int x=0;x<W;x++)(&img[size_t(y)*W+x].r)[ch]=m.at(x,y)/one.at(x,y);}}
// ---- text (Figtree outlines at any weight) ----
struct Font{FT_Library l;FT_Face f;Font(const char*p){if(FT_Init_FreeType(&l)||FT_New_Face(l,p,0,&f)){fprintf(stderr,"font %s not found\n",p);exit(1);}}
  void weight(int w){FT_Fixed c[1]={w<<16};FT_Set_Var_Design_Coordinates(f,1,c);}
  float width(const std::string&t,float size,int w){weight(w);float x=0;for(char ch:t){FT_Load_Char(f,ch,FT_LOAD_NO_SCALE);x+=f->glyph->metrics.horiAdvance;}return x*size/f->units_per_EM;}
  void draw(cairo_t*c,const std::string&t,float x,float y,float size,int w){weight(w);float k=size/f->units_per_EM;struct U{cairo_t*c;float x,y,k;P l;}u{c,x,y,k,{}};
    FT_Outline_Funcs fn{};fn.move_to=[](const FT_Vector*a,void*v){U&u=*(U*)v;cairo_close_path(u.c);u.l={u.x+a->x*u.k,u.y-a->y*u.k};cairo_move_to(u.c,u.l.x,u.l.y);return 0;};
    fn.line_to=[](const FT_Vector*a,void*v){U&u=*(U*)v;u.l={u.x+a->x*u.k,u.y-a->y*u.k};cairo_line_to(u.c,u.l.x,u.l.y);return 0;};
    fn.conic_to=[](const FT_Vector*a,const FT_Vector*b,void*v){U&u=*(U*)v;P q{u.x+a->x*u.k,u.y-a->y*u.k},e{u.x+b->x*u.k,u.y-b->y*u.k};cairo_curve_to(u.c,u.l.x+(q.x-u.l.x)*2/3,u.l.y+(q.y-u.l.y)*2/3,e.x+(q.x-e.x)*2/3,e.y+(q.y-e.y)*2/3,e.x,e.y);u.l=e;return 0;};
    fn.cubic_to=[](const FT_Vector*a,const FT_Vector*b,const FT_Vector*d,void*v){U&u=*(U*)v;u.l={u.x+d->x*u.k,u.y-d->y*u.k};cairo_curve_to(u.c,u.x+a->x*u.k,u.y-a->y*u.k,u.x+b->x*u.k,u.y-b->y*u.k,u.l.x,u.l.y);return 0;};
    for(char ch:t){FT_Load_Char(f,ch,FT_LOAD_NO_SCALE);FT_Outline_Decompose(&f->glyph->outline,&fn,&u);cairo_close_path(c);u.x+=f->glyph->metrics.horiAdvance*k;}cairo_fill(c);}
};

// faint mirror image of obj on a glossy table; y0 = where the object touches the table
bool MIRROR=true;
inline void reflect(const Mask&obj,float y0,float a,float len,const Mask&on){if(!MIRROR)return;int Y=y0*S-OY;vector<C> src=img;for(int y=Y-int(3*S);y<min(H,Y+int(len*S));y++)for(int x=max(3,obj.x0);x<min(W-3,obj.x1);x++){if(obj.at(x,y)>.5f)continue;int m=2*Y-y;C c{0,0,0};float w=0;for(int j=-4;j<=4;j+=2)for(int i=-3;i<=3;i+=3){int yy=m+j*int(S)/2;if(yy<0||yy>=H)continue;float k=obj.at(x+i,yy);C q=src[size_t(yy)*W+x+i];c={c.r+q.r*k,c.g+q.g*k,c.b+q.b*k};w+=k;}if(w<=0)continue;c=mul(c,1/w);float k=a*w/15*(1-ss(0,len,(y-Y)/S))*on.at(x,y);C&d=img[size_t(y)*W+x];d=mix(d,c,cl(k));}}
