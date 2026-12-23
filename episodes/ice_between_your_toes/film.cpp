// "Ice between your toes": the moving film. usage: film FIRST LAST [step=1] [scale=3] > frames.rgb   (run from cpp/ice_cube_style, or: sh film.sh)
// Same engine as ../dont_breathe_out_yet/film.cpp: a layer keeps, for every pixel, out = add + keep * behind, so it can be moved, stretched and faded.
#define FILM
#include "scenes.cpp"
#include "timing.hpp"
#include <map>
#include <memory>
const int NS=11; const float FPS=30,END=CUT[NS]+.45f; float So=3,Sc=3.75f; float T=0;   // So: output scale, Sc: canvas scale (bigger, so the camera can push in)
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
  auto pt=[&](float u,int i){float k=u*(N-1);int j=min(N-2,(int)k);float f=k-j;P p{mixf(q[j].x,q[j+1].x,f),mixf(q[j].y,q[j+1].y,f)},d{q[j+1].x-q[j].x,q[j+1].y-q[j].y};float l=hypotf(d.x,d.y)+1e-4f,o=(i-2)*wd*.5f*(1-u*.8f)+sinf(u*7-T*speed*7+i*2.1f)*wd*.22f*(1-u*.6f);return P{p.x-d.y/l*o,p.y+d.x/l*o};};
  for(int i=0;i<5;i++){vector<P> v;for(int k=0;k<=22;k++)v.push_back(pt(mixf(g0,g1,k/22.f),i));fat.push_back(v);for(int j=0;j<3;j++){float h=hash(i,j*7+3),u=fmodf(T*speed*(.75f+.4f*h)+j/3.f+h,1.f),e=min(g1,u+.13f);u=max(u,g0);if(e-u<.03f)continue;vector<P> s;for(int k=0;k<=8;k++)s.push_back(pt(mixf(u,e,k/8.f),i));thin.push_back(s);}}
  Mask m=tapers(fat,wd*.5f);glow(blur(m,wd*.34f),c,a*.72f);put(blur(tapers(fat,wd*.12f),wd*.05f),mix(c,hex(0xffffff),.6f),a*.35f);put(blur(tapers(thin,wd*.26f),wd*.07f),mix(c,hex(0xffffff),.75f),a*.8f);}
struct Cord{vector<P> p;float w;};
void signals(const vector<Cord>&v,float a,float speed,float reach=1){if(a<=.01f)return;vector<K> d;for(auto&n:v){auto q=curve(n.p);float L=0;for(size_t i=1;i<q.size();i++)L+=hypotf(q[i].x-q[i-1].x,q[i].y-q[i-1].y);float gap=n.w*3.6f,nx=fmodf(T*speed,1)*gap,s=0;for(size_t i=1;i<q.size();i++){float l=hypotf(q[i].x-q[i-1].x,q[i].y-q[i-1].y);while(nx<=s+l){float f=(nx-s)/l;if(nx<L*reach)d.push_back({mixf(q[i-1].x,q[i].x,f),mixf(q[i-1].y,q[i].y,f),n.w});nx+=gap;}s+=l;}}
  if(d.empty())return;auto dots=[&](float k){return shape([&](cairo_t*c){for(auto&q:d){cairo_new_sub_path(c);cairo_arc(c,q.x,q.y,q.r*k,0,6.2832);}cairo_fill(c);});};glow(blur(dots(.85f),3),hex(0xff9a50),a);put(blur(dots(.36f),.6f),hex(0xfff0d0),a);}
