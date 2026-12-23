// Draws the pieces of the channel banner with the cartoon library: the bandana boy with his hot dog, and hot dogs standing, falling and lying.
#include "../cpp/library/core/render.hpp"
#include "../cpp/library/characters/bandana_boy/motion.hpp"
#include "../cpp/library/objects/hotdog_fork.hpp"
void save(const std::string&f,const Img&I){ std::vector<unsigned char> o; for(int k=0;k<I.w*I.h;k++){ float a=I.a[k]; V c=a>0?grade(I.c[k]*(1/a)):V(0); o.insert(o.end(),{byte(c.x),byte(c.y),byte(c.z),byte(a)}); } FILE*p=fopen((f+".pam").c_str(),"wb"); if(!p){perror(f.c_str());exit(1);} fprintf(p,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",I.w,I.h); fwrite(o.data(),1,o.size(),p); fclose(p); }
int main(int,char**av){ std::string d=std::string(av[1])+"/";
  { Boy b; b.standing(); b.at({0,0,0},0); Expression e=happy(); e.eye[0].gx=.050f; e.eye[1].gx=.060f; e.eye[0].gy=.034f; e.eye[1].gy=-.030f; e.eye[1].lid=.42f; e.brow[0].yo+=.012f; e.brow[0].yi+=.012f; e.brow[1].yi-=.022f; e.brow[1].yo-=.014f; b.face=motion::forPhone(e,1.25f); b.headTurn(.10f,-.07f,0);
    b.hand[1]=bandana_boy::GRIP; b.reach(1,{.66f,-.60f,.36f}); HotdogFork f; f.cooked=1; f.at(b.world(b.gripPoint(1)),0,.30f); Cam c{{.10f,-.12f,9},1.35f/9,5,13,true,false}; save(d+"boy",half(layer({&b,&f},c,2700,2700,17))); }
  { Boy b; b.standing(); b.at({0,0,0},0); Expression e=happy(); e.eye[0].gx=.050f; e.eye[1].gx=.060f; e.eye[0].gy=.034f; e.eye[1].gy=-.030f; e.eye[1].lid=.42f; e.brow[0].yo+=.012f; e.brow[0].yi+=.012f; e.brow[1].yi-=.022f; e.brow[1].yo-=.014f; b.face=motion::forPhone(e,1.25f); b.headTurn(.06f,-.07f,0); b.headOnly=true;       // profile picture: face and hot dog only
    HotdogFork f; f.cooked=1; f.stick=false; f.at({-.055f,-.885f,.55f},0,.06f); Cam c{{-.045f,.335f,9},.715f/9,5,13,true,false}; save(d+"face",half(layer({&b,&f},c,2400,2400,24))); }
  auto dog=[&](const std::string&n,float yaw,float roll){ HotdogFork f; f.cooked=1; f.stick=false; f.at({0,0,0},yaw,roll); V c=f.world({0,.80f,0}); f.at(c*-1,yaw,roll); Cam k{{0,0,5},.45f/5,3,7,true,false}; save(d+n,half(layer({&f},k,1000,1000,15))); };
  for(int i=0;i<9;i++) dog("up"+std::to_string(i),-1.0f+i*.25f,-1.5708f);          // standing, turning
  for(int i=0;i<7;i++) dog("fall"+std::to_string(i),.25f,-1.5708f+(i+1)*.205f); }    // falling to the right, the last one is lying down
