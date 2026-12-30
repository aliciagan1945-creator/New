// Thumbnail, drawn for itself (not a frame of the film). usage: thumb out.ppm   (run from cpp/ice_cube_style)
#include <cstdio>
#define FILM
#include "scenes.cpp"
void word(const char*t,float y,float z,C a,C b){static Font f("Figtree.ttf");float x=180-f.width(t,z,900)/2;auto dr=[&](float gw,float dy){return shape([&](cairo_t*c){cairo_push_group(c);cairo_pop_group_to_source(c);cairo_new_path(c);cairo_set_source_rgba(c,0,0,0,1);f.draw(c,t,x,y+dy,z,900);(void)gw;});};
  Mask m=dr(0,0),o=blur(m,2.6f);for(auto&v:o.v)v=cl(v*9);for(int i=6;i>=0;i--)put(o,hex(0x0b0705),1,nullptr,0,i*.8f);put(blur(o,5),hex(0),.35f,nullptr,0,6);put(o,hex(0x0b0705));put(m,[=](float,float py){return mix(b,a,ss(y-z*.05f,y-z*.65f,py));});}
int main(int c,char**v){if(c<2)return 1;start(3);rng.seed(4);
  aisle();blurImage(6);{In _(186,392,1.78f,.10f);glow(blur(ell(0,0,96,110),50),hex(0xffb060),.40f);danaBody();danaFace({.62f,.50f,-.2f,.5f,0,1,1.3f});}
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=x/S,q=y/S,d=hypotf(u-186,(q-390)*.72f),k=1.26f*(1-.86f*ss(120,250,d))*(1-.5f*ss(190,60,q));C&p=img[size_t(y)*W+x];float g=.2126f*p.r+.7152f*p.g+.0722f*p.b;p=mix({g,g,g},p,1.12f);p={cl(p.r*k),cl(p.g*k),cl(p.b*k)};}
  word("FAINTING?",92,62,hex(0xffe14a),hex(0xffa51e));word("DO THIS FAST",145,47,hex(0xffffff),hex(0xe9e2d6));save(v[1]);}
