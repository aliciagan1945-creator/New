// "Don't breathe out yet": the moving film. usage: film FIRST LAST [step=1] [scale=3] > frames.rgb   (run from cpp/ice_cube_style, or: sh film.sh)
// Each drawing from scenes.cpp is split in layers. A layer keeps, for every pixel, out = add + keep * behind, so it can be moved, stretched and faded.
#define FILM
#include "scenes.cpp"
#include "timing.hpp"
#include "warp.hpp"
#include <map>
#include <memory>
const float FPS=30,END=CUT[13]+.45f; float So=3,Sc=3.75f; float T=0,R=0;              // So: output scale, Sc: canvas scale (bigger, so the camera can push in)
// R = real time. T = the same moment on the clock of the first recording, on which all movements below are written (retime.py). DCUT = scene starts on that clock.
const float DCUT[14]={0.00f,4.55f,10.51f,13.77f,16.55f,20.81f,23.45f,24.71f,28.49f,32.55f,36.70f,37.51f,40.57f,42.11f};
float drawn(float t){float x=cl(t*60,0,WARPN-1.001f);int i=x;return mixf(WARP[i],WARP[i+1],x-i);} float real_(float t){int a=0,b=WARPN-1;while(b-a>1){int m=(a+b)/2;(WARP[m]<=t?a:b)=m;}return (a+cl((t-WARP[a])/(WARP[b]-WARP[a])))/60;}
float up(float a,float b){return ss(a,b,T);}
float pop(float a,float d=.35f){float t=cl((T-a)/d);return t<=0?0:1+2.4f*powf(t-1,3)+1.4f*powf(t-1,2);}   // overshoot
void canvas(){S0=S=Sc;W=360*Sc;H=640*Sc;OX=OY=0;LZ=1;turn=Turn();} void output(){S0=S=So;W=360*So;H=640*So;OX=OY=0;LZ=1;turn=Turn();}
struct Lay{int x0=0,y0=0,x1=0,y1=0;vector<C> a,b;}; std::map<int,Lay> lays; std::map<int,vector<C>> bases;
void part(int k,const std::function<void()>&f){PART=k;f();PART=-1;}
void base(int id,const std::function<void()>&f){auto it=bases.find(id);if(it==bases.end()){img.assign(size_t(W)*H,{0,0,0});rng.seed(id);MIRROR=true;f();it=bases.emplace(id,img).first;}img=it->second;}
Lay&layer(int id,const std::function<void()>&f){auto it=lays.find(id);if(it!=lays.end())return it->second;
  vector<C> keep;keep.swap(img);Turn tk=turn;MIRROR=false;img.assign(size_t(W)*H,{0,0,0});rng.seed(id);f();vector<C> a=img;turn=tk;img.assign(size_t(W)*H,{1,1,1});rng.seed(id);f();MIRROR=true;turn=tk;
  Lay l;l.x0=W;l.y0=H;for(int y=0;y<H;y++)for(int x=0;x<W;x++){size_t i=size_t(y)*W+x;C&p=a[i],&q=img[i];q={q.r-p.r,q.g-p.g,q.b-p.b};if(p.r+p.g+p.b>.004f||q.r+q.g+q.b<2.994f){l.x0=min(l.x0,x);l.x1=max(l.x1,x+1);l.y0=min(l.y0,y);l.y1=max(l.y1,y+1);}}
  if(l.x1<=l.x0)l.x0=l.x1=l.y0=l.y1=0;int n=l.x1-l.x0;l.a.resize(size_t(n)*(l.y1-l.y0));l.b.resize(l.a.size());for(int y=l.y0;y<l.y1;y++)for(int x=l.x0;x<l.x1;x++){size_t i=size_t(y-l.y0)*n+x-l.x0,j=size_t(y)*W+x;l.a[i]=a[j];l.b[i]=img[j];}
  img.swap(keep);return lays[id]=std::move(l);}
