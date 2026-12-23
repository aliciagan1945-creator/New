// "TITLE" - scenes timed to the voiceover (timing.hpp). Started from the skill's film_template.cpp.
// film still <seconds> <out.ppm> [size 1 or 2]        film range <first frame> <end frame> [height, 960]  -> raw pictures on stdout
#include "timing.hpp"
#include "../../cpp/library/core/film.hpp"
#include "../../cpp/library/core/camera.hpp"
#include "../../cpp/library/characters/bandana_boy/motion.hpp"
#include "../../cpp/library/characters/caveman.hpp"
#include "../../cpp/library/characters/mammoth.hpp"
#include "../../cpp/library/objects/logs.hpp"
#include "../../cpp/library/objects/flame.hpp"
#include "../../cpp/library/objects/puffs.hpp"
#include "../../cpp/library/objects/hotdog_fork.hpp"
#include "../../cpp/library/objects/bone_crown.hpp"
#include "../../cpp/library/objects/rock.hpp"
#include "../../cpp/library/objects/hut.hpp"
#include "../../cpp/library/objects/lightning.hpp"
#include "../../cpp/library/objects/blast.hpp"
#include "../../cpp/library/objects/wind.hpp"
#include "../../cpp/library/objects/club.hpp"
#include "../../cpp/library/objects/leaf.hpp"
#include "../../cpp/library/objects/steam.hpp"
#include "../../cpp/library/objects/tally_wall.hpp"
#include "../../cpp/library/objects/cave_mouth.hpp"
#include "../../cpp/library/backgrounds/cave.hpp"
#include "../../cpp/library/backgrounds/ground.hpp"
#include "../../cpp/library/backgrounds/flood.hpp"
#include "../../cpp/library/backgrounds/storm_sky.hpp"
#include "../../cpp/library/backgrounds/dusk_sky.hpp"
using namespace motion; const float PI=3.14159f;
const bandana_boy::HandKind HANG=bandana_boy::HANG,GRIP=bandana_boy::GRIP;
const int SCENES=sizeof(FIRST)/sizeof(int),WORDS=sizeof(WORD)/sizeof(float);
const V HOLD{.42f,-1.13f,.40f};      // the usual way to hold the hot dog: low, so his face stays free
Set S; View cam; Mood M; int N; float t,T,D,k;                        // scene number, seconds in the scene, seconds in the film, scene length, 0 to 1
float cue(int w){ return WORD[FIRST[N-1]+w]-CUT[N-1]; }               // when word w of this scene is spoken (0 = first word)
float ease(float a,float b){ return ss(a,b,t); }
void shot(V e0,V l0,V e1,V l1,float q,float f=.25f){ cam.eye=mix(e0,e1,q); cam.look=mix(l0,l1,q); cam.tanf=f; }
// camera share of the way, 0 to 1: arrives on a word (seconds in the scene), was already moving at the cut, and keeps drifting to the end of the scene
float glide(float arrive,float begin_=-.25f,float drift=.14f){ return camera::glide(t,D,begin_,arrive,drift); }
bool steady=false;      // true: no shake, used to measure the camera path
void shake(float amp,float at,float len_){ if(steady) return;  float a=t<at?0:amp*expf(-(t-at)/len_); int f=(int)(T*30); V o{(hash(f,1)-.5f)*a,(hash(f,2)-.5f)*a,0}; cam.eye=cam.eye+o; cam.look=cam.look+o*1.4f; cam.roll+=(hash(f,3)-.5f)*a*.12f; }
// ---- places
void inCave(float light=1,float open=1){ auto&c=S.add(Cave()); c.open=open; c.at(0); M.sky=duskSky; float fl=1+.07f*sinf(T*13)+.05f*sinf(T*21+1); M.tint=mix(V(.34f,.32f,.50f),V(.74f,.64f,.74f),light); M.fire={-2.2f,1.5f,.6f}; M.fireR=4.2f*light*fl; M.fireCol=V(1.f,.55f,.22f); M.h0=9;M.h1=40;M.haze=hex(0xc98a6a);M.hmax=.35f; }
void outside(bool burning=false){ S.add(Ground()).at(0); M.sky=duskSky; if(burning){ M.sky=[](V d){ V c=duskSky(d); return mix(c*V(1.f,.80f,.70f),hex(0xe8743a),.34f*(1-ss(0,.45f,d.y))); }; M.tint={1.f,.88f,.80f}; M.haze=hex(0xe89a6a); } }
void storm(float slope=.07f){ auto&g=S.add(Ground()); g.a=hex(0x7f8a58);g.b=hex(0x616b4c);g.tufts=false;g.slope=slope;g.at(0); M.sky=stormSky; M.tint={.80f,.82f,1.02f}; M.haze=hex(0x6a6a8c); }
// ---- things
Flame&fire(V p,float s,int seed=0,float w=1){ auto&f=S.add(Flame(T,seed,w)); f.at(p,0,0,max(.01f,s)); return f; }
Puffs&smokeAt(V p,int n,float up,float size,int seed=0,V c=hex(0x8b8494)){ auto&s=S.add(smoke(T,n,up,size,seed)); s.col=s.col2=c; s.at(p); return s; }
void hut(V p,float yaw,float burn,int seed){ auto&h=S.add(Hut()); h.burnt=burn*.6f; h.at(p,yaw); if(burn>0){ fire(p+V(-.5f,1.7f,.9f),1.5f*burn,seed); fire(p+V(.5f,2.4f,.5f),1.7f*burn,seed+1); } }
// ---- people
Boy&boy(V p,float yaw,Expression e,float idle=1){ auto&b=S.add(Boy()); b.standing(); b.at(p+V(0,.012f*idle*sinf(T*2.6f),0),yaw); b.face=forPhone(e); for(auto&y:b.face.eye) y.shut=blink(T,4); return b; }
void look(Expression&e,float x,float y){ for(auto&q:e.eye){ q.gx=clampf(q.gx+x,-.082f,.082f); q.gy=clampf(q.gy+y,-.07f,.06f); } }
void emote(Boy&b,Expression a,Expression z,float at){ b.face=change(forPhone(a),forPhone(z),t-at); b.stretch=headStretch(t-at); for(auto&y:b.face.eye) y.shut=blink(T,4); }
HotdogFork&fork_(Boy&b,int h,float cooked,float roll=.12f,float pitch=0){ b.hand[h]=GRIP; auto&f=S.add(HotdogFork()); f.cooked=cooked; f.at(b.world(b.gripPoint(h)),b.yaw,roll+b.roll,1,pitch); return f; }
Caveman&man(int seed,V p,float yaw,Expression e){ auto&c=S.add(Caveman(seed)); c.at(p,yaw); c.face=forPhone(e); for(auto&y:c.face.eye) y.shut=blink(T,seed+11); return c; }
Caveman&chief(V p,float yaw,Expression e){ auto&c=man(4,p,yaw,e); c.chief=c.beard=true; c.hair=hex(0x6b6470); c.fur=hex(0xc2452f); c.skin=hex(0xc88458); c.scale=1.18f; return c; }
V torch(Caveman&c,int h,V dir,float flame,int seed=0){ V a=c.world(c.palm(h)); dir=norm(dir); V e=a+dir*.95f; S.add(Logs({{a-dir*.25f,e,.055f}})).at(0); if(flame>.02f) fire(e-V(0,.10f,0),.62f*flame,seed); return e; }
void aim(Caveman&c,int h,V world_){ c.reach(h,c.local(world_)); }
// ---- the first picture. Use it in the last scene too, so the film loops
const V E1{0,2.30f,4.3f},L1{.06f,2.14f,0};
void openingPose(){ auto&b=boy({0,2,0},0,neutral(),0); b.reach(1,HOLD); fork_(b,1,1,.16f); }

