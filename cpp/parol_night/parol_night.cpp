// "Parol Night": an original picture drawn to the numbers in ../../reference/be_kind_for_no_reason/style.md
// Build: ./build.sh      Run: ./parol_night out.png
// Characters are 2D vector shapes (Cairo). Water, light, blur, glow and vignette are computed per pixel below.
#include <cairo/cairo.h>
#include <array>
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <thread>
#include <functional>
using std::vector; using std::max; using std::min;
const int W=1080,H=1920; const float PI=3.14159265f;
// ---------- numbers from style.md ----------
const float HEAD=120;                       // section 5: 6.2% of frame height (measured range 3.1 to 7.9)
const float INK=HEAD*.061f;                 // section 5: outline = 6.1% of head width, one weight for the whole figure
const float TORSO=.51f,THIGH=.46f,SHIN=.45f,ARM=.41f;      // section 5: outer limb width / head width
const float FG_BLUR=17;                     // section 6: foreground blur sigma at 1080
const float FAR_LIMB=.74f;                  // section 6: far limb brightness / near limb
const float CORNER=.78f;                    // section 6: corners 0.78 or darker, starting 70% of the way out
const float PAROL_X=556,PAROL_Y=915;        // the light in the middle of the story
const float SHORE=1130,WATER=1462;          // far waterline, near waterline
// ---------- small maths ----------
struct C{float r,g,b;}; static C hex(int h){return{(h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f};}
static float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} static float mx(float a,float b,float t){return a+(b-a)*t;} static C mx(C a,C b,float t){return{mx(a.r,b.r,t),mx(a.g,b.g,t),mx(a.b,b.b,t)};}
static float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static float hsh(int x,int y=0){unsigned h=x*374761393u+y*668265263u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
static float noi(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mx(mx(hsh(i,j),hsh(i+1,j),u),mx(hsh(i,j+1),hsh(i+1,j+1),u),v);}
static float fbm(float x,float y){float s=0,a=.5f;for(int i=0;i<4;i++){s+=a*noi(x,y);x=x*2.03f+7;y=y*2.03f+3;a*=.5f;}return s/.9375f;}
static void rows(std::function<void(int)> f){int n=max(1u,std::thread::hardware_concurrency());vector<std::thread> t;for(int k=0;k<n;k++)t.emplace_back([=]{for(int y=k;y<H;y+=n)f(y);});for(auto&a:t)a.join();}
// ---------- picture layers (premultiplied float) ----------
struct Img{vector<float> p; Img():p(W*H*4,0.f){} float*at(int x,int y){return&p[(y*W+x)*4];} const float*at(int x,int y)const{return&p[(y*W+x)*4];}};
struct Layer{cairo_surface_t*s;cairo_t*c; Layer(){s=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);c=cairo_create(s);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);} ~Layer(){cairo_destroy(c);cairo_surface_destroy(s);}
  Img img(){cairo_surface_flush(s);Img o;unsigned char*d=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);for(int y=0;y<H;y++)for(int x=0;x<W;x++){auto*q=d+y*st+x*4;float*z=o.at(x,y);z[0]=q[2]/255.f;z[1]=q[1]/255.f;z[2]=q[0]/255.f;z[3]=q[3]/255.f;}return o;}};
static void blur(Img&a,float s){ int r=ceilf(s*3); vector<float>k(2*r+1);float t=0;for(int i=-r;i<=r;i++)t+=k[i+r]=expf(-i*i/(2*s*s));for(auto&v:k)v/=t; Img b;
  rows([&](int y){for(int x=0;x<W;x++){float*o=b.at(x,y);for(int i=-r;i<=r;i++){const float*q=a.at(min(max(x+i,0),W-1),y);for(int c=0;c<4;c++)o[c]+=q[c]*k[i+r];}}});
  rows([&](int y){for(int x=0;x<W;x++){float s4[4]={0,0,0,0};for(int i=-r;i<=r;i++){const float*q=b.at(x,min(max(y+i,0),H-1));for(int c=0;c<4;c++)s4[c]+=q[c]*k[i+r];}for(int c=0;c<4;c++)a.at(x,y)[c]=s4[c];}});}
static void over(Img&d,const Img&s,float al=1){rows([&](int y){for(int x=0;x<W;x++){float*o=d.at(x,y);const float*q=s.at(x,y);float k=1-q[3]*al;for(int c=0;c<4;c++)o[c]=o[c]*k+q[c]*al;}});}
static void lightUp(Img&d,const Img&s,float k=1){rows([&](int y){for(int x=0;x<W;x++){float*o=d.at(x,y);const float*q=s.at(x,y);for(int c=0;c<3;c++)o[c]=1-(1-min(o[c],1.f))*(1-cl(q[c]*k));}});}   // screen
// ---------- pen ----------
typedef cairo_t*T; struct P{float x,y;};
static void col(T c,C a,float al=1){cairo_set_source_rgba(c,a.r,a.g,a.b,al);} static void col(T c,int h,float al=1){col(c,hex(h),al);}
const int BLACK=0x07060c;
static void poly(T c,const vector<P>&v,bool close=false){cairo_new_path(c);cairo_move_to(c,v[0].x,v[0].y);for(size_t i=1;i<v.size();i++)cairo_line_to(c,v[i].x,v[i].y);if(close)cairo_close_path(c);}
static void smooth(T c,const vector<P>&v,bool close=false){ int n=v.size();cairo_new_path(c);cairo_move_to(c,v[0].x,v[0].y);auto g=[&](int i){return close?v[(i+n)%n]:v[min(max(i,0),n-1)];};
  for(int i=0;i<(close?n:n-1);i++){P a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);cairo_curve_to(c,b.x+(d.x-a.x)/6,b.y+(d.y-a.y)/6,d.x-(e.x-b.x)/6,d.y-(e.y-b.y)/6,d.x,d.y);}if(close)cairo_close_path(c);}