// ---- the scenes in motion. T = seconds of the voice ----
Tf mv(float dx,float dy,float rot=0,float cx=180,float cy=320,float sx=1,float sy=1){return{cx,cy,sx,sy,rot,dx,dy};}
void ring(float x,float y,float r,float a){if(a<=0)return;Mask g=shape([=](cairo_t*c){cairo_arc(c,x,y,r,0,6.2832);cairo_set_line_width(c,2);cairo_stroke(c);});glow(blur(g,2),hex(0x9cc4ee),a);}
float jolt(float t0){float t=T-t0;return t<0?0:sinf(t*34)*expf(-t*7);}          // a small shiver from the cold
void scene(int n){canvas();
  switch(n){
   case 1:{base(100,[]{part(0,[]{s1();});});float g=up(1.15f,2.1f);int q=lroundf(g*14);for(auto it=lays.begin();it!=lays.end();)if(it->first>110&&it->first<140&&it->first!=110+q)it=lays.erase(it);else ++it;
     lay(layer(110+q,[=]{part(1,[=]{s1(1+q/14.f*4.5f);});}),mv(0,0,.006f*sinf(T*2.1f)+.010f*jolt(2.2f),176,620));
     float a=up(-.45f,.65f),d=up(1.05f,2.05f),x=70*(1-a)-19*d+1.5f*sinf(T*3)*(1-d),y=-95*(1-a)+55*d+1.8f*sinf(T*2.3f)*(1-d),o=up(2.2f,3.1f),hx=x+80*o,hy=y-70*o,r=.05f*(1-a)-.10f*o;
     lay(layer(102,[]{part(2,[]{s1();});}),mv(hx+7*up(2.1f,2.35f),hy-5*up(2.1f,2.35f),r,166,236));lay(layer(103,[]{part(3,[]{s1();});}),mv(x,y,.12f*d,166,236));lay(layer(104,[]{part(4,[]{s1();});}),mv(hx,hy,r,166,236));
     if(T>2.0f)for(int i=0;i<3;i++){float u=(T-2.0f)/.8f-i*.12f;if(u>0&&u<1)ring(147,291,16+44*u,.30f*(1-u));}break;}
   case 2:{base(200,[]{part(0,s2);});float sh=.010f*jolt(3.3f)+.004f*sinf(T*2);lay(layer(201,[]{part(1,s2);}),mv(0,0,sh,206,640));float melt=up(3.2f,5.4f);lay(layer(202,[]{part(2,s2);}),mv(0,1.5f*melt,sh,159,284,1-.025f*melt,1-.035f*melt));
     for(int i=0;i<3;i++){float u=fmodf((T-3.2f)*.62f+i/3.f,1);ring(159,286,34+u*70,.26f*(1-u)*ss(0,.15f,u));}
     for(int i=0;i<6;i++){K d=DROPS[i];float u=cl((T-3.3f-i*.2f)/.35f),s=(T-3.9f-i*.27f);float y=d.y+(s>0?min(60.f,9*s+16*s*s):0);if(u>0)bead(d.x-(s>0?s*2:0),y,d.r*u*(1+.1f*sinf(T*6+i)));}
     float k=pop(3.45f,.4f);if(k>0){int c=T<4.05f?1:T<4.62f?2:3;float ang=6.283f*cl((T-3.5f)/1.65f);float b=1+.10f*expf(-(T-(c==1?3.45f:c==2?4.05f:4.62f))*9);stopwatch(288,452,42*k*b,ang,c==1?"1":c==2?"2":"3");}break;}
   case 3:{base(300,[]{part(0,s3);});float in=1-up(5.25f,5.95f),sh=up(6.45f,6.85f)*(1-.55f*up(7.45f,7.95f)),tp=sinf(T*9)*.004f*(1-sh);question(pop(6.62f,.4f)*(1+.03f*sinf(T*5)));
     lay(layer(301,[]{part(1,s3);}),mv(-30*in-10*sh,90*in-6*sh,-.17f*sh+tp,76,640,1+.02f*sh,1+.02f*sh));lay(layer(302,[]{part(2,s3);}),mv(30*in+10*sh,95*in-6*sh,.17f*sh-tp,292,640,1+.02f*sh,1+.02f*sh));break;}
   case 4:{base(400,[]{part(0,s4);});liverLine(up(10.55f,11.35f),max(0.f,pop(9.95f,.4f)),1+.5f*sinf(T*6));break;}
   case 5:{base(500,[]{part(0,s5);});In b(180,392,.90f);float g=up(12.45f,14.75f),s=max(0.f,pop(12.1f,.4f));auto q=upTo(PATH,max(.002f,g));if(g>.004f){glow(blur(rawLine(q,8),5),NERVE,.5f);put(blur(rawLine(q,5),1),hex(0x0a0504),.45f);put(rawLine(q,3.4f),hex(0xe9c9a4));}
     float h=up(14.55f,15.3f);if(h>0){auto z=upTo(PATH2,h);put(blur(rawLine(z,2.2f),.5f),hex(0xe3aa70),.55f);}if(g>.1f)signals({{PATH,3.4f}},.95f*g,2.2f,g);P e=q.back();if(g>.01f&&g<1){glow(blur(ell(e.x,e.y,9,9),6),hex(0xffb060),.95f);put(blur(ell(e.x,e.y,3,3),.8f),hex(0xfff3dc));}
     glow(blur(ell(-33,217,11*s,11*s),6),hex(0xff8a3a),(.7f+.25f*sinf(T*6))*(s>0));if(s>0){put(ell(-33,217,4.6f*s,4.6f*s),hex(0xe2702a));put(ell(-33,217,2*s,2*s),hex(0xfff0d4));}break;}
   case 6:{base(600,[]{part(0,[]{dark(hex(0x3d2b1e),170,340,260,.9f);});});float br=sinf(T*2)*.004f;lay(layer(601,[]{part(1,[]{s6();});}),mv(0,0,br,184,640));{In _(184,408,1.46f,-.02f+br);vector<Cord> v{{{{-38,-112},{-33,-86},{-24,-66},{-19,-20},{-12,40},{-4,110},{-8,170},{-6,250}},4.2f},{{{-8,-114},{-14,-86},{-24,-66}},3.4f}};signals(v,up(15.95f,16.7f),3.4f,ss(15.9f,17.0f,T)*1.05f);}
     for(int i=0;i<4;i++){float u=fmodf((T-15.5f)*.7f+i/4.f,1);ring(146,263,34+u*92,(.15f+.35f*up(15.6f,16.1f))*(1-u)*ss(0,.12f,u));}float c=up(15.45f,16.0f);glow(blur(ell(146,266,46,46),22),hex(0x8fb4dc),.30f*c);lay(layer(602,[]{ice(146,263,1.52f,.02f);}),mv(0,0,br,146,263,1+.02f*sinf(T*3),1+.02f*sinf(T*3)));break;}
   case 7:{base(700,[]{part(0,s7);});float b=.5f-.5f*cosf((T-18.2f)*2.1f);lay(layer(701,[]{part(1,s7);}),mv(0,0,0,180,560,1+.008f*b,1+.010f*b));float cool=up(19.0f,20.9f),h=(1-.80f*cool)*(.80f+.20f*sinf(T*7.5f*(1-.4f*cool)));lay(layer(702,[]{ache(1);}),mv(0,0,0,180,392,1+.05f*sinf(T*7.5f),1+.05f*sinf(T*7.5f)),h);
     float a=up(18.5f,18.9f);for(int k=-1;k<=1;k+=2)flow({{180+k*66.f,650},{180+k*62.f,580},{180+k*48.f,510},{180+k*26.f,446},{180+k*6.f,398}},9,AIR,.62f*a,1.25f,0,up(18.5f,19.5f));glow(blur(ell(180,394,50,44),20),hex(0x7fa8d8),.42f*cool);break;}
   case 8:{base(800,[]{part(0,s8);});float a=1-up(21.2f,21.65f),g=up(21.85f,22.4f);lay(layer(801,[]{part(1,s8);}),mv(-70*a+10*(1-a)-215*g,-10*a-14*g,.10f*a-.16f*g,60,300));float k=cl((T-22.12f)/.42f),x=240*powf(1-k,3)-6*sinf(k*9.4f)*(1-k)*2,j=T>22.62f?2.4f*expf(-(T-22.62f)*9)*sinf((T-22.62f)*40):0;
     if(k>0){lay(layer(802,[]{part(2,s8);}),mv(x,j));float f=cl((T-22.42f)/.2f);if(f>0){float y=-150*(1-f*f)+j;lay(layer(803,[]{part(3,s8);}),mv(x,y,.7f*(1-f)+.02f*j,214,385));}lay(layer(804,[]{part(4,s8);}),mv(x,j));}break;}
   case 9:{base(900,[]{part(0,s9);});float a=1-up(23.05f,23.75f),r=1-up(23.65f,24.35f),p=up(24.75f,25.35f),l=up(25.15f,25.85f),bx=-46*a-14+30*p,by=1.6f*sinf(T*2.4f)-5*sinf(3.14f*p);float lx=bx-110*l,rx=bx+150*r;float tl=.012f*sinf(T*2)-.06f*l,tr=.012f*sinf(T*2.2f)+.05f*r;
     lay(layer(901,[]{part(1,s9);}),mv(lx,by+8*l,tl,40,440));lay(layer(902,[]{part(2,s9);}),mv(rx,by,tr,320,440));lay(layer(903,[]{part(3,s9);}),mv(bx,by));lay(layer(904,[]{part(4,s9);}),mv(lx,by+8*l,tl,40,440));lay(layer(905,[]{part(5,s9);}),mv(rx,by,tr,320,440));break;}
   case 10:{base(1000,[]{part(0,s10);});static const float bx[7]={64,142,250,56,152,216,294},by[7]={348,348,348,500,500,500,500};for(int i=0;i<7;i++){float t0=25.92f+i*.13f,k=cl((T-t0)/.34f);if(k<=0)continue;float y=-34*(1-k)*(1-k),s=1+.07f*sinf(k*6.28f)*(1-k)*2,w=.010f*sinf(T*3+i*1.7f)*(1-k)+.012f*expf(-k*3)*sinf(T*30);lay(layer(1001+i,[=]{part(i+1,s10);}),mv(0,y,w,bx[i],by[i],2-s,s),ss(0,.35f,k));}
     glow(blur(ell(40,250,80,80),48),hex(0xc98a48),.24f+.03f*sinf(T*7)+.02f*sinf(T*17));break;}
   case 11:{base(1100,[]{part(0,[]{s11();});});float w=.012f*sinf((T-27.7f)*3.2f);lay(layer(1101,[]{part(1,[]{s11();});}),mv(0,0,w,150,660));lay(layer(1102,[]{part(2,[]{s11();});}),mv(0,0,w,150,660));for(int i=0;i<3;i++){float u=fmodf((T-27.5f)*.5f+i/3.f,1);bead(128+i*7-u*3,340+u*26,2.6f*ss(0,.2f,u)*(1-ss(.85f,1,u))+.05f);ring(134,309,28+fmodf((T-27)*.5f+i/3.f,1)*60,.2f*(1-fmodf((T-27)*.5f+i/3.f,1)));}break;}
  }}
