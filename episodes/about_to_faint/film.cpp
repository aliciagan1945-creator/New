// "About to faint?": the moving film. usage: film FIRST LAST [step=1] [scale=3] > frames.rgb   (run from cpp/ice_cube_style, or: sh film.sh)
// Same engine as ../ice_between_your_toes/film.cpp: a layer keeps, for every pixel, out = add + keep * behind, so it can be moved, stretched and faded.
#define FILM
#include "scenes.cpp"
#include "timing.hpp"
#include <map>
#include <memory>
const int NS=13; const float FPS=30,END=CUT[NS]+.45f; float So=3,Sc=3.75f; float T=0;   // So: output scale, Sc: canvas scale (bigger, so the camera can push in)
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
float blinkAt(float t0){float t=fabsf(T-t0);return 1-ss(.11f,.03f,t);}
float beat(float per=.8f){float u=fmodf(T+9,per);return ss(0,.10f,u)*1.35f*expf(-u*7)+.6f*expf(-fabsf(u-.24f)*16);}
P along(const vector<P>&q,float u){float k=cl(u)*(q.size()-1);int j=min<int>(q.size()-2,k);return{mixf(q[j].x,q[j+1].x,k-j),mixf(q[j].y,q[j+1].y,k-j)};}
void tunnel(float k,float x=180,float y=310){if(k<=0)return;float r0=mixf(430,46,k),r1=mixf(640,190,k);for(int Y=0;Y<H;Y++)for(int X=0;X<W;X++){float d=hypotf((X+.5f)/S-x,((Y+.5f)/S-y)*.82f);C&c=img[size_t(Y)*W+X];c=mul(c,1-min(1.f,.25f+k)*ss(r0,r1,d));}}
void scene(int n){canvas();
  switch(n){
   case 1:{base(100,[]{part(0,[]{t1();});});float c=up(.86f,1.36f),sq=up(1.66f,1.9f)*(.82f+.18f*sinf(T*13));lay(layer(101,[]{part(0,[]{aisle();blurImage(4.5f);});}),mv(9*sinf(T*2.6f),4*sinf(T*1.9f)),.34f*(1-up(1.6f,2.2f)));
     PART=1;t1(c,sq);PART=-1;tunnel(.42f*(1-up(1.5f,2.2f))+.06f*sinf(T*5),180,360);break;}
   case 2:{base(200,[]{part(0,[]{t2();});});float d=cl((T-3.02f)/.42f),y=-46*(1-d*d)+(d>=1?5*expf(-(T-3.44f)*7)*sinf((T-3.44f)*22):0),w=sinf(T*2.4f);lay(layer(201,[]{part(1,[]{t2();});}),mv(0,d>=1?2*expf(-(T-3.44f)*8):0));
     float calm=up(3.5f,4.6f);lay(layer(202,[]{part(2,[]{t2();});}),mv(0,y,.010f*w,180,470));{In _(180+(6-3*calm)*w,246+y,.86f,(.055f-.03f*calm)*w);danaFace({.75f-.15f*calm,min(blinkAt(4.05f),.55f+.25f*calm+.12f*sinf(T*3)),.5f*sinf(T*1.7f),.35f,0,.9f,.35f+.35f*(T-2.3f)});}
     lay(layer(203,[]{part(4,[]{t2();});}));lay(layer(204,[]{part(5,[]{t2();});}),mv(0,y,.008f*w,180,470));tunnel(.30f*(1-calm)+.04f*sinf(T*5),180,290);break;}
   case 3:{base(300,[]{part(0,[]{t3();});});float dn=up(7.15f,8.2f),lv=up(8.05f,9.35f);HB=1+.08f*beat(.62f+.4f*dn);PART=1;t3(lv,1-.9f*dn);PART=-1;HB=1;{In _(180,392,.98f);for(int k=1;k<=2;k++){auto q=curve(ARTS[k]),a=curve(ARTS[0]);a.insert(a.end(),q.begin(),q.end());for(int i=0;i<7;i++){float u=fmodf((T-5)*(.30f+.32f*dn)+i/7.f+k*.07f,1);P p=along(a,u);cell(p.x+1.5f*sinf(u*20+i),p.y,3.6f*ss(0,.08f,u)*ss(1,.94f,u)+.05f,u*9+i);}}}break;}
   case 4:{base(400,[]{part(0,[]{t4();});});float k=1-.92f*up(9.75f,10.95f);PART=1;t4(k*(1+.10f*beat(.9f)));PART=-1;{In _(188,388,1.12f);auto q=curve({{8,190},{4,110},{-2,50},{-8,8}});for(int i=0;i<6;i++){float u=fmodf((T-9)*(.25f+.6f*k)+i/6.f,1);if(i<2+4*k){P p=along(q,u);cell(p.x,p.y,4.6f*ss(0,.1f,u)*ss(1,.9f,u)+.05f,u*8);}}
     const P z[]={{-40,-70},{20,-96},{58,-60},{-4,-36},{40,-30},{-62,-44},{70,-88}};for(int i=0;i<7;i++){float a=k*powf(.5f+.5f*sinf(T*9+i*2.3f),4);if(a>.02f){glow(blur(ell(z[i].x,z[i].y,7,7),6),hex(0xffb070),a);}}}break;}
   case 5:{base(500,[]{aisle();});float b=up(11.3f,12.1f),d=up(11.5f,12.7f),sx=(4+9*d)*sinf(T*2.7f);lay(layer(501,[]{aisle();blurImage(6);}),mv(sx,3*sinf(T*2)),b);lay(layer(501,[]{aisle();blurImage(6);}),mv(-sx-5*d,-2*d),.5f*d);tunnel(.12f+.98f*up(11.6f,12.75f)-.10f*beat(.7f)*(1-d),180,300);break;}
   case 6:{base(600,[]{part(0,[]{t6();});});float c=up(13.12f,13.62f),sq=up(14.25f,14.5f)*(.80f+.20f*sinf(T*11));PART=1;t6(c,sq,0);PART=-1;float a=up(14.7f,14.95f)*(.7f+.3f*sinf(T*9)),b=up(15.35f,15.55f)*(.7f+.3f*sinf(T*9+1)),e=up(15.85f,16.05f)*(.7f+.3f*sinf(T*9+2));redGlow(136,356,40,42,.75f*a);redGlow(224,356,40,42,.75f*a);redGlow(104,404,36,20,.85f*b);redGlow(256,404,36,20,.85f*b);redGlow(180,262,54,40,.75f*e);break;}
   case 7:{base(700,[]{part(0,[]{t7();});});float q=up(16.6f,16.95f)*(.78f+.22f*cosf((T-16.95f)*8.5f));PART=1;t7(q);PART=-1;float go=T<17.0f?6*(T-16.3f):4.2f+(T-17.0f)*150+60*ss(17.1f,18.2f,T);for(int i=0;i<13;i++){float y=fmodf(i*58-go+7540,754)-50;cell(180+(9-5*q)*sinf(i*2.4f+T*3),y,12.5f,i*1.3f+T*(1+2*q));}
     float dx=18*(1-q);lay(layer(701,[]{muscle(-1,.9f);}),mv(-dx,0,0,60,348,1+.03f*q));lay(layer(702,[]{muscle(1,.9f);}),mv(dx,0,0,300,348,1+.03f*q));if(q>.2f)flow({{180,560},{180,420},{180,280},{180,130}},7,hex(0xffb080),.35f*q*up(17.3f,17.7f),1.3f);break;}
   case 8:{base(800,[]{part(0,[]{t8();});part(1,[]{t8();});});float v=65*up(19.2f,20.3f)+.4f*sinf(T*9)*ss(20,20.4f,T),r=cl((T-22.28f)/.55f);v+=41*(r<=0?0:1+2.0f*powf(r-1,3)+1.0f*powf(r-1,2));PART=2;t8(T>22.9f?106+.45f*sinf(T*9):v);PART=-1;break;}
   case 9:{base(900,[]{part(0,[]{t9();});});float g=up(23.7f,25.0f),br=sinf(T*2.6f);lay(layer(901,[]{part(1,[]{t9();});}),mv(0,-2*br,0,180,640,1,1+.008f*br));{In _(180+4*(1-g)*sinf(T*2.6f),322+8*(1-g)-1.5f*br,1.32f,.05f*(1-g)*sinf(T*2.2f)+.012f*sinf(T*2));danaFace({.85f*(1-g),min(blinkAt(24.05f),.5f+.48f*g),0,.4f*(1-g),.7f*up(24.4f,25.2f),1-g,.9f*(1-g)});}tunnel(.62f*(1-g),180,310);break;}
   case 10:{base(1000,[]{part(0,[]{t10();});});lay(layer(1001,[]{part(1,[]{t10();});}),mv(0,1.5f*sinf(T*5),0,180,640));float h=beat(.62f);lay(layer(1002,[]{part(2,[]{t10();});}),mv(0,0,0,204,344,.86f+.22f*h,.86f+.22f*h),.55f+.45f*h);float a=1-up(25.35f,25.85f);lay(layer(1003,[]{part(3,[]{t10();});}),mv(90*a+2*h,70*a+1.5f*sinf(T*5),.10f*a+.02f*h,306,560));
     float k=pop(26.78f,.35f);if(k>0){In _(76,470,.96f*k);stopwatch(0,0,50,6.283f*(.05f+.93f*up(26.8f,27.5f)),"2:00");}break;}
   case 11:{base(1100,[]{part(0,[]{t11();});});float a=1-up(27.75f,28.05f),pr=ss(28.12f,28.24f,T)*(1-ss(28.36f,28.5f,T)),r=.006f*sinf(T*40)*up(28.3f,28.4f);lay(layer(1101,[]{part(1,[]{t11();});}),mv(0,120*a+2*pr,r+.05f*a,182,356,1-.01f*pr,1-.01f*pr));for(int i=0;i<3;i++){float u=(T-28.28f)*1.5f-i*.25f;if(u>0&&u<1){Mask g=shape([=](cairo_t*c){cairo_arc(c,178.5f,426,34+u*70,0,6.2832);cairo_set_line_width(c,3);cairo_stroke(c);});glow(blur(g,2),hex(0xff9a50),.8f*(1-u));}}
     {In _(-70*up(28.45f,28.8f)-60*a,120*a+60*up(28.45f,28.8f),1);PART=2;t11(pr);PART=-1;}break;}
   case 12:{base(1200,[]{part(0,[]{t12();});});for(int i=0;i<4;i++){float t0=28.98f+i*.17f,k=cl((T-t0)/.30f);if(k<=0)continue;float e=1-powf(1-k,3),w=.012f*sinf(T*2.6f+i*1.9f);lay(layer(1201+i,[=]{part(i+1,[]{t12();});}),mv((i%2?200:-200)*(1-e),-60*(1-e)+1.6f*sinf(T*2.2f+i),(i%2?.9f:-.9f)*(1-e)+w,CP[i][0],CP[i][1],1.18f-.18f*e+.05f*expf(-powf((T-30.0f-i*.14f)/.10f,2)),1.18f-.18f*e+.05f*expf(-powf((T-30.0f-i*.14f)/.10f,2))));}break;}
   case 13:{base(1300,[]{part(0,[]{t9();});});float br=sinf(T*2.6f),nod=sinf((T-31.7f)*9)*ss(31.65f,31.8f,T)*(1-ss(32.2f,32.45f,T));lay(layer(1301,[]{part(1,[]{t9();});}),mv(0,-2*br,0,180,640,1,1+.008f*br));{In _(180+2*sinf(T*1.8f),322-1.5f*br+4*nod,1.32f,.035f*sinf(T*1.8f));float lk=ss(32.5f,32.62f,T);danaFace({0,min(blinkAt(32.3f),.98f),0,.9f*lk,.75f+.25f*up(31.1f,31.5f),-.25f*up(31.1f,31.4f),0});}break;}
  }}
