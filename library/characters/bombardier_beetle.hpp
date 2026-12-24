// Bombardier beetle: rust-red head and legs, ridged blue-black wing cases. Head at -x, about 1 unit long, feet at y=0. Sprays from the +x end.
#pragma once
#include "../core/sculpt.hpp"
namespace beetle{
static const V3 NOZZLE(.60f,.20f,0);
inline Rig build(float cell=.0075f){Rig g;g.bone("body","",{0,.26f,0});g.bone("chest","body",{-.16f,.26f,0});g.bone("head","chest",{-.34f,.27f,0});g.bone("rear","body",{.30f,.24f,0});
  for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";auto z=[&](V3 a){return V3(a.x,a.y,a.z*s);};g.bone("eye"+S,"head",z({-.46f,.325f,.075f}));g.bone("brow"+S,"head",z({-.46f,.40f,.075f}));g.bone("ant"+S,"head",z({-.50f,.30f,.045f}));
    for(int i=0;i<3;i++){std::string n=std::to_string(i)+S;float x=-.24f+.20f*i,f=x+(i-1)*.20f;g.bone("leg"+n,"body",z({x,.22f,.12f}));g.bone("shin"+n,"leg"+n,z({f*.6f+x*.4f,.30f,.30f}));g.cone("leg"+n,z({x,.22f,.12f}),z({f*.6f+x*.4f,.30f,.30f}),.032f,.024f,.02f,1);g.cone("shin"+n,z({f*.6f+x*.4f,.30f,.30f}),z({f,.02f,.42f}),.022f,.012f,.01f,1);g.cone("shin"+n,z({f,.018f,.42f}),z({f-.06f,.012f,.46f}),.013f,.009f,.01f,1);}}
  g.cone("rear",{.14f,.27f,0},{.40f,.245f,0},.195f,.165f,.05f,0,V3(1,.82f,1.05f));g.cone("rear",{.44f,.21f,0},{.57f,.20f,0},.10f,.045f,.05f,2);g.cone("chest",{-.10f,.26f,0},{-.22f,.265f,0},.115f,.125f,.03f,1,V3(1,.85f,1));g.cone("head",{-.34f,.27f,0},{-.45f,.265f,0},.105f,.095f,.02f,1);g.cone("head",{-.52f,.235f,.035f},{-.59f,.22f,.012f},.020f,.007f,.01f,3);g.cone("head",{-.52f,.235f,-.035f},{-.59f,.22f,-.012f},.020f,.007f,.01f,3);
  g.pair("brow",{-.43f,.402f,.072f},{-.51f,.385f,.055f},.013f,.010f,.005f,3);g.soft=.012f;
  g.disp=[](V3 p,int t){if(t==0){float a=std::atan2(p.z,p.y-.20f);float seam=std::exp(-std::pow(p.z/.006f,2.f))*(p.y>.27f);return .006f*std::fabs(std::sin(a*9))-.012f*seam;}return .0025f*fbm(p*40.f,2);};
  g.colour=[](V3 p,V3,int t,V3&c,float&r){float n=.5f+.5f*fbm(p*9.f,3);if(t==0){c=mix(hex(0x0f2338),hex(0x24506e),n);r=.22f;}else if(t==2){c=hex(0x3a2418);r=.4f;}else if(t==3){c=hex(0x3a1409);r=.3f;}else{c=mix(hex(0xa63c12),hex(0xe0702a),n);r=.28f;}};
  g.sculpt(cell);for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";V3 e(-.46f,.325f,.075f*s);g.rigid("eye"+S,eyeball(e,.055f,norm(V3(-.7f,.1f,.9f*s)),hex(0x2a1a12),hex(0x120a08),.42f,false));Mesh a;V3 q=V3(-.50f,.31f,.045f*s);for(int i=0;i<9;i++){V3 d=norm(V3(-.8f+.06f*i,.62f-.11f*i,s*(.5f+.05f*i)));spike(a,q,d,.055f,.011f,hex(0xb84a18),hex(0xb84a18),.35f);q=q+d*.043f;}g.rigid("ant"+S,a);}
  return g;}
// angry 0..1; t moves the feelers
inline void face(Pose&p,float angry,float t,V3 look){for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";p.shift("brow"+S)=V3(0,-.030f*angry,0);p.turnOf("brow"+S).z=.35f*angry;p.turnOf("ant"+S).z=.15f*std::sin(t*5+s);p.turnOf("ant"+S).y=.12f*std::sin(t*3.7f+s*2);}p.solve();for(int s=1;s>=-1;s-=2){int i=p.r->id(s>0?"eyeL":"eyeR");V3 rest=p.R*norm(V3(-.7f,.1f,.9f*s)),b=norm(look-p.P[i]);float c=clampf(dot(rest,b),-1,1),a=std::acos(c);if(a>.55f)b=rest*std::cos(.55f)+norm(b-rest*c)*std::sin(.55f);p.G[i]=turn(rest,b)*p.G[i];}}
inline void walk(Pose&p,float t){for(int s=1;s>=-1;s-=2)for(int i=0;i<3;i++){float ph=t*14+((i+(s>0))%2)*3.14159f;std::string n="leg"+std::to_string(i)+(s>0?"L":"R");p.turnOf(n).y=.28f*std::sin(ph)*s;p.turnOf(n).x=-s*.22f*std::max(0.f,std::cos(ph));}}
}
