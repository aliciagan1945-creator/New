// Mr. Grind channel art: 3D lettering deep under water. Usage: art profile|banner font.ttf out.png [scale]
#define STB_IMAGE_WRITE_IMPLEMENTATION
#define STB_TRUETYPE_IMPLEMENTATION
#include <cstdio>
#include <cstring>
#include <string>
#include "stb_image_write.h"
#include "stb_truetype.h"
#include "vec.hpp"
// ---- exact distance field of font outlines, in world units (1 unit = 100 px)
struct Seg{float ax,ay,bx,by;};
struct Field{float x0,y0,x1,y1,h;int w=0,n=0;std::vector<float> d;
  void make(const std::vector<Seg>&s,float pad,float hh){h=hh;x0=y0=1e9f;x1=y1=-1e9f;for(auto&q:s){x0=std::min({x0,q.ax,q.bx});x1=std::max({x1,q.ax,q.bx});y0=std::min({y0,q.ay,q.by});y1=std::max({y1,q.ay,q.by});}x0-=pad;y0-=pad;x1+=pad;y1+=pad;w=int((x1-x0)/h)+2;n=int((y1-y0)/h)+2;d.resize(w*n);
#pragma omp parallel for schedule(dynamic,8)
    for(int j=0;j<n;j++)for(int i=0;i<w;i++){float x=x0+i*h,y=y0+j*h,m=1e9f;int wn=0;for(auto&q:s){float ex=q.bx-q.ax,ey=q.by-q.ay,px=x-q.ax,py=y-q.ay,L=ex*ex+ey*ey;float t=L>0?clampf((px*ex+py*ey)/L):0;float dx=px-ex*t,dy=py-ey*t;m=std::min(m,dx*dx+dy*dy);bool a=q.ay<=y,b=q.by<=y;float cr=ex*py-ey*px;if(a&&!b&&cr>0)wn++;if(!a&&b&&cr<0)wn--;}d[j*w+i]=wn?-std::sqrt(m):std::sqrt(m);}}
  float at(float x,float y)const{float cx=std::clamp(x,x0,x1),cy=std::clamp(y,y0,y1);float u=(cx-x0)/h,v=(cy-y0)/h;int i=std::min(int(u),w-2),j=std::min(int(v),n-2);u-=i;v-=j;const float*p=&d[j*w+i];float r=mixf(mixf(p[0],p[1],u),mixf(p[w],p[w+1],u),v);return r+std::hypot(x-cx,y-cy);} };
static stbtt_fontinfo F;static std::vector<unsigned char> ttf;
static float capU(){int a,b,c,d;stbtt_GetCodepointBox(&F,'H',&a,&b,&c,&d);return d-b;}
static std::vector<Seg> glyph(int cp,float k,float ox,float oy,bool onlyFirst=false,float*dotx=nullptr,float*doty=nullptr,float*doth=nullptr){std::vector<Seg> s;stbtt_vertex*v;int n=stbtt_GetCodepointShape(&F,cp,&v);std::vector<std::vector<Seg>> cs;float x=0,y=0;for(int i=0;i<n;i++){float X=v[i].x*k+ox,Y=v[i].y*k+oy;if(v[i].type==STBTT_vmove)cs.push_back({});else if(v[i].type==STBTT_vline)cs.back().push_back({x,y,X,Y});else{float c1x=v[i].cx*k+ox,c1y=v[i].cy*k+oy;float px=x,py=y;const int N=14;for(int q=1;q<=N;q++){float t=q/float(N),qx,qy,u=1-t;if(v[i].type==STBTT_vcurve){qx=u*u*x+2*u*t*c1x+t*t*X;qy=u*u*y+2*u*t*c1y+t*t*Y;}else{float c2x=v[i].cx1*k+ox,c2y=v[i].cy1*k+oy;qx=u*u*u*x+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*X;qy=u*u*u*y+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*Y;}cs.back().push_back({px,py,qx,qy});px=qx;py=qy;}}x=X;y=Y;}
  size_t dot=0;float lo=1e9f;for(size_t i=0;i<cs.size();i++){float c=0;for(auto&q:cs[i])c+=q.ay;c/=std::max<size_t>(1,cs[i].size());if(c<lo){lo=c;dot=i;}}for(size_t i=0;i<cs.size();i++){if(onlyFirst&&i==dot){float a=1e9f,b=-1e9f,c=1e9f,d=-1e9f;for(auto&q:cs[i]){a=std::min(a,q.ax);b=std::max(b,q.ax);c=std::min(c,q.ay);d=std::max(d,q.ay);}*dotx=(a+b)/2;*doty=(c+d)/2;*doth=(d-c)/2;continue;}for(auto&q:cs[i])s.push_back(q);}return s;}
