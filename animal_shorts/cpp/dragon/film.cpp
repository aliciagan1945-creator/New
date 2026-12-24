// "What If You Actually Built A Dragon?" - every shot, timed to the voice. film <out.rgb> <labels.txt> <height> <samples> <first frame> <last frame> [step], or one comma list of frames
#include <chrono>
#include <optional>
#include "library/characters/komodo_dragon.hpp"
#include "library/characters/real_dragon.hpp"
#include "library/characters/bombardier_beetle.hpp"
#include "library/characters/electric_eel.hpp"
#include "library/characters/quetzalcoatlus.hpp"
#include "library/characters/giraffe.hpp"
#include "library/characters/tyrannosaurus.hpp"
#include "library/core/film.hpp"
#include "library/objects/classroom.hpp"
#include "library/objects/school_desk.hpp"
#include "library/objects/floor_lamp.hpp"
#include "library/objects/shoes.hpp"
#include "library/objects/fishbone.hpp"
#include "library/objects/coconut.hpp"
#include "library/objects/candle.hpp"
#include "library/objects/nest.hpp"
#include "library/objects/fridge.hpp"
#include "library/objects/car.hpp"
#include "library/objects/ruler.hpp"
#include "library/objects/palm.hpp"
#include "library/objects/volcano.hpp"
#include "library/objects/land.hpp"
#include "library/objects/grass_tuft.hpp"
#include "library/objects/tree_green.hpp"
#include "library/objects/tree_yellow.hpp"
#include "library/objects/bush_bright.hpp"
#include "library/objects/rock.hpp"
using std::string;using komodo::Face;
static const float PI=3.14159265f;
static float e(float a,float b,float t){return sstep(a,b,t);}            // smooth 0..1 between two times
static float bump(float a,float b,float t){return t<=a||t>=b?0:std::sin(PI*(t-a)/(b-a));}
static float back(float t){t=clampf(t);float s=1.9f;t-=1;return t*t*((s+1)*t+s)+1;} // pop with a little overshoot
static float ln(float a,float b,float t){return clampf((t-a)/(b-a));}
struct Lab{char k;string s;float tx,ty,a;int slot;};static std::vector<Lab> tagsNow;
struct Liz{V3 pos{0,0,0};float yaw=0,pitch=0,roll=0,size=1;Face f;std::function<void(Pose&)> mod;std::function<void(Pose&,std::array<V3,4>&)> feet;float walk=-1,stride=.24f;int wings=0;float flap=.6f,lag=0,fold=0,wsize=3;bool soot=false,xray=false,hollow=false,fly=false;float lining=-1,t=0,glow=0,hx=-1,hy=.42f,hk=1;bool ghost=false,dragon=false;};
struct Movie{ Film F;int H=960,W=540;
  std::optional<Rig> kd,ks,dg,ds,bt,qz,gf,tr;Skin bones,hbones,bbones,qbones;std::vector<std::pair<string,Mesh>> pool;std::vector<Mesh> tuft,rocks;beach::Palm pa;lake::Tree tg,ty,bu;
  Rig&K(bool s){auto&r=s?ks:kd;if(!r)r=komodo::build(.0078f,s);return *r;} Rig&D(bool s){auto&r=s?ds:dg;if(!r)r=dragon::build(.0115f,s?.62f:0.f);return *r;} Rig&B(){if(!bt)bt=beetle::build();return *bt;} Rig&Q(){if(!qz)qz=quetz::build();return *qz;} Rig&G(){if(!gf)gf=giraffe::build();return *gf;} Rig&T(){if(!tr)tr=trex::build();return *tr;}
  const Mesh&get(const string&n,const std::function<Mesh()>&f){for(auto&p:pool)if(p.first==n)return p.second;pool.push_back({n,f()});return pool.back().second;}
  Movie(){pool.reserve(64);F.w.waterN=[this](float x,float z){float t=now;return norm(V3(.09f*fbm(V3(x*1.1f,t*.8f,z*1.7f),3),1,.09f*fbm(V3(x*1.1f+9,t*.8f,z*1.7f),3)));};}
  float now=0;wings::Arm nearArm;
  void tidePool(V3 b){Mesh pool;pool.mat=M_WATER;solid::sheet(pool,40,6,[&](float a,float r){return b+V3(std::cos(a*2*PI)*r*.52f,.105f,std::sin(a*2*PI)*r*.44f);},[](float,float,V3){return hex(0x1a8a98);},.1f);for(auto&n:pool.n)n=V3(0,1,0);F.addD(pool);for(int i=0;i<5;i++)F.addS(rocks[i%4],xf(b+V3(std::cos(i*1.25f+.4f)*.56f,.10f,std::sin(i*1.25f+.4f)*.48f),.13f,i*2.f));}
  // ---- places
  void day(){F.top=hex(0x2f7df0);F.hor=hex(0xa8d2ff);F.low=hex(0x8fae9f);F.sunC=V3(3.4f,3.1f,2.6f);F.fogC=hex(0x9cc4ea);F.sun=norm(V3(-.45f,.62f,.62f));F.sky=1;F.sunset=V3(0);F.clouds=true;F.xworld=false;F.lamps.clear();F.fog=.004f;F.discR=0;}
  void dusk(){day();F.top=hex(0x34508f);F.hor=hex(0xf2a566);F.low=hex(0x6a5a5a);F.sunC=V3(3.6f,2.0f,1.0f);F.sun=norm(V3(-.80f,.30f,.45f));F.fogC=hex(0xe0a070);F.sunset=V3(.9f,.35f,.08f);F.sky=.85f;}
  void storm(){day();F.top=hex(0x3a5670);F.hor=hex(0xa9bdc8);F.low=hex(0x5f7078);F.sunC=V3(2.1f,2.05f,1.95f);F.fogC=hex(0x9fb2be);F.sky=.85f;}
  void gold(){day();F.top=hex(0x3f6fc0);F.hor=hex(0xffd08a);F.low=hex(0x9a7a62);F.sunC=V3(3.9f,2.7f,1.5f);F.sun=norm(V3(-.55f,.34f,-.70f));F.fogC=hex(0xf2c48a);F.sunset=V3(1.3f,.7f,.2f);}
  void xr(){day();F.xworld=true;F.clouds=false;F.sunC=V3(1.5f,1.6f,1.7f);F.sun=norm(V3(-.3f,.6f,.8f));}
  void scatter(int n,uint32_t sd,float x0,float x1,float z0,float z1,const std::function<float(float,float)>&h,float s,V3 keep,float kr){if(tuft.empty()){for(int i=0;i<5;i++)tuft.push_back(lake::grass(i));for(int i=0;i<4;i++)rocks.push_back(lake::rockN(i));}Rng g(sd);for(int i=0;i<n;i++){float x=g.r(x0,x1),z=g.r(z0,z1);float q=g.r(.5f,1.1f),y=g.r(0,6);int k=int(g.f()*5);float c=g.r(.8f,1.2f);if(std::hypot(x-keep.x,z-keep.z)<kr)continue;F.addS(tuft[k],xf({x,h(x,z)-.02f,z},s*q,y),V3(c,c,c*.8f));}for(int i=0;i<n/14;i++){float x=g.r(x0,x1),z=g.r(z0,z1),q=g.r(.05f,.2f),y=g.r(0,6);if(std::hypot(x-keep.x,z-keep.z)<kr)continue;F.addS(rocks[i%4],xf({x,h(x,z)+q*.1f,z},q,y));}}
  void beachSet(float px=4.3f){F.addS(get("beach",land::beach));F.addS(get("sea",[]{return land::sea(-.12f,hex(0x1a9aa8));}));F.addS(get("volcano",beach::volcano),xf({-9,-1,-75},1,0));if(pa.wood.p.empty())pa=beach::palm(2);struct P{float x,z,s,y;};for(P p:{P{px,-3.2f,1,0},P{-4.8f,-2.6f,1.15f,2.6f},P{6.5f,-1.5f,1.1f,.8f},P{5.0f,3.5f,1,2},P{-6,4,1,4}}){F.addS(pa.wood,xf({p.x,-.05f,p.z},p.s,p.y));F.addS(pa.leaf,xf({p.x,-.05f,p.z},p.s,p.y));}scatter(170,5,-7,8,-3.4f,-1.6f,land::beachY,.5f,{0,0,9},0);}
  void plainSet(bool dry=true){F.addS(get(dry?"plain":"plain2",[=]{return land::plain(dry?hex(0x98994a):hex(0x5f8a3a),dry?hex(0xd2c06a):hex(0x9ab450));}));if(tg.leaf.p.empty()){tg=lake::treeGreen();ty=lake::treeYellow();bu=lake::bushBright();}Rng g(9);for(int i=0;i<34;i++){float a=g.r(0,6.283f),r=g.r(20,48),x=std::cos(a)*r,z=std::sin(a)*r;auto&t=i%3?tg:ty;float s=g.r(.9f,1.5f),y=g.r(0,6);F.addS(t.leaf,xf({x,land::plainY(x,z)-.1f,z},s,y));F.addS(t.wood,xf({x,land::plainY(x,z)-.1f,z},s,y));}scatter(1500,8,-14,14,-16,9,land::plainY,.75f,{0,0,0},0);}
  static float cliffY(float x,float){return .05f*x*sstep(5,20,x);}
  void cliffSet(){F.addS(get("cliff",[]{return land::cliff();}));F.addS(get("sea2",[]{return land::sea(-26,hex(0x17808f));}));F.addS(get("volcano",beach::volcano),xf({-60,-27,-95},1.6f,1));scatter(900,6,.7f,13,-9,7,cliffY,.45f,{0,0,0},0);}
  void roomSet(){F.addS(get("room",school::room));F.addS(get("board",school::blackboard));F.fog=0;F.sun=norm(V3(-.55f,.62f,.72f));}
  // ---- actors
  void skins(const Pose&p,bool xray=false,const Skin*bone=nullptr){for(auto&s:p.r->parts){Mesh m=p.skin(s);if(xray){if(s.m.mat==M_EYE)continue;m.mat=M_XRAY;for(auto&c:m.c)c=hex(0x4fc4d0);}F.addD(std::move(m));}if(bone)F.addD(p.skin(*bone));}
  Pose liz(const Liz&a){Pose p(a.dragon?D(a.soot):K(a.soot));p.pos=a.pos;p.size=a.size;p.R=rot(a.roll,a.yaw,a.pitch);float t=a.t;
    p.scaleOf("spine")=V3(1,1+.018f*std::sin(t*3),1+.025f*std::sin(t*3));for(int i=1;i<=5;i++)p.turnOf("tail"+std::to_string(i)).y=.11f*std::sin(t*2.6f-i*.7f)*(a.walk>=0?1.7f:1);
    if(a.walk>=0){float w=a.walk;p.turnOf("hip").y=.10f*std::sin(w);p.turnOf("chest").y=-.16f*std::sin(w);p.turnOf("neck1").y=.10f*std::sin(w);p.pos.y+=.018f*std::sin(2*w)*a.size;}
    if(a.mod)a.mod(p);if(a.dragon&&a.fly){p.turnOf("neck1").z+=.34f;p.turnOf("neck2").z+=.22f;p.turnOf("head").z-=.42f;}komodo::face(p,a.f);
    if(a.fly){std::array<V3,4> ft{p.at("chest",{.22f,.30f,.26f}),p.at("chest",{.22f,.30f,-.26f}),p.at("hip",{1.02f,.34f,.24f}),p.at("hip",{1.02f,.34f,-.24f})};if(a.feet)a.feet(p,ft);komodo::stand(p,ft);}
    else{auto ft=komodo::restFeet(p);if(a.walk>=0)for(int i=0;i<4;i++){float ph=a.walk+(i==0||i==3?0:PI);ft[i]=ft[i]+p.R*V3(-std::sin(ph)*a.stride*.5f*a.size,0,0)+V3(0,std::max(0.f,std::cos(ph))*.11f*a.size,0);}if(a.feet)a.feet(p,ft);komodo::stand(p,ft);}
    if(a.ghost)return p;if(a.hx>=0)F.hold(p.at("head",{-.80f,.68f,0}),a.hx,a.hy,a.hk);
    // eyes were aimed before the legs moved, nothing above the neck changes after that
    size_t d0=F.dyn.size();if(a.xray){if(bones.m.p.empty()){bones=skeleton(K(false),{"hip","spine","chest"},1);hbones=skeleton(K(false),{"hip","spine","chest"},1,true);}skins(p,true,a.hollow?&hbones:&bones);}else skins(p);
    if(a.lining>=0)for(size_t i=d0;i<F.dyn.size();i++){auto&m=F.dyn[i];if(m.p.size()<20000)continue;float x0=-.70f-a.lining*.45f;auto&rp=p.r->parts[0].m.p;for(size_t v=0;v<m.c.size();v++)if(m.c[v].x>m.c[v].y*2.3f&&rp[v].x<-.62f){float k=sstep(x0-.02f,x0+.02f,rp[v].x);Wor w=worley(rp[v]*55.f,.3f);m.c[v]=mix(m.c[v],mix(hex(0x2c4a58),hex(0x9fd0dc),sstep(.05f,.3f,w.f2-w.f1)),k);m.r[v]=mixf(m.r[v],.18f,k);}}
    if(a.wings){std::vector<Mesh> o;for(int s=1;s>=-1;s-=2){V3 sh=p.at("chest",{-.02f,.62f,.09f*s}),hp=p.at("hip",{.55f,.50f,.13f*s});if(a.wings==1)o.push_back(wings::chicken(sh,p.R,s,a.wsize*a.size,a.flap+a.lag));else{wings::Look L{hex(0x35504a),hex(0xd9702c),hex(0xf2b25a),.8f,a.xray};if(a.dragon)L={hex(0x123c3a),hex(0xb03a1a),hex(0xf09a3c),.95f,false};if(a.soot)L={hex(0x1c1a18),hex(0x4a3428),hex(0x8a5a38),.8f,false};if(a.xray){L.bone=hex(0xd9dacb);L.open=a.hollow&&s>0;L.eye=F.cam.pos;}L.scales=!a.xray;L.spot=a.soot?hex(0x7a4220):hex(0xe8803a);auto A=wings::arm(sh,hp,p.R,s,a.wsize*a.size,a.flap,a.lag,a.fold);if(s>0)nearArm=A;wings::giant(o,A,L,.10f,p.R*V3(0,1,0));}}for(auto&m:o)F.addD(std::move(m));}
    if(a.glow>0){V3 g=p.at("neck2",{-.52f,.50f,0});F.lamps.push_back({p.at("neck2",{-.60f,.30f,.0f}),V3(1.6f,.55f,.08f)*a.glow*a.size*a.size});for(int s=-1;s<=1;s+=2)F.fx.push_back({p.at("neck2",{-.52f,.52f,.14f*s}),.22f*a.size,V3(1.7f,.55f,.08f),.16f*a.glow,1,uint32_t(7+s),t*2});(void)g;}
    return p;}
  Pose bug(V3 pos,float yaw,float size,float angry,V3 look,float t,float walk=-1,bool xray=false,float pitch=0,std::function<void(Pose&)> mod=nullptr){Pose p(B());p.pos=pos;p.size=size;p.R=rot(0,yaw,pitch);if(walk>=0)beetle::walk(p,walk);if(mod)mod(p);beetle::face(p,angry,t,look);skins(p,xray);return p;}
  static V3 mouth(const Pose&p){return (p.at("head",{-1.03f,.585f,0})+p.at("jaw",komodo::JAW+rotZ(V3(-.30f,-.0f,0),komodo::GAPE)))*.5f;}
  static V3 mdir(const Pose&p){return norm(p.at("head",{-1.08f,.60f,0})-p.at("head",{-.70f,.63f,0}));}
  struct QP{V3 pos{0,0,0};float yaw=0,pitch=0,size=1;float open=.6f;bool fly=false;float flap=.1f,lag=0,wing=0;std::function<void(Pose&)> mod;};
  Pose quetzal(const QP&a){Pose p(Q());p.pos=a.pos;p.size=a.size;p.R=rot(0,a.yaw,a.pitch);p.turnOf("jaw").z=-.10f;quetz::lids(p,a.open);if(a.fly){p.turnOf("body").z=-.0f;p.turnOf("neck1").z=.62f;p.turnOf("neck2").z=.35f;p.turnOf("neck3").z=.15f;p.turnOf("head").z=-.95f;for(int s=1;s>=-1;s-=2){p.turnOf(s>0?"legL":"legR").z=1.35f;p.turnOf(s>0?"kneeL":"kneeR").z=.2f;}}if(a.mod)a.mod(p);p.solve();skins(p);std::vector<Mesh> o;for(int s=1;s>=-1;s-=2){V3 sh=p.at("body",{-.22f,2.40f,.26f*s}),hp=p.at("body",{.62f,1.95f,.18f*s});wings::Arm A;if(a.fly||a.wing>0){A=wings::arm(sh,hp,p.R,s,5.6f*a.size,a.flap,a.lag,a.fly?0:1-a.wing,1);}
      if(!a.fly){wings::Arm S;auto w=[&](V3 v){return p.pos+p.R*(v*p.size);};S.sh=sh;S.el=w({-.02f,1.62f,.62f*s});S.wr=w({-.62f,.14f,.72f*s});S.tip=w({1.35f,3.0f,.62f*s});S.hip=hp;float k=a.wing;auto mx=[&](V3 u,V3 v){return mix(u,v,k);};if(k>0)A={mx(S.sh,A.sh),mx(S.el,A.el),mx(S.wr,A.wr),mx(S.tip,A.tip),hp,1};else A=S;A.fingers=1;}
      wings::giant(o,A,quetz::LOOK,.05f,p.R*V3(0,1,0));}for(auto&m:o)F.addD(std::move(m));return p;}
  // ---- effects
  void steam(V3 o,V3 d,float t,float dur,float len,float size,uint32_t sd=1,int rate=110,float life=.6f){d=norm(d);int n=int(std::min(t,dur)*rate);if(t<=0)return;for(int i=std::max(0,int((t-life)*rate));i<n;i++){float a=(t-i/float(rate))/life;if(a<0||a>1)continue;Rng g(sd*777+i);V3 u,v;World::onb(d,u,v);float th=g.r(0,6.283f),q=std::sqrt(g.f())*.22f;V3 k=norm(d+u*(q*std::cos(th))+v*(q*std::sin(th)));V3 p=o+k*(len*(1-std::pow(1-a,1.8f))*g.r(.7f,1.1f))+V3(0,.35f*a*a*len,0);F.fx.push_back({p,size*mixf(.18f,1.f,std::pow(a,.7f))*g.r(.7f,1.2f),V3(.92f,.95f,.97f),.42f*sstep(1,.4f,a),0,g.u(),t});}}
  void bolt(V3 a,V3 b,uint32_t sd,float w){Mesh m;m.mat=M_GLOW;std::vector<V3> p;Rng g(sd);int N=14;float L=len(b-a);for(int i=0;i<=N;i++){float t=i/float(N),k=std::sin(PI*t)*.13f*L;p.push_back(mix(a,b,t)+V3(g.r(-k,k),g.r(-k,k),g.r(-k,k)));}solid::hose(m,p,[=](float t){return w*(1-.5f*t);},[](float,V3){return V3(.28f,.68f,1.f);},2.6f,6);F.addD(m);}
  void lab(char k,const string&s,float t,float at,bool tgt=false,V3 p=V3(0),int slot=0,float off=1e9f){if(t<at||t>off)return;float x=-1,y=-1,z;F.basis();if(tgt&&!F.project(p,x,y,z,W,H))x=y=-1;tagsNow.push_back({k,s,x<0?-1:x/W*480,y<0?-1:y/W*480,clampf((t-at)/.15f),slot});}
  void cam(V3 p,V3 a,float f,float roll=0){F.cam.pos=p;F.cam.at=a;F.cam.f=f;F.cam.roll=roll;}
  void quake(float k,float t){F.cam.pos+=V3(vnoise(V3(t*17,1,0)),vnoise(V3(t*17,5,0)),0)*k;F.cam.at+=V3(vnoise(V3(t*19,9,0)),vnoise(V3(t*19,3,0)),0)*k;}
  void shadowWall(float k,float flapv,float shrink);
  void shot(int id,float t,float D);
};
// dragon shadow: the winged lizard drawn as a flat dark shape on a lit wall
void Movie::shadowWall(float k,float fl,float shrink){const int U=230,V=270;const float X=3.2f,Y=3.9f;std::vector<float> m(U*V,0.f);Rig&g=D(false);Pose p(g);p.R=rot(0,.25f,0);p.turnOf("neck1").z=-.12f;Face f;f.open=.9f*k;komodo::face(p,f);komodo::stand(p,komodo::restFeet(p));std::vector<Mesh> o;for(auto&s:g.parts)o.push_back(p.skin(s));for(int s=1;s>=-1;s-=2){V3 sh=p.at("chest",{-.02f,.62f,.09f*s}),hp=p.at("hip",{.55f,.50f,.13f*s});std::vector<Mesh> w;wings::giant(w,wings::arm(sh,hp,rot(0,s*.95f,0),s,3.7f,.72f+fl,.1f,0),{V3(0),V3(0),V3(0),.8f,false});for(auto&q:w)o.push_back(q);}
  float S=.35f+0*shrink;for(auto&q:o)for(auto&t:q.f){V3 a=q.p[t[0]],b=q.p[t[1]],c=q.p[t[2]];auto pr=[&](V3 v){return V3(((v.x-.42f)*S+X/2)/X*U,((v.y)*S*1.13f+.98f)/Y*V,0);};a=pr(a);b=pr(b);c=pr(c);float ar=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);int x0=std::max(0.f,std::min({a.x,b.x,c.x})),x1=std::min(U-1.f,std::max({a.x,b.x,c.x})+1),y0=std::max(0.f,std::min({a.y,b.y,c.y})),y1=std::min(V-1.f,std::max({a.y,b.y,c.y})+1);for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float w0=((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x))/(ar+1e-9f),w1=((c.x-b.x)*(y-b.y)-(c.y-b.y)*(x-b.x))/(ar+1e-9f),w2=1-w0-w1;if(w0>-.02f&&w1>-.02f&&w2>-.02f)m[y*U+x]=1;}}
  for(int it=0;it<2;it++){auto n=m;for(int y=1;y<V-1;y++)for(int x=1;x<U-1;x++)n[y*U+x]=(m[y*U+x]*2+m[y*U+x-1]+m[y*U+x+1]+m[y*U+x-U]+m[y*U+x+U])/6;m=n;}
  Mesh w;w.mat=M_GLOW;solid::sheet(w,U-1,V-1,[&](float u,float v){return V3((u-.5f)*X*1.25f,v*Y*1.1f,-2.45f);},[&](float u,float v,V3 q){float d=std::hypot(q.x-.1f,(q.y-1.6f)*.8f);float l=1.05f*std::exp(-d*d*.20f)+.03f;float s=m[int(v*(V-1)+.5f)*U+int(u*(U-1)+.5f)];return mix(hex(0xffb45a)*l,hex(0x140a06),s*.96f)*(1+.05f*fbm(q*4.f,3));},1.f);F.addD(w);}