struct Tf{float cx=180,cy=320,sx=1,sy=1,rot=0,dx=0,dy=0;};                          // stretch and turn round (cx,cy), then move
void lay(const Lay&l,Tf t=Tf(),float k=1){if(l.a.empty()||k<=0)return;int n=l.x1-l.x0,m=l.y1-l.y0;float cx=t.cx*S-OX,cy=t.cy*S-OY,dx=t.dx*S,dy=t.dy*S,c=cosf(t.rot),s=sinf(t.rot);
  if(t.sx==1&&t.sy==1&&t.rot==0&&dx==0&&dy==0){for(int y=0;y<m;y++)for(int x=0;x<n;x++){C&d=img[size_t(y+l.y0)*W+x+l.x0];const C&a=l.a[size_t(y)*n+x],&b=l.b[size_t(y)*n+x];d={d.r+k*(a.r+b.r*d.r-d.r),d.g+k*(a.g+b.g*d.g-d.g),d.b+k*(a.b+b.b*d.b-d.b)};}return;}
  float X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(int i=0;i<4;i++){float u=((i&1?l.x1:l.x0)-cx)*t.sx,v=((i&2?l.y1:l.y0)-cy)*t.sy,x=cx+dx+c*u-s*v,y=cy+dy+s*u+c*v;X0=min(X0,x);X1=max(X1,x);Y0=min(Y0,y);Y1=max(Y1,y);}
  for(int y=max(0,int(Y0)-1);y<min(H,int(Y1)+2);y++)for(int x=max(0,int(X0)-1);x<min(W,int(X1)+2);x++){float u=x-cx-dx,v=y-cy-dy,p=(c*u+s*v)/t.sx+cx,q=(-s*u+c*v)/t.sy+cy;
    p=l.x0<=0?max(p,0.f):p;q=l.y0<=0?max(q,0.f):q;if(l.x1>=W)p=min(p,W-1.f);if(l.y1>=H)q=min(q,H-1.f);p-=l.x0;q-=l.y0;int i=floorf(p),j=floorf(q);if(i<-1||j<-1||i>=n||j>=m)continue;float fu=p-i,fv=q-j;C a{0,0,0},b{0,0,0};
    for(int e=0;e<4;e++){int I=i+(e&1),J=j+(e>>1);float wt=((e&1)?fu:1-fu)*((e>>1)?fv:1-fv);if(I<0||J<0||I>=n||J>=m){bool ex=(I>=n&&l.x1>=W)||(J>=m&&l.y1>=H)||(I<0&&l.x0<=0)||(J<0&&l.y0<=0);if(!ex){b.r+=wt;b.g+=wt;b.b+=wt;continue;}I=min(max(I,0),n-1);J=min(max(J,0),m-1);}const C&A=l.a[size_t(J)*n+I],&B=l.b[size_t(J)*n+I];a.r+=wt*A.r;a.g+=wt*A.g;a.b+=wt*A.b;b.r+=wt*B.r;b.g+=wt*B.g;b.b+=wt*B.b;}
    C&d=img[size_t(y)*W+x];d={d.r+k*(a.r+b.r*d.r-d.r),d.g+k*(a.g+b.g*d.g-d.g),d.b+k*(a.b+b.b*d.b-d.b)};}
}
// ---- things that move by themselves ----
Mask tapers(const vector<vector<P>>&v,float wd,float e=.1f){return shape([&](cairo_t*c){for(auto&q:v){int n=q.size();for(int i=0;i+1<n;i++){float t=i/(float)max(1,n-1);cairo_set_line_width(c,wd*(e+(1-e)*powf(sinf(3.1416f*cl(t,.02f,.98f)),.7f)));cairo_move_to(c,q[i].x,q[i].y);cairo_line_to(c,q[i+1].x,q[i+1].y);cairo_stroke(c);}}});}
// air running along a path, from its first point to its last. a = strength, g0..g1 = the part of the path that has air in it
void flow(const vector<P>&path,float wd,C c,float a,float speed=1,float g0=0,float g1=1){if(a<=.01f||g1-g0<.03f)return;auto q=curve(path,false,12);int N=q.size();vector<vector<P>> fat,thin;
  auto pt=[&](float u,int i){float k=u*(N-1);int j=min(N-2,(int)k);float f=k-j;P p{mixf(q[j].x,q[j+1].x,f),mixf(q[j].y,q[j+1].y,f)},d{q[j+1].x-q[j].x,q[j+1].y-q[j].y};float l=hypotf(d.x,d.y)+1e-4f,o=(i-2)*wd*.5f*(1-u*.8f)+sinf(u*7-R*speed*7+i*2.1f)*wd*.22f*(1-u*.6f);return P{p.x-d.y/l*o,p.y+d.x/l*o};};
  for(int i=0;i<5;i++){vector<P> v;for(int k=0;k<=22;k++)v.push_back(pt(mixf(g0,g1,k/22.f),i));fat.push_back(v);for(int j=0;j<3;j++){float h=hash(i,j*7+3),u=fmodf(R*speed*(.75f+.4f*h)+j/3.f+h,1.f),e=min(g1,u+.13f);u=max(u,g0);if(e-u<.03f)continue;vector<P> s;for(int k=0;k<=8;k++)s.push_back(pt(mixf(u,e,k/8.f),i));thin.push_back(s);}}
  Mask m=tapers(fat,wd*.5f);glow(blur(m,wd*.34f),c,a*.72f);put(blur(tapers(fat,wd*.12f),wd*.05f),mix(c,hex(0xffffff),.6f),a*.35f);put(blur(tapers(thin,wd*.26f),wd*.07f),mix(c,hex(0xffffff),.75f),a*.8f);}
// soft specks. pos(u,h1,h2) gives the place at life u
void specks(int n,float speed,C c,float size,float a,const std::function<P(float,float,float)>&pos){vector<Hair> h;for(int i=0;i<n;i++){float h1=hash(i,1),h2=hash(i,2),u=fmodf(R*speed*(.7f+.6f*hash(i,3))+hash(i,4),1.f);P p=pos(u,h1,h2);h.push_back({{p,{p.x+.1f,p.y},{p.x+.2f,p.y}},size*(.4f+hash(i,5)),c,a*sinf(3.1416f*u)});}strands(h,nullptr,size*.22f);}
struct Cord{vector<P> p;float w;};
void signals(const vector<Cord>&v,float a,float speed,float reach=1){if(a<=.01f)return;vector<K> d;for(auto&n:v){auto q=curve(n.p);float L=0;for(size_t i=1;i<q.size();i++)L+=hypotf(q[i].x-q[i-1].x,q[i].y-q[i-1].y);float gap=n.w*3.6f,nx=fmodf(R*speed,1)*gap,s=0;for(size_t i=1;i<q.size();i++){float l=hypotf(q[i].x-q[i-1].x,q[i].y-q[i-1].y);while(nx<=s+l){float f=(nx-s)/l;if(nx<L*reach)d.push_back({mixf(q[i-1].x,q[i].x,f),mixf(q[i-1].y,q[i].y,f),n.w});nx+=gap;}s+=l;}}
  if(d.empty())return;auto dots=[&](float k){return shape([&](cairo_t*c){for(auto&q:d){cairo_new_sub_path(c);cairo_arc(c,q.x,q.y,q.r*k,0,6.2832);}cairo_fill(c);});};glow(blur(dots(.85f),3),hex(0xff9a50),a);put(blur(dots(.36f),.6f),hex(0xfff0d0),a);}
