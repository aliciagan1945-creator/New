// Draws the picture behind the thumbnail's title: the bandana boy calm in front of forty tanks and one very angry little boss. Run: thumbnail <out.ppm> [height, 1920] [quality 1 or 2]
#define main film_main
#include "film.cpp"
#undef main
V nightSky(V d){ V c=mix(hex(0xff8a3c),hex(0xb0402e),ss(-.02f,.12f,d.y)); c=mix(c,hex(0x3a2a5c),ss(.08f,.30f,d.y)); c=mix(c,hex(0x141a44),ss(.28f,.75f,d.y)); return c; }
Tank&tankAt(V p,float yaw,float sc,V col,float turret=0){ auto&k_=S.add(Tank()); k_.col=col; k_.turret=turret; k_.at(p,yaw,0,sc); return k_; }
int main(int n,char**a){ int H=n>2?atoi(a[2]):1920,Q=n>3?atoi(a[3]):2; T=1.3f; t=1; D=2; N=1; S=Set(); M=Mood(); cam=View();
  auto&g=S.add(Ground()); g.a=hex(0xa8764c);g.b=hex(0x86583c);g.tufts=false; g.at(0); M.sky=nightSky; M.tint={.98f,.93f,1.02f}; M.haze=hex(0xb05848); M.h0=16;M.h1=70;M.hmax=.5f; M.fire={2.4f,2.4f,-1.4f}; M.fireR=3.6f; M.key=norm(V(-.35f,.55f,.80f)); M.glow=.16f;
  // the boy: calm, waist up, hot dog in hand
  { auto&b=boy({.16f,0,0},0,neutral(),0); for(auto&y:b.face.eye) y.shut=0; b.reach(1,{.66f,-.68f,.36f}); dog(b,1,.10f); b.hand[0]=GRIP; b.reach(0,{-.50f,-.62f,.55f}); auto&p=S.add(Plate()); p.at(b.world(b.gripPoint(0))+V(-.02f,.17f,.12f),0,.06f,1,.55f); }
  // the big tank with the boss in the hatch
  { auto&k_=tankAt({-.75f,0,-8.6f},.06f,2.05f,hex(0x8a92a0),-.14f); auto&h=fuehrer({0,0,0},0,scream()); h.skin=hex(0xe8604a); h.hat=Soldier::CAP; for(int i=0;i<2;i++){ int s=i?1:-1; h.reach(i,{s*.66f,.42f+.10f*i,.20f}); } h.at(k_.world({0,1.64f,-.27f})+V(-.25f,1.40f,0),.08f,-.06f,1.6f); }
  for(int i=0;i<12;i++){ int r=i/4,c=i%4; float x=(c-1.5f)*4.6f; if(fabsf(x)<3) x*=1.9f; tankAt({x*(1+.12f*r),0,-11.f-4.5f*r},x>0?-.18f:.18f,1.35f,i%2?hex(0x8a8574):hex(0x757d84),x>0?.3f:-.3f); }
  for(int i=0;i<2;i++){ auto&c=man(i?officer(0):guard(),{i?3.2f:-3.6f,0,-7.6f},i?-.45f:.45f,scared()); for(auto&y:c.face.eye) y.shut=0; c.run(i*2.1f+.6f); }
  { V c{3.0f,5.2f,-12}; S.add(Blast(1,15)).at(c,0,.2f,2.6f); auto&s=S.add(burst(.42f,16,4.0f,.6f,8)); s.col=hex(0x6a4a5e);s.col2=hex(0x503448); lumpy(s,.14f); s.at(c+V(.4f,.3f,-2.6f)); }
  { V c{-3.5f,4.6f,-12}; S.add(Blast(2,15)).at(c,0,.7f,2.0f); auto&s=S.add(burst(.42f,14,3.6f,.6f,5)); s.col=hex(0x6a4a5e);s.col2=hex(0x503448); lumpy(s,.14f); s.at(c+V(-.4f,.3f,-2.6f)); }
  shot({0,2.25f,6.6f},{0,3.02f,0},{0,2.25f,6.6f},{0,3.02f,0},0,.335f);
  std::vector<unsigned char> o; int W=H*9/16; renderFrame(S,cam,M,W,H,Q,o,1); FILE*f=fopen(a[1],"wb"); if(!f) return 1; fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(o.data(),1,o.size(),f); fclose(f); }