static std::vector<Seg> line(const char*t,float cap,float cx,float base,float track,float*width=nullptr){float k=cap/capU();int a,b;float w=0;for(const char*p=t;*p;p++){stbtt_GetCodepointHMetrics(&F,*p,&a,&b);w+=a*k+track;}w-=track;if(width)*width=w;float x=cx-w/2;std::vector<Seg> s;for(const char*p=t;*p;p++){auto g=glyph(*p,k,x,base);s.insert(s.end(),g.begin(),g.end());stbtt_GetCodepointHMetrics(&F,*p,&a,&b);x+=a*k+track+(p[1]?k*stbtt_GetCodepointKernAdvance(&F,p[0],p[1]):0);}return s;}
// text written around a circle: every letter is turned to follow the ring, centred on the top
static std::vector<Seg> ring(const char*t,float cap,float R,float sweep){float k=cap/capU();int a,b;float w=0;int n=0;for(const char*p=t;*p;p++,n++){stbtt_GetCodepointHMetrics(&F,*p,&a,&b);if(*p==32)a/=3;w+=a*k;}float tr=(sweep*R-w)/(n-1),x=-sweep*R/2;std::vector<Seg> s;for(const char*p=t;*p;p++){stbtt_GetCodepointHMetrics(&F,*p,&a,&b);if(*p==32)a/=3;float A=(x+a*k/2)/R,c=std::cos(A),q=std::sin(A);for(auto g:glyph(*p,k,-a*k/2,R)){s.push_back({g.ax*c+g.ay*q,-g.ax*q+g.ay*c,g.bx*c+g.by*q,-g.bx*q+g.by*c});}x+=a*k+tr;}return s;}
// ---- scene
static Field Q,T;static bool banner;static float gx,gy,gr;static float HW,HH;static V3 cam;static float floorY;
static float gear(float x,float y){x-=gx;y-=gy;float r=std::hypot(x,y),a=std::atan2(y,x)+.2f;const int N=8;float s=std::cos(a*N);float R=gr*(1+.17f*std::clamp(s*2.6f+.45f,-1.f,1.f));float d=(r-R)*.80f;return std::max(d,gr*.36f-r);}
static float ext(float d,float z,float hz,float r){float a=d+r,b=std::fabs(z)-hz+r;return std::min(std::max(a,b),0.f)+std::hypot(std::max(a,0.f),std::max(b,0.f))-r;}
static float map(V3 p,int&m){float hz=banner?.17f:.42f,r=banner?.055f:.13f;float q=ext(Q.at(p.x,p.y),p.z,hz,r),g=ext(gear(p.x,p.y),p.z,hz*1.1f,r*.55f);m=0;float d=q;if(g<d){d=g;m=1;}if(T.w){float t=ext(T.at(p.x,p.y),p.z,banner?.17f:.26f,banner?.05f:.07f);if(t<d){d=t;m=2;}}return d;}
static const V3 SUN=norm(V3(-.28f,.80f,.62f));
static float caust(float x,float y){V3 w(x*.75f+.35f*vnoise(V3(x,y,1)),y*.75f+.35f*vnoise(V3(x,y,7)),0);Wor a=worley(w*1.3f);Wor b=worley(w*1.9f+V3(5,3,2));return std::pow(clampf(1-(a.f2-a.f1)*1.9f),4.f)+.7f*std::pow(clampf(1-(b.f2-b.f1)*2.0f),4.f);}
static V3 water(float x,float y){ // x,y in world units on the z=0 plane
  float v=clampf((y+HH)/(2*HH));V3 c=mix(hex(0x03122c),hex(0x0a4f9a),std::pow(v,1.15f));float ly=HH*1.55f;float dx=(x+HW*.10f)/(HH*1.35f),dy=(y-ly)/(HH*1.25f);float g=std::exp(-(dx*dx*.55f+dy*dy)*1.25f);c=mix(c,hex(0x39b4ea),clampf(g*1.25f));c=mix(c,hex(0xc8f6ff),std::pow(g,3.5f)*.9f);
  float a=std::atan2(x+HW*.10f,ly+HH*.35f-y);float r=.5f+.9f*fbm(V3(a*7,0,2),3)+.55f*fbm(V3(a*21,0,5),3);r=sstep(.42f,1.05f,r);float fall=std::exp(-(HH-y)/(HH*1.05f))*std::exp(-dx*dx*.22f);return c+hex(0x59c8f2)*(r*fall*.42f);}