// heartbeats: times of every beat, slowing down inside each heart scene
const vector<float>&beats(){static vector<float> b;if(b.empty()){float t=real_(16.1f);while(t<real_(21.4f)){b.push_back(t);t+=mixf(.66f,1.02f,ss(real_(17.8f),real_(20.6f),t));}t=real_(33);while(t<END+1){b.push_back(t);t+=mixf(.55f,1.05f,ss(real_(38.8f),real_(40.3f),t));}}return b;}
float squeeze(float t){float s=0;for(float b:beats()){float d=t-b;if(d>-.2f&&d<.8f)s+=expf(-powf((d-.08f)/.06f,2))-.55f*expf(-powf((d-.27f)/.09f,2));}return s;}
float ecg(float u){static const P k[]={{0,0},{.16f,0},{.22f,-.10f},{.28f,0},{.36f,0},{.40f,.10f},{.45f,-1},{.50f,.28f},{.55f,0},{.66f,0},{.74f,-.2f},{.83f,0},{1,0}};if(u<=0||u>=1)return 0;for(int i=0;i<12;i++)if(u<=k[i+1].x)return mixf(k[i].y,k[i+1].y,(u-k[i].x)/(k[i+1].x-k[i].x));return 0;}
float line_(float t){float s=0;for(float b:beats())s+=ecg((t-b+.27f)/.6f);return s;}
void big(const std::string&a,const std::string&b,float x,float y,float t0,C c){float k=pop(t0);if(k<=0)return;static Font f("Figtree.ttf");auto one=[&](const std::string&s,float Y,float z,C col){z*=k;Mask m=shape([&](cairo_t*q){f.draw(q,s,x-f.width(s,z,800)/2,Y,z,800);});put(blur(m,2.5f),hex(0),.7f);put(m,col);};one(a,y,27,c);if(!b.empty())one(b,y+19,14.5f,hex(0xffffff));}
// ---- the man, breathing. b = air in his chest (0 to 1) ----
Man CALM(float d=1,float wd=1){Man o;o.dens=d;o.wide=wd;o.calm=true;return o;}
Tf bodyT(float b){return{182,500,1+.012f*b,1+.022f*b,0,0,0};} Tf headT(float b,float sway=1){return{182,385,1,1,.012f*sway*sinf(R*1.15f)+.010f*b,.6f*sway*sinf(R*.8f),-3.6f*b};} Tf handT(float b){return{100,480,1,1,-.012f*b,.8f*b,-1.9f*b};}
void scene(int n){
  canvas();float a=DCUT[n-1];(void)a;
  switch(n){
   case 1: case 11:{bool calm=n==11;if(!calm)camera(189,298,3.1f);else camera(189,318,2.45f);Man o;o.dens=2.6f;o.wide=.52f;o.calm=calm;int I=n*100;
     float in1=up(.05f,1.15f),in2=up(1.75f,3.5f),b=calm?1-up(36.75f,38):.55f*in1+.75f*in2+.03f*sinf(R*9)*(in2>0&&in2<1);
     base(I,[]{cabin();});lay(layer(I+1,[=]{body(o);}),bodyT(b*1.5f));lay(layer(I+2,[=]{head(o);PART=99;}),Tf{182,385,1+.006f*b,1+.006f*b,.010f*sinf(R*1.2f)+.012f*b,.4f*sinf(R*.9f),-3.2f*b});PART=-1;
     float hy=-3.2f*b-.4f;
     if(!calm){auto side=[&](float s,float e,float al){float k=al*ss(s-.1f,s+.25f,T)*(1-ss(e-.2f,e+.25f,T));float g=ss(s-.1f,s+.5f,T),g0=.9f*ss(e-.3f,e+.25f,T);flow({{100,402},{134,376},{160,344},{179,327},{182.2f+hy*0,315+hy}},9.5f,AIR,k,1.5f,g0,g);flow({{266,396},{234,370},{209,341},{197,327},{194,316.5f+hy}},9.5f,AIR,k,1.5f,g0,g);if(k>.02f)for(P p:{P{182.2f,314.8f+hy},P{194.2f,316+hy}})glow(blur(ell(p.x,p.y,3,2),2),hex(0xbfe0ff),.8f*k);};side(.05f,1.1f,.65f);side(1.8f,3.75f,1);}
     else flow({{188,337+hy},{190,352},{198,372},{214,392},{246,412}},12,hex(0xffc58a),.95f*up(36.75f,37),1.3f,0,up(36.7f,37.2f));
     break;}
   case 2:{camera(182,344,1);float ex=up(4.95f,6.9f),in=up(6.95f,7.9f)*.6f+up(7.9f,8.5f)*.4f,e2=up(8.75f,10.3f),b=1-ex+in-e2;float g=up(4.75f,5.5f);
     base(200,[]{part(0,glassChest);});lay(layer(201,[]{part(1,glassChest);}),bodyT(b));lay(layer(202,[]{part(2,glassChest);}),bodyT(b),g);lay(layer(203,[]{part(3,glassChest);}),Tf{184,400,1+.05f*b-.02f,1+.075f*b-.03f,0,0,-1.5f*b},g);
     lay(layer(204,[]{part(4,glassChest);}),headT(b));float hy=-3.6f*b;auto out=[&](float s,float e){flow({{187,338+hy},{192,352+hy},{206,368},{230,382},{268,390}},11,hex(0xffc58a),ss(s,s+.25f,T)*(1-ss(e-.3f,e+.1f,T)),1.2f,ss(e-.4f,e+.1f,T)*.8f,ss(s,s+.45f,T));flow({{184,470},{184,430},{184,395},{184,366}},6,hex(0xffc58a),.6f*ss(s,s+.25f,T)*(1-ss(e-.3f,e+.1f,T)),1.3f);};out(4.9f,6.95f);out(8.7f,10.45f);
     float k=ss(6.95f,7.1f,T)*(1-ss(8.4f,8.6f,T));flow({{262,372},{232,356},{206,334},{189,316+hy}},7,AIR,k,1.5f);break;}
   case 3:{base(300,[]{part(0,sacs);});struct A{float x,y,r,o,t;};static const A v[]={{246,214,30,1,0},{292,250,34,1,0},{70,372,32,0,12.55f},{318,318,33,1,0},{104,318,30,1,0},{58,436,34,0,12.95f},{306,398,36,1,0},{116,474,37,0,13.25f},{274,470,38,1,0},{196,506,40,1,0},{236,274,36,1,0},{160,322,33,1,0},{262,352,42,1,0},{112,408,40,1,0},{200,418,52,0,11.95f}};
     float br=ss(10.6f,13.2f,T);for(int i=0;i<15;i++){A s=v[i];float p=1+.035f*br+.012f*sinf(R*3+i);if(s.t==0){lay(layer(301+i,[=]{sac(s.x,s.y,s.r,1);}),Tf{s.x,s.y,p,p,.03f*sinf(R*1.5f+i),1.1f*sinf(R*1.7f+i*2),1.1f*cosf(R*1.4f+i)});continue;}
       float o=cl((T-s.t)/.45f),q=T<s.t?0:1+2.2f*powf(o-1,3)+1.2f*powf(o-1,2),f=ss(s.t-.02f,s.t+.14f,T),z=mixf(.78f,1,q)*(1+.02f*sinf(R*4+i));lay(layer(301+i,[=]{sac(s.x,s.y,s.r,0);}),Tf{s.x,s.y,1+.3f*f,1+.6f*f,0,0,.6f*sinf(R*2+i)},1-f);lay(layer(321+i,[=]{sac(s.x,s.y,s.r,1);}),Tf{s.x,s.y,z,z},f);
       if(o>0&&o<1){float R=s.r*(1.05f+.5f*o);Mask m=shape([&](cairo_t*c){for(int k=0;k<14;k++){float an=k*.4488f+i;cairo_set_line_width(c,s.r*.045f*(1-o)+.3f);cairo_move_to(c,s.x+cosf(an)*R,s.y+sinf(an)*R);cairo_line_to(c,s.x+cosf(an)*(R+s.r*.28f*(1-o*.5f)),s.y+sinf(an)*(R+s.r*.28f*(1-o*.5f)));cairo_stroke(c);}});put(blur(m,.4f),hex(0xe6f3ff),.95f*(1-o*o));glow(blur(ell(s.x,s.y,s.r,s.r),s.r*.3f),AIR,.6f*(1-o));}}
     flow({{-16,140},{52,196},{108,250},{160,330},{190,382}},14,AIR,.85f*up(10.9f,11.5f),1.3f,0,up(11,11.9f));flow({{110,250},{170,250},{214,238},{240,220}},8,AIR,.6f*up(11.6f,12),1.3f,0,up(11.6f,12.2f));break;}
   case 4:{float e=up(14.3f,16.4f),sx=1.03f-.075f*e;base(400,[]{part(0,stale);});lay(layer(401,[]{part(1,stale);}),Tf{180,262,sx,1.03f-.10f*e});C g=hex(0xc4beb5);float k=up(14.1f,14.8f);
     for(int s=-1;s<=1;s+=2){flow({{180+s*70.f,416},{180+s*58.f,364},{180+s*34.f,318},{180+s*8.f,274},{180,226}},15,g,.6f*k,.9f);flow({{180+s*88.f,358},{180+s*62.f,326},{180+s*30.f,302},{180,264}},12,g,.5f*k,.9f);}
     specks(190,.55f,hex(0xdad3c9),4,.6f*k,[](float u,float a,float b){float s=a<.5f?-1:1,r=1-u;return P{180+s*(4+(16+70*b)*powf(r,.7f))*(u>.75f?.4f:1)+3*sinf(u*9+a*20),200+ (230*r*(.45f+.55f*b))};});flow({{180,262},{178,222},{184,194},{175,164}},17,g,.75f*k,1.1f);break;}
   case 5:{float q=squeeze(R);static const vector<Cord> N={{{{80,176},{84,196},{94,236},{112,280},{118,306},{132,330}},5.2f},{{{100,250},{124,268},{150,300},{178,318}},3.2f},{{{118,306},{112,340},{120,378},{142,406}},2.8f},{{{178,318},{204,336},{218,366}},2.2f},{{{132,330},{152,346},{164,372}},2.2f}};
     base(500,[]{part(0,heartNerve);});lay(layer(501,[]{part(1,heartNerve);}),Tf{172,340,1-.045f*q,1-.035f*q,-.012f*q});lay(layer(502,[]{for(auto&c:N)nerve(c.p,c.w,0);}),Tf{100,200,1-.012f*q,1-.012f*q});float s=up(17.0f,18.7f);signals(N,.35f+.65f*s,3.2f,ss(16.6f,19.6f,T)*1.05f);
     float r=up(19.2f,20);for(P p:{P{142,406},P{218,366},P{164,372}})glow(blur(ell(p.x,p.y,8,8),6),hex(0xff9a50),r*(.55f+.35f*q));break;}
   case 6:{base(600,[]{part(0,chart);});Mask pp=poly({{136,236},{372,228},{372,376},{136,370}});float mx=26*(1-up(20.8f,22.2f))-8*up(22.2f,23.5f),my=10*(1-up(20.8f,22.2f));auto sig=[](float x){return ecg(fmodf((x+R*62+640)/64.f,1));};float pen=sig(0)*46;
     {vector<P> v;for(float x=0;x<220;x+=.7f)v.push_back({154+x,316-x*.012f+sig(-x)*50});put(trace2(v,2),hex(0x3a1c14),.95f,&pp);}
     {float y=316+pen;put(blur(line({{128,300},{146,304+pen*.6f},{155,y}},4),2),hex(0x050302),.5f,nullptr,1,4);Mask p=line({{126,296},{142,302+pen*.5f},{154,y}},3);put(p,hex(0xb8bcb4));edge(p,hex(0x2a2c28),.7f,1.3f);put(ell(154.5f,y,2.6f,2.6f),hex(0xff781a));}
     glow(blur(ell(46,356,7,7),7),hex(0xff781a),.5f+.5f*sinf(R*9));lay(layer(601,[]{part(3,chart);}),Tf{180,320,1,1,0,mx,my});
     {float X=236+mx,Y=300+my;Mask gl=ell(X,Y,62,62);vector<P> v;for(float u=-66;u<66;u+=.7f){float x=(X-154)+u/2.1f;v.push_back({X+u,Y+18+(x>0?sig(-x):0)*50*1.9f});}put(trace2(v,3.4f),hex(0x3a1c14),.95f,&gl);}
     lay(layer(602,[]{part(5,chart);}),Tf{180,320,1,1,0,mx,my});break;}
   case 7:{base(700,[]{part(0,study);});float k=up(23.75f,24.45f);turn={190,300,-.05f,0};Mask m=rrect(56,236,max(2.f,211*k),19,min(1.9f,211*k/2));turn=Turn();for(int y=m.y0;y<m.y1;y++)for(int x=m.x0;x<m.x1;x++){float q=m.at(x,y)*.85f;C&d=img[size_t(y)*W+x];d={d.r*(1+.03f*q),d.g*(1-.24f*q),d.b*(1-.58f*q)};}break;}
   case 8:{float in=up(24.75f,25.7f)*(1-up(25.85f,27.7f)),ex=ss(25.85f,26.1f,T)*(1-ss(27.9f,28.4f,T));base(800,[]{part(0,profile);});lay(layer(801,[]{part(1,profile);}),Tf{150,620,1+.015f*in,1+.02f*in});lay(layer(802,[]{part(2,profile);}),Tf{150,372,1,1,-.05f*in+.012f*sinf(R*1.3f),0,-4*in});
     float dy=-1;flow({{246,327+dy},{270,328},{298,336},{326,332},{366,346}},19,hex(0xcfe2f6),ex,1.1f,.9f*ss(27.7f,28.4f,T),ss(25.8f,26.5f,T));flow({{340,286},{306,292},{272,300},{246,307}},8,AIR,.8f*ss(24.75f,25,T)*(1-ss(25.6f,25.85f,T)),1.6f);break;}
   case 9:{base(900,[]{LITF=-1;part(0,mood);LITF=4;});float k=pop(28.75f);if(k>0){output();canvas();text("1 month",22,232,25*k,700,hex(0xffffff));}lay(layer(901,[]{text("MOOD",212,232,30,800,hex(0xff781a));Mask a=shape([](cairo_t*c){cairo_move_to(c,327,208);cairo_line_to(c,340,222);cairo_line_to(c,331.5,222);cairo_line_to(c,331.5,232);cairo_line_to(c,322.5,232);cairo_line_to(c,322.5,222);cairo_line_to(c,314,222);cairo_close_path(c);cairo_fill(c);});put(a,hex(0xff781a));}),Tf{276,222,max(.01f,pop(30.0f)),max(.01f,pop(30.0f)),0,0,-1.5f*sinf(R*5)*up(30.4f,30.6f)},up(30,30.05f));
     auto bar=[&](const char*q,float y,float x1,C c,float t0){float e=ss(t0,t0+.75f,T),x=mixf(40,x1,e);text(q,26,y-9,11.5f,700,c,ss(t0-.15f,t0+.1f,T));if(T<t0)return;put(blur(line({{26,y},{x,y}},4),4),c,.25f);put(line({{26,y},{x,y}},3.4f),c);put(shape([&](cairo_t*g){cairo_move_to(g,x+11,y);cairo_line_to(g,x-3,y-7);cairo_line_to(g,x-3,y+7);cairo_close_path(g);cairo_fill(g);}),c);};bar("Sighing",272,306,hex(0xff781a),30.35f);bar("Meditation",306,196,hex(0xd8c9b4),31.45f);
     float f=1+3*ss(29.7f,31.2f,T);for(int i=1;i<5;i++){float q=cl(1-fabsf(f-i)*1.1f);float x=52+i*51.6f;lay(layer(910+i,[=]{turn={180,405,-.02f,0};face5(x,392,20,-1+i*.4f,true);turn=Turn();}),Tf{x,392,1+.12f*q,1+.12f*q},ss(0,.5f,q));}
     float s=sinf(R*11)*.6f+sinf(R*17.3f)*.4f;lay(layer(902,[]{float x=292,y=536;Mask fl=blob({{x,y-44},{x+7,y-26},{x+5,y-11},{x-5,y-11},{x-7,y-26}});glow(blur(ell(x,y-20,28,32),20),hex(0xffb050),.8f);put(blur(fl,.8f),[=](float,float b){return mix(hex(0xffffff),hex(0xffa53a),ss(y-16,y-42,b));});}),Tf{292,525,1+.05f*s,1+.10f*s,.05f*sinf(R*6.1f)},.93f+.07f*s);break;}
   case 10:{float in=up(33.2f,34.3f),ex=up(35.55f,36.6f),b=.25f+.75f*in-1.0f*ex,cm=up(34.35f,34.95f);
     base(1000,[]{cabin();table();tableThings();vector<C> k=img;armMug();int y1=541*S;std::copy(k.begin(),k.begin()+size_t(y1)*W,img.begin());});lay(layer(1001,[]{body();}),bodyT(b));lay(layer(1002,[]{head();}),headT(b,1.3f));lay(layer(1003,[]{head(CALM());}),headT(b,1.3f),cm);lay(layer(1004,[]{armChest();}),handT(b));lay(layer(1005,[]{armMug();}),Tf{300,500,1,1,.006f*b,0,-.8f*b});
     {vector<P> g;for(int i=0;i<7;i++){float u=fmodf(R*2.6f+i/7.f,1);g.push_back({150+sinf(i*9.f)*.5f,511+u*20});}Mask m=shape([&](cairo_t*c){for(auto&p:g){cairo_new_sub_path(c);cairo_arc(c,p.x,p.y,.8,0,6.2832);}cairo_fill(c);});put(m,hex(0xffe2a8));}
     for(int k=0;k<2;k++){vector<P> v;for(int i=0;i<7;i++)v.push_back({240+k*13+sinf(i*1.1f-R*2.2f+k*2)*(2+i*1.6f),484-i*18.f});put(blur(taper(v,8-k*2,.05f),2.5f),hex(0xe9dfd0),.32f+.06f*sinf(R*2+k));}
     float hy=-3.6f*b;flow({{187,337+hy},{193,352},{208,368},{232,380},{276,388}},10,hex(0xffc58a),ss(35.55f,35.8f,T)*(1-ss(36.6f,36.9f,T)),1.2f,0,ss(35.55f,36.1f,T));break;}
   case 12:{float q=squeeze(R),e=up(37.4f,38.8f);base(1200,[]{part(0,reset);});lay(layer(1201,[]{part(1,reset);}),Tf{180,220,1.02f-.05f*e,1.02f-.06f*e});lay(layer(1202,[]{part(2,reset);}),Tf{180,470,1,1.02f+.02f*e});lay(layer(1203,[]{part(3,reset);}),Tf{176,310,1-.055f*q,1-.045f*q});
     static const vector<Cord> N={{{{104,176},{114,226},{128,262},{146,290}},3.4f}};lay(layer(1204,[]{nerve(N[0].p,N[0].w,0);}));signals(N,1,3);
     for(float t0:{39.42f,39.72f,40.02f}){float u=(T-t0)/.9f;if(u<=0||u>=1)continue;float r=50+u*130;Mask g=shape([&](cairo_t*c){cairo_arc(c,180,322,r,0,6.2832);cairo_set_line_width(c,3.4*(1-u)+.4);cairo_stroke(c);});glow(blur(g,1.2f),hex(0xffc890),1-u);glow(blur(g,7),hex(0xff8a3c),.9f*(1-u));}
     lay(layer(1205,[]{Mask b=rrect(18,452,324,70,6);put(blur(b,6),hex(0),.7f,nullptr,0,4);put(b,hex(0x0a0908),.95f);edge(b,hex(0x5a4a3c),.7f,1.4f);}));{vector<P> v;for(float x=26;x<=318;x+=.8f)v.push_back({x,500+line_(R-(318-x)/96)*34});Mask m=trace2(v,1.8f);glow(blur(m,3),hex(0xffd9a0),.7f);put(m,hex(0xfff4e0));P p=v.back();glow(blur(ell(p.x,p.y,5,5),4),hex(0xff781a),1);put(ell(p.x,p.y,2.8f,2.8f),hex(0xff9a4a));}break;}
   case 13:{camera(184,298,1.45f);Man o=CALM(1.6f,.75f);float b=.5f-.5f*cosf((T-40.3f)*2.0f);base(1300,[]{cabin();table();});lay(layer(1301,[=]{body(o);Mask r=both(tube({{260,410,20},{286,442,23},{300,480,23},{296,520,20}}),rrect(-20,-20,420,498.6f,.1f));put(blur(r,5),hex(0x050302),.6f,nullptr,-4,6);cloth(r,230,330,1.2f);edge(r,hex(0x262a28),.45f,1.7f,[](float x,float y){return ss(24,44,hypotf(x-256,y-398));});}),bodyT(b));lay(layer(1302,[=]{head(o);}),headT(b,1.2f));lay(layer(1303,[]{armChest();}),handT(b));break;}
  }
}
// ---- camera on the finished canvas: z = zoom, (x,y) = middle of the view ----
struct View{float z,x,y;};
View view(int n,float t){float u=cl((t-DCUT[n-1]+.3f)/(DCUT[n]-DCUT[n-1]+.6f));auto mv=[&](View a,View b,float s,float e){float k=ss(s,e,t);return View{mixf(a.z,b.z,k),mixf(a.x,b.x,k),mixf(a.y,b.y,k)};};
  switch(n){case 1:{View v=mv({1,180,320},{1.16f,184,322},1.55f,2.05f);v.z+=.035f*u;return v;}
    case 2:{View v=mv({1.34f,182,268},{1.02f,180,322},5.0f,5.55f);if(t>6.9f)v=mv(v,{1.13f,182,303},7.0f,7.6f);v.z+=.012f*u;return v;}
    case 3:{View v=mv({1.02f,180,320},{1.30f,196,392},11.55f,11.95f);if(t>12.3f)v=mv(v,{1.12f,150,372},12.35f,12.75f);v.z+=.03f*u;return v;}
    case 4:return{1.16f-.13f*u,180,330-6*u}; case 5:{View v=mv({1.05f,172,310},{1.28f,176,317},18.6f,19.1f);v.z+=.03f*u;return v;}
    case 6:return{1.04f+.10f*u,190,316}; case 7:return{1.02f+.16f*u,168,300}; case 8:{View v=mv({1.22f,206,306},{1.03f,184,322},25.75f,26.2f);v.z+=.03f*u;return v;}
    case 9:{View v=mv({1.02f,180,322},{1.02f,180,322},0,1);v.z+=.05f*u;return v;} case 10:{View v=mv({1.0f,180,320},{1.30f,182,300},34.15f,34.6f);v.z+=.04f*u;return v;}
    case 11:return{1.0f+.08f*u,180,320}; case 12:return{1.03f+.08f*u,180,330}; case 13:return{1.02f+.05f*ss(DCUT[12]-.3f,DCUT[13],t),182,318};}return{1,180,320};}
