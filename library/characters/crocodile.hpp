// The crocodile: one signed-distance sculpture, meshed at sub-pixel size, coloured per vertex.
// Local axes: snout points to -x, up is +y, the side we see is +z.
#pragma once
#include "../core/vec.hpp"
#include <unordered_map>
#include <thread>
#include <atomic>
#include <functional>
namespace croc{
struct Key{float x,y,H,w;};
// upper jaw, skull, neck: lip height, height above lip, half width
static const Key UP[]={{-1.12f,.02f,.17f,.175f},{-1.0f,.01f,.21f,.215f},{-.89f,-.025f,.235f,.225f},{-.76f,.035f,.19f,.205f},{-.56f,-.055f,.25f,.27f},{-.33f,.01f,.225f,.275f},{-.13f,.035f,.235f,.305f},{.07f,.005f,.285f,.355f},{.3f,-.04f,.345f,.43f},{.56f,-.07f,.35f,.455f},{.9f,-.10f,.34f,.47f},{1.4f,-.16f,.38f,.56f},{2.6f,-.25f,.46f,.72f}};
// lower jaw in its own (closed) frame: top edge, depth below, half width
static const Key LO[]={{-1.08f,-.02f,.10f,.15f},{-.98f,-.02f,.15f,.19f},{-.88f,-.045f,.165f,.20f},{-.76f,.005f,.185f,.205f},{-.56f,-.065f,.18f,.23f},{-.33f,-.025f,.21f,.245f},{-.13f,.0f,.21f,.28f},{.07f,-.03f,.26f,.335f},{.38f,-.08f,.31f,.41f},{.8f,-.12f,.34f,.45f}};
static const float GAPE=.25f; static const V3 JOINT(.40f,-.05f,0);
static const V3 EYE(.03f,.262f,.268f); static const float EYER=.074f;
template<int N> Key key(const Key(&K)[N],float x){ if(x<=K[0].x)return K[0]; if(x>=K[N-1].x)return K[N-1]; int i=0;while(x>K[i+1].x)i++; auto at=[&](int j){return K[std::clamp(j,0,N-1)];}; Key a=at(i-1),b=at(i),c=at(i+1),d=at(i+2); float h=c.x-b.x,t=(x-b.x)/h;
  auto cr=[&](float p0,float p1,float p2,float p3){float m1=(p2-p0)/std::max(1e-4f,c.x-a.x)*h,m2=(p3-p1)/std::max(1e-4f,d.x-b.x)*h;float t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2+(t3-t2)*m2;}; return {x,cr(a.y,b.y,c.y,d.y),cr(a.H,b.H,c.H,d.H),cr(a.w,b.w,c.w,d.w)}; }
// D-shaped cross section, widest at yc
inline float sect(V3 p,float yc,float up,float dn,float w,float n,float tipx,float R){
  float s=1,ex=0; if(p.x<tipx+R){float u=(tipx+R-p.x)/R; if(u>=.999f){ex=tipx-p.x;s=.045f;} else s=std::max(.045f,std::pow(1-std::pow(u,2.4f),1/2.4f));}
  w*=s;up*=mixf(s,1,.15f);dn*=s; float dy=p.y-yc,h=dy>0?up:dn,a=std::fabs(p.z)/w,b=std::fabs(dy)/h; float an=std::pow(a,n-1),bn=std::pow(b,n-1); float q=std::pow(an*a+bn*b,1/n); if(q<1e-4f)return -std::min(w,h);
  float qq=std::pow(q,1-n);float gz=qq*an/w,gy=qq*bn/h;float g=std::max(std::sqrt(gz*gz+gy*gy),.7f/std::max(w,h)); float d=(q-1)/g; if(ex>0)d=std::sqrt(std::max(d,0.f)*std::max(d,0.f)+ex*ex); return d; }
inline V3 toJaw(V3 p){return rotZ(p-JOINT,-GAPE)+JOINT;} inline V3 fromJaw(V3 p){return rotZ(p-JOINT,GAPE)+JOINT;}
inline float lipW(const Key&k,float tipx,float R){float s=1;if(k.x<tipx+R){float u=(tipx+R-k.x)/R;s=u>=1?0:std::pow(1-std::pow(u,2.4f),1/2.4f);}return k.w*s;}
static const float TU=-1.12f,RU=.17f,TL=-1.09f,RL=.17f;
inline float ell(V3 p,V3 c,V3 r){V3 q=p-c;V3 a(q.x/r.x,q.y/r.y,q.z/r.z);float k=len(a);if(k<1e-5f)return -std::min({r.x,r.y,r.z});V3 b(a.x/r.x,a.y/r.y,a.z/r.z);return k*(k-1)/len(b);}
inline float cap(V3 p,V3 a,V3 b,float r0,float r1){V3 pa=p-a,ba=b-a;float h=clampf(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mixf(r0,r1,h);}
struct Parts{float d,up,lo,lipU,lipL,inner,lid;};
// eye frame: u along the head, v up, o outward
inline void eyeF(V3 p,float&u,float&v,float&o){V3 q(p.x-EYE.x,p.y-EYE.y,std::fabs(p.z)-EYE.z);V3 O=norm(V3(-.30f,.20f,1)),U=norm(cross(V3(0,1,0),O)),W=cross(O,U);u=dot(q,U);v=dot(q,W);o=dot(q,O);}
inline Parts base(V3 p){ Parts r; float az=std::fabs(p.z); Key k=key(UP,p.x); float n=mixf(2.3f,3.1f,sstep(-.1f,.35f,p.x)-sstep(.6f,1.f,p.x)*.8f);
  float u=sect(p,k.y,k.H,.045f+.3f*sstep(.1f,.5f,p.x),k.w,n,TU,RU);
  // hollow palate
  if(p.x<.25f){float pal=sect(p-V3(0,-.02f,0),k.y,.075f,.12f,k.w*.78f,2.2f,TU+.05f,RU);u=smax(u,-pal,.025f);}
  V3 q(p.x,p.y,az);
  u=smin(u,ell(q,V3(-1.0f,.20f,.052f),V3(.10f,.055f,.062f)),.05f);                       // nostril mounds
  u=smax(u,-ell(q,V3(-1.035f,.250f,.066f),V3(.036f,.022f,.020f)),.015f);
  u=smin(u,cap(q,V3(-.50f,.165f,.09f),V3(-.04f,.285f,.20f),.022f,.034f),.06f);                          // ridges in front of the eyes
  u=smin(u,ell(q,V3(.07f,.292f,.225f),V3(.20f,.088f,.095f)),.10f);                       // brow
  u=smin(u,cap(q,V3(.14f,.305f,.27f),V3(.56f,.255f,.335f),.040f,.030f),.07f);                         // skull table corner
  u=smin(u,ell(q,V3(.30f,.055f,.36f),V3(.30f,.15f,.115f)),.09f);                         // cheek
  u=smax(u,-ell(q,V3(.36f,.205f,.455f),V3(.13f,.016f,.05f)),.03f);                       // ear slit
  float eu,ev,eo;eyeF(p,eu,ev,eo); float ed=std::sqrt(eu*eu+ev*ev+eo*eo);
  u=smax(u,-(ed-EYER*1.06f),.018f); float al=clampf(1-(eu*eu)/(.078f*.078f)); float open=std::max(ev-.006f*al,-(ev+.038f*al)); float lid=std::max(ed-EYER*1.24f,-std::max(open*-1.f,-1.f)); // inside slit open<0
  lid=smax(ed-EYER*1.24f,-std::max(open,-(eo-.01f)),.012f); r.lid=lid; u=smin(u,lid,.03f);
  V3 j=toJaw(p);Key l=key(LO,j.x); float lo=sect(j,l.y,.03f+.12f*sstep(.05f,.4f,j.x),l.H,l.w,2.35f,TL,RL);
  if(j.x<.2f){float fl=sect(j-V3(0,.02f,0),l.y,.12f,.07f,l.w*.76f,2.2f,TL+.05f,RL);lo=smax(lo,-fl,.025f);}
  lo=smin(lo,ell(V3(j.x,j.y,az),V3(.22f,-.20f,.27f),V3(.36f,.20f,.15f)),.10f);              // jowl
  // throat
  {V3 a(.35f,-.30f,0),b(2.6f,-.75f,0),pa=p-a,ba=b-a;float h=clampf(dot(pa,ba)/dot(ba,ba));V3 e=pa-ba*h;e.y*=1.05f;lo=smin(lo,len(e)-mixf(.33f,.72f,h),.16f);}
  // lip rolls
  Key ku=k;ku.x=p.x;float wu=lipW(ku,TU,RU);float lu=std::sqrt((p.y-k.y)*(p.y-k.y)+(az-wu+.004f)*(az-wu+.004f));if(p.x<TU)lu=std::sqrt(lu*lu+(TU-p.x)*(TU-p.x)); r.lipU=lu+.4f*std::max(0.f,p.x-.18f); u=smin(u,lu-.017f+.1f*std::max(0.f,p.x-.05f),.016f);
  Key kl=l;kl.x=j.x;float wl=lipW(kl,TL,RL);float ll=std::sqrt((j.y-l.y)*(j.y-l.y)+(az-wl+.004f)*(az-wl+.004f));if(j.x<TL)ll=std::sqrt(ll*ll+(TL-j.x)*(TL-j.x)); r.lipL=ll+.4f*std::max(0.f,j.x-.18f); lo=smin(lo,ll-.017f+.1f*std::max(0.f,j.x-.05f),.016f);
  r.up=u;r.lo=lo; float kk=mixf(.006f,.13f,sstep(-.02f,.34f,p.x)); r.d=smin(u,lo,kk);
  // how deep inside the mouth this point is
  float in=std::min({wu-az,wl-az,p.x-(TU+.055f),j.x-(TL+.055f)}); r.inner=(p.y<k.y+.065f && j.y>l.y-.075f)?in:-1; return r; }
struct Disp{float d,crack,keel;uint32_t id;};
inline Disp disp(V3 p,const Parts&b){ Disp o{0,0,0,0}; float lower=sstep(-.02f,.02f,b.up-b.lo); float neck=sstep(.45f,.75f,p.x);
  V3 w=p+V3(vnoise(p*9.f),vnoise(p*9.f+V3(7)),vnoise(p*9.f+V3(13)))*.012f;
  // polygon plates on the face, longer plates on the jaw, pebbles on the cheeks
  float s1=mixf(47,27,neck); V3 q=lower>.5f?V3(w.x*33,w.y*50,w.z*42):V3(w.x*s1,w.y*s1,w.z*s1); Wor a=worley(q); float e=a.f2-a.f1; float cr=1-sstep(.02f,.17f,e); float dome=1-clampf(a.f1*1.25f); o.id=a.id;
  Wor f=worley(w*120.f); float fine=(1-sstep(.02f,.25f,f.f2-f.f1));
  o.crack=std::max(cr,.45f*fine); o.d=.0040f*dome-.0042f*cr-.0007f*fine; 
  // wrinkles at the mouth corner and neck folds
  float mc=std::exp(-(sstep(0,.22f,std::hypot(p.x-.28f,p.y+.10f)))*3); float wr=std::sin((std::hypot(p.x-.10f,(p.y+.08f)*1.4f)+.02f*vnoise(p*14.f))*95); o.d+=.0045f*mc*wr;
  float nf=neck*sstep(.25f,-.1f,p.y); o.d+=.012f*nf*std::sin((p.x*1.2f-p.y*.55f+.05f*fbm(p*4.f,3))*24);
  // raised keeled scutes along neck and back
  if(p.x>.5f&&p.y>-.1f){Key k=key(UP,p.x);float ang=std::atan2(p.z/k.w,(p.y-k.y)/k.H);float u=(p.x-.54f)/.185f,v=ang/.36f;int iu=(int)std::floor(u),iv=(int)std::floor(v+.5f);float lu=(u-iu)*2-1,lv=(v-iv)*2;float sq=std::pow(std::pow(std::fabs(lu),3.f)+std::pow(std::fabs(lv),3.f),1/3.f);float top=1-sstep(2.0f,3.6f,std::fabs(v));float hh=(1-sstep(.62f,.98f,sq));float ke=(1-std::pow(std::fabs(lv),.8f))*(.5f+.5f*(lu*.8f+.2f));float A=top*sstep(.5f,.62f,p.x);o.keel=A*hh;o.d+=A*(.022f*hh+.055f*hh*std::max(0.f,ke));o.crack=std::max(o.crack*(1-.5f*o.keel),A*(sstep(.8f,1.f,sq)));}
  // saw of small scutes on the brow and skull edge
  return o; }
inline float sdf(V3 p){Parts b=base(p);if(std::fabs(b.d)>.09f)return b.d;float fade=sstep(.013f,.034f,std::min(b.lipU,b.lipL))*(b.inner>.02f?.15f:1.f)*(sstep(-.004f,.012f,b.lid)*.75f+.25f);return b.d-disp(p,b).d*fade;}
inline V3 grad(V3 p,float e){V3 a(1,-1,-1),b(-1,-1,1),c(-1,1,-1),d(1,1,1);return a*sdf(p+a*e)+b*sdf(p+b*e)+c*sdf(p+c*e)+d*sdf(p+d*e);}
inline void colour(V3 p,V3 n,V3&C,float&R){ Parts b=base(p);Disp s=disp(p,b);Key k=key(UP,p.x);float hr=(p.y-k.y)/k.H; float n1=fbm(p*5.f,4),n2=fbm(p*14.f+V3(5),4),n3=fbm(p*38.f,3); float tone=h01(s.id);
  V3 orange=mix(hex(0xc63f08),hex(0xff8322),clampf(.45f+.6f*n1+.25f*(tone-.5f)+.25f*n2)); V3 tan_=mix(hex(0xe8963a),hex(0xffd286),clampf(.5f+.5f*n1+.5f*(tone-.5f))); V3 dark=mix(hex(0x231d1e),hex(0x4a4140),clampf(.4f+.6f*n2+.4f*(tone-.5f)));
  bool low=b.lo<b.up; V3 j=toJaw(p);Key l=key(LO,j.x);float dr=(l.y-j.y)/std::max(.08f,l.H);
  if(!low){ // broad saddles that taper towards the lip, plus a dark ridge line
    float bands=0;const float bx[]={-.93f,-.50f,-.10f,.36f,.80f,1.2f},bw[]={.13f,.10f,.085f,.10f,.12f,.12f};for(int i=0;i<6;i++){float w=bw[i]*mixf(.25f,1.25f,sstep(-.05f,1.0f,hr))+.035f*n1;bands=std::max(bands,1-sstep(w*.75f,w*1.15f,std::fabs(p.x+.16f*(1-hr)*.5f-bx[i]+.04f*n2)));}
    float ridge=sstep(.78f,1.02f,hr+.12f*n1); float spots=sstep(.18f,.34f,fbm(p*21.f+V3(3),2))*sstep(.75f,.25f,hr); float m=clampf(std::max({bands*sstep(-.02f,.35f,hr+.1f*n2),ridge*.92f,spots*.75f}));
    C=mix(orange,dark,m); C=mix(C,mix(orange,tan_,.55f),sstep(.30f,.02f,hr)*(1-m)*sstep(-.1f,.2f,p.x)*.7f); if(p.x>.5f)C=mix(C,mix(dark,hex(0x5a4a38),.35f+.3f*n2),s.keel*.7f); }
  else { C=mix(mix(orange,tan_,.35f),tan_,sstep(.05f,.5f,dr+.25f*n1)); float bars=sstep(.25f,.5f,std::sin(j.x*24+3*n1)*.5f+.5f*n2+.15f)*sstep(.75f,.15f,dr); C=mix(C,mix(orange,dark,.7f),bars*.55f*(j.x<.1f)); C=mix(C,orange,sstep(.0f,.5f,p.x)*sstep(.75f,.1f,dr)*.65f); }
  C=C*(1-.62f*s.crack)*(1+.16f*n3); 
  float lip=std::min(b.lipU,b.lipL);float lw=.024f+.006f*n2; V3 lipc=mix(hex(0x2b1214),hex(0x5a2824),clampf(.35f+.5f*n2)); C=mix(lipc,C,sstep(lw*.8f,lw*1.5f,lip));
  float in=sstep(.012f,.04f,b.inner)*(p.x<.30f?1.f:0.f); V3 fl=mix(hex(0x7c2a35),hex(0xc0606a),clampf(.45f+.5f*n2)); C=mix(C,mix(fl,hex(0x2c0b12),sstep(-.55f,.18f,p.x)),in);
  float eu,ev,eo;eyeF(p,eu,ev,eo);float ed=std::sqrt(eu*eu+ev*ev+eo*eo); float rim=sstep(EYER*1.75f,EYER*1.2f,ed); C=mix(C,dark*.8f,rim*.75f);
  float nh=ell(V3(p.x,p.y,std::fabs(p.z)),V3(-1.035f,.250f,.066f),V3(.036f,.022f,.020f)); C=mix(hex(0x0c0708),C,sstep(-.002f,.010f,nh));
  R=clampf(.40f+.18f*n2-.12f*in+.12f*(1-s.crack)*(tone-.5f),.22f,.8f); }
// Naive surface nets over sparse blocks
inline Mesh build(float cell,std::function<bool(V3)> keep){ const int B=16; V3 lo(-1.22f,-1.15f,-.72f),hi(2.0f,.5f,.72f); int nx=int((hi.x-lo.x)/cell/B)+1,ny=int((hi.y-lo.y)/cell/B)+1,nz=int((hi.z-lo.z)/cell/B)+1;
  struct Blk{int x,y,z;std::vector<float>v;std::vector<int>id;std::vector<V3>P,N,C;std::vector<float>R;int off=0;}; std::vector<Blk> bl;std::vector<int> map(nx*ny*nz,-1); float hd=cell*B*.5f*1.7321f;
  std::vector<char> on(nx*ny*nz,0);auto par=[&](int n,auto fn){std::atomic<int> i{0};std::vector<std::thread> T;for(unsigned t=0;t<std::thread::hardware_concurrency();t++)T.emplace_back([&]{int k;while((k=i.fetch_add(16))<n)for(int q=k;q<std::min(n,k+16);q++)fn(q);});for(auto&t:T)t.join();};
  par(nx*ny*nz,[&](int q){int x=q%nx,y=q/nx%ny,z=q/nx/ny;V3 c=lo+V3(x+.5f,y+.5f,z+.5f)*(cell*B);if(keep(c)&&std::fabs(base(c).d)<hd*2.2f+.05f)on[q]=1;});
  for(int q=0;q<nx*ny*nz;q++)if(on[q]){map[q]=bl.size();bl.push_back({q%nx,q/nx%ny,q/nx/ny,{}, {}, {}, {}, {}, {}});}
  const int S=B+1;par(bl.size(),[&](int bi){Blk&b=bl[bi];b.v.resize(S*S*S);V3 o=lo+V3(b.x,b.y,b.z)*(cell*B);bool pos=false,neg=false;for(int k=0;k<S;k++)for(int j=0;j<S;j++)for(int i=0;i<S;i++){float d=sdf(o+V3(i,j,k)*cell);b.v[(k*S+j)*S+i]=d;(d<0?neg:pos)=true;}
    if(!(pos&&neg)){b.v.clear();return;} b.id.assign(B*B*B,-1);
    for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float c[8];int m=0;for(int q=0;q<8;q++){c[q]=b.v[((k+(q>>2&1))*S+j+(q>>1&1))*S+i+(q&1)];if(c[q]<0)m|=1<<q;}if(m==0||m==255)continue;V3 s(0);int n=0;
      for(int a=0;a<8;a++)for(int ax=1;ax<8;ax<<=1)if(!(a&ax)){int e=a|ax;if((c[a]<0)!=(c[e]<0)){float t=c[a]/(c[a]-c[e]);V3 A(a&1,a>>1&1,a>>2&1),E(e&1,e>>1&1,e>>2&1);s+=A+(E-A)*t;n++;}}
      V3 P=o+(V3(i,j,k)+s/float(n))*cell;V3 g=grad(P,cell*.6f);V3 N=norm(g);float gl=len(g)/(4*cell*.6f);P=P-N*clampf(sdf(P)/std::max(gl,.3f),-cell*.5f,cell*.5f);b.id[(k*B+j)*B+i]=b.P.size();V3 C;float R;colour(P,N,C,R);b.P.push_back(P);b.N.push_back(N);b.C.push_back(C);b.R.push_back(R);}});
  Mesh M;for(auto&b:bl){b.off=M.p.size();M.p.insert(M.p.end(),b.P.begin(),b.P.end());M.n.insert(M.n.end(),b.N.begin(),b.N.end());M.c.insert(M.c.end(),b.C.begin(),b.C.end());M.r.insert(M.r.end(),b.R.begin(),b.R.end());}
  auto cellId=[&](int X,int Y,int Z)->int{if(X<0||Y<0||Z<0)return -1;int x=X/B,y=Y/B,z=Z/B;if(x>=nx||y>=ny||z>=nz)return -1;int m=map[(z*ny+y)*nx+x];if(m<0||bl[m].v.empty())return -1;int i=bl[m].id[((Z%B)*B+Y%B)*B+X%B];return i<0?-1:i+bl[m].off;};
  for(auto&b:bl)if(!b.v.empty())for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float a=b.v[(k*S+j)*S+i];int X=b.x*B+i,Y=b.y*B+j,Z=b.z*B+k;for(int ax=0;ax<3;ax++){float e=b.v[((k+(ax==2))*S+j+(ax==1))*S+i+(ax==0)];if((a<0)==(e<0))continue;int c[4];
      if(ax==0){c[0]=cellId(X,Y-1,Z-1);c[1]=cellId(X,Y,Z-1);c[2]=cellId(X,Y,Z);c[3]=cellId(X,Y-1,Z);}else if(ax==1){c[0]=cellId(X-1,Y,Z-1);c[1]=cellId(X-1,Y,Z);c[2]=cellId(X,Y,Z);c[3]=cellId(X,Y,Z-1);}else{c[0]=cellId(X-1,Y-1,Z);c[1]=cellId(X,Y-1,Z);c[2]=cellId(X,Y,Z);c[3]=cellId(X-1,Y,Z);}
      if(c[0]<0||c[1]<0||c[2]<0||c[3]<0)continue;if(a>=0)std::swap(c[1],c[3]);M.t(c[0],c[1],c[2]);M.t(c[0],c[2],c[3]);}}
  return M; }
