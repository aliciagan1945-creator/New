// Draws the bandana boy in one view, with every face piece alone. All pictures share one 1500x2300 canvas, so they stack with no moving.
// ./make_character_sheet <folder> <turn in radians: 0 = front, -0.5 = three-quarter>
#include "core/render.hpp"
#include "characters/bandana_boy.hpp"
int main(int,char**av){ using namespace bandana_boy; std::string d=std::string(av[1])+"/"; const int W=1500,H=2300;
  Boy b; b.standing(); b.at({0,0,0},atof(av[2])); Cam cam{{-.02f,-.56f,5.5f},H*.5f/700/5.5f,3.6f,7.4f,true,false};          // same scale as the approved picture
  auto draw=[&](Part p,const std::string&f){ b.part=p; if(p>=EYE_L){ cam.bc={0,.37f,0}; cam.br=.40f; } else cam.br=0; savePng(d+f+".png",half(layer({&b},cam,W*2,H*2,OUTLINE_PX*2))); };
  draw(BODY,"body"); draw(HEAD,"head_empty_face"); if(getenv("CHECK")){ b.face=happy(); draw(ALL,"check_happy"); }
  const char*N[]={"eye_left","eye_right","eyebrow_left","eyebrow_right","mouth"};
  for(auto&e:sheetExpressions()){ b.face=e; for(int i=0;i<5;i++) draw(Part(EYE_L+i),std::string(e.name)+"/"+N[i]); } return 0; }