static void line(T c,int h,float w,float al=1){col(c,h,al);cairo_set_line_width(c,w);cairo_stroke(c);}
static void inked(T c,C f,float ink=INK){col(c,f);cairo_fill_preserve(c);col(c,BLACK);cairo_set_line_width(c,ink);cairo_stroke(c);} static void inked(T c,int f,float ink=INK){inked(c,hex(f),ink);}
static void circ(T c,float x,float y,float r){cairo_new_path(c);cairo_arc(c,x,y,r,0,2*PI);}
static void ell(T c,float x,float y,float a,float b,float rot=0){cairo_new_path(c);cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,rot);cairo_scale(c,a,b);cairo_arc(c,0,0,1,0,2*PI);cairo_restore(c);}
static void rect(T c,float x,float y,float w,float h,float r=0){cairo_new_path(c);if(r<=0){cairo_rectangle(c,x,y,w,h);return;}cairo_arc(c,x+w-r,y+r,r,-PI/2,0);cairo_arc(c,x+w-r,y+h-r,r,0,PI/2);cairo_arc(c,x+r,y+h-r,r,PI/2,PI);cairo_arc(c,x+r,y+r,r,PI,1.5f*PI);cairo_close_path(c);}
static void limb(T c,const vector<P>&v,float w,C f,float ink=INK){poly(c,v);col(c,BLACK);cairo_set_line_width(c,w);cairo_stroke_preserve(c);col(c,f);cairo_set_line_width(c,w-2*ink);cairo_stroke(c);}
static void vgrad(T c,float y0,float y1,vector<std::pair<float,int>> s,float al=1){auto*p=cairo_pattern_create_linear(0,y0,0,y1);for(auto&a:s){C k=hex(a.second);cairo_pattern_add_color_stop_rgba(p,a.first,k.r,k.g,k.b,al);}cairo_set_source(c,p);cairo_pattern_destroy(p);}
static void rgrad(T c,float x,float y,float r,int h,float a){C k=hex(h);auto*p=cairo_pattern_create_radial(x,y,0,x,y,r);for(int i=0;i<=8;i++){float t=i/8.f;cairo_pattern_add_color_stop_rgba(p,t,k.r,k.g,k.b,a*powf(1-t,2.2f));}cairo_set_source(c,p);cairo_pattern_destroy(p);circ(c,x,y,r);cairo_fill(c);}
static vector<P> star(float x,float y,float R,float r,float rot=0){vector<P>v;for(int i=0;i<10;i++){float a=rot-PI/2+i*PI/5,k=i%2?r:R;v.push_back({x+k*cosf(a),y+k*sinf(a)});}return v;}
// ---------- parol: a star lantern with a ring and two tassels ----------
static void parol(T c,float x,float y,float R,int a,int b,float rot,float ink,bool big){
  for(int s=-1;s<=1;s+=2){ float an=PI/2-s*.63f+rot; P t{x+R*.97f*cosf(an),y+R*.97f*sinf(an)}; int n=big?7:3; for(int i=0;i<n;i++){float k=(i-(n-1)/2.f)*R*.055f;smooth(c,{t,{t.x+k*.7f-R*.05f,t.y+R*.3f},{t.x+k*1.5f-R*.14f,t.y+R*.58f+fabsf(k)*-.5f}});if(big&&i%2==0){}line(c,BLACK,R*.055f+ink*.9f);} for(int i=0;i<n;i++){float k=(i-(n-1)/2.f)*R*.055f;smooth(c,{t,{t.x+k*.7f-R*.05f,t.y+R*.3f},{t.x+k*1.5f-R*.14f,t.y+R*.58f-fabsf(k)*.5f}});line(c,i%2?b:a,R*.06f);} }
  if(big){circ(c,x,y,R*1.02f);line(c,BLACK,R*.07f+ink*1.5f);circ(c,x,y,R*1.02f);line(c,0xffd98a,R*.07f); for(int i=0;i<20;i++){float an=rot+i*PI/10;circ(c,x+R*1.02f*cosf(an),y+R*1.02f*sinf(an),R*.045f);col(c,i%2?0xff6f7d:0x7ff0d8);cairo_fill(c);} }
  auto v=star(x,y,R,R*.45f,rot); poly(c,v,true); auto*p=cairo_pattern_create_radial(x,y,0,x,y,R); C A=hex(a),B=hex(b); cairo_pattern_add_color_stop_rgb(p,0,1,.99,.9);cairo_pattern_add_color_stop_rgb(p,.38,mx(A,hex(0xffffff),.45f).r,mx(A,hex(0xffffff),.45f).g,mx(A,hex(0xffffff),.45f).b);cairo_pattern_add_color_stop_rgb(p,1,A.r,A.g,A.b);cairo_set_source(c,p);cairo_pattern_destroy(p);cairo_fill(c);
  for(int i=0;i<10;i+=2){ poly(c,{{x,y},v[i],v[(i+1)%10]},true);col(c,B,big?.55f:.45f);cairo_fill(c);}      // folded facets
  if(big)for(int i=0;i<10;i++){poly(c,{{x,y},v[i]});line(c,0xa84a18,2.2f,.7f);}
  poly(c,v,true);line(c,BLACK,ink); if(big){circ(c,x,y,R*.15f);inked(c,0xfffbe0,ink*.55f);}
}
// ---------- background ----------
static void sky(Img&I){ rows([&](int y){for(int x=0;x<W;x++){ float t=y/(float)SHORE; C a=t<.45f?mx(hex(0x141a3c),hex(0x2a2f66),t/.45f):t<.8f?mx(hex(0x2a2f66),hex(0x5a4a86),(t-.45f)/.35f):mx(hex(0x5a4a86),hex(0xc07a92),cl((t-.8f)/.2f));
   float n=fbm(x*.0022f+3,y*.009f),m=ss(.50f,.78f,n)*(1-ss(.75f,.98f,t)); a=mx(a,mx(hex(0x3c3f7a),hex(0x8a6c9c),t),m*.55f);                                // long soft clouds
   float d=hypotf(x-235,y-315); float g=expf(-powf(d/210,1.25f)); a=mx(a,hex(0xb9c4f2),g*.62f);                       // moon halo
   float*o=I.at(x,y);o[0]=a.r;o[1]=a.g;o[2]=a.b;o[3]=1; }});}
