// "What If A Bird Lived In Fire?" - every scene. film <out.rgb> <labels.txt> <height> <samples> <scene:seconds,scene:seconds,...>
#include <chrono>
#include <optional>
#include <cstring>
#include "library/core/film.hpp"
#include "library/characters/fire_bird.hpp"
#include "library/characters/silver_ant.hpp"
#include "library/characters/elephant_seal.hpp"
#include "library/characters/penguin.hpp"
#include "library/characters/wood_frog.hpp"
#include "library/characters/tiny_jellyfish.hpp"
#include "library/characters/hunter.hpp"
#include "library/characters/skeletons.hpp"
#include "library/objects/land.hpp"
#include "library/objects/grass_tuft.hpp"
#include "library/objects/rock.hpp"
#include "library/core/plant.hpp"
#include "library/objects/burnt_tree.hpp"
#include "library/objects/cottage.hpp"
using std::string;static const float PI=3.14159265f;
static float e(float a,float b,float t){return sstep(a,b,t);}
struct Lab{char k;string s;float tx,ty,a;int slot;};static std::vector<Lab> tagsNow;
struct Bd{V3 pos{0,0,0};float yaw=0,pitch=0,roll=0,size=1;int coat=bird::BROWN;float open=0,flap=.3f,lag=0,burn=0,wburn=-1,beak=0,eye=.62f,spread=.18f,t=0,tailUp=0,show=0;bool fly=false,baby=false,nearWing=true,xray=false;std::function<void(Pose&)> mod;float hx=-1,hy=.4f;};
struct Movie{ Film F;int H=960,W=540;std::optional<Rig> bd;std::optional<bird::Down> dn,fz;Skin bbones;std::vector<std::pair<string,Mesh>> pool;std::vector<std::pair<string,lake::Tree>> trees;std::vector<std::pair<string,Rig>> rigs;std::vector<Mesh> tuft,rocks;
  Movie(){pool.reserve(64);trees.reserve(16);rigs.reserve(16);F.w.waterN=[this](float x,float z){float t=now;return norm(V3(.09f*fbm(V3(x*1.1f,t*.8f,z*1.7f),3),1,.09f*fbm(V3(x*1.1f+9,t*.8f,z*1.7f),3)));};for(int i=0;i<5;i++)tuft.push_back(lake::grass(i));for(int i=0;i<4;i++)rocks.push_back(lake::rockN(i));}
  float now=0;
  const Mesh&get(const string&n,const std::function<Mesh()>&f){for(auto&p:pool)if(p.first==n)return p.second;pool.push_back({n,f()});return pool.back().second;}
  const lake::Tree&tree(const string&n,const std::function<lake::Tree()>&f){for(auto&p:trees)if(p.first==n)return p.second;trees.push_back({n,f()});return trees.back().second;}
  const Rig&rig(const string&n,const std::function<Rig()>&f){for(auto&p:rigs)if(p.first==n)return p.second;rigs.push_back({n,f()});return rigs.back().second;}
  // the camera never stands still: every scene also moves in (or out) and slides a little to one side
  int sid=0;float su=0,st=0,sdur=1.7f,dolly=1;void scene(int id,float t,float dur){sid=id;st=t;sdur=dur;su=clampf(t/dur);}
  void cam(V3 p,V3 a,float f,float roll=0){bool out=sid==33||sid==25||sid==12;float g=out?-1:1,big=(sid==41||sid==1||sid==29||sid==31)?1.5f:sid==7?.45f:1;dolly=1-g*.17f*big*(su-.42f);p=a+rotY(p-a,(sid%2?.10f:-.10f)*(su-.42f))*dolly;F.cam.pos=p;F.cam.at=a;F.cam.f=f;F.cam.roll=roll;}
  void lab(char k,const string&s,float t,float at,bool tgt=false,V3 p=V3(0),int slot=0){if(t<at)return;float x=-1,y=-1,z;F.basis();if(tgt&&!F.project(p,x,y,z,W,H))x=y=-1;tagsNow.push_back({k,s,x<0?-1:x/W*480,y<0?-1:y/W*480,clampf((t-at)/.15f),slot});}
  void skins(const Pose&p,bool xray=false,V3 xc=hex(0x4fc4d0)){for(auto&s:p.r->parts){Mesh m=p.skin(s);if(xray){if(s.m.mat==M_EYE)continue;m.mat=M_XRAY;for(auto&c:m.c)c=xc;}F.addD(std::move(m));}}
  // ---- the bird
  // how far one spot of the coat is burnt: back and tail first, in ragged patches
  static float scorch(float burn,V3 r){return sstep(0,1,burn*1.9f-.55f+1.35f*(r.x+.02f)+.75f*fbm(r*6.f+V3(3),3));}
  void ashFall(V3 lo,V3 hi,int n,float t,uint32_t sd){Mesh m;m.mat=M_LEAF;Rng q(sd);for(int i=0;i<n;i++){float y=std::fmod(q.f()-t*q.r(.10f,.22f)+4,1.f),big=q.f();V3 o(q.r(lo.x,hi.x)+.05f*std::sin(t*2+i),mixf(lo.y,hi.y,y),q.r(lo.z,hi.z));V3 a=norm(V3(q.r(-1,1),q.r(-.6f,.6f),q.r(-1,1))),n0=norm(cross(a,V3(q.r(-1,1),1,q.r(-1,1)))),c=cross(n0,a);float R=mixf(.006f,.026f,big*big);V3 k=mix(hex(0x6e6a66),hex(0xc8c4be),q.f());uint32_t b0=m.v(o,n0,k,.95f);for(int j=0;j<9;j++){float th=j*6.28318f/9,r=R*q.r(.55f,1.1f);m.v(o+a*(r*1.4f*std::cos(th))+c*(r*.8f*std::sin(th))+n0*(R*q.r(-.25f,.35f)),n0,k*q.r(.7f,1.f),.95f);}for(int j=0;j<9;j++)m.t(b0,b0+1+j,b0+1+(j+1)%9);}F.addD(m);}
  Pose fowl(const Bd&a){ if(!bd){bd=bird::build();dn=bird::down(*bd);}if(a.baby&&!fz)fz=bird::down(*bd,17000,9,true);auto&dn=a.baby?this->fz:this->dn;Pose p(*bd);p.pos=a.pos;p.size=a.size;p.R=rot(a.roll,a.yaw,a.pitch);float t=a.t;p.scaleOf("body")=V3(1,1+.012f*std::sin(t*3),1+.015f*std::sin(t*3));p.turnOf("jaw").z=.55f*a.beak;bird::lids(p,a.xray?a.eye:a.eye*(1-.92f*std::exp(-std::pow((su-.50f)*sdur/.055f,2.f))));
    if(a.fly){p.turnOf("neck").z=.62f;p.turnOf("head").z=-.10f;for(string s:{"L","R"}){p.turnOf("leg"+s).z=1.25f;p.turnOf("shin"+s).z=.55f;p.turnOf("foot"+s).z=.9f;}}
    if(a.baby){p.scaleOf("head")=V3(1.24f);for(string s:{"L","R"}){p.scaleOf("eye"+s)=V3(1.22f);p.scaleOf("lid"+s)=V3(1.22f);}}if(a.mod)a.mod(p);if(!a.xray&&sid!=34){float look=sstep(.44f,.53f,su)-.4f*sstep(.80f,.88f,su);p.turnOf("head").y+=(sid%2?.24f:-.22f)*(look-.0f);p.turnOf("head").z+=.03f*std::sin(st*2.3f+sid);p.turnOf("neck").z+=.025f*std::sin(st*1.9f+sid);}p.solve();if(a.hx>=0)F.hold(p.at("head",{-.30f,.93f,0}),a.hx,a.hy);
    for(size_t i=0;i<bd->parts.size();i++){auto&s=bd->parts[i];if(a.xray&&s.m.mat==M_EYE)continue;Mesh m=p.skin(s);if(a.xray){m.mat=M_XRAY;for(auto&c:m.c)c=hex(0x4fc4d0);}else if(i==0)for(size_t v=0;v<m.c.size();v++)if(std::fabs(m.r[v]-bird::SKIN)<1e-4f){if(a.coat!=bird::BARE&&a.burn>.2f&&a.coat!=bird::OLD)m.c[v]=mix(mix(hex(0x7a4e42),hex(0xa87464),.5f+.5f*fbm(s.m.p[v]*14.f,3)),hex(0x14100e),clampf(.35f+.9f*fbm(s.m.p[v]*7.f,3)));else if(a.coat!=bird::BARE)m.c[v]=bird::tint(a.coat,s.m.p[v],.2f,0,.3f)*.55f;else m.c[v]=mix(mix(hex(0x8a5a4c),hex(0xc08a7a),.5f+.5f*fbm(s.m.p[v]*14.f,3))*(1-.22f*(vnoise(s.m.p[v]*150.f)>.70f)),hex(0x14100e),clampf(.12f+.95f*fbm(s.m.p[v]*2.6f+V3(2),4)+.62f*sstep(-.15f,.75f,s.m.n[v].y*.8f+s.m.n[v].x*.6f)+.25f*sstep(.52f,.40f,s.m.p[v].y)));}if(!a.xray&&(a.coat==bird::OLD||a.coat==bird::BARE)&&i==0)for(size_t v=0;v<m.c.size();v++)if(std::fabs(m.r[v]-.55f)<1e-4f)m.c[v]=mix(m.c[v],a.coat==bird::OLD?hex(0x7a7268):hex(0x2a201a),a.coat==bird::OLD?.70f:.62f);if(!a.xray&&i==0&&a.burn>.6f&&a.coat==bird::SILVER)for(size_t v=0;v<m.c.size();v++)if(s.m.p[v].y<.30f&&std::fabs(m.r[v]-bird::SKIN)>1e-4f)m.c[v]=mix(m.c[v],hex(0x1c1613),clampf(.93f+.5f*fbm(s.m.p[v]*V3(18,9,18),3)));F.addD(std::move(m));}
    if(!a.xray){Mesh m=p.skin(dn->s);size_t Q=18;bool hot=a.burn>.2f&&a.coat!=bird::OLD&&a.coat!=bird::BARE;Mesh em;em.mat=M_GLOW;Mesh k;k.mat=a.coat==bird::SILVER&&!hot?M_SILVER:M_LEAF;for(size_t v=0;v<m.p.size();v+=Q){float lb=hot?scorch(a.burn,dn->root[v]):0;float rn=dn->uv[v][2];float gone=a.coat==bird::BARE?.90f:hot?.80f*sstep(.35f,1.f,lb):a.burn*1.05f;if(a.coat==bird::OLD)gone=std::max(gone,.10f+.75f*(fbm(dn->root[v]*5.f+V3(7),3)>.22f));if(h01(hsh(v))<gone)continue;uint32_t o=k.p.size();for(size_t j=0;j<Q;j++){V3 c=a.coat==bird::BARE?hex(0x1a1412):bird::tint(a.coat,dn->root[v],dn->uv[v+j][0],dn->uv[v+j][1],rn);if(a.baby)c=mix(c*1.15f,hex(0xffb868),.42f);if(hot){float z=h01(hsh(v+5));c=mix(c,mix(hex(0x0e0c0b),hex(0x8e8a85),z<.30f?.35f+.6f*rn:.10f*rn),sstep(.04f,.50f,lb+.12f*dn->uv[v+j][0]));}else if(a.burn>0)c=mix(c,hex(0x0c0908),clampf(a.burn*2.f*(dn->uv[v+j][0]+.1f)));V3 mid=(m.p[v+j/3*3]+m.p[v+j/3*3+2])*.5f,rt=(m.p[v]+m.p[v+2])*.5f;k.v(a.coat==bird::BARE?rt+(mid-rt)*(.30f+.45f*rn)+(m.p[v+j]-mid)*(.16f*(1-j/18.f)):hot?rt+(mid-rt)*(1-.45f*lb*rn)+(m.p[v+j]-mid)*std::max(.12f,1-lb*(.35f+.75f*h01(hsh(v+j/3*7+1)))):m.p[v+j],m.n[v+j],c,k.mat==M_SILVER?.42f:bird::quill(a.coat).rough);}if(hot&&lb>.12f&&lb<.85f&&h01(hsh(v+9))<.16f){V3 q0=(k.p[o+15]+k.p[o+17])*.5f,q1=(k.p[o+9]+k.p[o+11])*.5f;spike(em,q0-norm(q0-q1)*.006f,q0-q1,.013f,.0024f,V3(1.5f,.50f,.07f),V3(1.1f,.14f,.01f),1.5f);}for(int j=0;j<5;j++)for(int q=0;q<2;q++){uint32_t b=o+j*3+q;k.t(b,b+1,b+4);k.t(b,b+4,b+3);}}F.addD(std::move(k));if(!em.p.empty())F.addD(std::move(em));}
    std::vector<Mesh> o;float S=.98f*a.size;V3 X=p.R*V3(1,0,0),Y=p.R*V3(0,1,0);for(int s=1;s>=-1;s-=2){if(s>0&&!a.nearWing)continue;auto w=bird::wingPose(p.at("body",{-.085f,.70f,.135f*s}),p.R,s,S,a.open,a.flap,a.lag,a.show);bird::wing(o,w,s,S,a.open,a.coat,a.wburn>=0?a.wburn:a.burn,a.xray);}
    if(!a.xray){bird::tail(o,p.at("tail",{.28f,.425f,0}),norm(p.R*V3(1,(a.fly?-.38f:-.52f)+a.tailUp,0)),norm(p.R*V3(.4f,1,0)),a.size,a.spread,a.coat,a.wburn>=0?a.wburn:a.burn,a.coat==bird::FIRE?1.05f:0,t);M3 h=p.G[bd->id("head")];V3 hx=norm(h.x),hy=norm(h.y);if(a.baby)bird::crest(o,p.at("head",{-.225f,1.012f,0}),norm(hx+hy*.8f),hy,a.size*1.2f,6,.085f,a.coat,t);else if(a.coat==bird::FIRE)bird::crest(o,p.at("head",{-.235f,1.015f,0}),norm(hx+hy*.45f),hy,a.size,7,.34f,a.coat,t);else if(a.coat==bird::OLD)bird::crest(o,p.at("head",{-.225f,1.010f,0}),norm(hx-hy*.35f),hy,a.size,4,.20f,a.coat,t);else if(a.coat!=bird::BARE&&a.coat!=bird::BROWN&&a.burn<.5f)bird::crest(o,p.at("head",{-.205f,.995f,0}),norm(hx+hy*.10f),hy,a.size,5,.13f,a.coat,t);}
    else{if(bbones.m.p.empty())bbones=bones::bird(*bd);F.addD(p.skin(bbones));}(void)X;(void)Y;
    for(auto&m:o)F.addD(std::move(m));return p;}
#include "scenes.inc"
};
static const std::vector<float> CUT={
#include "cuts.inc"
,78.5f}; // when each scene starts, from the voice (align.py)
// film out.rgb labels.txt height samples 4:.8,17:.8    = pictures: scene:seconds
// film out.rgb labels.txt height samples 0 59 [step]   = video frames 0 to 59
int main(int c,char**v){Movie M;M.H=atoi(v[3]);M.W=M.H*9/16;M.F.spp=atoi(v[4]);FILE*o=fopen(v[1],"wb"),*l=fopen(v[2],"w");std::vector<std::array<float,3>> todo;/* scene, seconds, frame */
  if(c>6){int st=c>7?atoi(v[7]):1;for(int f=atoi(v[5]);f<=atoi(v[6]);f+=st){float T=f/30.f+1e-4f;int k=0;while(k<41&&T>=CUT[k+1])k++;todo.push_back({k+1.f,T-CUT[k],float(f)});}}else{char*q=v[5];while(*q){int id=strtol(q,&q,10);float t=0;if(*q==':')t=strtof(q+1,&q);if(*q==',')q++;todo.push_back({float(id),t,float(todo.size())});}}
  for(auto&w:todo){int id=w[0];float t=w[1];M.now=t;tagsNow.clear();M.F.clearStage2();M.F.cam=Shot3();M.F.lamps.clear();M.F.fx.clear();bird::detail=1;M.shot(id,t,id<=42?CUT[id]-CUT[id-1]:1.7f);M.F.cam.focus*=M.dolly;Img I=M.F.frame(M.W,M.H,c>6?int(w[2]):id*31+int(t*30));
    std::vector<unsigned char> b(I.c.size()*3);for(size_t i=0;i<I.c.size();i++){V3 k=tone(I.c[i]);for(int j=0;j<3;j++)b[i*3+j]=l2s(k[j])*255+.5f;}fwrite(b.data(),1,b.size(),o);fprintf(l,"F %d %d\n",int(w[2]),id);for(auto&k:tagsNow)fprintf(l,"L %c %.1f %.1f %.3f %d %s\n",k.k,k.tx,k.ty,k.a,k.slot,k.s.c_str());fflush(o);}
  fclose(o);fclose(l);}