static V3 env(V3 d){float u=d.y*.5f+.5f;V3 c=mix(hex(0x04152f),hex(0x1676bd),u);float k=std::pow(clampf(dot(d,norm(V3(-.2f,.92f,.35f)))),6.f);c+=hex(0xbff2ff)*(k*1.5f);float s=std::pow(clampf(dot(d,norm(V3(-.75f,.35f,.6f)))),22.f);return c+hex(0xe8fbff)*(s*1.1f);}
static float fh(float x,float z){return floorY+.22f*fbm(V3(x*.35f,1,z*.35f),4)+.03f*std::sin(x*3.2f+z*7.f+2.2f*vnoise(V3(x*.8f,0,z*.8f)));}
static V3 shade(float X,float Y){ V3 o=cam,tgt(X,Y,0),d=norm(tgt-o);V3 bg=water(X,Y);float t;
  // sea floor
  if(d.y<-.004f){t=(floorY+.3f-o.y)/d.y;for(int i=0;i<40&&t<90;i++){V3 p=o+d*t;float h=p.y-fh(p.x,p.z);if(h<.004f)break;t+=std::max(.01f,h*1.6f);}if(t<90&&t>0){V3 p=o+d*t;float e=.03f;V3 n=norm(V3(fh(p.x-e,p.z)-fh(p.x+e,p.z),2*e,fh(p.x,p.z-e)-fh(p.x,p.z+e)));V3 s=mix(hex(0x4f8fae),hex(0x86c3d4),.5f+.5f*fbm(p*2.2f,3));float gl=std::exp(-std::pow((p.x+HW*.1f)/(HW*.62f),2.f));V3 c=s*(.10f+(.34f+.75f*caust(p.x*1.1f,p.z*.9f))*clampf(dot(n,SUN))*(.35f+.65f*gl));float f=std::exp(-std::max(0.f,t-cam.z*.55f)*.085f);bg=mix(water(X,std::max(Y,-HH*.9f)),c,f*.9f);}}
  // lettering
  t=(cam.z-.8f)/-d.z;bool hit=false;int m=0;V3 p;float te=(cam.z+.8f)/-d.z;for(int i=0;i<110&&t<te;i++){p=o+d*t;float h=map(p,m);if(h<.0008f){hit=true;break;}t+=h*.85f;}
  if(!hit){ // soft glow of blue light around the letters keeps them readable
    int q;float h=map(V3(X,Y,0),q);return bg*(1-.42f*std::exp(-std::max(h,0.f)*(banner?3.2f:1.6f)));}
  float e=.0025f;int q;V3 n=norm(V3(map(p+V3(e,0,0),q)-map(p-V3(e,0,0),q),map(p+V3(0,e,0),q)-map(p-V3(0,e,0),q),map(p+V3(0,0,e),q)-map(p-V3(0,0,e),q)));
  float gy0=m==2?clampf((p.y-T.y0)/(T.y1-T.y0)):clampf((p.y-(gy-gr))/(Q.y1-gy+gr));V3 base=m==2?mix(hex(0xd9eef2),hex(0xffffff),gy0):m==1?mix(hex(0x1fa9b8),hex(0x76e0e4),clampf(.5f+(p.y-gy)/(2*gr))):mix(hex(0xff6a12),hex(0xffc62e),sstep(.12f,.95f,gy0));if(n.z<.5f)base=mix(base,m==2?hex(0x1b7f9c):m==1?hex(0x0b5f74):hex(0xb83a06),sstep(.5f,.15f,n.z));
  float sh=1;{float s=.03f;for(int i=0;i<40&&s<2.5f;i++){float h=map(p+SUN*s,q);sh=std::min(sh,clampf(.5f+9*h/s*.5f));if(h<.0005f){sh=0;break;}s+=std::max(.012f,h);}}float ao=0;for(int i=1;i<=5;i++){float s=i*.055f*(banner?1:2);ao+=(s-map(p+n*s,q))/(1<<i)/(.055f*(banner?1:2));}ao=clampf(1-.55f*ao);
  float nl=clampf(dot(n,SUN));V3 v=-d,r=d-n*(2*dot(d,n)),hh=norm(SUN+v);float fr=.04f+.96f*std::pow(1-clampf(dot(n,v)),5.f);float ca=caust(p.x*(banner?1.1f:.62f)+3,p.y*(banner?1.1f:.62f)-p.z);V3 c=base*((1.02f+.50f*ca)*nl*sh)*V3(1.05f,1.05f,1.f)+base*mix(hex(0x1d4f86),hex(0x9fe3f7),.5f+.5f*n.y)*(ao*.80f);c+=env(r)*(fr*ao*1.1f+.035f)+V3(1)*(std::pow(clampf(dot(n,hh)),140.f)*sh*1.5f);return mix(c,bg,.03f);}