static void skyThings(T c){ for(int i=0;i<150;i++){float x=hsh(i,1)*W,y=hsh(i,2)*760,r=.9f+2.1f*powf(hsh(i,3),3);if(hypotf(x-235,y-315)<130)continue;circ(c,x,y,r);col(c,0xf3efff,.35f+.6f*hsh(i,4)*(1-y/900));cairo_fill(c);}
  for(P s:{P{820,190},P{560,120},P{955,420}}){for(int k=0;k<2;k++){float a=k*PI/2;poly(c,{{s.x-13*cosf(a),s.y-13*sinf(a)},{s.x+13*cosf(a),s.y+13*sinf(a)}});line(c,0xffffff,1.8f,.75f);}circ(c,s.x,s.y,3);col(c,0xffffff);cairo_fill(c);}
  circ(c,235,315,66);col(c,0xfdf8e6);cairo_fill(c); circ(c,235,315,66);cairo_save(c);cairo_clip(c); for(auto q:{std::array<float,3>{212,298,17},{262,336,12},{248,282,8},{218,346,9}}){circ(c,q[0],q[1],q[2]);col(c,0xe4dcc8,.75f);cairo_fill(c);} circ(c,262,330,84);cairo_new_sub_path(c);cairo_arc_negative(c,215,297,72,2*PI,0);cairo_set_fill_rule(c,CAIRO_FILL_RULE_EVEN_ODD);col(c,0xb8b2d8,.35f);cairo_fill(c);cairo_restore(c); }
static void hills(T c,int k){ vector<P>v={{-20,SHORE+6}}; for(int x=-20;x<=1100;x+=20){float h=k==0?150*expf(-powf((x-720)/210.f,2))+120*expf(-powf((x-160)/260.f,2))+70:62*expf(-powf((x-420)/230.f,2))+74*expf(-powf((x-1010)/200.f,2))+34; v.push_back({(float)x,SHORE-h-14*noi(x*.02f+k*9,k)});} v.push_back({1100,SHORE+6});poly(c,v,true); if(k==0)vgrad(c,900,SHORE,{{0,0x5b4d8c},{1,0x9a6d95}});else vgrad(c,1020,SHORE,{{0,0x3a3a72},{1,0x5e4f86}});cairo_fill(c);
  if(k){for(int i=0;i<26;i++){float x=hsh(i,31)*W,y=SHORE-10-34*hsh(i,32);circ(c,x,y,2.6f+2*hsh(i,33));col(c,i%4==0?0xff9f7a:0xffd989,.95f);cairo_fill(c);}   // village lights
    for(int i=0;i<7;i++){float x=60+i*165+40*hsh(i,40),y=SHORE-52-34*hsh(i,41);smooth(c,{{x,SHORE},{x+5,(y+SHORE)/2},{x+14,y}});line(c,0x2c2d5c,4.5f);for(int j=0;j<7;j++){float a=PI+.15f+j*.47f;smooth(c,{{x+14,y},{x+14+20*cosf(a),y+17*sinf(a)},{x+14+36*cosf(a),y+24*sinf(a)+15}});line(c,0x2c2d5c,4.6f);}} } }
static void window_(T c,float x,float y,float w,float h,bool person){ rect(c,x-9,y-9,w+18,h+18,4);col(c,0x2a1c2c);cairo_fill(c); rect(c,x,y,w,h);vgrad(c,y,y+h,{{0,0xffe9a8},{.55f,0xffc766},{1,0xf39a4a}});cairo_fill(c);
  if(person){cairo_save(c);rect(c,x,y,w,h);cairo_clip(c);circ(c,x+w*.62f,y+h*.52f,w*.135f);col(c,0x8a4f38,.75f);cairo_fill(c);rect(c,x+w*.62f-w*.16f,y+h*.68f,w*.32f,h*.4f,w*.12f);col(c,0x8a4f38,.75f);cairo_fill(c);cairo_restore(c);}
  for(int i=1;i<3;i++){poly(c,{{x+w*i/3,y},{x+w*i/3,y+h}});line(c,0x5a3630,5);}for(int i=1;i<3;i++){poly(c,{{x,y+h*i/3},{x+w,y+h*i/3}});line(c,0x5a3630,5);}
  poly(c,{{x+4,y+h*.42f},{x+w*.42f,y+4},{x+w*.62f,y+4},{x+4,y+h*.62f}},true);col(c,0xffffff,.16f);cairo_fill(c); }