// ---- camera on the finished canvas: z = zoom, (x,y) = middle of the view ----
struct View{float z,x,y;};
View view(int n,float t){float u=cl((t-CUT[n-1]+.3f)/(CUT[n]-CUT[n-1]+.6f));auto to=[&](View a,View b,float s,float e){float k=ss(s,e,t);return View{mixf(a.z,b.z,k),mixf(a.x,b.x,k),mixf(a.y,b.y,k)};};
  switch(n){case 1:{View v=to({1.12f,180+7*sinf(t*2.6f),356},{1.34f,180,372},1.5f,1.95f);v.z+=.04f*u;return v;}case 2:{View v=to({1.03f,180,320},{1.30f,180,300},3.6f,4.2f);v.z+=.03f*u;return v;}
   case 3:{View v=to({1.75f,184,304},{1.28f,180,430},7.75f,8.5f);v.z+=.05f*u;return v;}case 4:{View v=to({1.14f,176,336},{1.02f,180,322},9.6f,10.8f);return v;}case 5:return{1.10f+.16f*u,180+9*sinf(t*2.2f),306+5*sinf(t*1.7f)};
   case 6:{View v=to({1.10f,180,372},{1.30f,180,366},14.2f,14.6f);if(t>15.6f)v=to(v,{1.12f,180,326},15.7f,16.05f);v.z+=.03f*u;return v;}case 7:{View v=to({1.02f,180,322},{1.26f,180,330},16.6f,17.0f);v.z+=.05f*u;return v;}
   case 8:{View v=to({1.0f,180,320},{1.20f,180,318},20.1f,20.7f);if(t>22.2f)v=to(v,{1.36f,180,330},22.3f,22.7f);v.z+=.03f*u;return v;}case 9:return{1.20f-.16f*u,180,316};case 10:{View v=to({1.03f,186,330},{1.14f,176,350},25.7f,26.2f);v.z+=.04f*u;return v;}
   case 11:return{1.04f+.12f*u,180,340};case 12:return{1.02f+.06f*u,180,336};case 13:return{1.02f+.07f*u,180,322};}return{1,180,320};}
