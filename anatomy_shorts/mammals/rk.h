// Fast C++ renderer for the anatomy shorts: visibility buffer, two shadow maps, AO, GGX, fog, focus blur, bloom.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <array>
#include <string>
#include <algorithm>
#include <functional>
#include <thread>
#include <atomic>
#include <memory>
#include <mutex>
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
inline float ns(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mx(mx(hs(i,j),hs(i+1,j),u),mx(hs(i,j+1),hs(i+1,j+1),u),v);}
inline float fb(float x,float y,int o=4){float s=0,a=.5f,n=0;for(int i=0;i<o;i++){s+=a*ns(x,y);n+=a;x=x*2.03f+17.3f;y=y*2.03f+9.1f;a*=.5f;}return s/n;}
struct Rng{uint32_t s;Rng(uint32_t a=1):s(a*2654435761u+77){f();f();}float f(){s^=s<<13;s^=s>>17;s^=s<<5;return(s>>8)/16777216.f;}float r(float a,float b){return a+(b-a)*f();}};
// ---- easing
inline float eo(float t){t=cl(t);return 1-powf(1-t,3);} inline float eio(float t){t=cl(t);return t*t*t*(t*(6*t-15)+10);} inline float back(float t){t=cl(t);float c=1.9f;return 1+(c+1)*powf(t-1,3)+c*powf(t-1,2);}
inline float seg(float t,float a,float b){return cl((t-a)/(b-a));} inline float pulse(float t,float a,float b){return sinf(3.14159f*seg(t,a,b));}
// ---- 3x4 transform
struct M{V a,b,c,t;M():a(1,0,0),b(0,1,0),c(0,0,1),t(0){}V d(V v)const{return a*v.x+b*v.y+c*v.z;}V p(V v)const{return d(v)+t;}};
inline M operator*(const M&m,const M&n){M r;r.a=m.d(n.a);r.b=m.d(n.b);r.c=m.d(n.c);r.t=m.p(n.t);return r;}
inline M T(V t){M m;m.t=t;return m;} inline M S(V s){M m;m.a=m.a*s.x;m.b=m.b*s.y;m.c=m.c*s.z;return m;}
inline M R(V ax,float an){ax=nrm(ax);float c=cosf(an),s=sinf(an),k=1-c;M m;m.a={c+ax.x*ax.x*k,ax.y*ax.x*k+ax.z*s,ax.z*ax.x*k-ax.y*s};m.b={ax.x*ax.y*k-ax.z*s,c+ax.y*ax.y*k,ax.z*ax.y*k+ax.x*s};m.c={ax.x*ax.z*k+ax.y*s,ax.y*ax.z*k-ax.x*s,c+ax.z*ax.z*k};return m;}
inline M about(V p,const M&r){return T(p)*r*T(p*-1);}
// ---- mesh
enum{MUSCLE,BONE,SKIN,FEATHER,BEAK,EYE,GROUND,LEAF,BARK,ROCK,FLAT,EMIT,FLESH,FUR,METAL,WOOD};
struct Vt{V p,n,c;float u=0,v=0;V tg=V(1,0,0);float rev=0;uint8_t b0=0,b1=0;float w=0;};
struct Tr{int a,b,c;uint8_t m;};
struct Mesh{vector<Vt>v;vector<Tr>t;
  int add(V p,V c,V n=V(0),float u=0,float w=0,float rev=0){Vt q;q.p=p;q.c=c;q.n=n;q.u=u;q.v=w;q.rev=rev;v.push_back(q);return v.size()-1;}
  void tri(int a,int b,int c,int m){t.push_back({a,b,c,(uint8_t)m});}
  void smooth(size_t v0,size_t t0){for(size_t i=v0;i<v.size();i++)v[i].n=V(0);for(size_t i=t0;i<t.size();i++){auto&q=t[i];V n=cross(v[q.b].p-v[q.a].p,v[q.c].p-v[q.a].p);v[q.a].n=v[q.a].n+n;v[q.b].n=v[q.b].n+n;v[q.c].n=v[q.c].n+n;}for(size_t i=v0;i<v.size();i++)v[i].n=nrm(v[i].n);}
  template<class F>void grid(int nu,int nv,int m,bool wrap,F f){size_t v0=v.size(),t0=t.size();for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++)v.push_back(f(i/(float)nu,j/(float)nv));for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){int a=v0+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;tri(a,b,d,m);tri(a,d,c,m);}smooth(v0,t0);if(wrap)for(int j=0;j<=nv;j++){V&a=v[v0+j*(nu+1)].n,&b=v[v0+j*(nu+1)+nu].n;a=b=nrm(a+b);}}
  void put(const Mesh&o,const M&x,V tint=V(1)){int k=v.size();for(auto q:o.v){q.p=x.p(q.p);q.n=nrm(x.d(q.n));q.tg=nrm(x.d(q.tg));q.c=q.c*tint;v.push_back(q);}for(auto q:o.t){q.a+=k;q.b+=k;q.c+=k;t.push_back(q);}}
};
inline Vt mk(V p,V c,float u=0,float v=0,float rev=0,V tg=V(1,0,0)){Vt q;q.p=p;q.c=c;q.u=u;q.v=v;q.rev=rev;q.tg=tg;return q;}
inline V cat(const vector<V>&P,float t){int n=P.size()-1;float s=cl(t)*n;int i=min((int)s,n-1);s-=i;V a=i?P[i-1]:P[0]*2-P[1],b=P[i],c=P[i+1],d=i+2<=n?P[i+2]:P[n]*2-P[n-1];return(b*2+(c-a)*s+(a*2-b*5+c*4-d)*(s*s)+(b*3-a-c*3+d)*(s*s*s))*.5f;}
template<class A,class B>void tube(Mesh&m,const vector<V>&P,A r,B col,int mat,int nv=24,int nu=12,float bump=0,float zs=1,float rev0=0,float rev1=0){vector<V>N(nv+1),Bn(nv+1),C(nv+1),Tn(nv+1);V up(0,0,1);for(int j=0;j<=nv;j++){float t=j/(float)nv;C[j]=cat(P,t);V Tt=nrm(cat(P,min(1.f,t+.01f))-cat(P,max(0.f,t-.01f)));V b=cross(Tt,up);if(len(b)<.08f)b=cross(Tt,V(0,1,.1f));b=nrm(b);if(j&&dot(b,N[j-1])<0)b=b*-1;N[j]=b;Bn[j]=nrm(cross(Tt,b));Tn[j]=Tt;}
  m.grid(nu,nv,mat,true,[&](float u,float t){int j=lroundf(t*nv);float a=u*6.2831853f,q=r(t)*(bump?1+bump*(fb(cosf(a)*2+t*3+P[0].x*9,sinf(a)*2+t*14,3)-.5f)*2:1);return mk(C[j]+N[j]*(cosf(a)*q)+Bn[j]*(sinf(a)*q*zs),col(u,t),u*8,t,mx(rev0,rev1,t),Bn[j]);});}