static void house(T c){ const float x0=622,x1=1040,f=1000,e=704;
  for(float x:{650.f,745.f,846.f,946.f,1022.f}){limb(c,{{x,f},{x+(x-840)*.03f,1248}},21,hex(0x4b3a50),3);for(int i=1;i<4;i++){poly(c,{{x-8,f+i*62.f},{x+8,f+i*62.f}});line(c,0x33263c,3);}}   // stilts
  poly(c,{{655,1185},{838,1030}});line(c,0x33263c,13);poly(c,{{655,1185},{838,1030}});line(c,0x4b3a50,8);poly(c,{{1015,1185},{850,1030}});line(c,0x33263c,13);poly(c,{{1015,1185},{850,1030}});line(c,0x4b3a50,8);
  rect(c,x0,e,x1-x0,f-e);vgrad(c,e,f,{{0,0x4d3548},{1,0x7a5455}});cairo_fill(c);
  cairo_save(c);rect(c,x0,e,x1-x0,f-e);cairo_clip(c); for(int j=0;j*30<f-e;j++)for(int i=0;i*30<x1-x0;i++)for(int k=0;k<3;k++){float x=x0+i*30,y=e+j*30;bool hz=(i+j)%2;if(hz)rect(c,x-3,y+k*10+1,36,8,2.5f);else rect(c,x+k*10+1,y-3,8,36,2.5f);col(c,hz?0xa9785f:0x86594f,.42f+.16f*hsh(i*3+k,j));cairo_fill(c);}   // woven sawali wall
  vgrad(c,e,e+90,{{0,0x140e24},{1,0x140e24}},.42f);poly(c,{{x0,e},{x1,e},{x1,e+44},{x0,e+44}},true);cairo_fill(c);cairo_restore(c);
  for(float x:{x0,744.f,x1}){poly(c,{{x,e},{x,f}});line(c,0x2a1c2c,15);poly(c,{{x,e},{x,f}});line(c,0x805a50,9);}
  window_(c,784,772,150,150,true);window_(c,657,782,56,128,false);
  poly(c,{{780,765},{938,765},{958,716},{762,716}},true);col(c,0x6c4a48);cairo_fill_preserve(c);line(c,0x2a1c2c,4);for(int i=0;i<9;i++){float t=i/8.f;poly(c,{{mx(780,938,t),765},{mx(762,958,t),716}});line(c,0x2a1c2c,2.2f,.6f);}   // propped shutter
  rect(c,x0-30,f-4,x1-x0+60,22,6);col(c,0x8a6354);cairo_fill_preserve(c);line(c,0x2a1c2c,4);
  // window box flowers
  rect(c,790,930,138,24,5);col(c,0x5b3b3e);cairo_fill_preserve(c);line(c,0x2a1c2c,3.5f);for(int i=0;i<12;i++){float x=797+i*11,y=926-9*hsh(i,71);circ(c,x,y,8.5f);col(c,0x3f6a55);cairo_fill(c);}for(int i=0;i<8;i++){circ(c,801+i*16,919-8*hsh(i,72),5.5f);col(c,i%2?0xff8fa0:0xffd36e);cairo_fill(c);}
  // nipa roof
  vector<P> r={{560,722},{700,520},{770,446},{905,446},{975,520},{1110,722}}; poly(c,r,true);vgrad(c,446,722,{{0,0x8c6a78},{.5f,0x6b4d62},{1,0x4a3650}});cairo_fill(c); cairo_save(c);poly(c,r,true);cairo_clip(c);
  for(int j=0;j<8;j++){float y=470+j*36;vector<P>v={{520,y-46}};for(int i=0;i<=44;i++)v.push_back({530+i*14.f,y+(i%2?9:0)+7*hsh(i,j+90)});v.push_back({1130,y-46});poly(c,v,true);vgrad(c,y-46,y+14,{{0,0x3b2a46},{.4f,0x7d5c6e},{1,0x9a7680}},.62f);cairo_fill(c);} for(int i=0;i<260;i++){float x=540+hsh(i,95)*590,y=450+hsh(i,96)*270,s=(x-838)*.09f;poly(c,{{x,y},{x+s,y+24+16*hsh(i,97)}});line(c,hsh(i,98)>.5f?0xb08a8c:0x33243e,2.2f,.5f);} cairo_restore(c);
  poly(c,r,true);line(c,0x241829,5); poly(c,{{752,450},{922,450}});line(c,0x241829,24);poly(c,{{752,450},{922,450}});line(c,0xa07c7c,15); poly(c,{{750,452},{724,414}});line(c,0x241829,14);poly(c,{{750,452},{724,414}});line(c,0xa07c7c,7);poly(c,{{924,452},{950,414}});line(c,0x241829,14);poly(c,{{924,452},{950,414}});line(c,0xa07c7c,7); }
struct Lan{float x,y;int a,b;}; static vector<Lan> lans; static P wireAt(float t){return{mx(66,726,t),mx(440,424,t)+4*92*t*(1-t)};}
static void wire(T c){ limb(c,{{66,430},{60,1262}},22,hex(0x5a4658),4);for(int i=0;i<8;i++){poly(c,{{57,500+i*92.f},{72,500+i*92.f}});line(c,0x32253a,4);} vector<P>v;for(int i=0;i<=20;i++)v.push_back(wireAt(i/20.f));smooth(c,v);line(c,0x15101f,4.5f);
  int A[]={0xff7a86,0xffc64a,0x5fe0c0,0xff9b4d,0x86b8ff},B[]={0xffd0c0,0xff8a3c,0xd8ffe8,0xffe07a,0xe8d8ff}; for(int i=0;i<5;i++){float t=.13f+i*.175f;P q=wireAt(t);poly(c,{q,{q.x,q.y+20}});line(c,0x15101f,3);lans.push_back({q.x,q.y+52,A[i],B[i]});parol(c,q.x,q.y+52,33,A[i],B[i],.08f*(i%2?1:-1),4,false);} }
// ---------- story layer ----------
static void bamboo(T c,float x0,float x1,float y,float r,int f){rect(c,x0,y-r,x1-x0,2*r,r*.8f);vgrad(c,y-r,y+r,{{0,f==0?0xe0b478:0xc89a68},{.55f,f==0?0xb88452:0x9c7050},{1,0x6e4b40}});cairo_fill_preserve(c);line(c,BLACK,INK*.85f);for(float x=x0+60+(f*47);x<x1;x+=118){poly(c,{{x,y-r+3},{x,y+r-3}});line(c,BLACK,4);poly(c,{{x+7,y-r+5},{x+7,y+r-6}});line(c,0xf0cf98,2.5f,.7f);}}
static void pier(T c){ for(float x:{636.f,850.f,1046.f}){limb(c,{{x,1330},{x-3,WATER+14}},42,hex(0x8a6250));for(int i=0;i<2;i++){poly(c,{{x-14,1378+i*46.f},{x+13,1378+i*46.f}});line(c,BLACK,4);}} poly(c,{{652,1445},{838,1352}});line(c,BLACK,26);poly(c,{{652,1445},{838,1352}});line(c,0x74524a,12);poly(c,{{866,1445},{1034,1352}});line(c,BLACK,26);poly(c,{{866,1445},{1034,1352}});line(c,0x74524a,12);
  bamboo(c,604,1120,1346,17,1);bamboo(c,584,1120,1311,19,0); }
