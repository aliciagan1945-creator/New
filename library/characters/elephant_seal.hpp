// Southern elephant seal bull: huge soft body, hanging nose. Head at -x, about 5 units long, lies along x at y=0 (swimming pose).
#pragma once
#include "../core/sculpt.hpp"
namespace seal{
inline Rig build(float cell=.019f){Rig g;g.bone("mid","",{0,0,0});g.bone("chest","mid",{-.7f,.02f,0});g.bone("neck","chest",{-1.35f,.08f,0});g.bone("head","neck",{-1.85f,.14f,0});g.bone("hip","mid",{.9f,0,0});g.bone("tail","hip",{1.7f,0,0});g.bones2("arm","chest",{-.85f,-.30f,.45f},false);g.bones2("fin","tail",{2.1f,0,.06f},false);g.bones2("eye","head",{-2.06f,.27f,.20f},false);g.bones2("lid","head",{-2.06f,.27f,.20f},false);
  g.cone("chest",{-1.0f,.02f,0},{-.3f,0,0},.62f,.74f,.3f,0,V3(1,.95f,1));g.cone("mid",{-.3f,0,0},{.6f,-.02f,0},.74f,.60f,.3f,0,V3(1,.95f,1));g.cone("hip",{.6f,-.02f,0},{1.5f,0,0},.58f,.28f,.3f);g.cone("tail",{1.5f,0,0},{2.05f,0,0},.27f,.11f,.15f);g.cone("neck",{-1.05f,.05f,0},{-1.75f,.12f,0},.58f,.36f,.3f);
  g.cone("head",{-1.80f,.14f,0},{-2.05f,.14f,0},.33f,.25f,.12f);g.cone("head",{-2.05f,.20f,0},{-2.32f,.16f,0},.19f,.17f,.10f,1);g.cone("head",{-2.32f,.17f,0},{-2.46f,-.04f,0},.165f,.115f,.09f,1);g.cone("head",{-2.00f,-.02f,0},{-2.24f,-.06f,0},.17f,.12f,.08f);
  for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";auto z=[&](V3 a){return V3(a.x,a.y,a.z*s);};g.cone("arm"+S,z({-.88f,-.34f,.44f}),z({-.50f,-.66f,.72f}),.17f,.12f,.12f,0,V3(1,.8f,.8f));g.cone("arm"+S,z({-.50f,-.66f,.72f}),z({-.16f,-.90f,.84f}),.12f,.05f,.06f,2,V3(1.15f,.9f,.6f));
    for(int k=0;k<4;k++)g.cone("fin"+S,z({2.02f,0,.06f}),z({2.62f-.06f*std::fabs(k-1.5f),-.26f+.17f*k,.16f}),.075f,.028f,.05f,2,V3(1,1,.6f));}g.soft=.13f;
  g.disp=[](V3 p,int){float w=sstep(-.9f,-1.5f,p.x)*sstep(-2.0f,-1.7f,p.x);return .014f*w*std::sin(p.x*38+3*fbm(p*2.f,2))+.010f*fbm(p*7.f,4);};
  g.colour=[](V3 p,V3 n,int t,V3&c,float&r){float k=.5f+.5f*fbm(p*2.6f,5);c=mix(hex(0x4a3e36),hex(0x8a7464),k);c=mix(c,hex(0xb39c84),sstep(0,-.7f,n.y)*.6f);Wor w=worley(p*6.f,.9f);if(h01(w.id)>.90f)c=mix(c,hex(0xc4a890),.5f*sstep(.4f,.1f,w.f1));c=c*(1-.35f*sstep(.03f,.0f,std::fabs(std::sin(p.x*5+p.y*9+2*fbm(p*2.f,2))))*(p.x<-1&&p.x>-1.8f));if(t==1)c=mix(c,hex(0x5a463c),.4f);if(t==2)c=c*.75f;r=.42f;};
  g.sculpt(cell);for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";V3 e(-2.06f,.27f,.185f*s);g.rigid("eye"+S,eyeball(e,.062f,norm(V3(-.6f,.1f,.9f*s)),hex(0x1c120c),hex(0x0a0605),.5f,false));g.rigid("lid"+S,lid(e,.071f,true,hex(0x55463c),s));
    Mesh w;Rng q(9+s);for(int i=0;i<14;i++)spike(w,V3(-2.24f+.05f*(i%4),-.02f+.035f*(i/4),s*(.12f+.01f*(i%4))),V3(-.45f,-.45f+.1f*(i%3),s*.8f),q.r(.12f,.22f),.0030f,hex(0x8a7c6c),hex(0xc0b4a4),.5f,V3(0,-.06f,0));g.rigid("head",w);}
  {Mesh w;spike(w,{-2.44f,-.03f,.05f},{-1,-.3f,.2f},.03f,.030f,hex(0x120c0a),hex(0x120c0a));spike(w,{-2.44f,-.03f,-.05f},{-1,-.3f,-.2f},.03f,.030f,hex(0x120c0a),hex(0x120c0a));g.rigid("head",w);}return g;}
inline void lids(Pose&p,float o){for(int s=1;s>=-1;s-=2)p.turnOf(s>0?"lidL":"lidR").x=-s*(o*1.3f);}
}