// ---- camera on the finished canvas: z = zoom, (x,y) = middle of the view ----
struct View{float z,x,y;};
View view(int n,float t){float u=cl((t-CUT[n-1]+.3f)/(CUT[n]-CUT[n-1]+.6f));auto to=[&](View a,View b,float s,float e){float k=ss(s,e,t);return View{mixf(a.z,b.z,k),mixf(a.x,b.x,k),mixf(a.y,b.y,k)};};
  switch(n){case 1:{View v=to({1.02f,184,318},{1.26f,158,300},1.1f,1.6f);v.z+=.04f*u;return v;}case 2:{View v=to({1.10f,168,306},{1.02f,186,322},3.35f,3.8f);v.z+=.05f*u;return v;}
   case 3:{View v=to({1.03f,180,330},{1.22f,196,316},6.4f,6.85f);v.z+=.03f*u;return v;}case 4:{View v=to({1.03f,180,322},{1.42f,166,330},9.75f,10.2f);if(t>10.45f)v=to(v,{1.10f,178,360},10.5f,11.1f);v.z+=.03f*u;return v;}
   case 5:{View v=to({1.9f,152,520},{1.9f,152,520},0,1);v=to(v,{1.62f,166,410},12.7f,13.7f);if(t>13.7f)v=to(v,{1.0f,180,330},13.75f,14.6f);v.z+=.03f*u;return v;}
   case 6:{View v=to({1.30f,152,282},{1.03f,176,330},16.35f,16.85f);v.z+=.04f*u;return v;}case 7:{View v=to({1.0f,180,304},{1.07f,180,298},19.45f,19.95f);v.z+=.04f*u;return v;}
   case 8:{View v=to({1.12f,150,300},{1.10f,200,356},22.05f,22.5f);v.z+=.04f*u;return v;}case 9:return{1.06f+.12f*u,180,344};case 10:return{1.02f+.07f*u,176,346};case 11:return{1.12f-.08f*u,172,326};}return{1,180,320};}