static void post(T c){ limb(c,{{612,1330},{612,1216}},40,hex(0xa97a58));ell(c,612,1204,17,8);col(c,0xe8c08a);cairo_fill(c); for(int i=0;i<3;i++){poly(c,{{594,1258+i*13.f},{630,1254+i*13.f}});line(c,BLACK,13);poly(c,{{595,1258+i*13.f},{629,1254+i*13.f}});line(c,0xe9d6ae,7);} }
static void frog(T c){ const float x=612,y=1178; ell(c,x+17,y+10,13,11,.4f);inked(c,0x4f9f5a,5.5f); ell(c,x-2,y,25,20,-.25f);inked(c,0x6cc06a,6); ell(c,x-12,y+8,13,9);col(c,0xd4eea0);cairo_fill(c); poly(c,{{x-16,y+14},{x-20,y+22}});line(c,BLACK,12);poly(c,{{x-16,y+14},{x-20,y+21}});line(c,0x6cc06a,4); circ(c,x-13,y-20,10.5f);inked(c,0x6cc06a,5.5f);circ(c,x+4,y-21,9);inked(c,0x6cc06a,5);circ(c,x-15,y-21,4.6f);col(c,BLACK);cairo_fill(c);circ(c,x-13.5f,y-23,1.8f);col(c,0xffffff);cairo_fill(c);smooth(c,{{x-25,y-4},{x-16,y+1},{x-5,y-3}});line(c,BLACK,3.2f); }
static void calf(T c){ const int F=0x8d86a2,D=0x625c78,L=0xb7afc4; C f=hex(F),d=hex(D); 
  smooth(c,{{1036,1118},{1064,1150},{1056,1204}});line(c,BLACK,19);smooth(c,{{1036,1118},{1064,1150},{1056,1204}});line(c,F,6);ell(c,1055,1214,9,17,.1f);inked(c,0x3b3448,5.5f);
  limb(c,{{912,1190},{904,1240},{908,1270}},38,d);limb(c,{{1012,1180},{1022,1236},{1014,1270}},38,d);
  smooth(c,{{868,1112},{905,1080},{960,1086},{1010,1078},{1046,1112},{1048,1168},{1016,1204},{950,1212},{890,1202},{862,1160}},true);inked(c,F); cairo_save(c);smooth(c,{{868,1112},{905,1080},{960,1086},{1010,1078},{1046,1112},{1048,1168},{1016,1204},{950,1212},{890,1202},{862,1160}},true);cairo_clip(c);ell(c,945,1218,92,34);col(c,L,.55f);cairo_fill(c);cairo_restore(c); smooth(c,{{868,1112},{905,1080},{960,1086},{1010,1078},{1046,1112},{1048,1168},{1016,1204},{950,1212},{890,1202},{862,1160}},true);line(c,BLACK,INK);
  limb(c,{{888,1185},{878,1236},{882,1272}},41,f);limb(c,{{1034,1170},{1046,1230},{1036,1272}},41,f); for(P q:{P{882,1282},P{1036,1282}}){rect(c,q.x-20,q.y-14,40,20,7);inked(c,0x3b3448,6);}
  // head, looking up at the light
  cairo_save(c);cairo_translate(c,852,1082);cairo_rotate(c,.16f);
  ell(c,48,-2,27,13,.35f);inked(c,F,6);ell(c,50,-1,15,6,.35f);col(c,0xd9a3ac);cairo_fill(c);
  smooth(c,{{14,-52},{44,-80},{82,-84},{104,-116},{100,-78},{74,-54},{34,-36}},true);inked(c,0xb3a18e,6); 
  smooth(c,{{30,-40},{44,-8},{34,34},{-4,48},{-48,50},{-74,36},{-76,10},{-50,-8},{-26,-42},{2,-54}},true);inked(c,F); 
  smooth(c,{{-40,48},{-72,36},{-77,12},{-56,0},{-38,14}},true);col(c,L);cairo_fill(c); ell(c,-66,16,5,6.5f,.3f);col(c,BLACK);cairo_fill(c);smooth(c,{{-70,38},{-52,38},{-36,30}});line(c,BLACK,4);
  smooth(c,{{-22,-46},{4,-78},{42,-88},{68,-126},{64,-80},{36,-56},{2,-38}},true);inked(c,0xe6d6ba,6);for(int i=0;i<3;i++){poly(c,{{4+i*13.f,-72-i*4.f},{12+i*13.f,-52-i*6.f}});line(c,0x9c8568,3);}
  smooth(c,{{-34,-18},{-30,14},{-28,48}});line(c,BLACK,12);smooth(c,{{-34,-18},{-30,14},{-28,48}});line(c,0xe9d6ae,5.5f);
  ell(c,-10,-10,12.5f,14.5f);col(c,BLACK);cairo_fill(c);circ(c,-14,-15,5);col(c,0xffffff);cairo_fill(c);circ(c,-6,-4,2.4f);cairo_fill(c); ell(c,-2,17,10,6);col(c,0xff8f9c,.55f);cairo_fill(c);
  for(int i=0;i<5;i++){float a=i*2*PI/5;circ(c,-8+11*cosf(a),-42+11*sinf(a),8.5f);inked(c,0xff7d92,4.5f);}for(int i=0;i<5;i++){float a=i*2*PI/5;circ(c,-8+10*cosf(a),-42+10*sinf(a),8);col(c,0xff7d92);cairo_fill(c);}circ(c,-8,-42,6.5f);col(c,0xffe27a);cairo_fill(c); cairo_restore(c); }
