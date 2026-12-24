// Turntable stills of the crocodile alone, for checking the sculpture.
#define STB_IMAGE_WRITE_IMPLEMENTATION
#include <cstring>
#include <functional>
#include "stb_image_write.h"
#include "croc.hpp"
#include "render.hpp"
int main(int c,char**v){float cell=c>1?atof(v[1]):.005f;World w;w.sky.bake();Mesh s=croc::build(cell,[](V3){return true;}),t=croc::teeth(),g=croc::tongue(),e=croc::eyes();printf("verts %zu\n",s.p.size());
  Mesh fl;fl.v({-30,0,-30},{0,1,0},hex(0x8a9a9a),.9f);fl.v({30,0,-30},{0,1,0},hex(0x8a9a9a),.9f);fl.v({30,0,30},{0,1,0},hex(0x8a9a9a),.9f);fl.v({-30,0,30},{0,1,0},hex(0x8a9a9a),.9f);fl.t(0,1,2);fl.t(0,2,3);w.add(fl,xf({0,-1.1f,0},1,0),V3(1),1);for(Mesh*m:{&s,&t,&g,&e})w.add(*m,Xf(),V3(1),2);w.commit();
  float yaw[]={0,.6f,1.25f};float zoom[]={1,1,1};int W=760,H=560;std::vector<unsigned char> o(W*3*H*3);for(int k=0;k<3;k++){Cam C;C.W=W;C.H=H;C.cx=W/2;C.cy=H/2;C.f=1500;C.ap=0;C.yaw=-yaw[k];C.pos=rotY(V3(0,.05f,4.6f),-yaw[k])+V3(-.25f,0,0);Img I=render(w,C,24,1);for(int j=0;j<H;j++)for(int i=0;i<W;i++)for(int q=0;q<3;q++)o[(j*W*3+k*W+i)*3+q]=(unsigned char)(255*l2s(I.c[j*W+i][q]*.85f));}
  stbi_write_png("/tmp/claude-0/s/683286245402/scratchpad/croc/view.png",W*3,H,3,o.data(),W*9);}