inline float mir(float v,float n){if(v<0)v=-v;if(v>n)v=2*n-v;return cl(v,0,n);}
inline C samp(const vector<C>&a,int w,int h,float x,float y){x=mir(x,w-1.001f);y=mir(y,h-1.001f);int i=x,j=y;float u=x-i,v=y-j;const C*p=&a[size_t(j)*w+i];return mix(mix(p[0],p[1],u),mix(p[w],p[w+1],u),v);}
vector<C> shoot(int n){scene(n);int cw=W,ch=H;vector<C> cv;cv.swap(img);output();vector<C> o(size_t(W)*H,{0,0,0});View a=view(n,T-.007f),b=view(n,T+.007f);float m=(fabsf(a.z-b.z)*320+hypotf(a.x-b.x,a.y-b.y))*So;int N=min(9,1+int(m/1.6f));
  for(int k=0;k<N;k++){float f=N==1?.5f:k/(N-1.f);View v{mixf(a.z,b.z,f),mixf(a.x,b.x,f),mixf(a.y,b.y,f)};float hx=180-180/v.z,hy=320-320/v.z;v.x=cl(v.x,180-hx,180+hx);v.y=cl(v.y,320-hy,320+hy);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(cv,cw,ch,((x+.5f)/So-180)/v.z*Sc+v.x*Sc-.5f,((y+.5f)/So-320)/v.z*Sc+v.y*Sc-.5f);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}
  img=o;return o;}
