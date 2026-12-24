// Grade, painted finish on the background, then the graphics from the style file (label, leader, caption).
#define STB_IMAGE_WRITE_IMPLEMENTATION
#define STB_TRUETYPE_IMPLEMENTATION
#include <cstdio>
#include <cstring>
#include <string>
#include "library/core/stb_image_write.h"
#include "library/objects/label_pill.hpp"
#include "library/objects/leader_line.hpp"
#include "library/objects/caption.hpp"
static std::vector<float> z;static std::vector<int> id;
int main(int ac,char**av){ FILE*f=fopen(av[1],"rb");fread(&W,4,1,f);fread(&H,4,1,f);c.resize(W*H);z.resize(W*H);id.resize(W*H);fread(c.data(),12,W*H,f);fread(z.data(),4,W*H,f);fread(id.data(),4,W*H,f);fclose(f);float EX=ac>4?atof(av[4]):1,SAT=ac>5?atof(av[5]):1.12f,CON=ac>6?atof(av[6]):1;bool gfx=ac<8||atoi(av[7]);
  float K=W/1080.f;
  // painted finish: eight-sector smoothing that keeps edges, on everything except the animal
  std::vector<V3> g(W*H);
#pragma omp parallel for
  for(int i=0;i<W*H;i++){V3 q=c[i]*EX;for(int k=0;k<3;k++){float x=std::max(0.f,q[k]);x=x<.62f?x:.62f+.38f*(1-std::exp(-(x-.62f)/.38f));q[k]=l2s(x);}float l=lum(q);q=V3(l)+(q-V3(l))*SAT;for(int k=0;k<3;k++)q[k]=clampf(.42f+(q[k]-.42f)*CON);g[i]=q;}
  c=g;
#pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){int o=id[j*W+i];if(o==2||o==4)continue;int R=std::max(1,int((o==3?3.2f:4.6f)*K+.5f));V3 m[8];float s2[8]={0},n[8]={0};for(auto&a:m)a=V3(0);for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){if(x*x+y*y>R*R+1)continue;int X=std::clamp(i+x,0,W-1),Y=std::clamp(j+y,0,H-1);int q=id[Y*W+X];if((q==2||q==4))continue;int k=(x||y)?int((std::atan2(float(y),float(x))+3.14159f)/.7853982f)&7:0;V3 p=g[Y*W+X];float l=lum(p);m[k]+=p;s2[k]+=l*l;n[k]++;}V3 out(0);float ws=0;for(int k=0;k<8;k++){if(n[k]<2)continue;V3 a=m[k]/n[k];float l=lum(a);float va=std::max(0.f,s2[k]/n[k]-l*l);float w=1/std::pow(1+255*std::sqrt(va)*.55f,5.f);out+=a*w;ws+=w;}if(ws>0){float mixk=o==0?.6f:o==3?.55f:.85f;c[j*W+i]=mix(g[j*W+i],out/ws,mixk);}}
  if(gfx){ FILE*q=fopen(av[3],"rb");fseek(q,0,SEEK_END);ttf.resize(ftell(q));rewind(q);fread(ttf.data(),1,ttf.size(),q);fclose(q);stbtt_InitFont(&F,ttf.data(),0);
    leaderLine(ac>8?atof(av[8]):185,ac>9?atof(av[9]):375,K);labelPill("BREATHES AIR",K);caption("breathe air.",K,192); }
  std::vector<unsigned char> o(W*H*3);for(int i=0;i<W*H;i++)for(int k=0;k<3;k++)o[i*3+k]=(unsigned char)(clampf(c[i][k])*255+.5f);stbi_write_png(av[2],W,H,3,o.data(),W*3); }
