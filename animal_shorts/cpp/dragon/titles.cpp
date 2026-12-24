// Captions on the word times, labels, and the finished video. titles <film.rgb> <labels.txt> <words.json as lines> <font.ttf> <height> <first> <count> <out.rgb>
#include <cstdio>
#include <cstring>
#include <map>
#include <memory>
#include <fstream>
#include <sstream>
#define STB_TRUETYPE_IMPLEMENTATION
#include "library/core/canvas.hpp"
#include "library/objects/caption.hpp"
using std::string;
struct Cap{float a,b;string s;};struct Lab{char k;float tx,ty,a;int slot;string s;};
static std::map<string,Glyphs> cache;
static const Glyphs&g(const string&s,float cap,float cx,float by){char k[200];snprintf(k,200,"%s|%.2f",s.c_str(),cap);auto it=cache.find(k);if(it==cache.end())it=cache.emplace(k,text(s,cap,2000,2000)).first;static Glyphs r;r=it->second;r.x0+=int(std::lround(cx))-2000;r.y0+=int(std::lround(by))-2000;return r;}
static float width(const string&s,float cap){int a,b,x0,y0,x1,y1;stbtt_GetCodepointBox(&F,'H',&x0,&y0,&x1,&y1);float k=cap/(y1-y0),x=0;for(size_t i=0;i<s.size();i++){stbtt_GetCodepointHMetrics(&F,s[i],&a,&b);x+=a*k;if(i+1<s.size())x+=k*stbtt_GetCodepointKernAdvance(&F,s[i],s[i+1]);}return x;}
static void line(float x0,float y0,float x1,float y1,float w,V3 c0,float a){float L=std::hypot(x1-x0,y1-y0);for(int j=std::min(y0,y1)-w-2;j<=std::max(y0,y1)+w+2;j++)for(int i=std::min(x0,x1)-w-2;i<=std::max(x0,x1)+w+2;i++){float px=i+.5f-x0,py=j+.5f-y0,h=clampf((px*(x1-x0)+py*(y1-y0))/(L*L));over(i,j,c0,a*clampf(w-std::hypot(px-(x1-x0)*h,py-(y1-y0)*h)+.5f));}}
static void label(const Lab&q,float K){ V3 col=q.k=='r'?h8(0xe8505f):q.k=='g'?h8(0x73d67a):q.k=='y'?h8(0xffc93c):h8(0x76e0e4),navy=h8(0x051527);float cap=35*K,ic=(q.k=='r'||q.k=='g')?48*K:0,w=width(q.s,cap)+ic+58*K,h=74*K;float s=.75f+.25f*q.a;
  float X=q.tx<0?W*.5f:clampf(q.tx/480*W,w/2+14*K,W-w/2-14*K),Y=H*.155f+q.slot*96*K,a=q.a;if(q.tx>=0){float ty=q.ty/480*W;if(ty>H*.98f)ty=H*.98f;float tx=q.tx/480*W;if(ty>Y+h){line(tx,Y+h/2,tx,Y+h/2+(ty-Y-h/2)*a,3.2f*K,h8(0x04121c),.85f*a);line(tx,Y+h/2,tx,Y+h/2+(ty-Y-h/2)*a,1.6f*K,col,a);if(a>.9f)for(int j=ty-24*K;j<ty+24*K;j++)for(int i=tx-24*K;i<tx+24*K;i++){float d=std::hypot(i+.5f-tx,j+.5f-ty);over(i,j,navy,clampf(17*K-d+.5f));over(i,j,col,clampf(14.5f*K-d+.5f));over(i,j,navy,clampf(10.5f*K-d+.5f));over(i,j,col,clampf(5.5f*K-d+.5f));}}}
  float x0=X-w/2*s,x1=X+w/2*s,y0=Y-h/2*s,y1=Y+h/2*s,r=(y1-y0)/2;for(int j=y0-20*K;j<y1+26*K;j++)for(int i=x0-22*K;i<x1+22*K;i++){float d=rrect(i+.5f,j+.5f-6*K,x0,y0,x1,y1,r);over(i,j,V3(0),.34f*a*clampf(1-(d+4*K)/(15*K)));d=rrect(i+.5f,j+.5f,x0,y0,x1,y1,r);over(i,j,col,a*clampf(.5f-d));over(i,j,navy,a*clampf(.5f-d-4.6f*K));}
  if(a<.6f)return;float ix=x0+44*K;if(q.k=='r'){line(ix-11*K,Y-11*K,ix+11*K,Y+11*K,4.4f*K,col,a);line(ix+11*K,Y-11*K,ix-11*K,Y+11*K,4.4f*K,col,a);}if(q.k=='g'){line(ix-13*K,Y+1*K,ix-4*K,Y+11*K,4.4f*K,col,a);line(ix-4*K,Y+11*K,ix+14*K,Y-11*K,4.4f*K,col,a);}draw(g(q.s,cap,X+ic/2,Y+cap/2),q.k=='y'?h8(0xffe28a):h8(0xffffff),0,1,a);}
