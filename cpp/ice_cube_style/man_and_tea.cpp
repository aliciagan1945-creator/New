// Original picture in the measured style: an old boatman resting in his cabin on a rainy night, one hand on his chest, tea in the other.
// Build and run: sh build.sh. The drawing itself is in boatman.hpp.
#include "boatman.hpp"
int main(int ac,char**av){
  if(ac<2){fprintf(stderr,"usage: man_and_tea out.ppm [scale=3]\n");return 1;}
  start(ac>2?atof(av[2]):3);cabin();table();body();head();armChest();tableThings();armMug();steam();grade();
  // ===== caption (style.md section 6) =====
  {Font f("Figtree.ttf");const float Z=24.2f;std::string a="Breathe in for ",b="4",c="seconds.";float wa=f.width(a,Z,300),wb=f.width(b,Z,700),x=180-(wa+wb+7)/2,bx=x+wa+3.5f;
   auto txt=[&](const std::string&t,float X,float Y,int w,C col,float al){Mask m=shape([&](cairo_t*c){f.draw(c,t,X,Y,Z,w);});put(blur(m,1.6f),hex(0x000000),.35f,nullptr,0,.6f);put(m,col,al);};
   txt(a,x,127,300,hex(0x787370),1);Mask bf=rrect(bx-3.5f,106,wb+7,28,.4f);put(bf,hex(0x001130),.72f);Mask bs=shape([&](cairo_t*q){cairo_rectangle(q,bx-3.5,106,wb+7,28);cairo_set_line_width(q,1);cairo_stroke(q);});put(bs,hex(0x3a6fd0));
   txt(b,bx,127,700,hex(0xffffff),1);for(P h:{P{bx-3.5f,106},P{bx+wb+3.5f,134}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}
   txt(c,180-f.width(c,Z,700)/2,155,700,hex(0xffffff),1);}
  save(av[1]);
}