inline float mir(float v,float n){if(v<0)v=-v;if(v>n)v=2*n-v;return cl(v,0,n);}
inline C samp(const vector<C>&a,int w,int h,float x,float y){x=mir(x,w-1.001f);y=mir(y,h-1.001f);int i=x,j=y;float u=x-i,v=y-j;const C*p=&a[size_t(j)*w+i];return mix(mix(p[0],p[1],u),mix(p[w],p[w+1],u),v);}
vector<C> shoot(int n){scene(n);int cw=W,ch=H;vector<C> cv;cv.swap(img);output();vector<C> o(size_t(W)*H,{0,0,0});View a=view(n,T-.007f),b=view(n,T+.007f);float m=(fabsf(a.z-b.z)*320+hypotf(a.x-b.x,a.y-b.y))*So;int N=min(9,1+int(m/1.6f));
  for(int k=0;k<N;k++){float f=N==1?.5f:k/(N-1.f);View v{mixf(a.z,b.z,f),mixf(a.x,b.x,f),mixf(a.y,b.y,f)};float hx=180-180/v.z,hy=320-320/v.z;v.x=cl(v.x,180-hx,180+hx);v.y=cl(v.y,320-hy,320+hy);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(cv,cw,ch,((x+.5f)/So-180)/v.z*Sc+v.x*Sc-.5f,((y+.5f)/So-320)/v.z*Sc+v.y*Sc-.5f);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}
  img=o;if(n==10)lay(layer(9000,[]{glow(blur(ell(330,260,40,60),46),hex(0xc97a34),.16f);glow(blur(ell(30,262,34,70),38),hex(0x46597a),.34f);}));o=img;return o;}
