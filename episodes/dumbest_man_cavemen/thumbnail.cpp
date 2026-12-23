// Draws the pieces of this episode's thumbnail: the boy biting his fork, the shocked chief, the mammoth and a flame. Run: thumbnail <folder>
#include "../../cpp/library/core/render.hpp"
#include "../../cpp/library/characters/bandana_boy/motion.hpp"
#include "../../cpp/library/characters/caveman.hpp"
#include "../../cpp/library/characters/mammoth.hpp"
#include "../../cpp/library/objects/hotdog_fork.hpp"
#include "../../cpp/library/objects/flame.hpp"
void save(const std::string&f,const Img&I){ std::vector<unsigned char> o; for(int k=0;k<I.w*I.h;k++){ float a=I.a[k]; V c=a>0?grade(I.c[k]*(1/a)):V(0); o.insert(o.end(),{byte(c.x),byte(c.y),byte(c.z),byte(a)}); } FILE*p=fopen((f+".pam").c_str(),"wb"); if(!p){perror(f.c_str());exit(1);} fprintf(p,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",I.w,I.h); fwrite(o.data(),1,o.size(),p); fclose(p); }
int main(int,char**av){ std::string d=std::string(av[1])+"/";
  { Boy b; b.standing(); b.at({0,0,0},0); b.face=motion::forPhone(happy(),1.3f); b.face.mouth=mouthBite(); b.soot=1; b.headTurn(.06f,.03f,-.05f); b.reach(1,{.40f,-.60f,.52f}); b.hand[1]=bandana_boy::GRIP; V g=b.gripPoint(1),dir=norm(V(0,.125f,.26f)-g); HotdogFork f; f.dog=false; f.at(b.world(g),0,asinf(dir.x),1,atan2f(dir.z,dir.y));
    HotdogFork h; h.stick=false; h.cooked=1; V c{-.25f,-.42f,.76f}; float r=.14f; h.at(c-V(sinf(r),cosf(r),0)*.80f,0,r); b.hand[0]=bandana_boy::PINCH; b.reach(0,b.local(c+V(-.10f,-.20f,.06f)));
    Cam k{{.05f,-.05f,9},1.12f/9,5,13,true,false}; save(d+"boy",half(layer({&b,&f,&h},k,2400,2400,22))); }
  { Caveman c(4); c.at({0,0,0},-.18f); c.chief=c.beard=true; c.hair=hex(0x6b6470); c.fur=hex(0xc2452f); c.skin=hex(0xc88458); c.face=motion::forPhone(scared(),1.3f); for(int h=0;h<2;h++) c.reach(h,{(h?1:-1)*.56f,.10f,.42f}); Cam k{{0,-.45f,9},1.75f/9,5,13,true,false}; save(d+"chief",half(layer({&c},k,2600,2600,19))); }
  { Mammoth m; m.lid=.02f; m.lookx=.5f; m.looky=-.7f; m.trunk=.1f; m.at({0,0,0},-.30f); Cam k{{0,2.3f,14},3.0f/14,6,20,true,false}; save(d+"mammoth",half(layer({&m},k,2600,2600,20))); }
  { Flame f(1.3f); Cam k{{0,.5f,5},.7f/5,3,7,true,false}; save(d+"flame",half(layer({&f},k,1000,1000,16))); } }
