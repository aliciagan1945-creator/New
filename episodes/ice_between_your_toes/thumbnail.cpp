// Thumbnail, drawn for itself (not a frame of the film). usage: thumb out.ppm   (run from cpp/ice_cube_style)
#include <cstdio>
#define FILM
#include "scenes.cpp"
void word(const char*t,float y,float z,C a,C b){static Font f("Figtree.ttf");float x=180-f.width(t,z,900)/2;auto dr=[&](float gw,float dy){return shape([&](cairo_t*c){cairo_push_group(c);cairo_pop_group_to_source(c);cairo_new_path(c);cairo_set_source_rgba(c,0,0,0,1);f.draw(c,t,x,y+dy,z,900);(void)gw;});};
  Mask m=dr(0,0),o=blur(m,2.6f);for(auto&v:o.v)v=cl(v*9);for(int i=6;i>=0;i--)put(o,hex(0x0b0705),1,nullptr,0,i*.8f);put(blur(o,5),hex(0),.35f,nullptr,0,6);put(o,hex(0x0b0705));put(m,[=](float,float py){return mix(b,a,ss(y-z*.05f,y-z*.65f,py));});}
int main(int c,char**v){if(c<2)return 1;start(3);rng.seed(4);
  wood(hex(0x2a1a0e),hex(0xa87848),200,330,360);towel(176,560,330,330,-.05f,hex(0x4d5a60),hex(0x9fb0b2));{In _(208,520,1.86f,-.03f);foot(5,FAIR);glow(blur(ell(-25,-92,34,34),14),hex(0x9fc4ee),.55f);}
  for(int i=0;i<3;i++){Mask g=shape([=](cairo_t*k){cairo_arc(k,160,338,66+i*17,0,6.2832);cairo_set_line_width(k,3);cairo_stroke(k);});glow(blur(g,2),hex(0xa9d0f8),.55f-.15f*i);}ice(160,338,2.35f,.10f);for(auto q:{K{146,402,5},K{168,411,4},K{158,428,3.2f},K{180,398,3}})bead(q.x,q.y,q.r);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=x/S,q=y/S,k=1.16f*(1-.6f*ss(190,40,q))*(1-.55f*ss(520,640,q))*(1-.25f*ss(110,190,fabsf(u-180)));C&d=img[size_t(y)*W+x];float g=.2126f*d.r+.7152f*d.g+.0722f*d.b;d=mix({g,g,g},d,1.10f);d={cl(d.r*k),cl(d.g*k),cl(d.b*k)};}
  word("ICE HERE",96,68,hex(0xffe14a),hex(0xffa51e));word("3 SECONDS",154,54,hex(0xffffff),hex(0xe9e2d6));save(v[1]);}
