// Saves every 3D item of the library as its own transparent picture and its own 3D model.
// usage: show <folder> [name]      (no name = everything)
#define STB_IMAGE_WRITE_IMPLEMENTATION
#include <cstring>
#include <functional>
#include <string>
#include "core/stb_image_write.h"
#include "core/glb.hpp"
#include "characters/crocodile.hpp"
#include "objects/shore_bank.hpp"
#include "objects/far_hills.hpp"
#include "objects/windmill.hpp"
#include "objects/jetty.hpp"
#include "objects/rowing_boat.hpp"
#include "objects/lake_water.hpp"
#include "objects/tree_green.hpp"
#include "objects/tree_yellow.hpp"
#include "objects/tree_dark.hpp"
#include "objects/bush_bright.hpp"
#include "objects/bush_dark.hpp"
#include "objects/grass_tuft.hpp"
#include "objects/reeds.hpp"
#include "objects/rock.hpp"
#include "objects/water_droplet.hpp"
#include "objects/splash.hpp"
#include "core/render.hpp"
static std::string dir,only;static Sky sky;
static void png(const std::string&n,int W,int H,const std::vector<V3>&c,const std::vector<float>&a){std::vector<unsigned char> o(W*H*4);for(int i=0;i<W*H;i++){float al=clampf(a[i]);V3 q=al>.004f?c[i]*(.96f/al):V3(0);for(int k=0;k<3;k++){float x=std::max(0.f,q[k]);x=x<.62f?x:.62f+.38f*(1-std::exp(-(x-.62f)/.38f));q[k]=l2s(x);}float l=lum(q);q=V3(l)+(q-V3(l))*1.08f;for(int k=0;k<3;k++)o[i*4+k]=(unsigned char)(clampf(q[k])*255+.5f);o[i*4+3]=(unsigned char)(al*255+.5f);}stbi_write_png((dir+"/pictures/"+n+".png").c_str(),W,H,4,o.data(),W*4);}
static bool want(const std::string&n){return only.empty()||only==n;}
// yaw turns the object, pitch looks down on it, both in radians
static void item(const std::string&n,std::function<std::vector<Mesh>()> make,float yaw=0,float pitch=-.10f,int size=1000,bool model=true){ if(!want(n))return;std::vector<Mesh> m=make();std::vector<const Mesh*> pm;for(auto&q:m)pm.push_back(&q);if(model&&!saveGLB(dir+"/models/"+n+".glb",pm))printf("cannot write %s\n",n.c_str());
  World w;w.sky=sky;w.cutout=true;w.waterN=[](float x,float z){float e=.004f;auto h=[](float a,float b){return lake::wave(a,b,V3(99,0,99));};return norm(V3(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)));};V3 lo(1e9f),hi(-1e9f);for(auto&q:m)for(auto&p:q.p){V3 r=rotY(p,yaw);for(int k=0;k<3;k++){lo[k]=std::min(lo[k],r[k]);hi[k]=std::max(hi[k],r[k]);}}V3 ce=(lo+hi)*.5f;float R=len(hi-lo)*.5f;for(auto&q:m)w.add(q,xf(V3(0),1,yaw),V3(1),1);w.commit();
  Cam C;C.pitch=pitch;C.ap=0;C.focus=1;C.pos=ce+rotX(V3(0,0,R*7),pitch);float x0=1e9f,x1=-1e9f,y0=1e9f,y1=-1e9f;for(auto&q:m)for(auto&p:q.p){V3 r=rotX(rotY(p,yaw)-C.pos,-pitch);float X=r.x/-r.z,Y=-r.y/-r.z;x0=std::min(x0,X);x1=std::max(x1,X);y0=std::min(y0,Y);y1=std::max(y1,Y);}const int M=20;C.f=(size-2*M)/std::max(x1-x0,y1-y0);C.W=int((x1-x0)*C.f)+2*M;C.H=int((y1-y0)*C.f)+2*M;C.cx=M-x0*C.f;C.cy=M-y0*C.f;
  Img I=render(w,C,49,1);if(m[0].mat==M_DROP)for(size_t i=0;i<I.al.size();i++)I.al[i]=std::max(I.al[i],clampf(std::max({I.c[i].x,I.c[i].y,I.c[i].z})));png(n,C.W,C.H,I.c,I.al);size_t f=0;for(auto&q:m)f+=q.f.size();printf("%-14s %4dx%-4d %zu triangles\n",n.c_str(),C.W,C.H,f);fflush(stdout);rtcReleaseScene(w.top);for(auto&b:w.bl)rtcReleaseScene(b.second);rtcReleaseDevice(w.dev); }