inline float mir(float v,float n){if(v<0)v=-v;if(v>n)v=2*n-v;return cl(v,0,n);}
inline C samp(const vector<C>&a,int w,int h,float x,float y){x=mir(x,w-1.001f);y=mir(y,h-1.001f);int i=x,j=y;float u=x-i,v=y-j;const C*p=&a[size_t(j)*w+i];return mix(mix(p[0],p[1],u),mix(p[w],p[w+1],u),v);}
vector<C> shoot(int n){scene(n);int cw=W,ch=H;vector<C> cv;cv.swap(img);output();vector<C> o(size_t(W)*H,{0,0,0});View a=view(n,T-.007f),b=view(n,T+.007f);float m=(fabsf(a.z-b.z)*320+hypotf(a.x-b.x,a.y-b.y))*So;int N=min(9,1+int(m/1.6f));
  for(int k=0;k<N;k++){float f=N==1?.5f:k/(N-1.f);View v{mixf(a.z,b.z,f),mixf(a.x,b.x,f),mixf(a.y,b.y,f)};float hx=180-180/v.z,hy=320-320/v.z;v.x=cl(v.x,180-hx,180+hx);v.y=cl(v.y,320-hy,320+hy);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(cv,cw,ch,((x+.5f)/So-180)/v.z*Sc+v.x*Sc-.5f,((y+.5f)/So-320)/v.z*Sc+v.y*Sc-.5f);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}
  img=o;return o;}
