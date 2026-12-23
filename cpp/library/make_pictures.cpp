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
void save(const std::string&f,const Img&I){      // premultiplied in, trimmed to the drawing
  int x0=I.w,x1=-1,y0=I.h,y1=-1; for(int y=0;y<I.h;y++)for(int x=0;x<I.w;x++) if(I.a[y*I.w+x]>.01f){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);}
  x0=max(0,x0-12);y0=max(0,y0-12);x1=min(I.w-1,x1+12);y1=min(I.h-1,y1+12); int w=x1-x0+1,h=y1-y0+1; std::vector<unsigned char> o;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){ int k=y*I.w+x; float a=I.a[k]; V c=a>0?grade(I.c[k]*(1/a)):V(0); o.insert(o.end(),{byte(c.x),byte(c.y),byte(c.z),byte(a)}); }
  FILE*p=fopen((f+".pam").c_str(),"wb"); if(!p){perror(f.c_str());exit(1);} fprintf(p,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",w,h); fwrite(o.data(),1,o.size(),p); fclose(p); }
void one(const std::string&f,Item&it,float yaw=0,float roll=0){ const int S=1080; it.at({0,0,0},yaw,roll); Frame fr=it.frame(); float D=fr.r*(fr.near?5.5f:6); V c=fr.c; Cam cam{{c.x,c.y,c.z+D},fr.r/D,D-fr.r*2,D+fr.r*2,fr.near,false}; save(f,half(layer({&it},cam,S*2,S*2,OUTLINE_PX*2))); }
int main(int,char**av){ std::string d=std::string(av[1])+"/";
  Boy boy; one(d+"characters/bandana_boy",boy); Cow cow; one(d+"characters/flying_cow",cow,.35f);
  Barn barn; one(d+"objects/barn",barn,-.42f); Tornado tor; one(d+"objects/tornado",tor); Dust dust; one(d+"objects/dust_cloud",dust); StormCloud sc; one(d+"objects/storm_cloud",sc);
  HayBale hay; one(d+"objects/hay_bale",hay,.7f,.2f); Plank pl; one(d+"objects/plank",pl,.3f,-.2f); RoofSheet rs; one(d+"objects/roof_sheet",rs,.5f,.25f); Tree tr; one(d+"objects/tree",tr);
  PopcornBucket pb; one(d+"objects/popcorn_bucket",pb); PopcornPiece pp; one(d+"objects/popcorn_piece",pp); Fence fe; one(d+"objects/fence",fe);
  Hills hi; one(d+"backgrounds/hills",hi);
  WheatField wf; wf.at({0,-2.7f,0}); Cam cam{{.045f,.19f,5.5f},.2493f,22,110,false,true}; Backdrop g{nullptr,&wf,-2.7f},s{duskSky,nullptr,0}; save(d+"backgrounds/wheat_field",half(layer({&wf},cam,2160,3840,0,&g)));
  cam.o.y=1000; cam.tanf=.2493f; Img sk(1080,1920); par(1920,[&](int j){for(int i=0;i<1080;i++){ V v=norm({(i+.5f-540)/960*.2493f,-(j+.5f-960)/960*.2493f,-1}); sk.c[j*1080+i]=duskSky(v); sk.a[j*1080+i]=1; }}); save(d+"backgrounds/dusk_sky",sk); (void)s; return 0; }
