// Thumbnail, drawn for itself (not a frame of the film). usage: thumb out.ppm   (run from cpp/ice_cube_style)
#include <cstdio>
#define FILM
#include "scenes.cpp"
void word(const char*t,float y,float z,C a,C b){static Font f("Figtree.ttf");float x=180-f.width(t,z,900)/2;auto dr=[&](float gw,float dy){return shape([&](cairo_t*c){cairo_push_group(c);cairo_pop_group_to_source(c);cairo_new_path(c);cairo_set_source_rgba(c,0,0,0,1);f.draw(c,t,x,y+dy,z,900);(void)gw;});};
  Mask m=dr(0,0),o=blur(m,2.6f);for(auto&v:o.v)v=cl(v*9);for(int i=6;i>=0;i--)put(o,hex(0x0b0705),1,nullptr,0,i*.8f);put(blur(o,5),hex(0),.35f,nullptr,0,6);put(o,hex(0x0b0705));put(m,[=](float,float py){return mix(b,a,ss(y-z*.05f,y-z*.65f,py));});}
int main(int c,char**v){if(c<2)return 1;start(3);rng.seed(4);camera(182,287,1.22f);
  PART=0;glassChest();glow(blur(ell(182,290,110,120),44),hex(0xffb060),.38f);PART=1;glassChest();PART=2;glassChest();PART=3;glassChest();PART=-1;glow(blur(ell(184,480,60,70),26),hex(0xff8a4a),.38f);
  Man o;o.dens=1.5f;o.wide=.8f;head(o);airStream({{30,388},{92,372},{146,342},{176,326},{182,316}},13,AIR,1);airStream({{330,384},{272,368},{220,340},{200,327},{194,317}},13,AIR,1);
  screen();for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=x/S,q=y/S,k=1.22f*(1-.55f*ss(150,40,q))*(1-.55f*ss(520,640,q))*(1-.25f*ss(110,190,fabsf(u-180)));C&d=img[size_t(y)*W+x];float g=.2126f*d.r+.7152f*d.g+.0722f*d.b;d=mix({g,g,g},d,1.12f);d={cl(d.r*k),cl(d.g*k),cl(d.b*k)};}
  word("DON'T",96,86,hex(0xffe14a),hex(0xffa51e));word("BREATHE OUT",153,49,hex(0xffffff),hex(0xe9e2d6));save(v[1]);}