// curved, slightly flattened cone teeth set along both lips
inline Mesh teeth(){ Mesh M;Rng g(77); auto tooth=[&](V3 b,V3 dir,V3 out,float L,float r){ dir=norm(dir);out=norm(out-dir*dot(out,dir));V3 sd=cross(dir,out);const int A=28,S=22;uint32_t base=M.p.size();float bend=g.r(.10f,.2f)*L;V3 tilt=sd*(g.r(-.12f,.12f)*L);float tn=g.f();
      for(int s=0;s<=S;s++){float t=s/float(S);float rr=r*std::pow(1-std::pow(t,1.55f),.80f)*(1+.10f*std::sin(t*3.1f));V3 c=b+dir*(L*t)-out*(bend*t*t)+tilt*(t*t);for(int a=0;a<A;a++){float th=a*6.2831853f/A;V3 o=out*std::cos(th)*.92f+sd*std::sin(th);float gro=1-.035f*std::pow(std::fabs(std::sin(th*5+tn*9)),3.f)*(1-t);V3 P=c+o*(rr*gro);V3 N=norm(o+dir*(.35f+1.1f*t*t));float nn=fbm(P*40.f,3);V3 C=mix(hex(0x9a6a35),hex(0xf2dcae),clampf(sstep(-.05f,.55f,t+.22f*nn)));C=mix(C,hex(0xfff1cf),sstep(.6f,1.f,t)*.6f);M.v(P,N,C,.22f);}}
      for(int s=0;s<S;s++)for(int a=0;a<A;a++){uint32_t p=base+s*A+a,q=base+s*A+(a+1)%A;M.t(p,q,q+A);M.t(p,q+A,p+A);}};
  const float ux[]={-1.105f,-1.06f,-.985f,-.90f,-.82f,-.70f,-.63f,-.55f,-.465f,-.385f,-.305f,-.225f,-.145f,-.07f,0.f},ul[]={.075f,.095f,.125f,.15f,.095f,.085f,.135f,.175f,.14f,.10f,.115f,.10f,.085f,.07f,.055f};
  const float lx[]={-1.075f,-1.02f,-.945f,-.86f,-.765f,-.675f,-.59f,-.505f,-.425f,-.345f,-.265f,-.185f,-.105f,-.03f,.04f},ll[]={.09f,.11f,.08f,.075f,.165f,.08f,.075f,.085f,.09f,.11f,.10f,.085f,.075f,.06f,.05f};
  for(int s=-1;s<=1;s+=2){for(int i=0;i<15;i++){float x=ux[i]+g.r(-.008f,.008f);Key k=key(UP,x);k.x=x;float w=lipW(k,TU,RU);Key k2=key(UP,x+.01f);k2.x=x+.01f;float dw=(lipW(k2,TU,RU)-w)/.01f;V3 out=norm(V3(-dw,0,s*1.f));V3 b(x,k.y+.012f,s*w);b=b-out*.022f;tooth(b,V3(-.10f,-1,0)+out*.16f,out,ul[i]*g.r(.92f,1.08f),.017f+ul[i]*.145f);}
    for(int i=0;i<15;i++){float x=lx[i]+g.r(-.008f,.008f);Key k=key(LO,x);k.x=x;float w=lipW(k,TL,RL);Key k2=key(LO,x+.01f);k2.x=x+.01f;float dw=(lipW(k2,TL,RL)-w)/.01f;V3 out=norm(V3(-dw,0,s*1.f));V3 b(x,k.y-.010f,s*w);b=b-out*.024f;V3 d=V3(-.06f,1,0)+out*.10f;V3 b2=fromJaw(b),d2=rotZ(d,GAPE),o2=rotZ(out,GAPE);tooth(b2,d2,o2,ll[i]*g.r(.92f,1.08f),.016f+ll[i]*.145f);}}
  return M; }
