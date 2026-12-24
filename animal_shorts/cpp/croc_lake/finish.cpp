// Grade, painted finish on the background, then the graphics from the style file (label, leader, caption).
#define STB_IMAGE_WRITE_IMPLEMENTATION
#define STB_TRUETYPE_IMPLEMENTATION
#include <cstdio>
#include <cstring>
#include <string>
#include "stb_image_write.h"
#include "stb_truetype.h"
#include "vec.hpp"
static int W,H;static std::vector<V3> c;static std::vector<float> z;static std::vector<int> id;
static void over(int i,int j,V3 col,float a){if(i<0||j<0||i>=W||j>=H||a<=0)return;a=clampf(a);V3&p=c[j*W+i];p=p*(1-a)+col*a;} // display space
static V3 h8(uint32_t h){return {((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f};}
static std::vector<unsigned char> ttf;static stbtt_fontinfo F;
struct Glyphs{int x0,y0,w,h;std::vector<float> d;}; // signed distance (px), negative inside
static Glyphs text(const std::string&s,float capPx,float cx,float baseY,float track=0,float fitW=0){ int a,b,x0,y0,x1,y1;stbtt_GetCodepointBox(&F,'H',&x0,&y0,&x1,&y1);float k=capPx/(y1-y0);auto wid=[&](float tr){float x=0;for(size_t i=0;i<s.size();i++){stbtt_GetCodepointHMetrics(&F,s[i],&a,&b);x+=a*k+tr;if(i+1<s.size())x+=k*stbtt_GetCodepointKernAdvance(&F,s[i],s[i+1]);}return x-tr;};if(fitW>0)track=(fitW-wid(0))/(s.size()-1);float w=wid(track);
  const int SS=4;int pad=26;Glyphs g;g.x0=int(cx-w/2)-pad;g.y0=int(baseY-capPx*1.5f)-pad;g.w=int(w)+2*pad+2;g.h=int(capPx*2.1f)+2*pad;int BW=g.w*SS,BH=g.h*SS;std::vector<unsigned char> m(BW*BH,0);float x=cx-w/2-g.x0;for(size_t i=0;i<s.size();i++){stbtt_GetCodepointHMetrics(&F,s[i],&a,&b);int gx,gy,gw,gh;float px=x*SS;float fr=px-std::floor(px);unsigned char*bm=stbtt_GetCodepointBitmapSubpixel(&F,k*SS,k*SS,fr,0,s[i],&gw,&gh,&gx,&gy);for(int q=0;q<gh;q++)for(int p=0;p<gw;p++){int X=int(std::floor(px))+gx+p,Y=int((baseY-g.y0)*SS)+gy+q;if(X>=0&&Y>=0&&X<BW&&Y<BH)m[Y*BW+X]=std::max(m[Y*BW+X],bm[q*gw+p]);}stbtt_FreeBitmap(bm,nullptr);x+=a*k+track;if(i+1<s.size())x+=k*stbtt_GetCodepointKernAdvance(&F,s[i],s[i+1]);}
  g.d.assign(g.w*g.h,0);int R=22*SS;auto dist=[&](bool in){std::vector<float> f(BW*BH);const float INF=1e9f;for(int i=0;i<BW*BH;i++)f[i]=((m[i]>127)==in)?0:INF;auto pass=[&](int n,int st,int cnt,int cs){for(int q=0;q<cnt;q++){std::vector<float> v(n),o(n);std::vector<int> p(n);std::vector<float> zz(n+1);for(int i=0;i<n;i++)v[i]=f[q*cs+i*st];int kk=0;p[0]=0;zz[0]=-INF;zz[1]=INF;for(int i=1;i<n;i++){float ss;while(true){int r=p[kk];ss=((v[i]+float(i)*i)-(v[r]+float(r)*r))/(2.f*i-2.f*r);if(ss<=zz[kk]&&kk>0)kk--;else break;}kk++;p[kk]=i;zz[kk]=ss;zz[kk+1]=INF;}kk=0;for(int i=0;i<n;i++){while(zz[kk+1]<i)kk++;o[i]=(i-p[kk])*float(i-p[kk])+v[p[kk]];}for(int i=0;i<n;i++)f[q*cs+i*st]=o[i];}};pass(BH,BW,BW,1);pass(BW,1,BH,BW);return f;};(void)R;auto A=dist(true),B=dist(false);for(int j=0;j<g.h;j++)for(int i=0;i<g.w;i++){float s2=0;for(int q=0;q<SS;q++)for(int p=0;p<SS;p++){int o=(j*SS+q)*BW+i*SS+p;s2+=std::sqrt(A[o])-std::sqrt(B[o]);}g.d[j*g.w+i]=s2/(SS*SS*SS);}return g;}
static void draw(const Glyphs&g,V3 col,float grow,float soft,float a,float dx=0,float dy=0){for(int j=0;j<g.h;j++)for(int i=0;i<g.w;i++)over(g.x0+i+int(dx),g.y0+j+int(dy),col,a*clampf((grow-g.d[j*g.w+i])/soft+.5f));}
static float rrect(float x,float y,float x0,float y0,float x1,float y1,float r){float cx=(x0+x1)/2,cy=(y0+y1)/2,qx=std::fabs(x-cx)-(x1-x0)/2+r,qy=std::fabs(y-cy)-(y1-y0)/2+r;return std::hypot(std::max(qx,0.f),std::max(qy,0.f))+std::min(std::max(qx,qy),0.f)-r;}
int main(int ac,char**av){ FILE*f=fopen(av[1],"rb");fread(&W,4,1,f);fread(&H,4,1,f);c.resize(W*H);z.resize(W*H);id.resize(W*H);fread(c.data(),12,W*H,f);fread(z.data(),4,W*H,f);fread(id.data(),4,W*H,f);fclose(f);float EX=ac>4?atof(av[4]):1,SAT=ac>5?atof(av[5]):1.12f,CON=ac>6?atof(av[6]):1;bool gfx=ac<8||atoi(av[7]);
  float K=W/1080.f;
  // painted finish: eight-sector smoothing that keeps edges, on everything except the animal
  std::vector<V3> g(W*H);
#pragma omp parallel for
  for(int i=0;i<W*H;i++){V3 q=c[i]*EX;for(int k=0;k<3;k++){float x=std::max(0.f,q[k]);x=x<.62f?x:.62f+.38f*(1-std::exp(-(x-.62f)/.38f));q[k]=l2s(x);}float l=lum(q);q=V3(l)+(q-V3(l))*SAT;for(int k=0;k<3;k++)q[k]=clampf(.42f+(q[k]-.42f)*CON);g[i]=q;}
  c=g;
#pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){int o=id[j*W+i];if(o==2||o==4)continue;int R=std::max(1,int((o==3?3.2f:4.6f)*K+.5f));V3 m[8];float s2[8]={0},n[8]={0};for(auto&a:m)a=V3(0);for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){if(x*x+y*y>R*R+1)continue;int X=std::clamp(i+x,0,W-1),Y=std::clamp(j+y,0,H-1);int q=id[Y*W+X];if((q==2||q==4))continue;int k=(x||y)?int((std::atan2(float(y),float(x))+3.14159f)/.7853982f)&7:0;V3 p=g[Y*W+X];float l=lum(p);m[k]+=p;s2[k]+=l*l;n[k]++;}V3 out(0);float ws=0;for(int k=0;k<8;k++){if(n[k]<2)continue;V3 a=m[k]/n[k];float l=lum(a);float va=std::max(0.f,s2[k]/n[k]-l*l);float w=1/std::pow(1+255*std::sqrt(va)*.55f,5.f);out+=a*w;ws+=w;}if(ws>0){float mixk=o==0?.6f:o==3?.55f:.85f;c[j*W+i]=mix(g[j*W+i],out/ws,mixk);}}
  if(gfx){ FILE*q=fopen(av[3],"rb");fseek(q,0,SEEK_END);ttf.resize(ftell(q));rewind(q);fread(ttf.data(),1,ttf.size(),q);fclose(q);stbtt_InitFont(&F,ttf.data(),0);const V3 teal=h8(0x76e0e4),navy=h8(0x051527);
    // label pill, leader line, target dot: positions and widths measured on the reference frame, times 2.25
    float px0=73*2.25f*K,py0=114*2.25f*K,px1=272*2.25f*K,py1=152*2.25f*K,r=(py1-py0)/2;float lx=(ac>8?atof(av[8]):185)*2.25f*K,ly=(ac>9?atof(av[9]):375)*2.25f*K;
    for(int j=int(py1)-3;j<ly;j++)for(int i=int(lx-9*K);i<lx+9*K;i++){float d=std::fabs(i+.5f-lx);over(i,j,h8(0x04121c),clampf(4.6f*K-d+.5f)*.92f);over(i,j,teal,clampf(2.0f*K-d+.5f));}
    for(int j=int(ly-24*K);j<ly+24*K;j++)for(int i=int(lx-24*K);i<lx+24*K;i++){float d=std::hypot(i+.5f-lx,j+.5f-ly);over(i,j,h8(0x04121c),clampf(19.5f*K-d+.5f)*.9f);over(i,j,teal,clampf(17.2f*K-d+.5f));over(i,j,h8(0x04121c),clampf(13.0f*K-d+.5f));over(i,j,teal,clampf(6.6f*K-d+.5f));}
    for(int j=int(py0-20*K);j<py1+26*K;j++)for(int i=int(px0-20*K);i<px1+20*K;i++){float d=rrect(i+.5f,j+.5f-5*K,px0,py0,px1,py1,r);over(i,j,V3(0),.34f*clampf(1-(d+4*K)/(15*K)));}
    for(int j=int(py0)-2;j<py1+2;j++)for(int i=int(px0)-2;i<px1+2;i++){float d=rrect(i+.5f,j+.5f,px0,py0,px1,py1,r);over(i,j,teal,clampf(.5f-d));over(i,j,navy,clampf(.5f-d-4.3f*K));}
    draw(text("BREATHES AIR",35*K,172.8f*2.25f*K,(py0+py1)/2+17.5f*K,0,169*2.25f*K),h8(0xffffff),0,1,1);
    Glyphs t=text("breathe air.",50*K,540*K,674*2.25f*K,0,192*2.25f*K);for(int s=1;s<=5;s++)draw(t,V3(0),5.3f*K+(5-s)*1.6f*K,3*K,.16f,0,5*K);draw(t,h8(0x020202),5.3f*K,1.2f,1);draw(t,h8(0xfffeff),0,1,1); }
  std::vector<unsigned char> o(W*H*3);for(int i=0;i<W*H;i++)for(int k=0;k<3;k++)o[i*3+k]=(unsigned char)(clampf(c[i][k])*255+.5f);stbi_write_png(av[2],W,H,3,o.data(),W*3); }
