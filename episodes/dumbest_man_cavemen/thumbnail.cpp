// Draws the picture behind the thumbnail's title: the bandana boy standing calm in front of a night of chaos. Run: thumbnail <out.ppm> [height, 1920] [quality 1 or 2]
#define main film_main
#include "film.cpp"
#undef main
V nightSky(V d){ float t=clampf(d.y/.75f); V c=mix(hex(0xff8a3c),hex(0x8a2f6a),ss(-.02f,.09f,d.y)); c=mix(c,hex(0x1d2566),ss(.05f,.22f,d.y)); c=mix(c,hex(0x0a1038),ss(.30f,.85f,d.y)); (void)t; float gx=d.x/-d.z*26,gy=d.y/-d.z*26; int ix=floorf(gx),iy=floorf(gy); float r=hypotf(gx-ix-.2f-.6f*hash(ix,iy,1),gy-iy-.2f-.6f*hash(ix,iy,2)),s=.035f+.07f*hash(ix,iy,3); if(d.z<0&&hash(ix,iy,4)>.45f) c=mix(c,V(1,.98f,.9f),(1-ss(s*.6f,s,r))*ss(.12f,.25f,d.y)); return c; }
void flyingTorch(V tail,V dir,float s,int seed){ dir=norm(dir); S.add(Logs({{tail,tail+dir*.75f*s,.065f*s}})).at(0); auto&f=S.add(Flame(1.3f+seed,seed,.8f)); f.at(tail+dir*.62f*s,0,atan2f(dir.x,dir.y),.95f*s); }
int main(int n,char**a){ int H=n>2?atoi(a[2]):1920,Q=n>3?atoi(a[3]):2; T=1.3f; t=1; D=2; N=1; S=Set(); M=Mood(); cam=View();
  auto&g=S.add(Ground()); g.a=hex(0xb0703c);g.b=hex(0x8f5530); g.at(0); M.sky=nightSky; M.tint={.98f,.92f,1.02f}; M.haze=hex(0xa8445a); M.h0=14;M.h1=60;M.hmax=.5f; M.fire={2.2f,2.2f,-1.2f}; M.fireR=3.6f; M.key=norm(V(-.35f,.55f,.80f)); M.glow=.16f;
  // the boy: calm, waist up, hot dog in hand
  { auto&b=boy({0,2,0},0,neutral(),0); for(auto&y:b.face.eye) y.shut=0; b.hand[0]=HANG; b.reach(1,{.60f,-.52f,.40f}); fork_(b,1,1,.10f); }
  // the mammoth rears up on the left with cavemen hanging on
  { auto&m=S.add(Mammoth()); m.lid=.02f; m.lookx=.3f; m.looky=-.3f; m.trunk=.85f; m.runs=true; m.ph=.9f; m.happy=0; m.at({-2.15f,1.55f,-10.2f},-.34f,.16f,1.02f,-.26f);
    const V P[4]={{-.75f,5.25f,.1f},{-2.0f,3.3f,.6f},{-1.55f,4.1f,-.6f},{-1.2f,4.9f,-1.3f}}; for(int i=0;i<4;i++){ auto&c=S.add(Caveman(i+1)); c.at(m.world(P[i]),-.2f+.3f*(i%3-1),.35f*(i%2?1:-1),.62f); c.face=forPhone(scared()); c.run(i*1.7f); } }
  // the log throne blows up on the right
  { V c{2.0f,3.75f,-8.8f}; S.add(Blast(1,15)).at(c,0,.2f,3.6f); Logs L; for(int i=0;i<15;i++){ float an=6.2832f*(i+.6f*hash(i,1))/15,r=1.7f+1.9f*hash(i,2); V p=c+V(cosf(an)*r,sinf(an)*r*1.1f+.3f,.6f+1.6f*hash(i,3)); if(p.x<c.x-1.1f) continue; float ro=an+1.2f*(hash(i,4)-.5f); V d=V(cosf(ro),sinf(ro),.5f*(hash(i,5)-.5f))*(.32f+.30f*hash(i,6)); L.v.push_back({p-d,p+d,.13f+.07f*hash(i,7)}); } S.add(L).at(0); auto&s=S.add(burst(.42f,20,4.6f,.62f,8)); s.col=hex(0x6a4a5e);s.col2=hex(0x503448); lumpy(s,.14f); s.at(c+V(.2f,.2f,-2.6f)); }
  hut({-4.6f,0,-13},.2f,1,2); hut({.2f,0,-14.5f},-.1f,1,5); hut({5.6f,0,-14},-.2f,1,7); for(int i=0;i<3;i++) smokeAt({-4.6f+i*4.9f,3.8f,-14},7,4.5f,.9f,i,hex(0x4a3a58));
  for(int i=0;i<2;i++){ const V p[3]={{-2.05f,1.95f,-5.6f},{2.2f,1.95f,-6.0f},{-1.05f,1.95f,-7.4f}}; auto&c=man(i+1,p[i],i?-.5f:.5f,scared()); for(auto&y:c.face.eye) y.shut=0; c.run(i*2.1f+.6f); }
  flyingTorch({-.22f,4.05f,-4},{.35f,1,0},.70f,2); flyingTorch({1.62f,3.75f,-3},{-.35f,1,0},.75f,5);
  fire({-1.25f,0,-.9f},1.2f,3); fire({1.35f,0,-.9f},1.3f,4); fire({-2.2f,0,-2.0f},1.8f,6); fire({2.6f,0,-1.6f},1.6f,8);
  shot({0,2.25f,6.6f},{0,3.02f,0},{0,2.25f,6.6f},{0,3.02f,0},0,.335f);
  std::vector<unsigned char> o; int W=H*9/16; renderFrame(S,cam,M,W,H,Q,o,1); FILE*f=fopen(a[1],"wb"); if(!f) return 1; fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(o.data(),1,o.size(),f); fclose(f); }
