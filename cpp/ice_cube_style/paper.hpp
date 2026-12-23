// "Paper Night": layered cut paper. Every shape is a sheet with its own shadow, a lit cut edge and paper grain. Units 360x640.
#pragma once
#include "paint.hpp"
const C NIGHT=hex(0x121c3a),NAVY=hex(0x1c2c57),BLUE=hex(0x2f4d8a),SKY=hex(0x5b8fd0),ICE=hex(0xa9defa),FROST=hex(0xeaf8ff),CREAM=hex(0xf8ecd4),SAND=hex(0xe6cfa4),MUST=hex(0xf0ae2c),CORAL=hex(0xee5a41),RED=hex(0xc9302b),SKIN=hex(0xe9b286),SKIN2=hex(0xd6946a),SKIN3=hex(0xb9744f),PLUM=hex(0x4a2542),LEAF=hex(0x5f9d63),WOOD=hex(0x9a5f38),INK=hex(0x1a2140);
// In _(x,y,s,r,m): everything drawn while it lives is flipped (m=-1), scaled, turned and moved to (x,y). They nest.
struct In{cairo_matrix_t old;bool was;In(float x,float y,float s=1,float r=0,int m=1):old(PLACE),was(PLACED){cairo_matrix_t n;cairo_matrix_init_translate(&n,x,y);cairo_matrix_rotate(&n,r);cairo_matrix_scale(&n,s*m,s);if(was)cairo_matrix_multiply(&PLACE,&n,&old);else PLACE=n;PLACED=true;}~In(){PLACE=old;PLACED=was;}};
inline C grain(C c,float x,float y){float g=fbm(x*.09f,y*.09f)-.5f,f=noise(x*2.6f,y*1.1f)-.5f,h=noise(x*5.3f+9,y*5.3f)-.5f,l=(300-y)/640*.10f+(180-x)/360*.05f;float k=1+.10f*g+.05f*f+.05f*h+l;return{cl(c.r*k),cl(c.g*k),cl(c.b*k)};}
// one sheet of paper; d = how far it floats above what is behind it
inline void sheet(const Mask&m,const Paint&c,float d=4,float a=1){if(m.v.empty())return;const C sh=hex(0x060a1c);put(blur(m,d*.95f+.6f),sh,.42f*a,nullptr,d*.45f,d*1.0f);put(blur(m,d*.28f+.4f),sh,.38f*a,nullptr,d*.14f,d*.32f);
  put(m,[&](float x,float y){return grain(c(x,y),x,y);},a);inner(m,-.8f,-1.1f,.55f,hex(0x0a0f28),.30f*a);inner(m,.7f,.9f,.5f,hex(0xffffff),.50f*a);}
inline void sheet(const Mask&m,C c,float d=4,float a=1){sheet(m,[c](float,float){return c;},d,a);}
inline Mask uni(const vector<Mask>&v){Mask m;m.x0=m.y0=1<<20;m.x1=m.y1=-(1<<20);for(auto&a:v)if(!a.v.empty()){m.x0=min(m.x0,a.x0);m.y0=min(m.y0,a.y0);m.x1=max(m.x1,a.x1);m.y1=max(m.y1,a.y1);}if(m.x1<m.x0){m=Mask();return m;}m.v.assign(size_t(m.x1-m.x0)*(m.y1-m.y0),0);for(auto&a:v)for(int y=a.y0;y<a.y1;y++)for(int x=a.x0;x<a.x1;x++){float&q=m.v[size_t(y-m.y0)*(m.x1-m.x0)+x-m.x0];q=max(q,a.at(x,y));}return m;}
inline Mask cut(const Mask&a,const Mask&b){Mask m=a;for(int y=a.y0;y<a.y1;y++)for(int x=a.x0;x<a.x1;x++)m.v[size_t(y-a.y0)*(a.x1-a.x0)+x-a.x0]*=1-b.at(x,y);return m;}
inline void slit(const vector<P>&p,float w,C c=INK,float a=1){Mask m=taper(p,w,.1f);put(m,c,a);put(m,hex(0xffffff),.18f*a,nullptr,.35f,.5f);}     // a fine knife cut
inline Font&figtree(){static Font f("Figtree.ttf");return f;}
inline Mask letters(const std::string&t,float x,float y,float z,int w=800,int al=0){Font&f=figtree();float q=f.width(t,z,w);x-=al==1?q/2:al==2?q:0;return shape([&](cairo_t*c){f.draw(c,t,x,y,z,w);});}
inline Mask star(float x,float y,float r,int n=5,float in=.45f,float rot=0){return shape([&](cairo_t*c){for(int i=0;i<2*n;i++){float a=-1.5708f+rot+i*3.14159f/n,q=i&1?r*in:r;cairo_line_to(c,x+cosf(a)*q,y+sinf(a)*q);}cairo_close_path(c);cairo_fill(c);});}
inline Mask flake(float x,float y,float r,float rot=0){return shape([&](cairo_t*c){cairo_set_line_width(c,r*.15f);for(int i=0;i<6;i++){float a=rot+i*1.0472f,u=cosf(a),v=sinf(a);cairo_move_to(c,x,y);cairo_line_to(c,x+u*r,y+v*r);for(float k:{.5f,.76f})for(int s=-1;s<=1;s+=2){float b=a+s*.9f;cairo_move_to(c,x+u*r*k,y+v*r*k);cairo_line_to(c,x+u*r*k+cosf(b)*r*.26f,y+v*r*k+sinf(b)*r*.26f);}}cairo_stroke(c);});}
// wavy ring of paper round a hole: the walls of the shadow box
inline Mask wall(float in,float amp,int seed,float topx=0){vector<P> p;for(int i=0;i<44;i++){float t=i/44.f*6.2832f,c=cosf(t),s=sinf(t),e=.36f,x=powf(fabsf(c),e)*(c<0?-1:1),y=powf(fabsf(s),e)*(s<0?-1:1);float k=(noise(i*.55f+seed*17,seed)-.5f)*2*amp*(i>40?(44-i)/4.f:1);p.push_back({180+x*(180-in-k),320+topx+y*(320-in*1.15f-k-(topx?topx:0))});}auto q=curve(p,true,8);
  return shape([&](cairo_t*c){cairo_set_fill_rule(c,CAIRO_FILL_RULE_EVEN_ODD);cairo_rectangle(c,-60,-60,480,760);cairo_new_sub_path(c);trace(c,q);cairo_close_path(c);cairo_fill(c);});}
