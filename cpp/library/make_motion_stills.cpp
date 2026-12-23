// Still pictures of the motion rules, plus a check of the timing. ./make_motion_stills <folder>
#include "core/render.hpp"
#include "characters/bandana_boy/motion.hpp"
int main(int,char**av){ using namespace motion; std::string d=std::string(av[1])+"/"; const int W=520,H=600; Boy b; b.standing(); Cam cam{{0,.20f,5.5f},.86f/5.5f,3.6f,7.4f,true,false};
  auto draw=[&](const std::string&f){ savePng(d+f+".png",half(layer({&b},cam,W*2,H*2,3.0f*2))); };
  Reaction r{.5f,1,forPhone(neutral()),forPhone(scared())};
  // ---- timing check at 30 fps
  int eyes=-1,head=-1,n=0; float last=0,lo=9,hi=0,top=0; State z=react(r,0); for(int f=0;f<60;f++){ State s=react(r,f/FPS); if(eyes<0&&fabsf(s.face.eye[0].gx-z.face.eye[0].gx)>.004f) eyes=f; if(head<0&&fabsf(s.yaw)>.01f) head=f; top=max(top,s.yaw); }
  bool was=false; for(int f=0;f<30*120;f++){ bool now=blink(f/FPS)>.99f; if(now&&!was){ float t=f/FPS; lo=min(lo,t-last);hi=max(hi,t-last);last=t;n++; } was=now; }
  printf("sound at frame 15, eyes move at %d, head moves at %d, head turns %.2f past %.2f\n%d blinks in 120 s, gaps %.2f to %.2f s\n",eyes,head,top,r.turn,n,lo,hi);
  const int F[8]={14,18,20,25,29,34,37,55}; for(int i=0;i<8;i++){ State s=react(r,F[i]/FPS); s.blink=0; apply(b,s); draw("react"+std::to_string(i)); }
  float g=blinkGap(0,1); State q=react(r,0); const int B[8]={-4,-2,-1,0,2,3,4,6}; for(int i=0;i<8;i++){ q.blink=blink(g+B[i]/FPS); apply(b,q); draw("blink"+std::to_string(i)); }
  int i=0; for(auto&e:sheetExpressions()){ b.headTurn(0,0,0); b.stretch=1; b.face=e; draw("normal"+std::to_string(i)); b.face=forPhone(e); draw("phone"+std::to_string(i++)); } return 0; }