static void girl(T c){ const float h=94,i=INK; C skin=hex(0xc9b9b2),far=hex(0x8f8590); const int DR=0xf0605a;
  limb(c,{{712,1050},{662,1016},{636,948}},h*.38f,far);                                             // far arm
  limb(c,{{722,1168},{738,1222},{760,1272}},h*.43f,far);                                            // far leg, heel up
  smooth(c,{{757,968},{792,958},{822,976},{806,985},{836,1002},{800,1003},{766,990}},true);inked(c,0x4a2c34);   // pigtail in the wind
  limb(c,{{712,1168},{702,1226},{700,1276}},h*.43f,skin);
  poly(c,{{701,1022},{730,1020}});smooth(c,{{696,1022},{730,1018},{744,1070},{772,1158},{784,1196},{740,1204},{700,1200},{664,1196},{676,1150},{690,1080}},true);inked(c,DR);
  cairo_save(c);smooth(c,{{696,1022},{730,1018},{744,1070},{772,1158},{784,1196},{740,1204},{700,1200},{664,1196},{676,1150},{690,1080}},true);cairo_clip(c);smooth(c,{{655,1172},{700,1180},{745,1182},{795,1172}});line(c,0xffe6c4,9);for(int k=0;k<6;k++){poly(c,star(676+k*22,1150-6*(k%2),8,3.6f),true);col(c,0xffd76a);cairo_fill(c);}for(int k=0;k<5;k++){poly(c,star(706+(k*31)%52,1064+k*16,6.5f,3,k),true);col(c,0xffd76a,.9f);cairo_fill(c);} cairo_restore(c); smooth(c,{{696,1022},{730,1018},{744,1070},{772,1158},{784,1196},{740,1204},{700,1200},{664,1196},{676,1150},{690,1080}},true);line(c,BLACK,i);
  circ(c,716,976,h/2-i/2);inked(c,skin);
  cairo_save(c);circ(c,716,976,h/2);cairo_clip(c);smooth(c,{{668,964},{700,952},{722,966},{734,1000},{748,1026},{780,1010},{775,920},{690,915}},true);inked(c,0x4a2c34);cairo_restore(c);circ(c,716,976,h/2-i/2);line(c,BLACK,i); 
  for(int s=0;s<2;s++){smooth(c,{{756,972},{768+s*4,952+s*32.f},{780,962+s*14.f}},true);inked(c,0x57d3bd,5);}circ(c,759,973,6);inked(c,0x57d3bd,4.5f);
  limb(c,{{714,1048},{676,1062},{630,1012}},h*.41f,skin);                                           // near arm, reaching
}
static void hero(T c){ C w=hex(0xffffff),g=hex(0xb3bcd8);     // white near side, 74% bright far side
  const P sh{322,862},hip{274,1052}; const float t=HEAD*TORSO,a=HEAD*ARM;
  limb(c,{{sh.x+4,sh.y+10},{414,896},{476,858}},a,g);                                               // far arm
  limb(c,{{hip.x,hip.y},{338,1190},{330,1370}},HEAD*THIGH,g);
  // sash tails in the wind
  smooth(c,{{262,1024},{214,1010},{168,1030},{112,1004},{104,1034},{160,1064},{214,1046},{258,1056}},true);inked(c,0x12a07c);smooth(c,{{250,1036},{206,1028},{164,1047},{118,1022}});line(c,0x7ff0c2,5);for(int i=0;i<4;i++){poly(c,{{108+i*2.f,1008+i*8.f},{92-i*1.f,1003+i*10.f}});line(c,BLACK,8);poly(c,{{108+i*2.f,1008+i*8.f},{93-i*1.f,1003+i*10.f}});line(c,0xffd76a,3.5f);}
  smooth(c,{{262,1040},{222,1072},{196,1122},{150,1140},{168,1166},{220,1148},{250,1096},{276,1062}},true);inked(c,0x0e8a6c);smooth(c,{{256,1056},{226,1092},{204,1134},{166,1150}});line(c,0x5fd8aa,4.5f);
  limb(c,{sh,hip},t,w);
  limb(c,{{hip.x-2,hip.y+6},{250,1196},{226,1370}},HEAD*THIGH,w);
  // woven sash around the waist
  cairo_save(c);cairo_translate(c,282,1020);cairo_rotate(c,.24f);rect(c,-35,-19,70,40,11);inked(c,0x16b58c);for(int i=0;i<3;i++){poly(c,{{-26+i*18.f,10},{-18+i*18.f,-9},{-10+i*18.f,10}});line(c,0xffd76a,4.2f);}cairo_restore(c);
  // head, then the salakot
  const float hx=352,hy=796,r=HEAD/2-INK/2; circ(c,hx,hy,r);inked(c,w); { auto*p=cairo_pattern_create_radial(hx+8,hy-8,r*.5f,hx,hy,r);cairo_pattern_add_color_stop_rgba(p,0,.75,.78,.95,0);cairo_pattern_add_color_stop_rgba(p,1,.72,.75,.95,.35);circ(c,hx,hy,r-INK/2);cairo_set_source(c,p);cairo_fill(c);cairo_pattern_destroy(p);} 
  cairo_save(c);cairo_translate(c,hx-6,hy-34);cairo_rotate(c,.13f); auto hat=[&]{cairo_new_path(c);cairo_move_to(c,-124,16);cairo_curve_to(c,-100,-20,-60,-72,0,-84);cairo_curve_to(c,60,-72,100,-20,124,16);cairo_curve_to(c,80,36,-80,36,-124,16);cairo_close_path(c);};
  hat();vgrad(c,-84,34,{{0,0xffdc8c},{.6f,0xeeb258},{1,0xb9773c}});cairo_fill(c);cairo_save(c);hat();cairo_clip(c);for(int i=-7;i<=7;i++){cairo_new_path(c);cairo_move_to(c,0,-86);cairo_curve_to(c,i*7,-50,i*13,-20,i*19,34);line(c,0x9a5c2c,2.4f,.6f);}for(int k=0;k<3;k++){float y=-46+k*25,w2=52+k*33;smooth(c,{{-w2-12,y+3},{-w2*.4f,y+13},{w2*.4f,y+13},{w2+12,y+3}});line(c,0x9a5c2c,k==1?7:3,.75f);}for(int i=0;i<9;i++){float x=-76+i*19;poly(c,{{x-6,-8+15-fabsf(x)*.05f},{x,-16+15-fabsf(x)*.05f},{x+6,-8+15-fabsf(x)*.05f}});line(c,0xffe9b0,3);}cairo_restore(c);hat();line(c,BLACK,INK);circ(c,0,-87,10);inked(c,0xe5484a,6);cairo_restore(c);}
