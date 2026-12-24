// Saves the label, leader line and caption as separate transparent pictures. usage: show_labels <folder> <font.ttf>
#define STB_IMAGE_WRITE_IMPLEMENTATION
#define STB_TRUETYPE_IMPLEMENTATION
#include <cstdio>
#include "core/stb_image_write.h"
#include "objects/label_pill.hpp"
#include "objects/leader_line.hpp"
#include "objects/caption.hpp"
static void save(const std::string&p){int x0=W,x1=0,y0=H,y1=0;for(int j=0;j<H;j++)for(int i=0;i<W;i++)if(cover[j*W+i]>.004f){x0=std::min(x0,i);x1=std::max(x1,i);y0=std::min(y0,j);y1=std::max(y1,j);}int w=x1-x0+9,h=y1-y0+9;std::vector<unsigned char> o(w*h*4,0);for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){float a=cover[j*W+i];unsigned char*q=&o[((j-y0+4)*w+i-x0+4)*4];if(a>0)for(int k=0;k<3;k++)q[k]=(unsigned char)(clampf(c[j*W+i][k]/a)*255+.5f);q[3]=(unsigned char)(clampf(a)*255+.5f);}stbi_write_png(p.c_str(),w,h,4,o.data(),w*4);printf("%s %dx%d\n",p.c_str(),w,h);}
int main(int n,char**v){if(n<3)return 1;FILE*f=fopen(v[2],"rb");if(!f)return 1;fseek(f,0,SEEK_END);ttf.resize(ftell(f));rewind(f);if(fread(ttf.data(),1,ttf.size(),f)!=ttf.size())return 1;fclose(f);stbtt_InitFont(&F,ttf.data(),0);W=1080;H=1920;auto clear=[]{c.assign(W*H,V3(0));cover.assign(W*H,0.f);};std::string d=std::string(v[1])+"/pictures/";
  clear();labelPill("BREATHES AIR",1);save(d+"label_pill.png");clear();leaderLine(154,331,1);save(d+"leader_line.png");clear();caption("breathe air.",1,192);save(d+"caption.png");}
