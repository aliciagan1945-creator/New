// Draws a list of Items: ray marching, two-tone light, constant-width ink, colour grade, file output.
#pragma once
#include "core.hpp"
typedef std::vector<const Item*> Items;
struct Backdrop { std::function<V(V)> sky; const Item*field; float y; };        // what fills the far distance
struct Cam { V o; float tanf, t0, t1; bool near, haze; V bc; float br=0; };                  // bc, br: optional ball around the drawing; rays that miss it are skipped
struct Img{int w,h;std::vector<V>c;std::vector<float>a;Img(int w,int h):w(w),h(h),c(w*h),a(w*h){}};
inline void par(int n,const std::function<void(int)>&f){std::atomic<int>i{0};std::vector<std::thread>t;int k=max(1u,std::thread::hardware_concurrency());for(int j=0;j<k;j++)t.emplace_back([&]{for(int q;(q=i++)<n;)f(q);});for(auto&x:t)x.join();}
const V L=norm({.55f,.72f,.78f});   // key light: front, camera right, ~37 deg up
inline Hit mapAll(const Items&I,V p){ Hit h; for(size_t i=0;i<I.size();i++){ Hit l; I[i]->shape(l,I[i]->local(p)); l.d*=I[i]->scale; if(l.d<h.d){h=l;h.id+=1000*(i+1);} } return h; }
inline Mat paintAll(const Items&I,Hit h,V p){ const Item*o=I[h.id/1000-1]; h.id%=1000; return o->paint(h,o->local(p)); }
inline Img layer(const Items&items,const Cam&cam,int W,int H,float px,const Backdrop*bd=nullptr){      // px = outline width in this layer's pixels
  const bool front=cam.near; Img I(W,H); std::vector<int>id(W*H); std::vector<float>Z(W*H,1e9f),J(W*H,front?.055f:.9f); enum{NOINK=1,FINE=2,LILAC=4,GROUND=8}; std::vector<unsigned char>fl(W*H);
  auto map=[&](V p){return mapAll(items,p);};
  par(H,[&](int j){ for(int i=0;i<W;i++){ V d=norm({(i+.5f-W*.5f)/(H*.5f)*cam.tanf,-(j+.5f-H*.5f)/(H*.5f)*cam.tanf,-1}),o=cam.o; float t=cam.t0,tm=cam.t1; Hit h; bool ok=false; if(cam.br>0){ V m=cam.bc-o; float q=dot(m,d); if(dot(m,m)-q*q>cam.br*cam.br) continue; } if(bd&&d.y<0) t=min(t,2.0f/-d.y);
      for(int s=0;s<(front?150:220)&&t<tm;s++){ h=map(o+d*t); if(h.d<(front?.0004f:.0008f*t*.1f+.001f)){ok=true;break;} t+=h.d*(front?.72f:.85f); }
      int k=j*W+i; if(!ok){ if(bd){ if(d.y<0){ if(bd->field){ float tt=(o.y-bd->y)/-d.y; V p=o+d*tt; I.c[k]=mix(bd->field->paint(Hit(),bd->field->local(p)).c,hex(0xf0c890),ss(60,130,tt)*.7f); id[k]=999999; Z[k]=tt; fl[k]=NOINK|GROUND; I.a[k]=1; } } else if(bd->sky){ I.c[k]=bd->sky(d); fl[k]=NOINK; I.a[k]=1; } } continue; }
      V p=o+d*t; float e=front?.0009f:.004f; V n=norm({map(p+V(e,0,0)).d-map(p-V(e,0,0)).d,map(p+V(0,e,0)).d-map(p-V(0,e,0)).d,map(p+V(0,0,e)).d-map(p-V(0,0,e)).d});
      Mat m=paintAll(items,h,p); float nl=dot(n,L),vis=1;
      if(nl>-.05f&&!m.flat){ float q=front?.02f:.15f; for(int s=0;s<46&&q<(front?1.6f:14.f);s++){ float r=map(p+n*(front?.006f:.03f)+L*q).d; vis=min(vis,clampf(.5f+.5f*r*(front?60:14)/q)); if(vis<.01f)break; q+=clampf(r,front?.012f:.08f,front?.12f:1.2f); } }
      float w=m.flat?.10f:.06f,k1=ss(-w+.06f,w+.06f,nl)*(front?ss(.25f,.75f,vis):mixf(.25f,1,ss(.25f,.75f,vis)));
      V c=m.c*mix(m.sh,V(1),k1); c=c*(1+.055f*ss(.62f,.72f,nl)*k1);                       // soft shadow band + one lit band
      if(front){ float rim=ss(.60f,.85f,1+dot(n,d))*ss(.1f,.5f,dot(n,norm({-.8f,.35f,-.2f}))); c=c+hex(0xffc9b0)*(.13f*rim); }
      float tx=fbm(p.x*(front?9:1.1f)+n.y*2,p.y*(front?9:1.1f)+p.z*(front?4:.3f)); c=c*(1+.11f*(tx-.5f));                // painterly mottling
      if(cam.haze) c=mix(c,hex(0xe9c9a8),ss(28,95,t)*.55f);
      I.c[k]=c; I.a[k]=m.cover; id[k]=m.ground?999999:h.id; Z[k]=t; if(m.jump>0) J[k]=m.jump; fl[k]=(m.ink?0:NOINK)|(m.fine?FINE:0)|(m.lilac?LILAC:0)|(m.ground?GROUND:0); } });
  // constant-width ink: a disc on every edge between parts, or on a depth jump inside one part
  std::vector<unsigned char> E(W*H); par(H-1,[&](int j){ for(int i=0;i<W-1;i++){ int k=j*W+i; for(int q:{k+1,k+W}){ bool e=id[k]!=id[q]||(!(Z[k]>1e8f&&Z[q]>1e8f)&&fabsf(Z[k]-Z[q])>J[k]); if(!e) continue; int f=Z[k]<Z[q]?k:q; if(fl[f]&NOINK) continue; if(((fl[k]|fl[q])&GROUND)&&fabsf(Z[k]-Z[q])<2.5f) continue; E[k]=(fl[f]&LILAC)?2:(fl[k]&fl[q]&FINE)?3:1; } } });
  std::vector<float> A(W*H),T(W*H); float R=px*.5f; int r=ceilf(R+1);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++) if(int e=E[j*W+i]){ float rr=e==3?R*.66f:R; for(int y=max(0,j-r);y<=min(H-1,j+r);y++)for(int x=max(0,i-r);x<=min(W-1,i+r);x++){ float v=clampf(rr+.5f-hypotf(x-i-.5f,y-j-.5f)); int q=y*W+x; if(v>A[q]){A[q]=v;T[q]=e==2;} } }
  const V INK=hex(0x21171f),LIL=hex(0x6d6079); for(int k=0;k<W*H;k++) if(A[k]>0){ V c=T[k]>.5f?LIL:INK; I.c[k]=I.a[k]>0?mix(I.c[k],c,A[k]):c; I.a[k]=max(I.a[k],A[k]); }
  return I; }