// one case for each scene. t = seconds in the scene, D = its length, cue(w) = when word w of the scene is spoken
void scene(){ switch(N){
case 1: outside(); openingPose(); shot(E1,L1,{0,2.5f,7.2f},{0,1.8f,0},glide(D)); break;
// example: he hears word 2, his face changes, the camera arrives on that word
default:{ outside(); auto&b=boy({0,2,0},0,neutral()); int w=FIRST[N-1]+2<WORDS?2:0; emote(b,neutral(),happy(),cue(w)); b.reach(1,HOLD); fork_(b,1,1,.16f); shot({.6f,2.3f,7.5f},{0,1.9f,0},{-.2f,2.3f,5.2f},{.05f,2.05f,0},glide(cue(w)+.2f)); }
} }
void begin(int frame){ T=frame/30.f; N=1; while(N<SCENES&&T>=CUT[N]-.001f) N++; t=T-CUT[N-1]; D=CUT[N]-CUT[N-1]; k=clampf(t/D); S=Set(); M=Mood(); cam=View(); scene(); }
void picture(int frame,int W,int H,int ss_,std::vector<unsigned char>&o){ begin(frame); renderFrame(S,cam,M,W,H,ss_,o,frame); }
int main(int n,char**a){ if(n<4){ fprintf(stderr,"film still <seconds> <out.ppm> [1|2]   or   film range <first> <end>\n"); return 1; } std::vector<unsigned char> o; std::string m=a[1];
  if(m=="still"){ for(int i=2;i+1<n;i+=2){ picture((int)roundf(atof(a[i])*30),540,960,1,o); FILE*f=fopen(a[i+1],"wb"); if(!f) return 1; fprintf(f,"P6\n540 960\n255\n"); fwrite(o.data(),1,o.size(),f); fclose(f); } return 0; }
  if(m=="scan"){ std::vector<unsigned char> o; for(int f=atoi(a[2]);f<atoi(a[3]);f+=atoi(a[4])){ picture(f,90,160,1,o); fwrite(o.data(),1,90*160*3,stdout); } return 0; }      // film scan <first> <end> <step>: tiny pictures, to look for blank moments
  if(m=="camera"){ steady=true; for(int f=atoi(a[2]);f<atoi(a[3]);f++){ begin(f); printf("%d %d %f %f %f %f %f %f %f\n",f,N,cam.eye.x,cam.eye.y,cam.eye.z,cam.look.x,cam.look.y,cam.look.z,cam.tanf); } return 0; }      // film camera <first> <end>: the camera path as numbers
  int H=n>4?atoi(a[4]):960; for(int f=atoi(a[2]);f<atoi(a[3]);f++){ picture(f,H*9/16,H,2,o); fwrite(o.data(),1,o.size(),stdout); }  return 0; }