// ---- how scene n joins scene n+1 (style.md: whips, dissolves, zooms through the picture; few plain cuts) ----
struct Join{char k;int h;}; const Join J[13]={{0,0},{'o',5},{'i',7},{'o',7},{'d',3},{'d',3},{'d',2},{'w',6},{'w',5},{'w',5},{'i',6},{'i',5},{'o',5}};   // J[n]: into scene n+1. h = half length in frames
vector<C> zoomed(const vector<C>&a,float z0,float z1,float cx,float cy){vector<C> o(a.size(),{0,0,0});int N=max(1,min(8,int(fabsf(logf(z1/z0))*60)));for(int k=0;k<N;k++){float z=z0*powf(z1/z0,N==1?0:k/(float)(N-1));for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(a,W,H,(x-cx*W)/z+cx*W,(y-cy*H)/z+cy*H);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}return o;}
vector<C> join(char k,const vector<C>&a,const vector<C>&b,float p,float dp){vector<C> o(a.size());auto e=[](float x){return ss(0,1,x);};float q=e(p),q1=e(min(1.f,p+dp*.6f));
  if(k=='w'){int N=48;for(auto&c:o)c={0,0,0};for(int j=0;j<N;j++){float s=mixf(q,q1,j/(float)N)*H;for(int y=0;y<H;y++){int v=y+int(s);const vector<C>&f=v<H?a:b;v=v<H?v:v-H;v=min(v,H-1);for(int x=0;x<W;x++){const C&c=f[size_t(v)*W+x];C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}}return o;}
  vector<C> A=a,B=b;if(k=='i'){A=zoomed(a,1+1.9f*q,1+1.9f*q1,.5f,.6f);B=zoomed(b,.72f+.28f*q,.72f+.28f*q1,.5f,.6f);}if(k=='o'){A=zoomed(a,1-.32f*q,1-.32f*q1,.5f,.58f);B=zoomed(b,2.3f-1.3f*q,2.3f-1.3f*q1,.5f,.58f);}
  float m=k=='d'?p:ss(.25f,.75f,p);for(size_t i=0;i<o.size();i++)o[i]=mix(A[i],B[i],m);return o;}
// ---- captions: pages follow the voice; # = keyword box, / = second line ----
const char*PAGES[]={"Don't #breathe / out yet.","Take a #second / breath in","on top of / the #first,","then #sigh it / out slowly,","and repeat for / #five minutes","to help your / #stress fade.","That second / #breath opens","#tiny air sacs,","so your #lungs / can clear out","more #stale air.","The long #exhale","may also calm / the #nerve","running down to / your #heart.","Scientists are / #still working","that part out.","In #one trial,","people practiced / this #sigh","for just / #five minutes","a day at home.","Over one #month,","their #mood / rose more","than with / #meditation.","So on a / #rough day,","#calm may be / one sigh away.","That #sigh","isn't just air.","It's your / #reset button.","#Save this / for tonight."};
const float WEND(int i){return i+1<114?min(WORD[i+1],WORD[i]+1.1f):CUT[13];}
void captions(){int i0=0;for(const char*pg:PAGES){struct Q{std::string t;int ln,i;bool box;};vector<Q> v;std::string s;int ln=0,i=i0;for(const char*c=pg;;c++){if(*c&&*c!=' '){s+=*c;continue;}if(s=="/")ln++;else if(!s.empty()){bool b=s[0]=='#';v.push_back({b?s.substr(1):s,ln,i++,b});}s.clear();if(!*c)break;}
    float a=WORD[i0]-.03f,z=i<114?min(WORD[i]-.03f,WEND(i-1)+.45f):END+1;i0=i;if(R<a||R>=z)continue;static Font f("Figtree.ttf");const float Z=24.2f;float sp=f.width(" ",Z,300);
    for(int l=0;l<=ln;l++){float X=0,y=127+28*l;auto wd=[&](Q&q){return f.width(q.t,Z,700)+(q.box?7:0);};for(auto&q:v)if(q.ln==l)X+=wd(q)+sp;X=180-(X-sp)/2;
      for(auto&q:v)if(q.ln==l){float ww=wd(q),x=X+(q.box?3.5f:0),t=R-WORD[q.i]+.03f;X+=ww+sp;if(t<0)continue;int fr=t*FPS;bool now=R<(q.i+1<i?WORD[q.i+1]-.03f:1e9f);float bx=X-ww-sp;
        if(q.box&&fr>=2){float k=cl((fr-1)/4.f);Mask b=rrect(bx,y-21,max(1.f,ww*k),28,.4f);put(b,hex(0x001130),.72f*k);if(k>.3f)put(shape([&](cairo_t*c){cairo_rectangle(c,bx,y-21,ww*k,28);cairo_set_line_width(c,1);cairo_stroke(c);}),hex(0x3a6fd0));}
        bool thin=!now&&!q.box;float off=thin?(f.width(q.t,Z,700)-f.width(q.t,Z,300))/2:0;Mask m=shape([&](cairo_t*c){f.draw(c,q.t,x+off,y,Z,thin?300:700);});if(fr<1)m=blur(m,2.2f);else if(fr<2)m=blur(m,.8f);put(blur(m,1.8f),hex(0),.5f,nullptr,0,.6f);put(m,thin?hex(0x9a948f):hex(0xffffff));
        if(q.box&&fr>=3)for(P h:{P{bx,y-21},P{bx+ww*cl((fr-1)/4.f),y+7}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}}}}}
void extras(){C g=hex(0xa89a8c);auto in=[](float a,float b){return T>=a&&T<b;};
  if(in(.2f,4.35f)||in(5.6f,10.2f)||in(16.8f,20.65f)||in(37.75f,40.35f))tag("Illustration",18,in(37,41)?541:548,false,7.5f,g,500);
  auto pill=[](float t0){float k=pop(t0);if(k<=0)return;Mask m=rrect(180-56*k,484,112*k,54,min(16.f,50*k));put(blur(m,3),hex(0x0b0908),.62f);};if(in(.1f,1.55f))pill(.1f);if(in(1.7f,4.35f))pill(1.7f);
  if(in(.1f,1.55f))big("1","BREATH IN",180,512,.1f,hex(0xffffff));if(in(1.7f,4.35f))big("2","MORE ON TOP",180,512,1.7f,hex(0xff781a));
  if(in(7.86f,10.25f))big("5 min","REPEAT",309,286,7.86f,hex(0xff781a));if(in(12.38f,13.6f))tag("AIR SACS (ALVEOLI)",344,186,true);if(in(14.7f,16.35f))tag("STALE AIR OUT",214,190);if(in(19.0f,20.65f))tag("VAGUS NERVE",150,186);
  if(in(26.58f,28.3f))big("5 min","A DAY",306,400,26.58f,hex(0xff781a));
  if(T>=40.77f){float k=pop(40.77f,.4f);float x=314,y=236,z=15*k;Mask c=ell(x,y,z*1.55f,z*1.55f);put(blur(c,4),hex(0),.6f,nullptr,0,3);put(c,hex(0xff781a));Mask b=poly({{x-z*.5f,y-z*.75f},{x+z*.5f,y-z*.75f},{x+z*.5f,y+z*.78f},{x,y+z*.36f},{x-z*.5f,y+z*.78f}});put(b,hex(0xffffff));if(k>.8f)text("SAVE",x,y+38,11,800,hex(0xffffff),1,1);}}
int main(int c,char**v){if(c<3){fprintf(stderr,"usage: film FIRST LAST [step] [scale]\n");return 1;}int f0=atoi(v[1]),f1=atoi(v[2]),st=c>3?atoi(v[3]):1;if(c>4){So=atof(v[4]);Sc=So*1.25f;}
  for(int f=f0;f<f1;f+=st){R=f/FPS;T=drawn(R);int n=1;while(n<13&&f>=lroundf(CUT[n]*FPS))n++;int cf=lroundf(CUT[n-1]*FPS),nf=n<13?lroundf(CUT[n]*FPS):99999;vector<C> o;float p=-1;int q=0;if(n>1&&f<cf+J[n-1].h){q=n-1;p=(f-cf+J[n-1].h+.5f)/(2.f*J[n-1].h);}else if(n<13&&f>=nf-J[n].h){q=n;p=(f-nf+J[n].h+.5f)/(2.f*J[n].h);}
    if(q){vector<C> a=shoot(q),b=shoot(q+1);o=join(J[q].k,a,b,p,.5f/J[q].h);}else o=shoot(n);
    for(auto it=lays.begin();it!=lays.end();){int s=it->first/100;if(s<90&&s<n-1&&!(s==n))it=lays.erase(it);else ++it;}for(auto it=bases.begin();it!=bases.end();){if(it->first/100<n-1)it=bases.erase(it);else ++it;}
    output();img=o;grade(false);extras();captions();vector<unsigned char> u(size_t(W)*H*3);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C k=img[size_t(y)*W+x];float z=(hash(x+f*7,y+f*13)-.5f)*1.4f;unsigned char*d=&u[(size_t(y)*W+x)*3];d[0]=cl(k.r*255+z+.5f,0,255);d[1]=cl(k.g*255+z+.5f,0,255);d[2]=cl(k.b*255+z+.5f,0,255);}fwrite(u.data(),1,u.size(),stdout);}
}
