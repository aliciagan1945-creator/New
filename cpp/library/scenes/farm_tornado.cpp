// SCENE: the approved picture. The boy eats popcorn while a tornado takes the farm. Built only from library files.
// Run: ./farm_tornado out.ppm
#include "../core/render.hpp"
#include "../characters/bandana_boy.hpp"
#include "../characters/flying_cow.hpp"
#include "../objects/barn.hpp"
#include "../objects/tornado.hpp"
#include "../objects/dust_cloud.hpp"
#include "../objects/storm_cloud.hpp"
#include "../objects/hay_bale.hpp"
#include "../objects/plank.hpp"
#include "../objects/roof_sheet.hpp"
#include "../objects/tree.hpp"
#include "../objects/popcorn_bucket.hpp"
#include "../objects/fence.hpp"
#include "../backgrounds/hills.hpp"
#include "../backgrounds/wheat_field.hpp"
#include "../backgrounds/dusk_sky.hpp"
int main(int ac,char**av){
  const int W=1080,H=1920; const float GY=-2.7f; const V eye{.045f,.19f,5.5f}; const float ZOOM=.2493f;
  // ---- close layer:      position                        turn  tilt
  Boy boy;                  boy.at({0,0,0});
  PopcornBucket bucket;     bucket.at({.23f,-.86f,.66f});
  PopcornPiece piece;       piece.at({-.107f,-.103f,.675f});
  Fence fence;              fence.at({0,-1.0f,.62f});
  // ---- far layer
  WheatField field;         field.at({0,GY,0});
  Hills hills;              hills.at({0,GY,0});
  Barn barn;                barn.at({-4.55f,GY,-33},          -.42f);
  RoofSheet roof;           roof.at({1.05f,6.55f,-30},         .5f,  .45f);
  Tornado tornado;          tornado.at({4.35f,GY,-36});
  Dust dust;                dust.at({4.35f+Tornado::axis(.2f),GY,-35});
  StormCloud cloud;         cloud.at({-1.5f,8.55f,-37});
  Cow cow;                  cow.at({-2.25f,6.75f,-27},         .35f, .38f);
  HayBale hay;              hay.at({4.7f,1.55f,-27},           .7f,  .5f);
  Plank p1;                 p1.at({2.35f,.35f,-27},            .3f, -.7f);
  Plank p2({.55f,.09f,.05f}); p2.at({4.65f,4.2f,-28},          0,   1.0f);
  Plank p3({.50f,.08f,.05f}); p3.at({-4.25f,4.75f,-29},        0,    .75f);
  Tree t[5]; const float T[5][3]={{-9.2f,-50,1.5f},{-6.9f,-52,1.1f},{8.6f,-50,1.3f},{1.2f,-54,1.0f},{2.8f,-55,.8f}}; for(int i=0;i<5;i++) t[i].at({T[i][0],GY,T[i][1]},0,0,T[i][2]);
  Backdrop bd{duskSky,&field,GY};
  Img B=layer({&field,&hills,&barn,&roof,&tornado,&dust,&cloud,&cow,&hay,&p1,&p2,&p3,&t[0],&t[1],&t[2],&t[3],&t[4]},{eye,ZOOM,22,110,false,true},W,H,OUTLINE_PX,&bd); blur(B.c,W,H,.8f);
  Img F=half(layer({&boy,&bucket,&piece,&fence},{eye,ZOOM,3.6f,7.2f,true,false},W*2,H*2,OUTLINE_PX*2));
  std::vector<V> o(W*H); for(int k=0;k<W*H;k++) o[k]=F.c[k]+B.c[k]*(1-F.a[k]);
  std::vector<V> g=o; blur(g,W,H,22); std::vector<unsigned char> out(W*H*3);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){ int k=y*W+x; V c=grade(V(1)-(V(1)-o[k])*(V(1)-g[k]*.10f));       // soft glow, warm grade
    float u=(x+.5f)/W*2-1,v=(y+.5f)/H*2-1,r=sqrtf((u*u+v*v)*.5f); c=c*mixf(1,VIGNETTE_CORNER,ss(.35f,1.f,r)); float gr=(hash(x,y,3)-.5f)*.022f;
    out[k*3]=byte(c.x+gr); out[k*3+1]=byte(c.y+gr); out[k*3+2]=byte(c.z+gr); }
  FILE*f=fopen(ac>1?av[1]:"out.ppm","wb"); if(!f)return 1; fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(out.data(),1,out.size(),f); fclose(f); return 0; }