inline Img half(const Img&F){ int W=F.w/2,H=F.h/2; Img o(W,H); par(H,[&](int y){for(int x=0;x<W;x++){ V c;float a=0;for(int j=0;j<2;j++)for(int i=0;i<2;i++){int k=(y*2+j)*F.w+x*2+i;c=c+F.c[k]*F.a[k];a+=F.a[k];} o.c[y*W+x]=c*.25f;o.a[y*W+x]=a/4; }}); return o; }   // premultiplied
inline void blur(std::vector<V>&c,int W,int H,float s){ int r=ceilf(s*2.6f); if(r<1)return; std::vector<float>k(2*r+1); float S=0; for(int i=-r;i<=r;i++)S+=k[i+r]=expf(-i*i/(2*s*s)); for(auto&x:k)x/=S; std::vector<V>t(W*H);
  par(H,[&](int y){for(int x=0;x<W;x++){V a;for(int i=-r;i<=r;i++)a=a+c[y*W+min(W-1,max(0,x+i))]*k[i+r];t[y*W+x]=a;}}); par(H,[&](int y){for(int x=0;x<W;x++){V a;for(int i=-r;i<=r;i++)a=a+t[min(H-1,max(0,y+i))*W+x]*k[i+r];c[y*W+x]=a;}}); }
inline V grade(V c){ c=c*V(1.02f,.985f,.915f); float l=dot(c,V(.2126f,.7152f,.0722f)); c=V(l)+(c-V(l))*1.15f; for(float*q:{&c.x,&c.y,&c.z}){ float t=clampf(*q); *q=mixf(t,t*t*(3-2*t),.30f); } return c*.965f+V(.018f,.010f,.014f); }   // warm grade
inline unsigned char byte(float v);
inline void savePng(const std::string&f,const Img&I){       // premultiplied in, see-through PNG out, whole canvas (needs ffmpeg)
  std::vector<unsigned char> o(I.w*I.h*4); for(int k=0;k<I.w*I.h;k++){ float a=I.a[k]; V c=a>0?grade(I.c[k]*(1/a)):V(0); o[k*4]=byte(c.x);o[k*4+1]=byte(c.y);o[k*4+2]=byte(c.z);o[k*4+3]=byte(a); }
  std::string cmd="ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s "+std::to_string(I.w)+"x"+std::to_string(I.h)+" -i - '"+f+"'"; FILE*p=popen(cmd.c_str(),"w"); if(!p||fwrite(o.data(),1,o.size(),p)!=o.size()||pclose(p)){fprintf(stderr,"could not write %s\n",f.c_str());exit(1);} }
inline unsigned char byte(float v){return (unsigned char)(clampf(v)*255+.5f);}