int main(int ac,char**av){banner=!strcmp(av[1],"banner");FILE*f=fopen(av[2],"rb");if(!f){puts("font not found");return 1;}fseek(f,0,SEEK_END);ttf.resize(ftell(f));rewind(f);if(fread(ttf.data(),1,ttf.size(),f)!=ttf.size())return 1;fclose(f);stbtt_InitFont(&F,ttf.data(),0);float sc=ac>4?atof(av[4]):1;
  const int BW=banner?2560:800,BH=banner?1440:800;int W=int(BW*sc),H=int(BH*sc);HW=BW/200.f;HH=BH/200.f;cam=banner?V3(0,-3.2f,17):V3(-.9f,-1.5f,13);floorY=banner?-6.1f:-3.55f;
  // question mark whose dot is a gear ("grind")
  float cap=banner?2.95f:3.30f;float k=cap/capU();int a,b;stbtt_GetCodepointHMetrics(&F,'?',&a,&b);float ox=banner?-7.33f:-a*k/2,oy=banner?-1.17f:-1.42f;float dh;auto qs=glyph('?',k,ox,oy,true,&gx,&gy,&dh);gr=dh*1.30f;gy-=dh*.42f;Q.make(qs,.5f,banner?.005f:.010f);
  float textL=0,textR=0;if(!banner)T.make(ring("MR. GRIND",1.14f,2.56f,3.95f),.35f,.006f);if(banner){float w;line("MR. GRIND",1.62f,0,0,.03f,&w);float capT=1.62f*11.35f/w;auto ts=line("MR. GRIND",capT,1.60f,.02f,.03f*11.35f/w,&w);T.make(ts,.35f,.005f);textL=1.60f-w/2;textR=1.60f+w/2;printf("title cap height %.0f px, x %.0f..%.0f\n",capT*100,1280+textL*100,1280+textR*100);}
  std::vector<V3> c(W*H);const int SS=3;
#pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){V3 s(0);for(int q=0;q<SS*SS;q++){float X=((i+(q%SS+.5f)/SS)/sc-BW/2.f)/100,Y=-((j+(q/SS+.5f)/SS)/sc-BH/2.f)/100;V3 r=shade(X,Y);for(int z=0;z<3;z++)r[z]=std::min(r[z],1.6f);s+=r;}c[j*W+i]=s/float(SS*SS);}
  auto field=[&](float X,float Y){float d=std::min(Q.at(X,Y),gear(X,Y));if(T.w)d=std::min(d,T.at(X,Y));return d;};
  // bubbles: clear spheres with a bright rim; big ones out of focus. They never cover the lettering.
  Rng g(banner?12:7);int NB=banner?230:70;for(int b2=0;b2<NB;b2++){float r=(banner?.04f:.035f)+(banner?.34f:.26f)*std::pow(g.f(),5.f);float X=g.r(-HW,HW),Y=g.r(-HH,HH);if(field(X,Y)<r+.08f)continue;if(banner&&std::fabs(X)<7.8f&&std::fabs(Y)<2.15f&&r>.11f)continue;float bl=r>.2f?.10f:.03f;float R=r*(1+bl)*100*sc;float px=(X*100+BW/2.f)*sc,py=(BH/2.f-Y*100)*sc;for(int j=int(py-R)-2;j<=py+R+2;j++)for(int i=int(px-R)-2;i<=px+R+2;i++){if(i<0||j<0||i>=W||j>=H)continue;float u=(i+.5f-px)/(r*100*sc),v=-(j+.5f-py)/(r*100*sc),q=std::hypot(u,v);float in=sstep(1+bl,1-bl,q);if(in<=0)continue;float rim=std::pow(clampf(q),5.f);float lo=clampf(.5f-.5f*v);V3 col=hex(0x8fe6ff)*(rim*(.35f+.55f*clampf(v*.8f+.5f))+.05f+.16f*std::pow(lo,3.f)*q);float s=std::exp(-(std::pow(u+.38f,2.f)+std::pow(v-.42f,2.f))/.018f)*1.3f+std::exp(-(std::pow(u-.42f,2.f)+std::pow(v+.45f,2.f))/.03f)*.35f;c[j*W+i]=c[j*W+i]*(1-.10f*in)+(col+V3(s))*(in*.9f);}}
  // drifting specks
  for(int k2=0;k2<(banner?900:220);k2++){float X=g.r(-HW,HW),Y=g.r(-HH,HH);float r=g.r(.8f,2.0f)*sc,al=g.r(.05f,.28f);if(field(X,Y)<.05f)continue;float px=(X*100+BW/2.f)*sc,py=(BH/2.f-Y*100)*sc;for(int j=int(py-3*r);j<=py+3*r;j++)for(int i=int(px-3*r);i<=px+3*r;i++)if(i>=0&&j>=0&&i<W&&j<H)c[j*W+i]+=hex(0xa9ecff)*(al*std::exp(-((i-px)*(i-px)+(j-py)*(j-py))/(r*r)));}
  std::vector<V3> o(W*H);for(int i=0;i<W*H;i++)for(int z=0;z<3;z++){float x=c[i][z];x=x<.7f?x:.7f+.3f*(1-std::exp(-(x-.7f)/.3f));o[i][z]=l2s(x);}
  if(banner){ // "WHAT IF...?" in the label style of the style file: navy pill, teal border, white capitals
    float cx=1.60f,cy=-1.12f,hw=(textR-textL)/2*.62f,hh=.52f;Field P;float w;line("WHAT IF...?",.5f,0,0,.10f,&w);float cp=.5f;P.make(line("WHAT IF...?",cp,cx,cy-cp/2,.10f),.1f,.005f);for(int j=0;j<H;j++)for(int i=0;i<W;i++){float X=((i+.5f)/sc-BW/2.f)/100,Y=-((j+.5f)/sc-BH/2.f)/100;float qx=std::fabs(X-cx)-hw+hh,qy=std::fabs(Y-cy);float d=std::hypot(std::max(qx,0.f),qy)-hh;if(d>.4f)continue;float px=100*sc;auto put=[&](uint32_t h,float a2){a2=clampf(a2);V3 k3(((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f);o[j*W+i]=o[j*W+i]*(1-a2)+k3*a2;};put(0x000814,.45f*clampf(1-d/.22f)*(d>0));put(0x76e0e4,.5f-d*px);put(0x051527,.5f-(d+.055f)*px);put(0xffffff,.5f-P.at(X,Y)*px);}
    printf("safe area 507..2053 x 508..931; pill x %.0f..%.0f y %.0f..%.0f; question mark x from %.0f, y %.0f..%.0f\n",1280+(cx-hw)*100,1280+(cx+hw)*100,720-(cy+hh)*100,720-(cy-hh)*100,1280+(Q.x0+.5f)*100,720-(Q.y1-.5f)*100,720-(gy-gr*1.17f)*100);}
  std::vector<unsigned char> u(W*H*3);for(int i=0;i<W*H;i++)for(int z=0;z<3;z++)u[i*3+z]=(unsigned char)(clampf(o[i][z])*255+.5f);stbi_write_png(av[3],W,H,3,u.data(),W*3);}