static void heroNearArm(T c){ limb(c,{{322,872},{404,962},{486,944}},HEAD*ARM,hex(0xffffff)); }
static void boat(T c,bool front){ if(!front){ // back wall, seat, cargo
    smooth(c,{{34,1262},{80,1326},{160,1346},{420,1346},{520,1322},{566,1268},{540,1350},{300,1392},{80,1352}},true);inked(c,0x5d3b3c);
    limb(c,{{118,1350},{110,1236}},17,hex(0xb98a5a),5); rect(c,66,1284,92,70,8);inked(c,0xc98f55);for(int i=0;i<3;i++){poly(c,{{72,1302+i*17.f},{152,1302+i*17.f}});line(c,0x7c4e30,3.5f);} poly(c,star(112,1262,34,15.5f,-.2f),true);inked(c,0xff8a94,6);poly(c,star(84,1266,28,12.5f,.3f),true);inked(c,0x7fe3cf,6);poly(c,star(142,1270,27,12,.1f),true);inked(c,0xffd36e,6);rect(c,60,1290,104,24,7);inked(c,0xdba567,6);
    ell(c,418,1332,40,34);inked(c,0x9a5a48);ell(c,418,1304,25,9);inked(c,0xb97058,6);return;}
  auto hull=[&]{cairo_new_path(c);cairo_move_to(c,22,1240);cairo_curve_to(c,50,1322,110,1346,180,1350);cairo_line_to(c,400,1350);cairo_curve_to(c,480,1346,545,1316,580,1240);cairo_curve_to(c,592,1340,540,1440,450,1478);cairo_line_to(c,140,1478);cairo_curve_to(c,52,1440,6,1340,22,1240);cairo_close_path(c);};
  hull();vgrad(c,1300,1478,{{0,0x2f8fc4},{.5f,0x2374ad},{1,0x18467c}});cairo_fill(c);cairo_save(c);hull();cairo_clip(c);
  smooth(c,{{10,1262},{70,1352},{180,1384},{400,1384},{510,1354},{590,1258}});line(c,0xfff2d2,17);smooth(c,{{10,1290},{70,1376},{180,1406},{400,1406},{510,1378},{590,1290}});line(c,0xf4a13c,9);
  for(int i=0;i<8;i++){float x=150+i*36;poly(c,star(x,1434-2*((i%2)*3),11,5,.2f*i),true);col(c,0xfff2d2,.85f);cairo_fill(c);} cairo_restore(c);hull();line(c,BLACK,INK);
  smooth(c,{{26,1254},{76,1328},{180,1352},{400,1352},{506,1326},{576,1254}});line(c,BLACK,21);smooth(c,{{26,1254},{76,1328},{180,1352},{400,1352},{506,1326},{576,1254}});line(c,0xd99a5c,8);
  for(float x:{176.f,420.f}){smooth(c,{{x-8,1340},{x+2,1392},{x+14,1452},{x+16,1500}});line(c,BLACK,25);smooth(c,{{x-8,1340},{x+2,1392},{x+14,1452},{x+16,1500}});line(c,0xe0b478,11);}   // outrigger arms
  smooth(c,{{70,1486},{130,1506},{300,1510},{470,1506},{536,1484}});line(c,BLACK,32);smooth(c,{{70,1486},{130,1506},{300,1510},{470,1506},{536,1484}});line(c,0xd6a266,18);for(int i=0;i<5;i++){poly(c,{{140+i*80.f,1498},{140+i*80.f,1516}});line(c,BLACK,4);}
  smooth(c,{{572,1262},{590,1296},{604,1272}});line(c,BLACK,13);smooth(c,{{572,1262},{590,1296},{604,1272}});line(c,0xe9d6ae,6); }
static void leaves(T c){ auto blade=[&](float x,float y,float an,float L,float w,int h){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,an);smooth(c,{{0,0},{L*.3f,-w},{L*.72f,-w*.62f},{L,0},{L*.72f,w*.62f},{L*.3f,w}},true);col(c,h);cairo_fill(c);poly(c,{{0,0},{L*.92f,0}});line(c,0x4a7f86,9,.55f);cairo_restore(c);};
  // big leaves in the two bottom corners, kept low so the water stays open
  const float A[][6]={{-40,1960,-1.42f,330,50,0},{-30,1960,-.95f,360,54,1},{-20,1970,-.45f,370,50,2},{150,2000,-1.15f,250,42,1},{1120,1960,-1.72f,330,50,0},{1110,1960,-2.18f,360,54,1},{1100,1970,-2.68f,370,50,2},{930,2000,-1.98f,250,42,1}}; const int G[]={0x12243f,0x1a3a52,0x15304a}; for(auto&a:A)blade(a[0],a[1],a[2],a[3],a[4],G[(int)a[5]]);
  const float B[][3]={{52,1768,24},{150,1846,20},{262,1822,17},{1034,1774,23},{936,1850,20},{826,1828,16}}; int k=0; for(auto&b:B){circ(c,b[0],b[1],b[2]);col(c,k%3==0?0xff9fae:k%3==1?0xffd98a:0xd9c8ff);cairo_fill(c);k++;} }