inline Mesh tongue(){Mesh M;const int A=64,S=64;for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/S,th=a*6.28318f/A;V3 o(std::cos(ph),std::sin(ph)*std::cos(th),std::sin(ph)*std::sin(th));V3 r(.52f,.045f,.115f);V3 P(-.33f+o.x*r.x,-.028f+o.y*r.y+.03f*o.x*o.x-.022f*std::exp(-o.z*o.z*30),o.z*r.z);P=P+o*(.004f*fbm(P*45.f,3));V3 N=norm(V3(o.x/r.x,o.y/r.y,o.z/r.z));V3 C=mix(hex(0xa84a58),hex(0xe08a8c),clampf(.5f+.7f*fbm(P*16.f,3)));C=mix(C,hex(0x3a1018),sstep(-.35f,.12f,P.x));M.v(fromJaw(P),rotZ(N,GAPE),C,.28f);}
  for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=i*A+a,q=i*A+(a+1)%A;M.t(p,q,q+A);M.t(p,q+A,p+A);}return M;}
inline Mesh eyes(){Mesh M;const int A=160,S=160;V3 O=norm(V3(-.30f,.20f,1));for(int s=-1;s<=1;s+=2){uint32_t b0=M.p.size();V3 o(O.x,O.y,O.z*s);V3 U=norm(cross(V3(0,1,0),o)),W=cross(o,U);V3 look=norm(o+U*(s*-.10f)+W*-.02f);V3 u=norm(cross(V3(0,1,0),look)),w=cross(look,u);for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/S,th=a*6.28318f/A;V3 n=look*std::cos(ph)+(u*std::cos(th)+w*std::sin(th))*std::sin(ph);float r=ph/1.5708f;float x=std::sin(ph)*std::cos(th),y=std::sin(ph)*std::sin(th);float slit=std::fabs(x)-.115f*std::sqrt(std::max(0.f,1-(y/.62f)*(y/.62f)));float fib=vnoise(V3(std::cos(th)*9,std::sin(th)*9,r*3))*.5f+vnoise(V3(std::cos(th)*24,std::sin(th)*24,r*5))*.5f;V3 C=mix(hex(0xffd23a),hex(0xc2560c),clampf(sstep(.15f,.62f,r)+.45f*fib));C=mix(C,hex(0x2a0f06),sstep(.60f,.72f,r));C=mix(hex(0x050203),C,sstep(-.01f,.03f,slit));M.v(V3(EYE.x,EYE.y,EYE.z*s)+n*EYER,n,C,.06f);}
    for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=b0+i*A+a,q=b0+i*A+(a+1)%A;M.t(p,q+A,q);M.t(p,p+A,q+A);}}M.mat=M_EYE;return M;}
}