// ---- how scene n joins scene n+1: i = zoom in through, o = zoom out, w = vertical whip, d = dissolve. h = half length in frames ----
struct Join{char k;int h;}; const Join J[NS]={{0,0},{'w',5},{'i',5},{'i',6},{'d',4},{'o',6},{'i',6},{'w',5},{'d',4},{'w',5},{'d',4},{'w',5},{'d',4}};
vector<C> zoomed(const vector<C>&a,float z0,float z1,float cx,float cy){vector<C> o(a.size(),{0,0,0});int N=max(1,min(8,int(fabsf(logf(z1/z0))*60)));for(int k=0;k<N;k++){float z=z0*powf(z1/z0,N==1?0:k/(float)(N-1));for(int y=0;y<H;y++)for(int x=0;x<W;x++){C c=samp(a,W,H,(x-cx*W)/z+cx*W,(y-cy*H)/z+cy*H);C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}return o;}
vector<C> join(char k,const vector<C>&a,const vector<C>&b,float p,float dp){vector<C> o(a.size());auto e=[](float x){return ss(0,1,x);};float q=e(p),q1=e(min(1.f,p+dp*.6f));
  if(k=='w'){int N=48;for(auto&c:o)c={0,0,0};for(int j=0;j<N;j++){float s=mixf(q,q1,j/(float)N)*H;for(int y=0;y<H;y++){int v=y+int(s);const vector<C>&f=v<H?a:b;v=v<H?v:v-H;v=min(v,H-1);for(int x=0;x<W;x++){const C&c=f[size_t(v)*W+x];C&d=o[size_t(y)*W+x];d={d.r+c.r/N,d.g+c.g/N,d.b+c.b/N};}}}return o;}
  vector<C> A=a,B=b;if(k=='i'){A=zoomed(a,1+1.9f*q,1+1.9f*q1,.5f,.6f);B=zoomed(b,.72f+.28f*q,.72f+.28f*q1,.5f,.6f);}if(k=='o'){A=zoomed(a,1-.32f*q,1-.32f*q1,.5f,.58f);B=zoomed(b,2.3f-1.3f*q,2.3f-1.3f*q1,.5f,.58f);}
  float m=k=='d'?p:ss(.25f,.75f,p);for(size_t i=0;i<o.size();i++)o[i]=mix(A[i],B[i],m);return o;}
// ---- captions: pages follow the voice; # = keyword box, / = second line ----
const char*PAGES[]={"About to / #faint?","Cross your / #legs","and #squeeze.","But first, / #sit or lie down,","so you / can't #fall.","When you / feel #faint,","your blood pressure / #drops,","and blood #sinks / into your legs.","Your #brain / gets less of it,","and the room / starts to go #dark.","So #cross / your legs.","#Squeeze your / thighs,","your butt, / and your #belly.","Those #tight / muscles","push the blood / back #up.","In one / #small study,","the #top pressure / number","went from 65 / to #106.","Keep / #squeezing","until the feeling / #fades.","#Chest pain,","or no better in / #two minutes?","#Call for help.","Want more / #easy remedies","like this?","Follow / #Easy Remedy,","so you never / #miss one."};
const float WEND(int i){return i+1<109?min(WORD[i+1],WORD[i]+1.1f):CUT[13];}
void captions(){int i0=0;for(const char*pg:PAGES){struct Q{std::string t;int ln,i;bool box;};vector<Q> v;std::string s;int ln=0,i=i0;for(const char*c=pg;;c++){if(*c&&*c!=' '){s+=*c;continue;}if(s=="/")ln++;else if(!s.empty()){bool b=s[0]=='#';v.push_back({b?s.substr(1):s,ln,i++,b});}s.clear();if(!*c)break;}
    float a=WORD[i0]-.03f,z=i<109?min(WORD[i]-.03f,WEND(i-1)+.45f):END+1;i0=i;if(T<a||T>=z)continue;static Font f("Figtree.ttf");const float Z=24.2f;float sp=f.width(" ",Z,300);
    for(int l=0;l<=ln;l++){float X=0,y=127+28*l;auto wd=[&](Q&q){return f.width(q.t,Z,700)+(q.box?7:0);};for(auto&q:v)if(q.ln==l)X+=wd(q)+sp;X=180-(X-sp)/2;
      for(auto&q:v)if(q.ln==l){float ww=wd(q),x=X+(q.box?3.5f:0),t=T-WORD[q.i]+.03f;X+=ww+sp;if(t<0)continue;int fr=t*FPS;bool now=T<(q.i+1<i?WORD[q.i+1]-.03f:1e9f);float bx=X-ww-sp;
        if(q.box&&fr>=2){float k=cl((fr-1)/4.f);Mask b=rrect(bx,y-21,max(1.f,ww*k),28,.4f);put(b,hex(0x001130),.72f*k);if(k>.3f)put(shape([&](cairo_t*c){cairo_rectangle(c,bx,y-21,ww*k,28);cairo_set_line_width(c,1);cairo_stroke(c);}),hex(0x3a6fd0));}
        bool thin=!now&&!q.box;float off=thin?(f.width(q.t,Z,700)-f.width(q.t,Z,300))/2:0;Mask m=shape([&](cairo_t*c){f.draw(c,q.t,x+off,y,Z,thin?300:700);});if(fr<1)m=blur(m,2.2f);else if(fr<2)m=blur(m,.8f);put(blur(m,1.8f),hex(0),.5f,nullptr,0,.6f);put(m,thin?hex(0x9a948f):hex(0xffffff));
        if(q.box&&fr>=3)for(P h:{P{bx,y-21},P{bx+ww*cl((fr-1)/4.f),y+7}}){put(ell(h.x,h.y,3.5f,3.5f),hex(0xe6eefc));put(ell(h.x,h.y,2.6f,2.6f),hex(0x3776fa));}}}}}
void extras(){C g=hex(0xa89a8c);auto in=[](float a,float b){return T>=a&&T<b;};
  if(in(5.4f,11.0f)&&!in(9.4f,9.7f))tag("Illustration",18,560,false,7.5f,g,500);if(in(16.6f,18.45f))tag("Illustration",18,560,false,7.5f,g,500);if(in(7.2f,7.95f))tag("PRESSURE DROPS",236,330);
  if(in(14.76f,15.6f))tag("THIGHS",262,300);if(in(15.39f,15.75f))tag("BUTT",282,440);if(in(16.0f,16.25f))tag("BELLY",226,262);if(in(16.9f,18.4f)){tag("MUSCLE",30,470);tag("VEIN",180-14,500);}if(in(19.2f,23.2f))tag("Small study: 21 people who faint often",18,560,false,9.5f,g,500);
  float k=pop(31.12f,.4f);if(k>0){float p=1+.035f*sinf((T-31.5f)*6)*up(31.5f,31.7f)-.10f*expf(-powf((T-32.98f)/.07f,2)),u=(T-33.02f)/.6f;if(u>0&&u<1){float x=88+46*u,y=23+34*u;Mask r=shape([=](cairo_t*c){cairo_arc(c,180+x-y,472,y,-1.5708,1.5708);cairo_arc(c,180-x+y,472,y,1.5708,4.7124);cairo_close_path(c);cairo_set_line_width(c,3*(1-u)+.3f);cairo_stroke(c);});put(blur(r,.6f),hex(0xffb070),.8f*(1-u));}followPill(k*p);}}
int main(int c,char**v){if(c<3){fprintf(stderr,"usage: film FIRST LAST [step] [scale]\n");return 1;}int f0=atoi(v[1]),f1=atoi(v[2]),st=c>3?atoi(v[3]):1;if(c>4){So=atof(v[4]);Sc=So*1.25f;}
  for(int f=f0;f<f1;f+=st){T=f/FPS;int n=1;while(n<NS&&f>=lroundf(CUT[n]*FPS))n++;int cf=lroundf(CUT[n-1]*FPS),nf=n<NS?lroundf(CUT[n]*FPS):99999;vector<C> o;float p=-1;int q=0;if(n>1&&f<cf+J[n-1].h){q=n-1;p=(f-cf+J[n-1].h+.5f)/(2.f*J[n-1].h);}else if(n<NS&&f>=nf-J[n].h){q=n;p=(f-nf+J[n].h+.5f)/(2.f*J[n].h);}
    if(q){vector<C> a=shoot(q),b=shoot(q+1);o=join(J[q].k,a,b,p,.5f/J[q].h);}else o=shoot(n);
    for(auto it=lays.begin();it!=lays.end();){int s=it->first/100;if(s<90&&s<n-1&&!(s==n))it=lays.erase(it);else ++it;}for(auto it=bases.begin();it!=bases.end();){if(it->first/100<n-1)it=bases.erase(it);else ++it;}
    output();img=o;grade(false);for(auto&c:img)c={powf(c.r,.88f),powf(c.g,.885f),powf(c.b,.895f)};extras();captions();vector<unsigned char> u(size_t(W)*H*3);for(int y=0;y<H;y++)for(int x=0;x<W;x++){C k=img[size_t(y)*W+x];float z=(hash(x+f*7,y+f*13)-.5f)*1.4f;unsigned char*d=&u[(size_t(y)*W+x)*3];d[0]=cl(k.r*255+z+.5f,0,255);d[1]=cl(k.g*255+z+.5f,0,255);d[2]=cl(k.b*255+z+.5f,0,255);}fwrite(u.data(),1,u.size(),stdout);}
}
