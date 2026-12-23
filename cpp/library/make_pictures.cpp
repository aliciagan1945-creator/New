// Draws every library file alone on a see-through background: ./make_pictures <folder>   (writes .pam, build.sh turns them into .png)
#include "core/render.hpp"
#include "characters/bandana_boy.hpp"
#include "characters/flying_cow.hpp"
#include "objects/barn.hpp"
#include "objects/tornado.hpp"
#include "objects/dust_cloud.hpp"
#include "objects/storm_cloud.hpp"
#include "objects/hay_bale.hpp"
#include "objects/plank.hpp"
#include "objects/roof_sheet.hpp"
#include "objects/tree.hpp"
#include "objects/popcorn_bucket.hpp"
#include "objects/fence.hpp"
#include "backgrounds/hills.hpp"
#include "backgrounds/wheat_field.hpp"
#include "backgrounds/dusk_sky.hpp"
#include "core/film.hpp"
#include "characters/bandana_boy/motion.hpp"
#include "characters/caveman.hpp"
#include "characters/mammoth.hpp"
#include "objects/logs.hpp"
#include "objects/flame.hpp"
#include "objects/puffs.hpp"
#include "objects/steam.hpp"
#include "objects/hotdog_fork.hpp"
#include "objects/bone_crown.hpp"
#include "objects/rock.hpp"
#include "objects/hut.hpp"
#include "objects/blast.hpp"
#include "objects/lightning.hpp"
#include "objects/club.hpp"
#include "objects/leaf.hpp"
#include "objects/tally_wall.hpp"
#include "objects/cave_mouth.hpp"
#include "backgrounds/cave.hpp"
#include "backgrounds/ground.hpp"
#include "backgrounds/flood.hpp"
#include "backgrounds/storm_sky.hpp"
void save(const std::string&f,const Img&I){      // premultiplied in, trimmed to the drawing
  int x0=I.w,x1=-1,y0=I.h,y1=-1; for(int y=0;y<I.h;y++)for(int x=0;x<I.w;x++) if(I.a[y*I.w+x]>.01f){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);}
  x0=max(0,x0-12);y0=max(0,y0-12);x1=min(I.w-1,x1+12);y1=min(I.h-1,y1+12); int w=x1-x0+1,h=y1-y0+1; std::vector<unsigned char> o;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){ int k=y*I.w+x; float a=I.a[k]; V c=a>0?grade(I.c[k]*(1/a)):V(0); o.insert(o.end(),{byte(c.x),byte(c.y),byte(c.z),byte(a)}); }
  FILE*p=fopen((f+".pam").c_str(),"wb"); if(!p){perror(f.c_str());exit(1);} fprintf(p,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",w,h); fwrite(o.data(),1,o.size(),p); fclose(p); }
void one(const std::string&f,Item&it,float yaw=0,float roll=0){ const int S=1080; it.at({0,0,0},yaw,roll); Frame fr=it.frame(); float D=fr.r*(fr.near?5.5f:6); V c=fr.c; Cam cam{{c.x,c.y,c.z+D},fr.r/D,D-fr.r*2,D+fr.r*2,fr.near,false}; save(f,half(layer({&it},cam,S*2,S*2,OUTLINE_PX*2))); }
void place(const std::string&f,Set s,View v,Mood m={}){ if(!m.sky) m.sky=duskSky; std::vector<unsigned char> o; renderFrame(s,v,m,1080,1920,2,o); FILE*p=fopen((f+".pam").c_str(),"wb"); if(!p){perror(f.c_str());exit(1);} fprintf(p,"P7\nWIDTH 1080\nHEIGHT 1920\nDEPTH 3\nMAXVAL 255\nTUPLTYPE RGB\nENDHDR\n"); fwrite(o.data(),1,o.size(),p); fclose(p); }
void caveman_episode(const std::string&d){      // everything made for the caveman film
  Caveman man(1); man.face=motion::forPhone(happy()); one(d+"characters/caveman",man); Caveman ch(4); ch.chief=ch.beard=true; ch.hair=hex(0x6b6470); ch.fur=hex(0xc2452f); ch.skin=hex(0xc88458); ch.face=motion::forPhone(angry()); one(d+"characters/caveman_chief",ch); Mammoth mam; one(d+"characters/mammoth",mam,-.45f);
  Logs th(throneLogs()); one(d+"objects/logs",th,.35f); Flame fl(1.3f); one(d+"objects/flame",fl); Puffs pf=smoke(1,7,2,.4f); one(d+"objects/puffs",pf); Steam st(1); one(d+"objects/steam",st); HotdogFork cold; one(d+"objects/hotdog_fork_cold",cold); HotdogFork hot; hot.cooked=1; one(d+"objects/hotdog_fork",hot);
  BoneCrown bc; one(d+"objects/bone_crown",bc); Rock ro({1,.95f,.95f},1); one(d+"objects/rock",ro); Hut hu; one(d+"objects/hut",hu,.2f); Bolt bo; one(d+"objects/lightning",bo); Blast bl(1); one(d+"objects/blast",bl); Club cl; one(d+"objects/club",cl,0,.3f); Leaf le; one(d+"objects/leaf",le); CaveMouth cm; one(d+"objects/cave_mouth",cm);
  { Set s; s.add(TallyWall()).at(0); place(d+"objects/tally_wall",s,{{.1f,0,8.6f},{.1f,0,0},.27f}); } { Set s; s.add(Cave()).at(0); Mood m; m.tint={.74f,.64f,.74f}; m.fire={-2.2f,1.5f,.6f}; m.fireR=4.2f; m.h0=9;m.h1=40; place(d+"backgrounds/cave",s,{{0,2.7f,6},{0,2.2f,0},.4f},m); }
  { Set s; s.add(Ground()).at(0); place(d+"backgrounds/ground",s,{{0,2.5f,9},{0,2,0}}); } { Set s; auto&w=s.add(Flood()); w.t=1; w.at(0); place(d+"backgrounds/flood",s,{{0,2.5f,8},{0,1.6f,0}}); } { Set s; Mood m; m.sky=stormSky; place(d+"backgrounds/storm_sky",s,{{0,1.6f,10},{.1f,2.5f,0},.3f},m); } }
int main(int,char**av){ std::string d=std::string(av[1])+"/";
  Boy boy; one(d+"characters/bandana_boy",boy); Cow cow; one(d+"characters/flying_cow",cow,.35f);
  Barn barn; one(d+"objects/barn",barn,-.42f); Tornado tor; one(d+"objects/tornado",tor); Dust dust; one(d+"objects/dust_cloud",dust); StormCloud sc; one(d+"objects/storm_cloud",sc);
  HayBale hay; one(d+"objects/hay_bale",hay,.7f,.2f); Plank pl; one(d+"objects/plank",pl,.3f,-.2f); RoofSheet rs; one(d+"objects/roof_sheet",rs,.5f,.25f); Tree tr; one(d+"objects/tree",tr);
  PopcornBucket pb; one(d+"objects/popcorn_bucket",pb); PopcornPiece pp; one(d+"objects/popcorn_piece",pp); Fence fe; one(d+"objects/fence",fe);
  caveman_episode(d);
  Hills hi; one(d+"backgrounds/hills",hi);
  WheatField wf; wf.at({0,-2.7f,0}); Cam cam{{.045f,.19f,5.5f},.2493f,22,110,false,true}; Backdrop g{nullptr,&wf,-2.7f},s{duskSky,nullptr,0}; save(d+"backgrounds/wheat_field",half(layer({&wf},cam,2160,3840,0,&g)));
  cam.o.y=1000; cam.tanf=.2493f; Img sk(1080,1920); par(1920,[&](int j){for(int i=0;i<1080;i++){ V v=norm({(i+.5f-540)/960*.2493f,-(j+.5f-960)/960*.2493f,-1}); sk.c[j*1080+i]=duskSky(v); sk.a[j*1080+i]=1; }}); save(d+"backgrounds/dusk_sky",sk); (void)s; return 0; }