#include "shots.inc"
static std::vector<std::pair<int,float>> CUTS={{0,0.f},{10,2.55f},{20,5.34f},{30,7.26f},{31,9.02f},{40,10.90f},{50,13.26f},{60,15.62f},{61,16.92f},{70,18.98f},{71,20.34f},{80,21.22f},{90,22.78f},{91,24.42f},{100,26.02f},{110,28.08f},{111,30.00f},{120,32.15f},{130,34.35f},{131,36.26f},{140,38.02f},{141,39.82f},{150,41.52f},{151,42.92f},{160,45.03f},{170,46.99f},{180,49.14f},{181,50.50f},{190,52.09f},{200,54.99f},{210,57.65f},{220,59.98f},{230,61.95f},{240,65.15f},{241,66.82f},{250,68.44f},{251,70.84f},{260,72.44f},{270,75.26f},{280,77.99f},{281,78.83f},{290,80.93f},{291,82.60f},{300,84.41f},{310,86.03f},{-1,89.2f}};
int main(int c,char**v){ Movie M;M.H=atoi(v[3]);M.W=M.H*9/16;M.F.spp=atoi(v[4]);int f0=atoi(v[5]),f1=c>6?atoi(v[6]):0,st=c>7?atoi(v[7]):1;std::vector<int> todo;if(c==6){char*q=v[5];while(*q){todo.push_back(strtol(q,&q,10));if(*q)q++;}}else for(int f=f0;f<=f1;f+=st)todo.push_back(f);FILE*o=fopen(v[1],"wb"),*l=fopen(v[2],"w");auto T0=std::chrono::steady_clock::now();int n=0;
  for(int f:todo){float T=f/30.f;size_t k=0;while(k+2<CUTS.size()&&T+1e-4f>=CUTS[k+1].second)k++;M.now=T;tagsNow.clear();M.F.clearStage2();M.F.cam=Shot3();M.F.lamps.clear();M.F.fx.clear();if(getenv("THUMB"))M.shot(900,1,2);else M.shot(CUTS[k].first,T-CUTS[k].second,CUTS[k+1].second-CUTS[k].second);Img I=M.F.frame(M.W,M.H,f);
    std::vector<unsigned char> b(I.c.size()*3);bool bw=CUTS[k].first==280;for(size_t i=0;i<I.c.size();i++){V3 q=tone(I.c[i]);if(bw){float g=lum(q);g=g*g*(3-2*g)*.55f+g*.45f;q=V3(g*1.02f,g,g*.96f);}b[i*3]=l2s(q.x)*255+.5f;b[i*3+1]=l2s(q.y)*255+.5f;b[i*3+2]=l2s(q.z)*255+.5f;}fwrite(b.data(),1,b.size(),o);fflush(o);
    fprintf(l,"F %d %d\n",f,CUTS[k].first);for(auto&q:tagsNow)fprintf(l,"L %c %.1f %.1f %.3f %d %s\n",q.k,q.tx,q.ty,q.a,q.slot,q.s.c_str());fflush(l);n++;}
  printf("%d frames %.2fs each\n",n,std::chrono::duration<float>(std::chrono::steady_clock::now()-T0).count()/std::max(1,n));}
