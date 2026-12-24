// Puts the reference frame and the new picture next to each other. usage: side ref.jpg mine.png font.ttf out.png
#define STB_IMAGE_IMPLEMENTATION
#define STB_IMAGE_WRITE_IMPLEMENTATION
#define STB_TRUETYPE_IMPLEMENTATION
#include <cstdio>
#include <vector>
#include <cmath>
#include <algorithm>
#include "library/core/stb_image.h"
#include "library/core/stb_image_write.h"
#include "library/core/stb_truetype.h"
int main(int c,char**v){if(c<5)return 1;const int W=1080,H=1920,G=24,T=96;int OW=W*2+G*3,OH=H+T+G;std::vector<unsigned char> o(OW*OH*3,18);
 for(int s=0;s<2;s++){int w,h,n;unsigned char*p=stbi_load(v[1+s],&w,&h,&n,3);if(!p){printf("cannot read %s\n",v[1+s]);return 1;}for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=std::clamp((i+.5f)*w/W-.5f,0.f,w-1.f),y=std::clamp((j+.5f)*h/H-.5f,0.f,h-1.f);int a=std::min(int(x),w-2),b=std::min(int(y),h-2);x-=a;y-=b;for(int k=0;k<3;k++){auto q=[&](int X,int Y){return float(p[(Y*w+X)*3+k]);};float r=(q(a,b)*(1-x)+q(a+1,b)*x)*(1-y)+(q(a,b+1)*(1-x)+q(a+1,b+1)*x)*y;o[((j+T)*OW+G+s*(W+G)+i)*3+k]=(unsigned char)(r+.5f);}}stbi_image_free(p);}
 FILE*f=fopen(v[3],"rb");if(!f)return 1;fseek(f,0,SEEK_END);std::vector<unsigned char> t(ftell(f));rewind(f);if(fread(t.data(),1,t.size(),f)!=t.size())return 1;fclose(f);stbtt_fontinfo F;stbtt_InitFont(&F,t.data(),0);float k=stbtt_ScaleForPixelHeight(&F,54);const char*L[2]={"REFERENCE (frame 275)","NEW PICTURE (C++)"};for(int s=0;s<2;s++){float x=G+s*(W+G)+6;for(const char*p=L[s];*p;p++){int a,b,w,h,X,Y;stbtt_GetCodepointHMetrics(&F,*p,&a,&b);auto*m=stbtt_GetCodepointBitmap(&F,k,k,*p,&w,&h,&X,&Y);for(int j=0;j<h;j++)for(int i=0;i<w;i++){int q=((66+Y+j)*OW+int(x)+X+i)*3;for(int z=0;z<3;z++)o[q+z]=o[q+z]+(255-o[q+z])*m[j*w+i]/255;}stbtt_FreeBitmap(m,nullptr);x+=a*k;}}
 stbi_write_png(v[4],OW,OH,3,o.data(),OW*3);}
