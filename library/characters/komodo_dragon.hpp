// Komodo dragon, the hero of "What If You Actually Built A Dragon?". Snout at -x, about 3 units long, feet at y=0.
// Poseable: neck, jaw, tongue, eyes, lids, brows, tail, four legs. addWings() in dragon_wings.hpp gives him wings.
#pragma once
#include "../core/sculpt.hpp"
namespace komodo{
static const V3 EYE(-.812f,.722f,.083f);static const float ER=.047f,GAPE=.42f;static const V3 JAW(-.70f,.602f,0);
inline void p2(Rig&g,const std::string&b,V3 a,V3 c,float r,float q,float k){g.cone(b,a,c,r,q,k);g.cone(b,V3(a.x,a.y,-a.z),V3(c.x,c.y,-c.z),r,q,k);}
inline Rig build(float cell=.0085f,bool soot=false){ Rig g;g.bone("hip","",{.50f,.44f,0});g.bone("spine","hip",{.24f,.46f,0});g.bone("chest","spine",{-.06f,.47f,0});g.bone("neck1","chest",{-.32f,.50f,0});g.bone("neck2","neck1",{-.50f,.57f,0});g.bone("head","neck2",{-.66f,.645f,0});g.bone("jaw","head",JAW);
  g.bone("tongue1","jaw",{-.80f,.545f,0});g.bone("tongue2","tongue1",{-.96f,.475f,0});g.bones2("eye","head",EYE,false);g.bones2("lidU","head",EYE,false);g.bones2("lidD","head",EYE,false);g.bones2("brow","head",{-.80f,.768f,.083f},false);
  g.bone("tail1","hip",{.72f,.42f,0});const V3 T[]={{.72f,.42f,0},{1.0f,.36f,0},{1.28f,.28f,0},{1.56f,.20f,0},{1.82f,.14f,0},{2.08f,.10f,0}};for(int i=1;i<5;i++)g.bone("tail"+std::to_string(i+1),"tail"+std::to_string(i),T[i]);
  g.bones2("arm","chest",{-.10f,.42f,.14f},false);g.bones2("elbow","arm",{-.02f,.28f,.34f});g.bones2("hand","elbow",{-.10f,.06f,.36f});g.bones2("leg","hip",{.52f,.40f,.14f},false);g.bones2("knee","leg",{.40f,.30f,.37f});g.bones2("foot","knee",{.54f,.06f,.38f});
  // body
  g.cone("hip",{.62f,.43f,0},{.40f,.45f,0},.15f,.175f,.09f);g.cone("spine",{.36f,.45f,0},{.10f,.46f,0},.195f,.205f,.10f,0,V3(1,.98f,1.05f));g.cone("chest",{.04f,.46f,0},{-.18f,.47f,0},.20f,.175f,.10f);g.cone("neck1",{-.24f,.48f,0},{-.42f,.54f,0},.15f,.122f,.09f);g.cone("neck2",{-.42f,.54f,0},{-.60f,.625f,0},.122f,.112f,.07f);g.cone("neck2",{-.44f,.47f,0},{-.62f,.55f,0},.085f,.075f,.07f);
  // head
  g.cone("head",{-.65f,.655f,0},{-.80f,.665f,0},.116f,.100f,.05f,0,V3(1,.95f,1.02f));g.cone("head",{-.82f,.652f,0},{-1.05f,.615f,0},.084f,.058f,.05f,0,V3(1,.86f,1.05f));g.cone("head",{-1.0f,.622f,0},{-1.085f,.608f,0},.056f,.046f,.03f,0,V3(1,.9f,1.15f));// cheeks, nostril bumps, brows
  p2(g,"head",{-.72f,.62f,.055f},{-.80f,.63f,.05f},.065f,.05f,.04f);p2(g,"head",{-1.075f,.648f,.030f},{-1.065f,.645f,.03f},.018f,.018f,.02f);
  g.pair("brow",{-.750f,.757f,.076f},{-.862f,.746f,.080f},.018f,.013f,.018f,3);
  // lower jaw, sculpted open
  auto J=[&](float x,float y,float z){return JAW+rotZ(V3(x,y,z),GAPE);};g.cone("jaw",J(.02f,-.02f,0),J(-.20f,-.035f,0),.078f,.064f,.03f,2,V3(1,.62f,1.05f));g.cone("jaw",J(-.20f,-.035f,0),J(-.355f,-.03f,0),.062f,.044f,.03f,2,V3(1,.62f,1.12f));
  // legs and toes
  for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";auto z=[&](V3 a){return V3(a.x,a.y,a.z*s);};
    g.cone("arm"+S,z({-.10f,.43f,.13f}),z({-.02f,.28f,.34f}),.098f,.066f,.07f);g.cone("elbow"+S,z({-.02f,.28f,.34f}),z({-.09f,.08f,.36f}),.067f,.044f,.03f);g.cone("hand"+S,z({-.09f,.055f,.36f}),z({-.14f,.036f,.36f}),.046f,.040f,.03f);
    g.cone("leg"+S,z({.52f,.41f,.12f}),z({.40f,.30f,.37f}),.132f,.085f,.08f);g.cone("knee"+S,z({.40f,.30f,.37f}),z({.53f,.08f,.38f}),.086f,.050f,.04f);g.cone("foot"+S,z({.53f,.058f,.38f}),z({.44f,.036f,.385f}),.052f,.042f,.03f);
    Mesh cl;for(int f=0;f<2;f++){V3 b=f?V3(.45f,.034f,.385f):V3(-.13f,.034f,.36f);Mesh c;for(int i=0;i<5;i++){float a=(i-2)*.42f+(f?.05f:0);float L=.115f*(1-.10f*std::fabs(i-2.f));V3 d(-std::cos(a),0,std::sin(a));V3 m=b+d*(L*.55f)+V3(0,.012f,0),e=b+d*L+V3(0,-.012f,0);g.cone((f?"foot":"hand")+S,z(b),z(m),.024f,.020f,.012f);g.cone((f?"foot":"hand")+S,z(m),z(e),.020f,.016f,.010f);spike(c,z(e+V3(0,.004f,0)),z(d+V3(0,-.10f,0)),.062f,.0125f,hex(0x3a322c),hex(0x14110f),.25f,V3(0,-.018f,0));}g.rigid((f?"foot":"hand")+S,c);}}
  // tail
  float R[]={.155f,.115f,.082f,.055f,.034f,.012f};for(int i=0;i<5;i++)g.cone("tail"+std::to_string(i+1),T[i],T[i+1],R[i],R[i+1],.07f,0,V3(1,1.08f,.92f));
  auto toJ=[=](V3 p){return rotZ(p-JAW,-GAPE);};
  g.soft=.035f;
  g.disp=[=](V3 p,int t)->float{ float head=sstep(-.60f,-.72f,p.x),belly=sstep(.36f,.28f,p.y)*sstep(.45f,.25f,std::fabs(p.z)*2);float f=mixf(27,38,head);V3 q=p*f+V3(vnoise(p*7.f),vnoise(p*7.f+V3(5)),vnoise(p*7.f+V3(9)))*.5f;Wor w=worley(q,.7f);float b=sstep(0,.42f,w.f2-w.f1);float h=.0062f*b*mixf(1,.55f,head)*(.6f+.8f*h01(w.id));
    // skin folds round the neck and behind the arms
    float fold=std::exp(-std::pow((p.x+.34f)/.16f,2.f));h+=.010f*fold*std::sin(p.x*70+3*vnoise(p*6.f))*sstep(.62f,.45f,p.y);
    if(t==2){V3 j=toJ(p);if(j.y>-.03f&&std::fabs(j.z)<.052f)h=-.006f;}else if(head>.5f&&p.y<.62f&&std::fabs(p.z)<.045f&&p.x<-.72f)h=-.004f;
    float nd=len(V3(p.x+1.092f,p.y-.640f,std::fabs(p.z)-.036f));h-=.010f*sstep(.017f,.006f,nd);
    return h*mixf(1,.6f,belly);};
  g.colour=[=](V3 p,V3 n,int t,V3&c,float&r){ float az=std::fabs(p.z);float head=sstep(-.58f,-.72f,p.x);V3 q=p*mixf(27,38,head)+V3(vnoise(p*7.f),vnoise(p*7.f+V3(5)),vnoise(p*7.f+V3(9)))*.5f;Wor w=worley(q,.7f);float crack=sstep(0,.30f,w.f2-w.f1),id=h01(w.id);
    V3 back=mix(hex(0x35504a),hex(0x587a62),clampf(.5f+.7f*fbm(p*4.f,4)));back=mix(back,hex(0xd98a35),id>.90f?.75f:0);V3 bel=mix(hex(0xc79b5a),hex(0xe3bf7c),id);
    float hgt=p.y+.03f*fbm(p*6.f,3);float leg=sstep(.20f,.30f,az);float bl=p.x>.7f?sstep(.04f,-.04f,n.y+.3f):sstep(.36f,.27f,hgt)*(1-leg);if(p.x<-.24f&&p.x>-.66f)bl=sstep(.02f,-.16f,(p.y-(.50f+(-.24f-p.x)*.30f)));if(t==2)bl=1;if(p.x<=-.66f&&t!=2)bl=sstep(.628f,.600f,hgt);
    float band=sstep(.15f,.45f,std::sin(p.x*13+1.6f*fbm(p*3.f,3)))*(p.x>-.2f?1:.0f)*sstep(.30f,.42f,p.y+(p.x>.7f?.2f:0));back=mix(back,hex(0x1e2e33),.72f*band);
    c=mix(back,bel,bl);c=mix(c,hex(0xe0752c),.75f*std::exp(-std::pow((p.x+.52f)/.12f,2.f))*sstep(.70f,.52f,p.y)); // orange throat
    if(head>0&&t!=2){float e=len(V3(p.x-EYE.x,(p.y-EYE.y)*1.1f,az-EYE.z));c=mix(c,hex(0x1b2527),sstep(.092f,.055f,e)*.8f);c=mix(c,hex(0x7fa06a),.35f*sstep(-.85f,-1.05f,p.x)*(1-bl));}
    if(t==3)c=mix(hex(0x2a3c3a),hex(0x4e6a58),id);
    c=c*(.32f+.68f*crack)*(.82f+.36f*id);r=.52f+.2f*(1-crack);
    V3 pink=mix(hex(0x7c2a2f),hex(0xc05a5a),clampf(.5f+.6f*fbm(p*24.f,3)));
    if(t==2){V3 j=toJ(p),m=rotZ(n,-GAPE);if(m.y>.5f&&az<.043f&&j.x<.05f&&j.x>-.335f){c=pink;r=.3f;}}else if(p.x<-.70f&&p.x>-1.055f&&n.y<-.5f&&az<.046f&&p.y<.635f){c=pink*.85f;r=.3f;}
    if(len(V3(p.x+1.092f,p.y-.640f,az-.036f))<.012f){c=hex(0x0c0a0a);}
    if(soot){float s=clampf(.80f+.5f*fbm(p*5.f+V3(3),4));c=mix(c,hex(0x131110)*(.7f+.6f*crack),s);r=.9f;}};
  g.sculpt(cell);
  // teeth
  {Mesh up,lo;Rng q(5);for(int s=-1;s<=1;s+=2)for(int i=0;i<8;i++){float bk=1-.045f*i*(i>2),x=-1.075f+i*.043f,w=mixf(.040f,.082f,std::pow(i/7.2f,.7f));if(i==0)w=.022f;spike(up,{x,.592f+.004f*i*.4f,s*w},{.15f,-1,0},q.r(.020f,.040f)*bk,.0095f,hex(0xf1e6cd),hex(0xffffff),.2f);V3 j=J(-.335f+i*.042f,-.010f,s*(w-.006f)),d=rotZ(V3(.1f,1,0),GAPE);spike(lo,j,d,q.r(.014f,.027f)*bk,.0085f,hex(0xf1e6cd),hex(0xffffff),.2f);}g.rigid("head",up);g.rigid("jaw",lo);}
  // forked tongue
  {Skin t;Mesh&m=t.m;const int S=26,A=10;auto rib=[&](float s0,float s1,float side){uint32_t b=m.p.size();for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float u=mixf(s0,s1,i/float(S)),th=a*6.28318f/A;float w=side==0?.020f:.0085f*(1-.8f*sstep(.8f,1,u))*1.f,h=side==0?.007f:.005f;V3 c=mix(V3(-.76f,.565f,0),V3(-1.12f,.40f,0),u);c.z=side*.030f*sstep(.62f,1,u);V3 n(0,std::sin(th),std::cos(th));m.v(c+V3(0,n.y*h,n.z*w),n,mix(hex(0xd9546b),hex(0x8f2c4a),u),.25f);float k=sstep(.35f,.65f,u);t.bi.push_back({g.id("tongue1"),g.id("tongue2"),0});t.bw.push_back({1-k,k,0});}for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}};rib(0,.68f,0);rib(.62f,1,1);rib(.62f,1,-1);t.kind=1;g.parts.push_back(t);}
  for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";V3 e(EYE.x,EYE.y,EYE.z*s);g.rigid("eye"+S,eyeball(e,ER,norm(V3(-.45f,.05f,1.f*s)),hex(0xffc247),hex(0xd9631c),.24f,false));V3 lc=soot?hex(0x1a1716):hex(0x3d5a4e);g.rigid("lidU"+S,lid(e,ER*1.10f,true,lc,s));g.rigid("lidD"+S,lid(e,ER*1.10f,false,lc,s));}
  return g; }