inline void walls(C a,C b,C c,float w=1){sheet(wall(18*w,7,3),a,7);sheet(wall(10*w,6,5),b,6);sheet(wall(3*w,4,8),c,5);}
inline void fillAll(C a,C b){sheet(shape([](cairo_t*c){cairo_rectangle(c,-20,-20,400,680);cairo_fill(c);}),[=](float,float y){return mix(a,b,y/640);},0);}
inline void start(float scale){S0=S=scale;W=360*scale;H=640*scale;img.assign(size_t(W)*H,{0,0,0});rng.seed(5);}
inline void save(const char*p){FILE*f=fopen(p,"wb");if(!f){perror(p);exit(1);}fprintf(f,"P6 %d %d 255\n",W,H);vector<unsigned char> u(size_t(W)*H*3);for(size_t i=0;i<img.size();i++)for(int k=0;k<3;k++)u[i*3+k]=cl((&img[i].r)[k]*255+.5f,0,255);fwrite(u.data(),1,u.size(),f);fclose(f);}
inline void finish(){for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=(x/S-180)/180,v=(y/S-320)/320,k=1.04f-.26f*powf(cl((u*u*.7f+v*v)*.62f),1.6f);C&d=img[size_t(y)*W+x];float g=.3f*d.r+.59f*d.g+.11f*d.b;d=mix({g,g,g},d,1.07f);d={cl(d.r*k),cl(d.g*k),cl(d.b*k)};}}
// captions: cream paper strips with ink words. '/' new line, '#' before a word = its own coral tag
inline void caption(const std::string&t,float y0=112){vector<vector<std::pair<std::string,bool>>> ln(1);std::string s;for(char ch:t+" "){if(ch!=' '){s+=ch;continue;}if(s=="/")ln.emplace_back();else if(!s.empty())ln.back().push_back({s[0]=='#'?s.substr(1):s,s[0]=='#'});s.clear();}
  const float Z=23;for(size_t l=0;l<ln.size();l++){float sp=6.2f,w=-sp;for(auto&q:ln[l])w+=figtree().width(q.first,Z,800)+(q.second?12:0)+sp;float x=180-w/2,y=y0+l*35;In r(180,y,1,(l&1?.012f:-.014f));In b(-180,-y);sheet(rrect(x-11,y-22,w+22,31,3.2f),CREAM,5);
    for(auto&q:ln[l]){float k=figtree().width(q.first,Z,800);if(q.second){In t(x+k/2+6,y-7,1,-.03f);sheet(rrect(-k/2-7,-17.5f,k+14,33,3.2f),CORAL,4);put(letters(q.first,0,8,Z,800,1),hex(0xffffff));x+=k+12+sp;}else{put(letters(q.first,x,y,Z),INK);x+=k+sp;}}}}
inline void label(const std::string&t,float x,float y,C c=MUST,float z=12,float rot=-.03f){float w=figtree().width(t,z,800);In r(x,y,1,rot);sheet(rrect(-w/2-8,-z*.95f,w+16,z*1.75f,2.4f),c,3.4f);put(letters(t,0,z*.27f,z,800,1),c.r+c.g+c.b>1.6f?INK:hex(0xffffff));}
