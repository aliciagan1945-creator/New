// Saharan silver ant: long legs, body under a coat of bright silver hairs. Head at -x, about 1 unit long, feet at y=0.
#pragma once
#include "../core/sculpt.hpp"
namespace ant{
inline Rig build(float cell=.0068f){Rig g;g.bone("body","",{0,.36f,0});g.bone("head","body",{-.20f,.38f,0});g.bone("rear","body",{.16f,.38f,0});
  for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";auto z=[&](V3 a){return V3(a.x,a.y,a.z*s);};
    for(int i=0;i<3;i++){std::string n=std::to_string(i)+S;float x=-.09f+.08f*i,f=-.40f+.42f*i;V3 k(x+(f-x)*.45f,.60f,.24f),m(f*.95f,.10f,.44f),q(f*1.08f,.012f,.54f);g.bone("leg"+n,"body",z({x,.34f,.05f}));g.bone("shin"+n,"leg"+n,z(k));g.cone("leg"+n,z({x,.34f,.05f}),z(k),.0145f,.011f,.02f,1);g.cone("shin"+n,z(k),z(m),.0105f,.007f,.006f,1);g.cone("shin"+n,z(m),z(q),.0085f,.006f,.004f,1);}
    std::string A="ant"+S;g.bone(A,"head",z({-.34f,.42f,.05f}));g.cone(A,z({-.34f,.42f,.05f}),z({-.47f,.60f,.13f}),.0095f,.008f,.006f,1);g.cone(A,z({-.47f,.60f,.13f}),z({-.68f,.50f,.18f}),.0085f,.006f,.004f,1);}
  g.cone("head",{-.24f,.40f,0},{-.35f,.37f,0},.092f,.075f,.02f,0,V3(1,.92f,1));g.cone("body",{-.10f,.38f,0},{.08f,.35f,0},.072f,.050f,.03f,0);g.cone("body",{.11f,.36f,0},{.13f,.40f,0},.026f,.030f,.01f,0);g.cone("rear",{.20f,.39f,0},{.38f,.37f,0},.105f,.060f,.03f,0,V3(1,.95f,1));
  g.pair("head",{-.40f,.345f,.035f},{-.475f,.325f,.012f},.018f,.006f,.008f,2);g.soft=.010f;
  g.disp=[](V3 p,int t){return t==0?.0022f*fbm(p*50.f,2):.0008f*fbm(p*60.f,2);};
  g.colour=[](V3 p,V3 n,int t,V3&c,float&r){if(t==0){float h=.5f+.5f*fbm(V3(p.x*18,p.y*70,p.z*70),3);c=mix(hex(0x8d9298),hex(0xf4f7fa),h);c=mix(c,hex(0x3a2c24),sstep(-.2f,-.8f,n.y)*.8f);r=.16f;}else{c=mix(hex(0x3a261c),hex(0x7a5238),.5f+.5f*fbm(p*20.f,2));r=.35f;}};
  g.sculpt(cell);
  // silver hairs
  {Mesh h;h.mat=M_LEAF;Skin k;Rng q(4);auto&b=g.parts[0];size_t n=b.m.p.size();for(int i=0;i<26000;i++){size_t v=q.u()%n;if(std::fabs(b.m.r[v]-.16f)>1e-3f)continue;V3 P=b.m.p[v],nn=b.m.n[v];if(nn.y<-.35f)continue;V3 d=norm(V3(1,-.1f,0)-nn*dot(V3(1,-.1f,0),nn)*.9f+V3(0,q.r(-.15f,.15f),q.r(-.15f,.15f)));V3 s=norm(cross(d,nn));float L=q.r(.028f,.050f),w=.0021f;uint32_t o=h.p.size();float c=q.r(.75f,1.3f);for(int j=0;j<=2;j++)for(int e=-1;e<=1;e+=2){float u=j/2.f;h.v(P+d*(L*u)+s*(w*e*(1-.8f*u))+nn*(.001f+.012f*u*(1.3f-u)),norm(nn+d*.3f),hex(0xe9eef4)*c,.12f);k.bi.push_back(b.bi[v]);k.bw.push_back(b.bw[v]);}for(int j=0;j<2;j++){uint32_t a=o+j*2;h.t(a,a+1,a+3);h.t(a,a+3,a+2);}}k.m=h;g.parts.push_back(k);}
  for(int s=1;s>=-1;s-=2){V3 e(-.315f,.425f,.070f*s);g.rigid("head",eyeball(e,.024f,norm(V3(-.6f,.3f,.9f*s)),hex(0x1a1210),hex(0x0a0706),.5f,false));}return g;}
inline void walk(Pose&p,float t){for(int s=1;s>=-1;s-=2)for(int i=0;i<3;i++){float ph=t*18+((i+(s>0))%2)*3.14159f;std::string n="leg"+std::to_string(i)+(s>0?"L":"R");p.turnOf(n).y=.26f*std::sin(ph)*s;p.turnOf(n).x=-s*.18f*std::max(0.f,std::cos(ph));}}
}