int main(int n,char**v){
  Img I; sky(I); {Layer l;skyThings(l.c);Img a=l.img();over(I,a);} {Layer l;hills(l.c,0);Img a=l.img();blur(a,4);over(I,a);} {Layer l;hills(l.c,1);Img a=l.img();blur(a,2.2f);over(I,a);}
  rows([&](int y){for(int x=0;x<W;x++){float g=expf(-powf((y-SHORE)/95.f,2))*.38f;float*o=I.at(x,y);C h=hex(0xe59a9c);o[0]=mx(o[0],h.r,g);o[1]=mx(o[1],h.g,g);o[2]=mx(o[2],h.b,g);}});     // haze on the horizon
  Layer lm;house(lm.c);wire(lm.c);Img mid=lm.img();blur(mid,.7f);
  Layer ls;boat(ls.c,false);pier(ls.c);post(ls.c);calf(ls.c);hero(ls.c);parol(ls.c,PAROL_X,PAROL_Y,92,0xffb52e,0xff6a3a,.06f,INK,true);girl(ls.c);heroNearArm(ls.c);boat(ls.c,true);frog(ls.c);Img story=ls.img();
  // light from the parol on the story layer: cool night away from it, warm next to it
  rows([&](int y){for(int x=0;x<W;x++){float*o=story.at(x,y);if(o[3]<=0)continue;float d=hypotf(x-PAROL_X,y-PAROL_Y),k=expf(-powf(d/330,1.6f));float r=mx(.90f,1.06f,k),g=mx(.92f,1.0f,k),b=mx(1.0f,.88f,k);o[0]=min(o[0]*r,o[3]);o[1]=min(o[1]*g,o[3]);o[2]=min(o[2]*b,o[3]);}});
  Img lit=I;   // sky and hills, used for the far mirror
  // water: mirror + ripples + moon glitter + parol column
  rows([&](int y){if(y<SHORE)return;for(int x=0;x<W;x++){float dep=(y-SHORE)/(H-SHORE),amp=2+30*dep,fr=.36f/(1+7*dep);float w=sinf(y*fr*2+3*noi(x*.006f,y*.05f)*4)*.6f+(noi(x*.012f,y*fr*.9f)-.5f)*2.2f;int sx=min(max((int)(x+w*amp),0),W-1);
     int m1=min(max((int)(SHORE-(y-SHORE)*1.25f+w*amp*.5f),0),(int)SHORE-1);const float*q=lit.at(sx,m1);C deep=mx(hex(0x4c4a86),hex(0x141d42),powf(dep,.55f));C a=mx(deep,C{q[0],q[1],q[2]},mx(.62f,.20f,ss(0,.6f,dep)));
     if(y<1248){} 
     float cr=ss(.62f,.80f,noi(x*.0065f+w*.1f,y*fr*.75f+9));a=mx(a,hex(0x7f86c8),cr*.30f*(1-dep*.7f));                                              // ripple crests
     float mo=expf(-powf((x-235)/(34+150*dep),2))*ss(.50f,.66f,noi(x*.02f,y*fr*1.6f+4));a=mx(a,hex(0xf2ecff),mo*.62f*(1-ss(.0f,.95f,dep)));      // moon path
     float pc=expf(-powf((x-PAROL_X-6*w)/(42+110*dep),2))*ss(.30f,.62f,noi(x*.016f+2,y*fr*1.5f+30))*ss(1400,1500,y)*(1-ss(1640,1860,y));a=mx(a,hex(0xffb85c),pc*.85f);
     float*o=I.at(x,y);o[0]=a.r;o[1]=a.g;o[2]=a.b;o[3]=1;}});
  { Img soft=mid;blur(soft,2.5f);rows([&](int y){if(y<=1252)return;for(int x=0;x<W;x++){float w=(noi(x*.011f,y*.10f)-.5f)*2;int sx=min(max((int)(x+w*13),0),W-1),sy=1252-(y-1252)*1.1f;if(sy<0)continue;const float*q=soft.at(sx,sy);float k=.38f*(1-ss(1400,1760,y));float*o=I.at(x,y);for(int c=0;c<3;c++)o[c]=o[c]*(1-q[3]*k)+q[c]*k;}});}
  over(I,mid);
  // mirror of the boat, pier and people in the near water
  Img still=story;blur(still,2.8f);
  rows([&](int y){if(y<=WATER)return;for(int x=0;x<W;x++){float dep=(y-WATER)/(H-WATER),w=(noi(x*.010f,y*.085f)-.5f)*2+sinf(y*.19f+5*noi(x*.004f,y*.02f))*.55f;int sx=min(max((int)(x+w*(7+34*dep)),0),W-1),sy=WATER-(y-WATER)*1.12f+w*5;if(sy<0)continue;const float*q=still.at(sx,sy);float k=.44f*(1-ss(.35f,1.f,dep));float*o=I.at(x,y);for(int c=0;c<3;c++)o[c]=o[c]*(1-q[3]*k)+q[c]*k*mx(.92f,.6f,dep)*(c==2?1.05f:.94f);}});
  { Layer l;T c=l.c;for(auto&a:{std::array<float,4>{300,1522,300,13},{636,1476,48,8},{850,1476,48,8},{1046,1476,48,8}}){ell(c,a[0],a[1],a[2],a[3]);col(c,0x0a0e26,.45f);cairo_fill(c);} Img s=l.img();blur(s,6);over(I,s);}   // contact shade
  { Layer l;T c=l.c; rgrad(c,PAROL_X,PAROL_Y,560,0xff9a3c,.62f);rgrad(c,PAROL_X,PAROL_Y,250,0xffd27a,.80f);for(auto&a:lans)rgrad(c,a.x,a.y,120,a.a,.72f);rgrad(c,858,850,270,0xff9f4c,.42f);rgrad(c,685,846,150,0xff9f4c,.30f);
    cairo_set_operator(c,CAIRO_OPERATOR_ADD);for(int i=0;i<18;i++){float a=.06f+i*PI/9+.05f*hsh(i,7),L=i%2?250:390;P e{PAROL_X+L*cosf(a),PAROL_Y+L*sinf(a)};float s=.045f+.03f*hsh(i,8);auto*p=cairo_pattern_create_radial(PAROL_X,PAROL_Y,70,PAROL_X,PAROL_Y,L);cairo_pattern_add_color_stop_rgba(p,0,1,.80,.42,.34);cairo_pattern_add_color_stop_rgba(p,1,1,.7,.3,0);poly(c,{{PAROL_X,PAROL_Y},{PAROL_X+L*cosf(a-s),PAROL_Y+L*sinf(a-s)},{PAROL_X+L*cosf(a+s),PAROL_Y+L*sinf(a+s)}},true);cairo_set_source(c,p);cairo_fill(c);cairo_pattern_destroy(p);}
    Img g=l.img();blur(g,5);lightUp(I,g,.85f); }
  over(I,story);
  { Layer l;T c=l.c;rgrad(c,PAROL_X,PAROL_Y,230,0xffa84c,.50f);rgrad(c,PAROL_X,PAROL_Y,95,0xfff0b8,.35f);for(auto&a:lans)rgrad(c,a.x,a.y,70,a.a,.45f);Img g=l.img();lightUp(I,g,.55f);}      // glow in front
  { Layer l;T c=l.c;for(int i=0;i<34;i++){float a=hsh(i,51)*2*PI,d=130+hsh(i,52)*430,x=PAROL_X+d*cosf(a),y=PAROL_Y+d*sinf(a)*.85f,r=2.2f+3.2f*hsh(i,53);rgrad(c,x,y,r*4.5f,0xffc65a,.55f);circ(c,x,y,r);col(c,0xfff3c4,.9f);cairo_fill(c);}Img g=l.img();over(I,g);}   // fireflies
  { Layer l;leaves(l.c);Img f=l.img();blur(f,FG_BLUR);over(I,f,.97f);}
  { Img b=I;rows([&](int y){for(int x=0;x<W;x++){float*o=b.at(x,y);float m=max(o[0],max(o[1],o[2])),k=ss(.80f,1.f,m);for(int c=0;c<3;c++)o[c]*=k;}});blur(b,24);lightUp(I,b,.20f);}      // bloom
  rows([&](int y){for(int x=0;x<W;x++){float d=hypotf((x-W/2.f)/(W/2.f),(y-H/2.f)/(H/2.f))/sqrtf(2),k=mx(1,CORNER,ss(.70f,1.f,d));float*o=I.at(x,y);for(int c=0;c<3;c++)o[c]=cl(o[c]*k+(hsh(x*3+c,y)-.5f)/255.f);}});
  cairo_surface_t*s=cairo_image_surface_create(CAIRO_FORMAT_RGB24,W,H);unsigned char*d=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*o=I.at(x,y);for(int c=0;c<3;c++)d[y*st+x*4+2-c]=(unsigned char)(o[c]*255+.5f);}cairo_surface_mark_dirty(s);
  const char*out=n>1?v[1]:"parol_night.png";if(cairo_surface_write_to_png(s,out)){fprintf(stderr,"cannot write %s\n",out);return 1;}cairo_surface_destroy(s);printf("wrote %s\n",out);
}
