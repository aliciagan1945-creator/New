// Draws the picture behind the thumbnail's title: the bandana boy calm with his cheese hot dog in front of the Moon he just broke. Run: thumbnail <out.ppm> [height, 1920] [quality 1 or 2]
#define main film_main
#include "film.cpp"
#undef main
int main(int n,char**a){ int H=n>2?atoi(a[2]):1920,Q=n>3?atoi(a[3]):2; T=1.3f; t=1; D=2; N=1; S=Set(); M=Mood(); cam=View();
  M.sky=spaceSky; M.h0=60; M.h1=300; M.hmax=.1f; M.tint={1.02f,.98f,1.f}; M.key=norm(V(-.35f,.55f,.80f)); M.glow=.18f; M.fire={0,3.4f,-3.5f}; M.fireR=3.5f; M.fireCol=V(1.5f,.75f,.25f);
  auto&g=S.add(CheeseGround()); g.clean=60; g.keepOut={{V(0,0,0),1.f}}; g.at(0);
  { auto&m=S.add(MoonBall()); m.dusty=0; m.crack=1.2f; m.gap=.62f; m.at({0,5.2f,-17},.10f,-.20f,3.7f); }
  S.add(Blast(1,15)).at({-.1f,5.4f,-21.f},0,.2f,5.6f);
  { auto&b=boy({.02f,0,0},0,happy(),0); b.face=forPhone(neutral()); b.face.mouth=mouthHappy(); for(auto&y:b.face.eye) y.shut=0; b.reach(1,{.70f,-.92f,.42f}); b.hand[1]=GRIP; gear.back().dog=-1; auto&d=S.add(HotdogFork()); d.cooked=1; d.at(b.world(b.gripPoint(1)),0,.10f); auto&cs=S.add(CheeseSlice()); cs.bend_=.07f; cs.s=.24f; cs.at(d.world({0,.94f,.12f}),0,.10f,1,.75f); b.reach(0,{-.62f,-.92f,.42f}); b.hand[0]=GRIP; auto&kn=S.add(PlasticKnife()); kn.at(b.world(b.gripPoint(0)),0,-.50f,.95f); gear.back().shock=1; }
  { auto&c=man(captain(),{0,0,0},0,ahh()); for(auto&y:c.face.eye) y.shut=0; c.run(1.2f); c.at({-1.72f,3.60f,-3.0f},-.35f,.75f,.95f); c.reach(0,{-.6f,.45f,.3f}); c.reach(1,{.6f,.45f,.3f}); }
  { auto&c=man(Astronaut(2),{0,0,0},0,ahh()); for(auto&y:c.face.eye) y.shut=0; c.run(2.6f); c.at({1.95f,4.0f,-3.6f},.35f,-.65f,.95f); c.reach(0,{-.6f,.45f,.3f}); c.reach(1,{.6f,.45f,.3f}); }
  for(int i=0;i<9;i++){ float an=i*.70f+.3f; if(sinf(an)>.35f) continue; auto&w=S.add(CheeseWedge()); w.at({3.6f*cosf(an)*(1+.2f*(i%2)),4.0f+3.2f*sinf(an),-8.f+.4f*i},i*1.3f,i*.9f,.42f+.14f*(i%3),i*.7f); }
  shot({0,2.25f,6.6f},{0,3.02f,0},{0,2.25f,6.6f},{0,3.02f,0},0,.335f); wear();
  std::vector<unsigned char> o; int W=H*9/16; renderFrame(S,cam,M,W,H,Q,o,1); FILE*f=fopen(a[1],"wb"); if(!f) return 1; fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(o.data(),1,o.size(),f); fclose(f); }