static std::vector<Mesh> one(Mesh m){std::vector<Mesh> v;v.push_back(std::move(m));return v;} static std::vector<Mesh> two(lake::Tree t){std::vector<Mesh> v;if(!t.wood.p.empty())v.push_back(std::move(t.wood));v.push_back(std::move(t.leaf));return v;}
// true surface normals, for looking at a rock up close
static Mesh smooth(Mesh m){std::vector<V3> n(m.p.size());for(auto&f:m.f){V3 a=cross(m.p[f[1]]-m.p[f[0]],m.p[f[2]]-m.p[f[0]]);V3 ce=(m.p[f[0]]+m.p[f[1]]+m.p[f[2]])/3.f;if(dot(a,ce)<0)a=-a;for(int k=0;k<3;k++)n[f[k]]+=a;}for(size_t i=0;i<n.size();i++)if(dot(n[i],n[i])>0)m.n[i]=norm(n[i]);return m;}
int main(int c,char**v){ if(c<2)return 1;dir=v[1];if(c>2)only=v[2];sky.bake();using namespace lake;
  auto croco=[](float cell){std::vector<Mesh> m;m.push_back(croc::build(cell,[](V3){return true;}));m.push_back(croc::teeth());m.push_back(croc::tongue());m.push_back(croc::eyes());return m;};
  if(want("crocodile")){auto m=croco(.0095f);std::vector<const Mesh*> p;for(auto&q:m)p.push_back(&q);saveGLB(dir+"/models/crocodile.glb",p);} item("crocodile",[&]{return croco(.0036f);},.62f,-.02f,1600,false);
  item("windmill",[]{return one(mill());},0,-.04f); item("jetty",[]{return one(jetty());},.75f,-.28f); item("rowing_boat",[]{return one(boat());},.42f,-.30f);
  item("tree_green",[]{return two(treeGreen());},.4f,0); item("tree_yellow",[]{return two(treeYellow());},2.1f,0); item("tree_dark",[]{return two(treeDark());},5.2f,0); item("bush_bright",[]{return two(bushBright());}); item("bush_dark",[]{return two(bushDark());});
  item("grass_tuft",[]{return one(grass(1));},0,-.15f,700); item("reeds",[]{return one(reeds(0));},0,-.08f,900); for(int i=0;i<2;i++)item(i?"rock_dark":"rock_light",[=]{return one(smooth(rockN(i)));},.5f,-.25f,700);
  item("splash",[]{return one(splash());},0,-.22f); item("water_droplet",[]{Mesh m;droplet(m,V3(0),.5f,1.25f,96);return one(m);},0,0,500);
  item("shore_bank",[]{return one(terrain());},0,-.30f,1600); item("far_hills",[]{return one(hills());},0,-.02f,1600);
  item("lake_water",[]{Mesh m;m.mat=M_WATER;const int N=200;for(int j=0;j<=N;j++)for(int i=0;i<=N;i++){float x=(i/float(N)-.5f)*6,z=-2.5f-6.f*j/N;m.v({x,wave(x,z,V3(99,0,99)),z},{0,1,0},mix(hex(0x077c88),hex(0x1a8580),j/float(N)),0);}for(int j=0;j<N;j++)for(int i=0;i<N;i++){uint32_t a=j*(N+1)+i;m.t(a,a+1,a+N+2);m.t(a,a+N+2,a+N+1);}return one(m);},.6f,-.42f,1400);
  if(want("cloud")){const Sky*s=&sky;(void)s;Sky t;t.add(.115f,.300f,.115f,.050f,60,3);const Cloud&k=t.cl[0];int W=1000,H=int(W*(k.y1-k.y0)/(k.x1-k.x0));std::vector<V3> o(W*H);std::vector<float> a(W*H);for(int j=0;j<H;j++)for(int i=0;i<W;i++){V3 q(0);float al=k.shade(k.x0+(k.x1-k.x0)*(i+.5f)/W,k.y1-(k.y1-k.y0)*(j+.5f)/H,q);o[j*W+i]=q*al;a[j*W+i]=al;}png("cloud",W,H,o,a);printf("cloud\n");} }
