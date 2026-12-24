// The real dragon the lizard turns into: swept horns, spiked back, gold belly plates, S-shaped neck, bladed tail.
// Same joints as the Komodo dragon, so every lizard pose, face and flight move works on it. Snout at -x, about 4.6 units long, feet at y=0.
#pragma once
#include "komodo_dragon.hpp"
#include "../core/solids.hpp"
namespace dragon{
using komodo::EYE;using komodo::ER;using komodo::GAPE;using komodo::JAW;
static const float K=1.32f;static const V3 KH(-.66f,.645f,0),DH(-1.10f,1.86f,0);
inline V3 hd(V3 v){return DH+(v-KH)*K;} // lizard head space to dragon head space
struct Spine{std::vector<V3> p;std::vector<float> r;std::vector<std::string> b;};
inline Spine spine(){return {{{-1.02f,1.84f,0},{-.98f,1.62f,0},{-.86f,1.40f,0},{-.66f,1.20f,0},{-.42f,1.06f,0},{-.12f,.99f,0},{.22f,.95f,0},{.56f,.92f,0},{.86f,.86f,0},{1.22f,.72f,0},{1.62f,.52f,0},{2.02f,.36f,0},{2.42f,.26f,0},{2.84f,.20f,0}},{.155f,.150f,.155f,.185f,.245f,.325f,.300f,.270f,.215f,.165f,.125f,.088f,.058f,.030f},{"head","neck2","neck2","neck1","neck1","chest","spine","hip","tail1","tail1","tail2","tail3","tail4","tail5"}};}
struct Near{float s,up,r,e=0;};                       // place along the back, how far to the top (-1 belly .. 1 back), radius
inline Near near(V3 x,const Spine&S){float best=1e9f;Near o{0,0,1};float a=0;for(size_t i=0;i+1<S.p.size();i++){V3 d=S.p[i+1]-S.p[i];float L=len(d),h=clampf(dot(x-S.p[i],d)/(L*L));V3 q=x-(S.p[i]+d*h);float r=mixf(S.r[i],S.r[i+1],h),e=len(q)-r;if(e<best){best=e;V3 T=d/L,U=norm(V3(0,1,0)-T*T.y);o={a+L*h,dot(norm(q),U),r,e};}a+=L;}return o;}
inline void horn(Mesh&m,V3 a,V3 b,V3 c,float r,V3 c0,V3 c1){std::vector<V3> p;for(int i=0;i<=34;i++){float t=i/34.f;p.push_back(mix(mix(a,b,t),mix(b,c,t),t));}solid::hose(m,p,[=](float t){return r*std::pow(1-t*.985f,.72f)*(1+.055f*std::sin(t*72)*(1-t));},[=](float t,V3){return mix(c0,c1,sstep(.0f,.85f,t))*(.80f+.20f*std::sin(t*72));},.32f,16,V3(.1f,.2f,1));}
inline Rig build(float cell=.0115f,float soot=0){ Rig g;auto P=[&](const char*n,const char*q,V3 h){g.bone(n,q,h);};
  P("hip","",{.62f,.92f,0});P("spine","hip",{.28f,.95f,0});P("chest","spine",{-.06f,.98f,0});P("neck1","chest",{-.40f,1.05f,0});P("neck2","neck1",{-.80f,1.33f,0});P("head","neck2",DH);P("jaw","head",hd(JAW));P("tongue1","jaw",hd({-.80f,.545f,0}));P("tongue2","tongue1",hd({-.96f,.475f,0}));
  g.bones2("eye","head",hd(EYE),false);g.bones2("lidU","head",hd(EYE),false);g.bones2("lidD","head",hd(EYE),false);g.bones2("brow","head",hd({-.80f,.768f,.083f}),false);
  P("tail1","hip",{.86f,.86f,0});P("tail2","tail1",{1.42f,.62f,0});P("tail3","tail2",{1.82f,.44f,0});P("tail4","tail3",{2.22f,.31f,0});P("tail5","tail4",{2.60f,.23f,0});
  g.bones2("arm","chest",{-.14f,.90f,.22f},false);g.bones2("elbow","arm",{.00f,.50f,.46f});g.bones2("hand","elbow",{-.12f,.08f,.42f});g.bones2("leg","hip",{.62f,.88f,.20f},false);g.bones2("knee","leg",{.45f,.54f,.47f});g.bones2("foot","knee",{.70f,.09f,.44f});
  {Rig k;(void)k;static const std::vector<std::pair<const char*,V3>> R={{"hip",{.50f,.44f,0}},{"spine",{.24f,.46f,0}},{"chest",{-.06f,.47f,0}},{"neck1",{-.32f,.50f,0}},{"neck2",{-.50f,.57f,0}},{"head",KH},{"jaw",JAW},{"tongue1",{-.80f,.545f,0}},{"tongue2",{-.96f,.475f,0}}};g.refH.resize(g.j.size());for(size_t i=0;i<g.j.size();i++){g.refH[i]=g.j[i].h;for(auto&q:R)if(g.j[i].n==q.first)g.refH[i]=q.second;}g.refK=K;}
  // trunk, neck and tail
  Spine S=spine();for(size_t i=0;i+1<S.p.size();i++)g.cone(i==0?"neck2":S.b[i+(i>=5?1:0)],S.p[i],S.p[i+1],S.r[i],S.r[i+1],.10f,0,V3(1,1.02f,i<4?.92f:1.02f));
  g.pair("chest",{-.10f,.92f,.17f},{-.02f,.86f,.20f},.19f,.17f,.10f);g.pair("chest",{.02f,1.12f,.13f},{-.12f,1.10f,.13f},.10f,.09f,.08f); // shoulders and wing roots
  // legs
  for(int s=1;s>=-1;s-=2){std::string X=s>0?"L":"R";auto z=[&](V3 a){return V3(a.x,a.y,a.z*s);};
    g.cone("arm"+X,z({-.13f,.88f,.21f}),z({.00f,.50f,.46f}),.155f,.088f,.07f);g.cone("elbow"+X,z({.00f,.50f,.46f}),z({-.10f,.13f,.42f}),.105f,.058f,.05f);g.cone("hand"+X,z({-.11f,.085f,.42f}),z({-.18f,.055f,.42f}),.068f,.058f,.04f);
    g.cone("leg"+X,z({.62f,.86f,.18f}),z({.45f,.54f,.47f}),.225f,.120f,.07f);g.cone("knee"+X,z({.45f,.54f,.47f}),z({.66f,.26f,.45f}),.130f,.072f,.06f);g.cone("knee"+X,z({.66f,.26f,.45f}),z({.69f,.12f,.44f}),.072f,.062f,.04f);g.cone("foot"+X,z({.69f,.085f,.44f}),z({.56f,.055f,.45f}),.075f,.062f,.04f);
    for(int f=0;f<2;f++){Mesh c;V3 b=f?V3(.58f,.055f,.45f):V3(-.16f,.055f,.42f);std::string B=(f?"foot":"hand")+X;for(int i=0;i<4;i++){float a=(i-1.5f)*.46f,L=.20f*(1-.07f*std::fabs(i-1.5f));V3 d(-std::cos(a),0,std::sin(a)),m=b+d*(L*.55f)+V3(0,.028f,0),e=b+d*L+V3(0,-.018f,0);g.cone(B,z(b),z(m),.040f,.034f,.02f);g.cone(B,z(m),z(e),.034f,.027f,.015f);horn(c,z(e),z(e+d*.075f+V3(0,.035f,0)),z(e+d*.125f+V3(0,-.045f,0)),.027f,hex(0x4a3b30),hex(0x14100e));}g.rigid(B,c);}
    Mesh el;horn(el,z({.06f,.52f,.49f}),z({.15f,.56f,.54f}),z({.22f,.66f,.56f}),.036f,hex(0x3a2c26),hex(0xe8d6ae));g.rigid("elbow"+X,el);}
  // head, in lizard head space
  auto hc=[&](const char*b,V3 a,V3 c,float r,float q,float k,int t=0,V3 s=V3(1)){g.cone(b,hd(a),hd(c),r*K,q*K,k*K,t,s);};auto h2=[&](const char*b,V3 a,V3 c,float r,float q,float k,int t=0){g.pair(b,hd(a),hd(c),r*K,q*K,k*K,t);};auto J=[&](float x,float y,float z){return JAW+rotZ(V3(x,y,z),GAPE);};
  hc("head",{-.62f,.665f,0},{-.80f,.690f,0},.122f,.104f,.05f);hc("head",{-.82f,.665f,0},{-1.06f,.628f,0},.090f,.062f,.05f,0,V3(1,.90f,1.05f));hc("head",{-1.05f,.632f,0},{-1.105f,.615f,0},.060f,.048f,.03f,0,V3(1,.9f,1.2f));h2("head",{-1.09f,.655f,.034f},{-1.06f,.672f,.034f},.024f,.022f,.025f);
  h2("head",{-.66f,.63f,.080f},{-.82f,.625f,.062f},.072f,.048f,.04f);h2("head",{-.86f,.715f,.052f},{-1.02f,.675f,.034f},.018f,.012f,.03f);
  h2("brow",{-.70f,.785f,.098f},{-.80f,.775f,.092f},.026f,.026f,.02f,3);h2("brow",{-.80f,.775f,.092f},{-.905f,.735f,.070f},.026f,.013f,.02f,3);
  hc("jaw",J(.04f,-.03f,0),J(-.20f,-.042f,0),.090f,.068f,.03f,2,V3(1,.66f,1.08f));hc("jaw",J(-.20f,-.042f,0),J(-.365f,-.03f,0),.066f,.050f,.03f,2,V3(1,.66f,1.12f));
  auto toJ=[=](V3 v){return rotZ(KH+(v-DH)/K-JAW,-GAPE);};auto lz=[=](V3 v){return KH+(v-DH)/K;};
  g.soft=.045f;
  auto scale=[=](V3 p,float head,float&crack,float&id,float&keel){V3 w(vnoise(p*5.f),vnoise(p*5.f+V3(5)),vnoise(p*5.f+V3(9)));V3 q=p*mixf(17,27,head)+w*.5f;q.x*=.72f;Wor o=worley(q,.62f);crack=sstep(0,.36f,o.f2-o.f1);id=h01(o.id);keel=clampf(1-o.f1*1.5f);};
  g.disp=[=](V3 p,int t)->float{ V3 v=lz(p);bool inHead=len(p-DH)<.95f&&v.x<-.60f&&v.y>.30f;float head=inHead?sstep(-.60f,-.70f,v.x):0;float cr,id,ke;scale(p,head,cr,id,ke);float h=.0165f*cr*mixf(1,.42f,head)*(.5f+.6f*id)*(.55f+.75f*ke);
    if(t==0&&head<.5f&&std::fabs(p.z)<.36f){Near n=near(p,S);float b=sstep(-.42f,-.60f,n.up)*sstep(.045f,.015f,n.e);if(b>0){float f=n.s*mixf(13.f,11.f,sstep(.4f,1.6f,n.s)),x=f-std::floor(f);float pl=std::pow(sstep(0,.10f,x),.8f)*(1-.55f*x);h=mixf(h,.030f*pl*std::min(1.f,n.r/.12f),b);}}
    if(t==2){V3 j=toJ(p);if(j.y>-.03f&&std::fabs(j.z)<.052f)h=-.008f;}else if(head>.5f&&v.y<.62f&&std::fabs(v.z)<.045f&&v.x<-.72f)h=-.005f;
    if(head>.5f)h-=.016f*sstep(.019f,.007f,len(V3(v.x+1.128f,v.y-.655f,std::fabs(v.z)-.036f)));return h;};
  g.colour=[=](V3 p,V3 n,int t,V3&c,float&r){ V3 v=lz(p);bool inHead=len(p-DH)<.95f&&v.x<-.60f&&v.y>.30f;float head=inHead?sstep(-.60f,-.70f,v.x):0;float cr,id,ke;scale(p,head,cr,id,ke);
    V3 base=mix(hex(0x0f4a46),hex(0x2f8a6c),clampf(.45f+.7f*fbm(p*2.4f,4)));Near q=near(p,S);bool trunk=std::fabs(p.z)<.38f;float top=trunk?sstep(.35f,.95f,q.up):0;base=mix(base,hex(0x0a2a30),.75f*top);base=mix(base,hex(0xf08a34),id>.935f?.80f:0);
    float leg=(!trunk||p.y<.5f)&&t==0&&!inHead?1.f:0.f;base=mix(base,hex(0x0a2a30),leg*sstep(.42f,.10f,p.y)*(p.x<.95f)*.8f);
    c=base;float shine=.34f;if(t==0&&trunk&&head<.5f){float b=sstep(-.40f,-.58f,q.up)*sstep(.045f,.015f,q.e);if(b>0){float f=q.s*mixf(13.f,11.f,sstep(.4f,1.6f,q.s)),x=f-std::floor(f);V3 pl=mix(hex(0xe9a63c),hex(0xf9dc92),x);pl=pl*mixf(.22f,1,sstep(0,.12f,x));pl=mix(pl,hex(0xe0581e),.55f*sstep(1.0f,.1f,q.s));c=mix(c,pl,b);cr=mixf(cr,1,b);shine=mixf(shine,.42f,b);}}
    if(head>0){float az=std::fabs(v.z);float low=t==2?1:sstep(.618f,.592f,v.y);c=mix(c,mix(hex(0xe9a63c),hex(0xf5cf80),id),low*head);float e=len(V3(v.x-EYE.x,(v.y-EYE.y)*1.1f,az-EYE.z));c=mix(c,hex(0x071a1c),sstep(.100f,.056f,e)*.9f);c=mix(c,hex(0xe8622a),.60f*sstep(.13f,.09f,e)*sstep(.085f,.105f,e)*(1-low));}
    if(t==3)c=mix(hex(0x0c2c2e),hex(0x1f5a50),id);
    c=c*(.26f+.74f*cr)*(.80f+.40f*id);r=shine+.25f*(1-cr);
    V3 pink=mix(hex(0x6a1a22),hex(0xb84848),clampf(.5f+.6f*fbm(v*24.f,3)));if(t==2){V3 j=toJ(p),m=rotZ(n,-GAPE);if(m.y>.5f&&std::fabs(j.z)<.046f&&j.x<.05f&&j.x>-.345f){c=pink;r=.25f;}}else if(head>.5f&&v.x<-.70f&&v.x>-1.07f&&n.y<-.5f&&std::fabs(v.z)<.050f&&v.y<.635f){c=pink*.8f;r=.25f;}
    if(head>.5f&&len(V3(v.x+1.128f,v.y-.655f,std::fabs(v.z)-.036f))<.013f)c=hex(0x080505);
    if(soot>0){float s=soot*clampf(.62f+.22f*head+1.1f*fbm(p*2.2f+V3(3),4)+.2f*id);s=clampf(s);c=mix(c,hex(0x0f0d0c)*(.6f+.8f*cr),s);r=mixf(r,.9f,s);}};
  g.sculpt(cell);
  V3 hb=mix(hex(0x33241e),hex(0x100d0c),soot),ht=mix(hex(0xf0dcae),hex(0x4a4038),soot*.8f),sp0=mix(hex(0x0c2c30),hex(0x100d0c),soot),sp1=mix(hex(0xf0702a),hex(0x5a3626),soot*.8f);
  auto z=[](V3 a,int s){return V3(a.x,a.y,a.z*s);};
  {Mesh h;for(int s=1;s>=-1;s-=2){horn(h,hd(z({-.68f,.755f,.075f},s)),hd(z({-.44f,1.00f,.150f},s)),hd(z({-.16f,.93f,.215f},s)),.046f*K,hb,ht);horn(h,hd(z({-.62f,.700f,.110f},s)),hd(z({-.48f,.80f,.200f},s)),hd(z({-.33f,.76f,.240f},s)),.027f*K,hb,ht);horn(h,hd(z({-.62f,.625f,.125f},s)),hd(z({-.52f,.65f,.200f},s)),hd(z({-.41f,.59f,.225f},s)),.023f*K,hb,ht);horn(h,hd(z({-.66f,.560f,.115f},s)),hd(z({-.58f,.55f,.165f},s)),hd(z({-.50f,.49f,.175f},s)),.018f*K,hb,ht);
     spike(h,hd(z({-.93f,.722f,.040f},s)),z({.35f,1,.15f},s),.035f*K,.010f*K,hb,ht);spike(h,hd(z({-.88f,.742f,.046f},s)),z({.45f,1,.2f},s),.045f*K,.012f*K,hb,ht);}
   horn(h,hd({-1.045f,.685f,0}),hd({-1.075f,.745f,0}),hd({-1.03f,.80f,0}),.020f*K,hb,ht);g.rigid("head",h);Mesh c;V3 a=J(-.35f,-.055f,0);horn(c,hd(a),hd(a+V3(-.005f,-.035f,0)),hd(a+V3(.045f,-.075f,0)),.016f*K,hb,ht);for(int s=1;s>=-1;s-=2)for(int i=0;i<3;i++){V3 q=J(-.02f-.08f*i,-.055f,.070f-.004f*i);spike(c,hd(z(q,s)),z({.7f,-.55f,.75f},s),(.055f-.008f*i)*K,.012f*K,hb,ht);}g.rigid("jaw",c);}
  // blades along the back and tail
  {float a=0,next=.10f;int n=0;for(size_t i=0;i+1<S.p.size();i++){V3 d=S.p[i+1]-S.p[i];float L=len(d);V3 T=d/L,U=norm(V3(0,1,0)-T*T.y);while(next<a+L){float h=(next-a)/L,r=mixf(S.r[i],S.r[i+1],h);float big=.125f+.11f*std::exp(-std::pow((next-1.05f)/.55f,2.f))+.03f*std::exp(-std::pow((next-2.3f)/.7f,2.f));big*=sstep(4.35f,3.6f,next)*.75f+.25f;if(n%2)big*=.72f;V3 o=S.p[i]+d*h+U*(r*.93f);Mesh m;solid::sheet(m,14,16,[&](float u,float v){float th=u*2*3.14159265f,w=1-v;V3 e=o+T*(std::cos(th)*big*.42f*std::pow(w,.8f)+big*.62f*v*v)+V3(0,0,1)*(std::sin(th)*big*.13f*std::pow(w,.8f))+U*(big*v);return e;},[&](float,float v,V3){return mix(sp0,sp1,sstep(.10f,.95f,v));},.38f);for(size_t k=0;k<m.n.size();k++){V3 e=m.p[k]-(o+U*(big*.3f));if(dot(m.n[k],V3(0,e.y*.2f,e.z*6))<0)m.n[k]=-m.n[k];}size_t b=i+(i>=5?1:0);g.rigid(i==0?"neck2":S.b[b],m);next+=big*.74f;n++;}a+=L;}}
  // blade on the tail tip
  {Mesh m;V3 e(2.80f,.205f,0);for(int s=1;s>=-1;s-=2){solid::sheet(m,20,10,[&](float u,float v){float w=.20f*std::pow(std::sin(3.14159f*std::pow(u,.62f)),.9f)*(1-.25f*u);return e+V3(.52f*u-.10f*v*std::sin(3.14f*u),.040f*(1-v)*std::sin(3.14f*std::min(1.f,u*1.1f)),s*w*v);},[&](float u,float v,V3){return mix(sp0,sp1,clampf(v*.8f+u*.4f));},.35f);solid::sheet(m,20,10,[&](float u,float v){float w=.20f*std::pow(std::sin(3.14159f*std::pow(u,.62f)),.9f)*(1-.25f*u);return e+V3(.52f*u-.10f*v*std::sin(3.14f*u),-.040f*(1-v)*std::sin(3.14f*std::min(1.f,u*1.1f)),s*w*v);},[&](float u,float v,V3){return mix(sp0,sp1,clampf(v*.8f+u*.4f));},.35f);}g.rigid("tail5",m);}
  // teeth: long fangs in front
  {Mesh up,lo;Rng q(5);for(int s=-1;s<=1;s+=2)for(int i=0;i<12;i++){float x=-1.090f+i*.031f,w=i==0?.026f:mixf(.046f,.084f,std::pow(i/11.f,.7f));float L=(i==1||i==4)?.070f:q.r(.028f,.044f);spike(up,hd({x,.592f,s*w}),{.18f,-1,0},L*K,(L>.05f?.0125f:.009f)*K,hex(0xf1e6cd),hex(0xffffff),.18f,V3(.012f,0,0));V3 j=J(-.360f+i*.029f,-.008f,s*(w-.004f)),d=rotZ(V3(.12f,1,0),GAPE);float M=i==2?.058f:q.r(.022f,.034f);spike(lo,hd(j),d,M*K,(M>.05f?.0115f:.008f)*K,hex(0xf1e6cd),hex(0xffffff),.18f);}g.rigid("head",up);g.rigid("jaw",lo);}
  {Skin t;Mesh&m=t.m;auto rib=[&](float s0,float s1,float side){const int N=26,A=10;uint32_t b=m.p.size();for(int i=0;i<=N;i++)for(int a=0;a<A;a++){float u=mixf(s0,s1,i/float(N)),th=a*6.28318f/A,w=side==0?.022f:.0085f*(1-.8f*sstep(.8f,1,u)),h=side==0?.008f:.005f;V3 c=mix(V3(-.76f,.565f,0),V3(-1.12f,.40f,0),u);c.z=side*.030f*sstep(.62f,1,u);V3 n(0,std::sin(th),std::cos(th));m.v(hd(c+V3(0,n.y*h,n.z*w)),n,mix(hex(0xd9546b),hex(0x7a1f3c),u),.25f);float k=sstep(.35f,.65f,u);t.bi.push_back({g.id("tongue1"),g.id("tongue2"),0});t.bw.push_back({1-k,k,0});}for(int i=0;i<N;i++)for(int a=0;a<A;a++){uint32_t p=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}};rib(0,.68f,0);rib(.62f,1,1);rib(.62f,1,-1);t.kind=1;g.parts.push_back(t);}
  for(int s=1;s>=-1;s-=2){std::string X=s>0?"L":"R";V3 e=hd(z(EYE,s));g.rigid("eye"+X,eyeball(e,ER*K,norm(V3(-.45f,.05f,1.f*s)),hex(0xffd84a),hex(0xe8501a),.46f,true));V3 lc=mix(hex(0x123c3a),hex(0x100e0d),soot*.8f);g.rigid("lidU"+X,lid(e,ER*K*1.10f,true,lc,s));g.rigid("lidD"+X,lid(e,ER*K*1.10f,false,lc,s));}
  return g; }
}