// ---- how scene n joins scene n+1: i = zoom in through, o = zoom out, w = vertical whip, d = dissolve. h = half length in frames ----
struct Join{char k;int h;}; const Join J[NS]={{0,0},{'i',5},{'w',5},{'d',4},{'i',6},{'o',6},{'o',6},{'d',3},{'w',5},{'w',5},{'d',4}};
vector<C> zoomed(const vector<C>&a,float z0,float z1,float cx,float cy){vector<C> o(a.size(),{0,0,0});int N=max(1,min(8,int(fabsf(logf(z1/z0))*60)));for(int k=0;k<N;k++){float z=z0*powf(z1/z0,N==1?0:k/(float)(N-1));for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(a,W,H,(x-cx*W)/z+cx*W,(y-cy*H)/z+cy*H);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}return o;}
vector<C> join(char k,const vector<C>&a,const vector<C>&b,float p,float dp){vector<C> o(a.size());auto e=[](float x){return ss(0,1,x);};float q=e(p),q1=e(min(1.f,p+dp*.6f));
  if(k=='w'){int N=48;for(auto&c:o)c={0,0,0};for(int j=0;j<N;j++){float s=mixf(q,q1,j/(float)N)*H;for(int y=0;y<H;y++){int v=y+int(s);const vector<C>&f=v<H?a:b;v=v<H?v:v-H;v=min(v,H-1);for(int x=0;x<W;x++){const C&c=f[size_t(v)*W+x];C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}}return o;}
  vector<C> A=a,B=b;if(k=='i'){A=zoomed(a,1+1.9f*q,1+1.9f*q1,.5f,.6f);B=zoomed(b,.72f+.28f*q,.72f+.28f*q1,.5f,.6f);}if(k=='o'){A=zoomed(a,1-.32f*q,1-.32f*q1,.5f,.58f);B=zoomed(b,2.3f-1.3f*q,2.3f-1.3f*q1,.5f,.58f);}
  float m=k=='d'?p:ss(.25f,.75f,p);for(size_t i=0;i<o.size();i++)o[i]=mix(A[i],B[i],m);return o;}
// ---- captions: pages follow the voice; # = keyword box, / = second line ----
const char*PAGES[]={"Slide an / #ice cube","between your / #big toe","and the toe / #beside it.","Hold it there / for just","#three seconds.","Your #doctor / has probably","#never shown / you this one.","In traditional / #Chinese medicine,","this spot sits on / the #liver line,","a path said / to #start","at your / #big toe","and #climb all / the way up","your #body.","The sudden #cold","gives your #nerves / something new","to #notice,","and that may / #turn down","an #aching / lower back","for a #little / while.","No #pills.","Just #ice.","It's one of those / #simple old tricks","worth #passing on.","Want more / #easy remedies","like this?","Follow / #Easy Remedy,","so you never / #miss one."};
const float WEND(int i){return i+1<108?min(WORD[i+1],WORD[i]+1.1f):CUT[11];}
void captions(){int i0=0;for(const char*pg:PAGES){struct Q{std::string t;int ln,i;bool box;};vector<Q> v;std::string s;int ln=0,i=i0;for(const char*c=pg;;c++){if(*c&&*c!=' '){s+=*c;continue;}if(s=="/")ln++;else if(!s.empty()){bool b=s[0]=='#';v.push_back({b?s.substr(1):s,ln,i++,b});}s.clear();if(!*c)break;}
    float a=WORD[i0]-.03f,z=i<108?min(WORD[i]-.03f,WEND(i-1)+.45f):END+1;i0=i;if(T<a||T>=z)continue;static Font f("Figtree.ttf");const float Z=24.2f;float sp=f.width(" ",Z,300);
    for(int l=0;l<=ln;l++){float X=0,y=127+28*l;auto wd=[&](Q&q){return f.width(q.t,Z,700)+(q.box?7:0);};for(auto&q:v)if(q.ln==l)X+=wd(q)+sp;X=180-(X-sp)/2;
      for(auto&q:v)if(q.ln==l){float ww=wd(q),x=X+(q.box?3.5f:0),t=T-WORD[q.i]+.03f;X+=ww+sp;if(t<0)continue;int fr=t*FPS;bool now=T<(q.i+1<i?WORD[q.i+1]-.03f:1e9f);float bx=X-ww-sp;
        if(q.box&&fr>=2){float k=cl((fr-1)/4.f);Mask b=rrect(bx,y-21,max(1.f,ww*k),28,.4f);put(b,hex(0x001130),.72f*k);if(k>.3f)put(shape([&](cairo_t*c){cairo_rectangle(c,bx,y-21,ww*k,28);cairo_set_line_width(c,1);cairo_stroke(c);}),hex(0x3a6fd0));}
        bool thin=!now&&!q.box;float off=thin?(f.width(q.t,Z,700)-f.width(q.t,Z,300))/2:0;Mask m=shape([&](cairo_t*c){f.draw(c,q.t,x+off,y,Z,thin?300:700);});if(fr<1)m=blur(m,2.2f);else if(fr<2)m=blur(m,.8f);put(blur(m,1.8f),hex(0),.5f,nullptr,0,.6f);put(m,thin?hex(0x9a948f):hex(0xffffff));
        if(q.box&&fr>=3)for(P h:{P{bx,y-21},P{bx+ww*cl((fr-1)/4.f),y+7}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}}}}}
void extras(){C g=hex(0xa89a8c);auto in=[](float a,float b){return T>=a&&T<b;};
  if(in(8.2f,9.85f)||in(11.15f,11.35f))tag("Traditional chart, not anatomy",18,560,false,7.5f,g,500);if(in(10.95f,11.38f))tag("LIVER LINE",222,474);if(in(12.15f,13.0f))tag("START",168,468);if(in(11.8f,15.1f))tag("Traditional belief, not anatomy",18,560,false,7.5f,g,500);
  if(in(16.9f,18.0f))tag("DEEP FIBULAR NERVE",196,494);if(in(15.6f,18.0f)||in(18.5f,21.2f))tag("Illustration",18,560,false,7.5f,g,500);
  float k=pop(27.85f,.4f);if(k>0){float p=1+.035f*sinf((T-28.2f)*6)*up(28.2f,28.4f)-.10f*expf(-powf((T-29.3f)/.07f,2)),u=(T-29.34f)/.6f;if(u>0&&u<1){float x=88+46*u,y=23+34*u;Mask r=shape([=](cairo_t*c){cairo_arc(c,180+x-y,472,y,-1.5708,1.5708);cairo_arc(c,180-x+y,472,y,1.5708,4.7124);cairo_close_path(c);cairo_set_line_width(c,3*(1-u)+.3f);cairo_stroke(c);});put(blur(r,.6f),hex(0xffb070),.8f*(1-u));}followPill(k*p);}}
int main(int c,char**v){if(c<3){fprintf(stderr,"usage: film FIRST LAST [step] [scale]\n");return 1;}int f0=atoi(v[1]),f1=atoi(v[2]),st=c>3?atoi(v[3]):1;if(c>4){So=atof(v[4]);Sc=So*1.25f;}
  for(int f=f0;f<f1;f+=st){T=f/FPS;int n=1;while(n<NS&&f>=lroundf(CUT[n]*FPS))n++;int cf=lroundf(CUT[n-1]*FPS),nf=n<NS?lroundf(CUT[n]*FPS):99999;vector<C> o;float p=-1;int q=0;if(n>1&&f<cf+J[n-1].h){q=n-1;p=(f-cf+J[n-1].h+.5f)/(2.f*J[n-1].h);}else if(n<NS&&f>=nf-J[n].h){q=n;p=(f-nf+J[n].h+.5f)/(2.f*J[n].h);}
    if(q){vector<C> a=shoot(q),b=shoot(q+1);o=join(J[q].k,a,b,p,.5f/J[q].h);}else o=shoot(n);
    for(auto it=lays.begin();it!=lays.end();){int s=it->first/100;if(s<90&&s<n-1&&!(s==n))it=lays.erase(it);else ++it;}for(auto it=bases.begin();it!=bases.end();){if(it->first/100<n-1)it=bases.erase(it);else ++it;}
    output();img=o;grade(false);for(auto&c:img)c={powf(c.r,.88f),powf(c.g,.885f),powf(c.b,.895f)};extras();captions();vector<unsigned char> u(size_t(W)*H*3);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C k=img[size_t(y)*W+x];float z=(hash(x+f*7,y+f*13)-.5f)*1.4f;unsigned char*d=&u[(size_t(y)*W+x)*3];d[0]=cl(k.r*255+z+.5f,0,255);d[1]=cl(k.g*255+z+.5f,0,255);d[2]=cl(k.b*255+z+.5f,0,255);}fwrite(u.data(),1,u.size(),stdout);}
}
