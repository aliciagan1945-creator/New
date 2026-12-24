// Giraffe, head at -x, about 5 units tall, feet at y=0.
#pragma once
#include "../core/sculpt.hpp"
namespace giraffe{
inline Rig build(float cell=.022f){Rig g;g.bone("body","",{.1f,2.2f,0});g.bone("neck1","body",{-.62f,2.65f,0});g.bone("neck2","neck1",{-1.0f,3.6f,0});g.bone("head","neck2",{-1.28f,4.45f,0});g.bone("jaw","head",{-1.38f,4.40f,0});g.bones2("ear","head",{-1.22f,4.62f,.11f},false);g.bones2("eye","head",{-1.42f,4.56f,.115f},false);g.bones2("lid","head",{-1.42f,4.56f,.115f},false);g.bone("tail","body",{.95f,2.2f,0});
  g.cone("body",{-.45f,2.35f,0},{.62f,2.10f,0},.46f,.36f,.2f);g.cone("neck1",{-.52f,2.5f,0},{-1.0f,3.6f,0},.34f,.19f,.2f);g.cone("neck2",{-1.0f,3.6f,0},{-1.26f,4.42f,0},.19f,.13f,.1f);g.cone("head",{-1.28f,4.50f,0},{-1.50f,4.45f,0},.155f,.125f,.06f);g.cone("head",{-1.50f,4.45f,0},{-1.82f,4.30f,0},.115f,.090f,.05f,1);g.cone("jaw",{-1.42f,4.36f,0},{-1.76f,4.22f,0},.075f,.065f,.03f,1);
  g.pair("head",{-1.24f,4.62f,.055f},{-1.20f,4.84f,.075f},.028f,.024f,.02f,3);g.pair("head",{-1.20f,4.85f,.075f},{-1.20f,4.87f,.075f},.040f,.036f,.01f,4);g.pair("ear",{-1.22f,4.60f,.12f},{-1.12f,4.66f,.34f},.045f,.012f,.03f,0,V3(1,1.3f,1));
  for(int k=0;k<2;k++){float x=k?.68f:-.50f,z=k?.20f:.20f;g.pair("body",{x,2.1f,z},{x+(k?-.02f:.0f),1.10f,z},.24f,.092f,.18f);g.pair("body",{x+(k?-.02f:0),1.10f,z},{x+(k?.06f:0),.18f,z},.088f,.058f,.05f);g.pair("body",{x+(k?.06f:0),.13f,z},{x+(k?.02f:-.05f),.05f,z},.075f,.085f,.04f,4);}
  g.cone("tail",{.92f,2.2f,0},{1.05f,1.45f,0},.045f,.022f,.05f);g.cone("tail",{1.05f,1.45f,0},{1.06f,1.15f,0},.045f,.02f,.03f,4);g.soft=.07f;
  g.disp=[](V3 p,int){return .004f*fbm(p*20.f,3);};
  g.colour=[](V3 p,V3 n,int t,V3&c,float&r){V3 q=p*4.6f+V3(fbm(p*4.f,3),fbm(p*4.f+V3(7),3),0)*.5f;Wor w=worley(q,.8f);float e=sstep(.10f,.16f,w.f2-w.f1);V3 base=hex(0xf0d8a0),sp=mix(hex(0x9a5a22),hex(0xb8722e),h01(w.id));c=mix(base,sp,e*(t==0?1:0)*sstep(.55f,1.2f,p.y)*sstep(-1.52f,-1.36f,p.x));c=mix(c,base,sstep(.1f,-.5f,n.y)*(p.y<2.4f&&p.y>1.6f)*.7f);if(t==1)c=mix(hex(0xd9b47c),hex(0x8a6a50),sstep(-1.68f,-1.82f,p.x));if(t==3)c=hex(0xc08a4a);if(t==4)c=hex(0x3a261a);r=.85f;};
  g.sculpt(cell);for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";V3 e(-1.42f,4.56f,.105f*s);g.rigid("eye"+S,eyeball(e,.055f,norm(V3(-.5f,0,1.f*s)),hex(0x3a2010),hex(0x1a0d08),.36f,false));g.rigid("lid"+S,lid(e,.063f,true,hex(0xb8823e),s));}return g;}
}
