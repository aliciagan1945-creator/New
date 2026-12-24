// Quetzalcoatlus: giraffe-tall flying reptile. Beak at -x, stands about 5 units tall on folded wings and back legs; open wings span about 10.
#pragma once
#include "dragon_wings.hpp"
namespace quetz{
inline Rig build(float cell=.022f){Rig g;g.bone("body","",{.15f,2.05f,0});g.bone("neck1","body",{-.45f,2.45f,0});g.bone("neck2","neck1",{-.72f,3.10f,0});g.bone("neck3","neck2",{-.86f,3.85f,0});g.bone("head","neck3",{-.95f,4.50f,0});g.bone("jaw","head",{-1.12f,4.44f,0});g.bones2("eye","head",{-1.10f,4.62f,.125f},false);g.bones2("lid","head",{-1.10f,4.62f,.125f},false);
  g.bones2("leg","body",{.55f,1.90f,.16f},false);g.bones2("knee","leg",{.42f,1.08f,.26f});g.bones2("foot","knee",{.62f,.08f,.28f});
  g.cone("body",{-.25f,2.30f,0},{.62f,1.95f,0},.33f,.19f,.12f);g.cone("neck1",{-.35f,2.38f,0},{-.72f,3.10f,0},.20f,.145f,.14f);g.cone("neck2",{-.72f,3.10f,0},{-.86f,3.85f,0},.145f,.125f,.08f);g.cone("neck3",{-.86f,3.85f,0},{-.95f,4.50f,0},.125f,.135f,.08f);
  g.cone("head",{-.95f,4.56f,0},{-1.20f,4.55f,0},.165f,.125f,.08f);g.cone("head",{-1.15f,4.56f,0},{-2.55f,4.30f,0},.115f,.018f,.05f,1,V3(1,1,.8f));g.cone("head",{-.92f,4.70f,0},{-.62f,4.98f,0},.10f,.03f,.08f,2,V3(1,1,.5f));g.cone("jaw",{-1.10f,4.42f,0},{-2.45f,4.14f,0},.085f,.014f,.03f,1,V3(1,1,.8f));
  g.pair("leg",{.52f,1.88f,.12f},{.42f,1.08f,.26f},.17f,.085f,.10f);g.pair("knee",{.42f,1.08f,.26f},{.62f,.10f,.28f},.08f,.045f,.05f);g.pair("foot",{.62f,.07f,.28f},{.30f,.04f,.30f},.05f,.035f,.03f);g.soft=.08f;
  g.disp=[](V3 p,int t){return t==1?.002f*fbm(p*12.f,2):.012f*fbm(V3(p.x*22,p.y*7,p.z*22),3);};
  g.colour=[](V3 p,V3,int t,V3&c,float&r){float n=.5f+.5f*fbm(p*5.f,4);c=mix(hex(0x6b5238),hex(0xa98455),n);c=mix(c,hex(0xe6d4ae),sstep(.30f,.0f,p.y-1.95f+.3f*p.x)*(p.y>1.2f&&p.x>-.4f)*.7f);if(p.y>2.6f&&p.x<-.4f)c=mix(c,hex(0xe9d9b8),sstep(.02f,-.08f,p.x+.60f+.20f*(p.y-2.6f)+.03f*n));r=.8f;if(t==1){c=mix(hex(0xe8b24a),hex(0xb0672c),clampf((-p.x-1.2f)/1.3f+.3f*(n-.5f)));r=.35f;}if(t==2){c=mix(hex(0xc8352a),hex(0xef6a35),n);r=.5f;}if(p.y<1.1f){c=hex(0x4a3c2e);}};
  g.sculpt(cell);for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";V3 e(-1.10f,4.62f,.115f*s);g.rigid("eye"+S,eyeball(e,.055f,norm(V3(-.5f,0,1.f*s)),hex(0xffd75a),hex(0xe07a20),.24f,false));g.rigid("lid"+S,lid(e,.062f,true,hex(0x7a5c3c),s));}return g;}
inline void lids(Pose&p,float open){for(int s=1;s>=-1;s-=2)p.turnOf(s>0?"lidL":"lidR").x=-s*(open*1.2f);}
static const wings::Look LOOK{hex(0x6b5238),hex(0xb98a5a),hex(0xe2b98a),1.f,false};
}