// open: jaw 0..1, up/low: lids 0 closed .. 1 wide, brow: -1 angry .. 1 raised, tongue 0 hidden .. 1 out
struct Face{float open=0,up=.75f,low=.7f,brow=0,tongue=0;V3 look{0,0,0};bool aim=false;};
inline void face(Pose&p,const Face&f){ const float G=GAPE;p.turnOf("jaw").z=-G+f.open*.62f;for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";p.turnOf("lidU"+S).x=-s*(f.up*1.25f-.05f);p.turnOf("lidD"+S).x=s*(f.low*1.0f-.05f);p.shift("brow"+S)=V3(0,f.brow>0?.014f*f.brow:.012f*f.brow,0);p.turnOf("brow"+S).z=f.brow<0?-.35f*f.brow:-.12f*f.brow;}
  p.turnOf("tongue1").z=.10f;p.shift("tongue1")=rotZ(V3((1-f.tongue)*.30f,-.012f*(1-f.tongue),0),G);p.scaleOf("tongue1")=V3(f.tongue<.02f?.02f:1);p.solve();
  if(f.aim)for(int s=1;s>=-1;s-=2){std::string S=s>0?"L":"R";int i=p.r->id("eye"+S);M3 pr=p.G[p.r->j[i].par];float z=len(pr.x);M3 u{pr.x/z,pr.y/z,pr.z/z};V3 rest=norm(V3(-.45f,.05f,1.f*s)),a=u*rest,b=norm(f.look-p.P[i]);float c=clampf(dot(a,b),-1,1),ang=std::acos(c),lim=.62f;if(ang>lim){V3 k=norm(b-a*c);b=a*std::cos(lim)+k*std::sin(lim);}p.W[i]=turn(a,b)*pr;p.ov[i]=1;p.G[i]=p.W[i];}}
// plants the four feet; lift 0..1 per foot (front L, front R, back L, back R), step = forward offset
inline void stand(Pose&p,const std::array<V3,4>&feet){ const char*A[4][3]={{"armL","elbowL","handL"},{"armR","elbowR","handR"},{"legL","kneeL","footL"},{"legR","kneeR","footR"}};for(int i=0;i<4;i++){V3 side=p.R*V3(0,0,i%2?-1.f:1.f);V3 pole=(i<2?p.R*V3(1,.15f,0):p.R*V3(-1,.25f,0))+side*.9f;p.reach(A[i][0],A[i][1],A[i][2],feet[i],pole);p.flat(A[i][2],p.R);} }
inline std::array<V3,4> restFeet(const Pose&p){auto f=[&](const char*n){return p.pos+p.R*(p.r->j[p.r->id(n)].h*p.size);};return {f("handL"),f("handR"),f("footL"),f("footR")};}
}