static void cap(const string&s,float K,float age){float p=age<.10f?.82f+.18f*age/.10f+.06f*std::sin(age/.10f*3.14f):1;float c0=50*K*std::round(p*12)/12;float w=width(s,c0);if(w>W*.86f)c0*=W*.86f/w;auto t=g(s,c0,W*.5f,H*.79f);for(int q=1;q<=4;q++)draw(t,V3(0),5.3f*K+(5-q)*1.8f*K,3*K,.16f,0,5*K);draw(t,h8(0x020202),5.6f*K,1.2f,1);draw(t,h8(0xfffeff),0,1,1);}
int main(int n,char**v){H=atoi(v[5]);W=H*9/16;c.resize(W*H);{std::ifstream f(v[4],std::ios::binary);ttf.assign(std::istreambuf_iterator<char>(f),{});stbtt_InitFont(&F,ttf.data(),0);}
  std::vector<Cap> cp;{std::ifstream f(v[3]);string l;while(std::getline(f,l)){std::istringstream i(l);Cap q;i>>q.a>>q.b;std::getline(i,q.s);q.s=q.s.substr(1);cp.push_back(q);}}
  std::map<int,std::vector<Lab>> lb;{std::ifstream f(v[2]);string l;int cur=0;while(std::getline(f,l)){std::istringstream i(l);char k;i>>k;if(k=='F')i>>cur;else{Lab q;i>>q.k>>q.tx>>q.ty>>q.a>>q.slot;std::getline(i,q.s);q.s=q.s.substr(1);lb[cur].push_back(q);}}}
  int f0=atoi(v[6]),cnt=atoi(v[7]);FILE*in=fopen(v[1],"rb"),*o=fopen(v[8],"wb");std::vector<unsigned char> b(W*H*3);float K=W/1080.f;
  for(int f=f0;f<f0+cnt;f++){if(fread(b.data(),1,b.size(),in)!=b.size()){fprintf(stderr,"short at %d\n",f);return 1;}for(int i=0;i<W*H;i++){float x=(i%W+.5f)/W-.5f,y=(i/W+.5f)/H-.5f,vg=1-.38f*std::pow(x*x*1.2f+y*y,1.2f);c[i]=V3(b[i*3],b[i*3+1],b[i*3+2])*(vg/255.f);}
    float T=f/30.f+.001f;for(auto&q:lb[f]){if(q.k!='n')label(q,K);else{float a=q.a;auto t=g(q.s,104*K,W*.5f,H*.30f);for(int z=6;z>=1;z--)draw(t,h8(0xff7a1a),z*7*K,16*K,.10f*a);draw(t,h8(0x2a0d02),7*K,1.4f,a);draw(t,h8(0xffd27a),0,1,a);}}
    for(auto&q:cp)if(T>=q.a&&T<q.b)cap(q.s,K,T-q.a);for(int i=0;i<W*H;i++)for(int k=0;k<3;k++)b[i*3+k]=clampf(c[i][k])*255+.5f;fwrite(b.data(),1,b.size(),o);}fclose(o);}