inline void ball(Mesh&m,V c,V r,V col,int mat,int n=20,float bump=0,float rev=0){m.grid(n,n/2,mat,true,[&](float u,float v){float a=u*6.2831853f,b=(v-.5f)*3.14159265f;V d(cosf(a)*cosf(b),sinf(b),sinf(a)*cosf(b));float k=bump?1+bump*(fb(d.x*2.5f+c.x*31+5,d.y*2.5f+d.z*2+c.z*17,4)-.5f)*2:1;return mk(c+d*r*k,bump?col*(1-.25f*bump+.5f*bump*fb(d.x*6+9,d.y*6+d.z*5)):col,u*8,v,rev);});}
inline void box(Mesh&m,V c,V h,V col,int mat){for(int ax=0;ax<3;ax++)for(int s=-1;s<=1;s+=2){V n(0);n[ax]=s;V a(0),b(0);a[(ax+1)%3]=1;b[(ax+2)%3]=1;int k[4];for(int i=0;i<4;i++){float x=(i==1||i==2)?1:-1,y=i>1?1:-1;k[i]=m.add(c+(n+a*x+b*y)*h,col,n,x,y);m.v[k[i]].tg=a;}m.tri(k[0],k[1],k[2],mat);m.tri(k[0],k[2],k[3],mat);}}
inline V flat(float,float){return V(1);}
// ---- a thing on stage
struct Inst{const Mesh*m=nullptr;M x;const vector<M>*bones=nullptr;float r0=-1e9f,r1=1e9f,glow=0;V gc=V(1.0f,.86f,.62f);V tint=V(1);V add=V(0);bool shadow=true;V cutc=V(0);float cutr=0;float dis=0;V heat=V(0);float heatk=0;int b0=0,b1=99;};
struct Cam{V p=V(0,0,-5),at=V(0),up=V(0,1,0);float fov=26,focus=5,ap=0;};
struct Sky{V top=hex(0x7f96b8),mid=hex(0xa6afbc),hor=hex(0xb9bbbc);float cloud=.6f;V sunc=V(0);float disc=0,rays=0,stars=0;};
struct Cap{string s;string hi;float age=9;};
struct Lab{string a,b;float age=9;float x=.27f,y=.21f;bool on=false;};
struct Ring{V p;float r,w,a;V c;};
struct Frame{vector<Inst>I;Cam cam;Sky sky;V sun=nrm(V(.45f,.95f,-.62f)),sunc=V(1.0f,.93f,.84f)*2.1f,amb=V(.80f,.92f,1.12f)*.34f,gnd=V(.40f,.28f,.18f)*.34f,fogc=hex(0xbdbab8);float fog=0,fog0=8;V sc=V(0);float sr=2.2f;V rim=V(0);float vig=.10f,expo=1,sat=1,bloom=.10f;V pl=V(0),plc=V(0);float plr=1;Cap cap;Lab lab;vector<Ring>rings;float fade=0,flash=0;V flashc=V(1);float shaft=0;};
struct Font{stbtt_fontinfo f;vector<unsigned char>d;bool load(const char*p){FILE*q=fopen(p,"rb");if(!q)return false;d.resize(1<<21);d.resize(fread(d.data(),1,d.size(),q));fclose(q);return stbtt_InitFont(&f,d.data(),0);}};
struct Rend{int W,H,OW,OH;vector<float>z,sz[2];vector<uint32_t>id;vector<V>col;vector<float>ao,ao2;static const int SM=2048;
  struct WV{V p,n,c,tg;float u,v,rev,sx,sy,iw;};struct WT{int a,b,c;uint16_t in;uint8_t m;};vector<WV>wv;vector<WT>wt;Font*font;
  Rend(int w,int h,int ow,int oh,Font*f):W(w),H(h),OW(ow),OH(oh),font(f){z.resize(W*H);id.resize(W*H);col.resize(W*H);for(auto&s:sz)s.resize(SM*SM);}
  V F_,R_,U_;float K;V sF,sR,sU;float sS[2];V sC[2];
  // raster one triangle, D(x,y,w0,w1,w2)
  template<class Fn>static inline void ras(float ax,float ay,float bx,float by,float cx,float cy,int W,int H,Fn fn){float ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(fabsf(ar)<1e-12f)return;int x0=max(0,(int)ceilf(min(ax,min(bx,cx))-.5f)),x1=min(W-1,(int)floorf(max(ax,max(bx,cx))-.5f)),y0=max(0,(int)ceilf(min(ay,min(by,cy))-.5f)),y1=min(H-1,(int)floorf(max(ay,max(by,cy))-.5f));if(x0>x1||y0>y1)return;float ia=1/ar;float dx0=(by-cy)*ia,dy0=(cx-bx)*ia,dx1=(cy-ay)*ia,dy1=(ax-cx)*ia;
    for(int y=y0;y<=y1;y++){float py=y+.5f,px=x0+.5f;float w0=((bx-px)*(cy-py)-(by-py)*(cx-px))*ia,w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))*ia;for(int x=x0;x<=x1;x++,w0+=dx0,w1+=dx1){float w2=1-w0-w1;if(w0>=0&&w1>=0&&w2>=0)fn(x,y,w0,w1,w2);}}}
  V sky(const Frame&f,V d){float e=d.y;V c=mx(f.sky.hor,f.sky.mid,ss(-.02f,.10f,e));c=mx(c,f.sky.top,ss(.08f,.42f,e));if(f.sky.cloud>0&&d.y>.02f){float x=d.x/(d.y+.06f),y=d.z/(d.y+.06f);float q=fb(x*.55f+3.1f,y*.8f+1.7f,4),w=fb(x*.2f+7,y*.25f,2);c=mx(c,mx(f.sky.hor,V(1),.25f),ss(.48f,.78f,q)*ss(.32f,.6f,w)*ss(.05f,.2f,e)*f.sky.cloud);}
    if(f.sky.stars>0&&d.y>.03f){float x=atan2f(d.x,d.z)*150,y=d.y*170;int i=floorf(x),j=floorf(y);float h=hs(i,j,5);if(h>.985f){float r=hypotf(x-i-.5f,y-j-.5f);c=c+V(.8f,.86f,1)*(f.sky.stars*ss(.45f,.05f,r)*(h-.985f)*66);}}
    float k=dot(d,f.sun);if(f.sky.disc>0){c=c+f.sky.sunc*(f.sky.disc*(ss(.9982f,.9988f,k)*2.2f+.35f*powf(max(0.f,k),380)+.10f*powf(max(0.f,k),24)));}return c;}
  void render(const Frame&f,vector<uint8_t>&out){
    F_=nrm(f.cam.at-f.cam.p);R_=nrm(cross(f.cam.up,F_));U_=cross(F_,R_);K=H*.5f/tanf(f.cam.fov*.5f/57.29578f);fill(z.begin(),z.end(),0.f);fill(id.begin(),id.end(),~0u);wv.clear();wt.clear();
    sF=f.sun*-1;sR=nrm(cross(V(0,1,.01f),sF));sU=cross(sF,sR);sC[0]=f.sc;sS[0]=SM*.5f/f.sr;sC[1]=f.sc;sS[1]=SM*.5f/(f.sr*6);
    for(size_t in=0;in<f.I.size();in++){auto&I=f.I[in];if(!I.m)continue;int k=wv.size();const auto&Mv=I.m->v;wv.resize(k+Mv.size());for(size_t i=0;i<Mv.size();i++){const Vt&q=Mv[i];WV&w=wv[k+i];V p=q.p,n=q.n,tg=q.tg;if(I.bones){const M&a=(*I.bones)[q.b0];V P=a.p(p),N=a.d(n),G=a.d(tg);if(q.w>0){const M&b=(*I.bones)[q.b1];P=mx(P,b.p(p),q.w);N=mx(N,b.d(n),q.w);G=mx(G,b.d(tg),q.w);}p=P;n=N;tg=G;}
        w.p=I.x.p(p);w.n=nrm(I.x.d(n));w.tg=I.x.d(tg);w.c=q.c;w.u=q.u;w.v=q.v;w.rev=q.rev;V r=w.p-f.cam.p;float d=dot(r,F_);if(d<.02f)w.iw=-1;else{w.iw=1/d;w.sx=W*.5f+dot(r,R_)*w.iw*K;w.sy=H*.5f-dot(r,U_)*w.iw*K;}}
      for(auto&t:I.m->t){float rv=(Mv[t.a].rev+Mv[t.b].rev+Mv[t.c].rev)/3;if(rv<I.r0||rv>I.r1)continue;if(Mv[t.a].b0<I.b0||Mv[t.a].b0>I.b1)continue;if(I.cutr>0){V c=(Mv[t.a].p+Mv[t.b].p+Mv[t.c].p)*(1/3.f);if(len(c-I.cutc)<I.cutr)continue;}if(I.dis>0&&hs(t.a,t.b)<I.dis)continue;wt.push_back({t.a+k,t.b+k,t.c+k,(uint16_t)in,t.m});}}
    // shadows
    for(int s=0;s<2;s++){auto&Z=sz[s];fill(Z.begin(),Z.end(),1e9f);for(auto&t:wt){if(!f.I[t.in].shadow||t.m==EMIT)continue;V P[3]={wv[t.a].p-sC[s],wv[t.b].p-sC[s],wv[t.c].p-sC[s]};float x[3],y[3],d[3];bool o=true;for(int i=0;i<3;i++){x[i]=SM*.5f+dot(P[i],sR)*sS[s];y[i]=SM*.5f+dot(P[i],sU)*sS[s];d[i]=dot(P[i],sF);if(x[i]>=0&&x[i]<SM&&y[i]>=0&&y[i]<SM)o=false;}if(o&&s==0)continue;if(s==1&&fabsf((x[1]-x[0])*(y[2]-y[0])-(y[1]-y[0])*(x[2]-x[0]))<.05f)continue;ras(x[0],y[0],x[1],y[1],x[2],y[2],SM,SM,[&](int X,int Y,float a,float b,float c){float q=a*d[0]+b*d[1]+c*d[2];float&o=Z[Y*SM+X];if(q<o)o=q;});}}
    for(size_t i=0;i<wt.size();i++){auto&t=wt[i];const WV&a=wv[t.a],&b=wv[t.b],&c=wv[t.c];if(a.iw<0||b.iw<0||c.iw<0)continue;ras(a.sx,a.sy,b.sx,b.sy,c.sx,c.sy,W,H,[&](int X,int Y,float p,float q,float r){float iw=p*a.iw+q*b.iw+r*c.iw;float&o=z[Y*W+X];if(iw>o){o=iw;id[Y*W+X]=i;}});}
    // ambient occlusion, half size
    int w2=W/2,h2=H/2;ao.assign(w2*h2,1);ao2.assign(w2*h2,1);static const float PX[10]={.12f,-.31f,.42f,-.20f,-.62f,.67f,.08f,-.83f,.90f,-.35f},PY[10]={.21f,.10f,-.30f,-.47f,.40f,.35f,.80f,-.30f,-.42f,-.93f};
    for(int y=0;y<h2;y++)for(int x=0;x<w2;x++){float iw=z[(y*2)*W+x*2];if(iw<=0)continue;float d=1/iw,rad=.16f*(1+d*.04f)*f.sr/2.2f;float pr=min(rad*K*iw,120.f);if(pr<2)continue;float an=hs(x&3,y&3)*6.28f,ca=cosf(an),sa=sinf(an);float o=0;for(int k=0;k<10;k++){float ox=(PX[k]*ca-PY[k]*sa)*pr,oy=(PX[k]*sa+PY[k]*ca)*pr;int X=x*2+ox,Y=y*2+oy,X2=x*2-ox,Y2=y*2-oy;if(X<0||Y<0||X>=W||Y>=H||X2<0||Y2<0||X2>=W||Y2>=H)continue;float a=z[Y*W+X],b=z[Y2*W+X2];float da=a>0?d-1/a:-rad,db=b>0?d-1/b:-rad;if(da>rad*2)da=0;if(db>rad*2)db=0;float q=(da+db)/rad;o+=cl(q*1.6f-.03f);}ao[y*w2+x]=1-min(.85f,o/10*1.5f);}
    for(int y=0;y<h2;y++)for(int x=0;x<w2;x++){float s=0,n=0;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){int X=min(max(x+i,0),w2-1),Y=min(max(y+j,0),h2-1);s+=ao[Y*w2+X];n++;}ao2[y*w2+x]=s/n;}
    // shade
    V L=f.sun;float dw=1.f/K;static const float QX[8]={-.33f,.60f,-.78f,.12f,.85f,-.15f,.33f,-.55f},QY[8]={.80f,.52f,-.18f,-.30f,-.38f,-.90f,.12f,.30f};
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){int o=y*W+x;V d=nrm(F_+R_*((x+.5f-W*.5f)*dw)+U_*((H*.5f-y-.5f)*dw));uint32_t ti=id[o];if(ti==~0u){col[o]=sky(f,d);continue;}
      const WT&t=wt[ti];const Inst&I=f.I[t.in];const WV&A=wv[t.a],&B=wv[t.b],&C=wv[t.c];float px=x+.5f,py=y+.5f,ar=(B.sx-A.sx)*(C.sy-A.sy)-(B.sy-A.sy)*(C.sx-A.sx),ia=1/ar;float a=((B.sx-px)*(C.sy-py)-(B.sy-py)*(C.sx-px))*ia,b=((C.sx-px)*(A.sy-py)-(C.sy-py)*(A.sx-px))*ia,c=1-a-b;float iw=a*A.iw+b*B.iw+c*C.iw,q=1/iw;a*=A.iw*q;b*=B.iw*q;c*=C.iw*q;
      V p=A.p*a+B.p*b+C.p*c,n=nrm(A.n*a+B.n*b+C.n*c),k=A.c*a+B.c*b+C.c*c;float u=A.u*a+B.u*b+C.u*c,v=A.v*a+B.v*b+C.v*c,rv=A.rev*a+B.rev*b+C.rev*c;if(dot(n,d)>0)n=n*-1;
      float ks=0,ro=.5f,wrap=0,tr=0,sheen=0;float pxw=q*dw;V em(0);
      switch(t.m){
       case MUSCLE:{V tg=nrm(A.tg*a+B.tg*b+C.tg*c);int fi=floorf(u);float fr=u-fi,s=fr*2-1,ridge=1-powf(fabsf(s),2.2f);n=nrm(n+tg*(s*.62f*(fabsf(s)<.98f)));float h=hs(fi,(int)(k.x*0)+7),st=fb(u*1.7f,v*3.5f+h*9,2),th=ns(u*3.7f,v*2.2f);V base=k;float bone=ss(.30f,.62f,k.y/max(k.x,.01f));V m=base*(.30f+.80f*ridge)*(.74f+.5f*h);m=mx(m,V(.62f,.25f,.21f),cl(ss(.55f,.86f,st)*.38f+ss(.66f,.95f,th)*.35f)*ridge*(1-bone));k=mx(m,base*(.8f+.28f*ridge),bone*.8f);ks=.045f;ro=.36f;wrap=.10f;sheen=.10f;break;}
       case BONE:{float s=fb(p.x*40,p.y*40+p.z*31,2);k=k*(.82f+.34f*s);ks=.035f;ro=.42f;wrap=.12f;break;}
       case SKIN:{float s=ns(p.x*150+p.z*70,p.y*150),s2=ns(p.y*150+3,p.z*150+p.x*70);n=nrm(n+V(s-.5f,s2-.5f,s-s2)*.35f);k=k*(.80f+.36f*s);ks=.04f;ro=.40f;wrap=.22f;break;}
       case FEATHER:{float au=fabsf(u);float bb=sinf((v*46+au*13)*3.1f)*ss(.004f,.0012f,pxw);k=k*(1+.17f*bb)*(1-.24f*ss(.75f,1.f,au))*(.80f+.30f*v);if(au<.06f)k=k*1.22f;k=k*mx(.62f,1,ss(0,.22f,v));ks=.025f;ro=.42f;wrap=.25f;tr=.16f;sheen=.28f;break;}
       case BEAK:{float s=fb(p.x*30,p.y*90+p.z*20,2);k=k*(.84f+.3f*s);ks=.05f;ro=.26f;break;}
       case EYE:ks=.06f;ro=.07f;break;
       case GROUND:{float fd=1-ss(3,16,q);float s=fb(p.x*9,p.z*12,3),s2=ns(p.x*46,p.z*52);k=k*(.76f+.46f*s)*(1+fd*.24f*(s2-.5f));n=nrm(n+V(ns(p.x*30,p.z*30)-.5f,0,ns(p.x*30+9,p.z*30)-.5f)*(.55f*fd));break;}
       case LEAF:tr=.45f;ks=.03f;ro=.42f;wrap=.15f;k=k*(1-.25f*ss(.10f,.0f,fabsf(u)));break;
       case BARK:{float h=atan2f(n.x,n.z);float s=fb(u*3.1f,p.y*3.2f+p.x*2,4),s2=1-fabsf(2*fb(u*4+3,p.y*1.6f,3)-1);k=k*(.42f+.85f*s)*(.55f+.55f*s2);n=nrm(n+(A.tg)*((s-.5f)*1.0f)+V(0,(s2-.6f)*.4f,0));ks=.015f;ro=.6f;break;}
       case WOOD:{float s=fb(v*9+u*2,u*26,3);k=k*(.66f+.62f*s);ks=.03f;ro=.45f;break;}
       case ROCK:{float s=fb(p.x*7+p.z*3,p.y*9+p.z*4,4);k=k*(.62f+.72f*s);n=nrm(n+V(s-.5f,ns(p.x*16,p.y*16+p.z*9)-.5f,.5f-s)*.45f);break;}
       case EMIT:em=k;k=V(0);break;
       case FLESH:{float s=fb(p.x*22+p.z*9,p.y*22,3);n=nrm(n+V(s-.5f,ns(p.x*50,p.y*50)-.5f,0)*.5f);k=k*(.6f+.75f*s);ks=.05f;ro=.25f;wrap=.3f;break;}
       case FUR:{float s=ns(p.x*330+p.z*170,p.y*95+p.x*40),s2=fb(p.x*9,p.y*9+p.z*7,2);k=k*(.50f+.62f*s+.38f*s2);n=nrm(n+V(s-.5f,.2f,.5f-s)*.7f);wrap=.3f;sheen=.35f;break;}
       case METAL:ks=.55f;ro=.24f;break;
       default:break;}
      k=k*I.tint;if(I.heatk>0)k=mx(k,I.heat*(.4f+.8f*(k.x+k.y+k.z)/.9f),I.heatk);
      // sun shadow
      float nl=dot(n,L),sh=0;{V P=p+n*(.004f*f.sr/2.2f+.0015f*q*.2f)+L*(.003f*f.sr);int s=0;V r=P-sC[0];float X=SM*.5f+dot(r,sR)*sS[0],Y=SM*.5f+dot(r,sU)*sS[0];if(X<6||Y<6||X>SM-7||Y>SM-7){s=1;r=p+n*.03f+L*.02f-sC[1];X=SM*.5f+dot(r,sR)*sS[1];Y=SM*.5f+dot(r,sU)*sS[1];}if(X<4||Y<4||X>SM-5||Y>SM-5)sh=1;else{float D=dot(r,sF)-(s?.03f:.002f*f.sr);float an=hs(x&3,y&3,1)*6.28f,ca=cosf(an),sa=sinf(an),rr=s?1.6f:3.1f;for(int i=0;i<8;i++){int XX=X+(QX[i]*ca-QY[i]*sa)*rr,YY=Y+(QX[i]*sa+QY[i]*ca)*rr;sh+=sz[s][YY*SM+XX]>D;}sh/=8;}}
      float AO=ao2[min(y/2,h2-1)*w2+min(x/2,w2-1)];float dif=max(0.f,(nl+wrap)/(1+wrap)),bk=tr*max(0.f,-nl);V lit=k*f.sunc*((dif+bk)*sh*.72f);
      float up=n.y*.5f+.5f;V am=mx(f.gnd,f.amb,up);lit=lit+k*am*(AO*1.25f);float nv=min(.9999f,max(.02f,-dot(n,d))),fr=powf(1-nv,5);
      if(ks>0){V h=nrm(L-d);float nh=max(0.f,dot(n,h)),a2=ro*ro*ro*ro,de=nh*nh*(a2-1)+1,D=a2/(3.1416f*de*de);float Fs=ks+(1-ks)*powf(1-max(0.f,dot(h,L)),5);if(nl>0)lit=lit+(t.m==METAL?k*1.6f:V(1))*f.sunc*(min(D*Fs*.25f/max(.15f,max(nl,nv)),2.5f)*nl*sh);V rd=d-n*(2*dot(n,d));V env=mx(f.gnd*1.2f,mx(f.sky.hor,f.sky.top,cl(rd.y)),ss(-.15f,.25f,rd.y));lit=lit+(t.m==METAL?k*2.f:V(1))*env*((ks+(1-ks)*fr*.35f*(1-ro))*AO*(t.m==MUSCLE?.8f:1.f));}
      if(sheen>0)lit=lit+k*am*(sheen*powf(1-nv,3)*2.2f*AO);
      lit=lit+f.rim*(powf(1-nv,3.2f)*AO*cl(dot(n,V(0,.6f,0)-F_*-1)+.6f)*(k.x+k.y+k.z+.25f));
      if(f.plr>0&&(f.plc.x+f.plc.y+f.plc.z)>0){V r=f.pl-p;float dd=len(r);lit=lit+k*f.plc*(max(0.f,dot(n,r*(1/dd))+.2f)/(1+dd*dd/(f.plr*f.plr))*AO);}
      lit=lit+em+I.add;if(I.glow>0&&rv>I.r1-I.glow)lit=lit+I.gc*(1.7f*powf(cl((rv-I.r1+I.glow)/I.glow),2));if(I.glow>0&&I.r0>-1e8f&&rv<I.r0+I.glow)lit=lit+I.gc*(1.7f*powf(cl((I.r0+I.glow-rv)/I.glow),2));
      if(f.fog>0){float g=1-expf(-max(0.f,q-f.fog0)*f.fog);lit=mx(lit,f.fogc,g);}col[o]=lit;}
    post(f,out);}
  void post(const Frame&f,vector<uint8_t>&out){ // to output size, focus blur, bloom, rays, grade
    vector<V>I(OW*OH);vector<float>D(OW*OH);float sx=W/(float)OW,sy=H/(float)OH;for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){V s(0);float n=0,dm=0;int x0=x*sx,x1=min(W-1,(int)((x+1)*sx-.001f)),y0=y*sy,y1=min(H-1,(int)((y+1)*sy-.001f));for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){float wx=min((i+1.f),(x+1)*sx)-max((float)i,x*sx),wy=min((j+1.f),(y+1)*sy)-max((float)j,y*sy);V c=col[j*W+i];for(int k=0;k<3;k++)c[k]=min(c[k],4.f);s=s+c*(wx*wy);n+=wx*wy;dm=max(dm,z[j*W+i]);}I[y*OW+x]=s*(1/n);D[y*OW+x]=dm;}
    if(f.cam.ap>0){vector<V>J(I);float ff=1/f.cam.focus,sc=f.cam.ap*OH/1920.f;static float GX[24],GY[24];static bool in=false;if(!in){for(int i=0;i<24;i++){float r=sqrtf((i+.5f)/24),a=i*2.399963f;GX[i]=r*cosf(a);GY[i]=r*sinf(a);}in=true;}auto coc=[&](float iw){return min(fabsf(iw-ff)/ff*sc,sc*.8f+0.f);};
      for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){int o=y*OW+x;float c=coc(D[o]);float mxc=c;static const int EX[4]={9,-9,0,0},EY[4]={0,0,9,-9};for(int k=0;k<4;k++){int X=min(max(x+EX[k],0),OW-1),Y=min(max(y+EY[k],0),OH-1);if(D[Y*OW+X]>D[o])mxc=max(mxc,coc(D[Y*OW+X]));}if(mxc<.7f)continue;V s=J[o];float n=1;for(int i=0;i<24;i++){int X=x+GX[i]*mxc+.5f,Y=y+GY[i]*mxc+.5f;if(X<0||Y<0||X>=OW||Y>=OH)continue;int q=Y*OW+X;float cc=coc(D[q]);float r=sqrtf((i+.5f)/24)*mxc;if(D[q]<D[o]||cc>r-.5f||c>r*.98f&&cc>.5f*c){float w=(D[q]<D[o])?cl(c-r+1):cl(cc-r+1);s=s+J[q]*w;n+=w;}}I[o]=s*(1/n);}}
    // bloom at 1/6
    int bw=OW/6,bh=OH/6;vector<V>b(bw*bh),b2(b);for(int y=0;y<bh;y++)for(int x=0;x<bw;x++){V s(0);for(int j=0;j<6;j+=2)for(int i=0;i<6;i+=2){V c=I[(y*6+j)*OW+x*6+i];float l=max(c.x,max(c.y,c.z));s=s+c*(max(0.f,l-.85f)/max(l,.01f));}b[y*bw+x]=s*(1/9.f);}
    for(int ps=0;ps<2;ps++){int r=ps?14:6;for(int d=0;d<2;d++){auto&A=d?b2:b;auto&B=d?b:b2;for(int y=0;y<bh;y++)for(int x=0;x<bw;x++){V s(0);float n=0;for(int k=-r;k<=r;k+=ps?2:1){int X=d?x:x+k,Y=d?y+k:y;if(X<0||Y<0||X>=bw||Y>=bh)continue;float w=expf(-2.5f*k*k/(float)(r*r));s=s+A[Y*bw+X]*w;n+=w;}B[y*bw+x]=s*(1/n);}}for(int i=0;i<bw*bh;i++)b[i]=b[i];}
    V sp(0);bool ray=f.sky.rays>0;if(ray){float d=dot(f.sun,F_);if(d>.05f){sp.x=OW*.5f+dot(f.sun,R_)/d*K*OW/W;sp.y=OH*.5f-dot(f.sun,U_)/d*K*OH/H;}else ray=false;}
    out.resize(OW*OH*3);for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){V c=I[y*OW+x];float fx=min(max((x-2.5f)/6,0.f),bw-1.01f),fy=min(max((y-2.5f)/6,0.f),bh-1.01f);int X=fx,Y=fy;fx-=X;fy-=Y;V g=mx(mx(b[Y*bw+X],b[Y*bw+X+1],fx),mx(b[(Y+1)*bw+X],b[(Y+1)*bw+X+1],fx),fy);c=c+g*f.bloom*6;
      if(ray){float dx=x-sp.x,dy=y-sp.y,a=atan2f(dy,dx),r=hypotf(dx,dy)/OH;float k=powf(fb(a*3.2f+9,3.1f,2),2)*1.6f*powf(.5f+.5f*sinf(a*9+1.3f*sinf(a*4)),2);c=c+f.sky.sunc*(f.sky.rays*(k*.55f+.16f)*expf(-r*2.1f));}
      float vx=(x/(float)OW-.5f)*2,vy=(y/(float)OH-.5f)*2;c=c*(f.expo*(1-f.vig*(vx*vx*.45f+vy*vy*.55f)));c=mx(c,f.flashc,f.flash);c=c*(1-f.fade);
      for(int i=0;i<3;i++){float v=c[i];c[i]=v<.55f?v:.55f+.45f*(1-expf(-(v-.55f)/.45f));}float l=c.x*.21f+c.y*.72f+c.z*.07f;c=mx(V(l),c,f.sat*1.16f);for(int i=0;i<3;i++){float v=l2s(cl(c[i]));c[i]=cl(v-.050f*sinf(6.28318f*v)*(v<.5f?1.f:.75f));}I[y*OW+x]=c;}
    rings(f,I);if(f.lab.on)label(f.lab,I);if(f.cap.s.size())caption(f.cap,I);
    for(int i=0;i<OW*OH;i++){float dt=(hs(i%OW,i/OW,3)-.5f)*.8f;for(int k=0;k<3;k++)out[i*3+k]=cl(I[i][k])*255+.5f+dt*(I[i][k]>.01f&&I[i][k]<.99f);}}
  bool proj(V p,float&x,float&y,float&s,const Frame&f){V r=p-f.cam.p;float d=dot(r,F_);if(d<.05f)return false;x=OW*.5f+dot(r,R_)/d*K*OW/W;y=OH*.5f-dot(r,U_)/d*K*OH/H;s=K*OH/H/d;return true;}
  void rings(const Frame&f,vector<V>&I){for(auto&r:f.rings){float x,y,s;if(r.a<=0||!proj(r.p,x,y,s,f))continue;float R=r.r*s,w=r.w*OW/360.f;int x0=max(0.f,x-R-w-2),x1=min(OW-1.f,x+R+w+2),y0=max(0.f,y-R-w-2),y1=min(OH-1.f,y+R+w+2);for(int Y=y0;Y<=y1;Y++)for(int X=x0;X<=x1;X++){float d=fabsf(hypotf(X-x,Y-y)-R);float k=r.a*(.9f*ss(w*.5f+1,w*.5f-1,d)+.28f*expf(-d*d/(w*w*3)));if(k>.004f)I[Y*OW+X]=mx(I[Y*OW+X],r.c,cl(k));}}}
  // text: letters into mask at x4, scale sc, returns width
  void text(vector<V>&I,const string&s,const string&hi,float cx,float cy,float lh,float stroke,V c1,V c2,float al,int align=0){auto&F=font->f;const int S=2;int x0,y0,x1,y1;stbtt_GetCodepointBox(&F,'H',&x0,&y0,&x1,&y1);float k=OW/360.f,sc=lh*k*S/(y1-y0);float w=0;for(char c:s){int a,l;stbtt_GetCodepointHMetrics(&F,(unsigned char)c,&a,&l);w+=a*sc;}int pad=(stroke+3)*k*S,BW=w+pad*2,BH=lh*k*S+pad*2+lh*k*S*.4f;vector<float>A(BW*BH),Bm(BW*BH),E(BW*BH);float x=pad,by=pad+lh*k*S;size_t h0=hi.size()?s.find(hi):string::npos,h1=h0==string::npos?0:h0+hi.size();
    for(size_t q=0;q<s.size();q++){int a,l;stbtt_GetCodepointHMetrics(&F,(unsigned char)s[q],&a,&l);int gw,gh,ox,oy;unsigned char*b=stbtt_GetCodepointBitmap(&F,sc,sc,(unsigned char)s[q],&gw,&gh,&ox,&oy);if(b){for(int j=0;j<gh;j++)for(int i=0;i<gw;i++){int X=x+ox+i,Y=by+oy+j;if(X<0||Y<0||X>=BW||Y>=BH)continue;float v=b[j*gw+i]/255.f;float&m=A[Y*BW+X];m=max(m,v);if(q>=h0&&q<h1)Bm[Y*BW+X]=1;}stbtt_FreeBitmap(b,0);}x+=a*sc;}
    int Rr=stroke*k*S;for(int j=0;j<BH;j++)for(int i=0;i<BW;i++)if(A[j*BW+i]>.5f&&!(i&&i<BW-1&&j&&j<BH-1&&A[j*BW+i-1]>.5f&&A[j*BW+i+1]>.5f&&A[(j-1)*BW+i]>.5f&&A[(j+1)*BW+i]>.5f))for(int y=-Rr;y<=Rr;y++){int Y=j+y;if(Y<0||Y>=BH)continue;int e=sqrtf(Rr*Rr-y*y);for(int X=max(0,i-e);X<=min(BW-1,i+e);X++)E[Y*BW+X]=1;}
    int X0=(align?cx:cx-w/S/2)-pad/S,Y0=cy-lh*k*.5f-pad/S;for(int j=0;j<BH/S;j++)for(int i=0;i<BW/S;i++){int X=X0+i,Y=Y0+j;if(X<0||Y<0||X>=OW||Y>=OH)continue;float e=0,a=0,h=0;for(int y=0;y<S;y++)for(int z=0;z<S;z++){int o=(j*S+y)*BW+i*S+z;e+=max(E[o],A[o]);a+=A[o];h+=Bm[o];}e*=al/(S*S);a*=al/(S*S);V&c=I[Y*OW+X];c=c*(1-e);c=mx(c,h>0?c2:c1,a);}}
  void caption(const Cap&c,vector<V>&I){float s=c.age<1?.84f:c.age<2?.92f:1;text(I,c.s,c.hi,OW*.5f,OH*.722f,18.57f*s*(c.s.size()>17?17.f/c.s.size():1),3.47f*s,V(1,.99f,.99f),V(.965f,.816f,.259f),1);}
  void label(const Lab&l,vector<V>&I){float k=OW/360.f,a=cl(l.age/4),s=l.age<3?.9f+.033f*l.age:1;float x=OW*l.x-40*k,y=OH*l.y;auto&F=font->f;int x0,y0,x1,y1;stbtt_GetCodepointBox(&F,'H',&x0,&y0,&x1,&y1);auto wd=[&](const string&t,float lh){float w=0;for(char c:t){int a,q;stbtt_GetCodepointHMetrics(&F,(unsigned char)c,&a,&q);w+=a*lh*k/(y1-y0);}return w;};float w1=wd(l.a,22*s),w2=wd(l.b,10*s);text(I,l.a,"",x,y,22*s,2,V(1),V(1),a,1);text(I,l.b,"",x+w1+5*k,y+6*k*s,10*s,1.8f,V(1),V(1),a,1);float W=(w1+w2+5*k)*eo(l.age/9);int yy=y+17*k;for(int j=-3*k;j<=3*k;j++)for(int i=-k;i<=W+k;i++){int X=x+i,Y=yy+j;if(X<0||Y<0||X>=OW||Y>=OH)continue;bool in=fabsf((float)j)<1.1f*k&&i>=0&&i<=W;V&c=I[Y*OW+X];if(in)c=mx(c,V(.965f,.816f,.259f),a);else if(fabsf((float)j)<2.f*k)c=c*(1-.8f*a);}}
};
