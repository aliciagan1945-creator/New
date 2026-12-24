// Film renderer: the library's path tracer cut down for many frames. Adds x-ray skin, glowing things, fire light, a moving camera and fire/smoke puffs.
#pragma once
#include "render.hpp"
struct Puffy{V3 p;float r;V3 c;float a;int fire;uint32_t s;float age;}; // fire 1 = adds light, 0 = covers (smoke, steam)
struct Lamp{V3 p,c;};
struct Shot3{V3 pos{0,1,4},at{0,0,0};float f=1.5f,roll=0,ap=0,focus=4,shake=0;}; // f = focal length as a part of picture height
struct Film{ static constexpr int CW=2048,CH=512;World w;std::vector<Mesh> dyn;std::vector<std::pair<const Mesh*,Xf>> st;std::vector<V3> tint;
  V3 top=hex(0x2f7df0),hor=hex(0xa8d2ff),low=hex(0x8fae9f),sunC=V3(3.4f,3.1f,2.6f),fogC=hex(0x9cc4ea),sun=norm(V3(-.45f,.62f,.62f));float fog=.004f,sky=1,expo=1;bool clouds=true,xworld=false;std::vector<Lamp> lamps;std::vector<Puffy> fx;Sky cl;std::vector<float> cm;V3 sunset{0},disc{0,1,0};float discR=0;int spp=6;
  Shot3 cam;V3 cx,cy,cz;
  Film(){dyn.reserve(64);Rng g(7);for(int i=0;i<30;i++)cl.add(g.r(-3.1f,3.1f),g.r(.10f,.62f),g.r(.18f,.5f),g.r(.06f,.15f),40,100+i);cm.resize(CW*CH*2);
#pragma omp parallel for schedule(dynamic,4)
    for(int j=0;j<CH;j++)for(int i=0;i<CW;i++){float az=(i+.5f)/CW*6.2831853f-3.1415927f,el=(j+.5f)/CH*1.2f-.02f,cov=0,L=0;for(auto&k:cl.cl){if(az<k.x0||az>k.x1||el<k.y0||el>k.y1)continue;V3 c;float a=k.shade(az,el,c);if(a<=0)continue;L=mixf(L,lum(c),a);cov=cov+(1-cov)*a;}cm[(j*CW+i)*2]=cov;cm[(j*CW+i)*2+1]=cov>0?L/std::max(cov,.01f):0;}}
  void addS(const Mesh&m,Xf x=Xf(),V3 t=V3(1)){st.push_back({&m,x});tint.push_back(t);}
  Mesh&addD(Mesh m){dyn.push_back(std::move(m));return dyn.back();}
  void clearStage(){st.clear();tint.clear();for(auto&b:w.bl)rtcReleaseScene(b.second);w.bl.clear();}
  void clearStage2(){st.clear();tint.clear();} // same objects stay loaded for the next frame
  V3 bg(V3 d,bool prim)const{ if(xworld){float g=.5f+.5f*d.y;return mix(hex(0x00121f),hex(0x07344f),g*g)*(prim?1.f:2.2f);} float el=d.y;V3 c=el>0?mix(hor,top,std::pow(clampf(el*1.5f),.6f)):mix(hor,low,clampf(-el*7));float sd=clampf(dot(d,sun));c+=sunset*(.5f*std::pow(sd,6.f)+1.2f*std::pow(sd,60.f));if(prim)c+=sunC*.8f*sstep(.9993f,.9997f,sd);
    if(discR>0){float a=std::acos(clampf(dot(d,disc),-1,1));c+=V3(1.0f,.55f,.18f)*(.55f*std::exp(-std::max(0.f,a-discR)*5.f));if(el>0)c=mix(c,V3(1.45f,1.02f,.50f),sstep(discR*1.02f,discR*.97f,a));}
    if(clouds&&el>-.02f){float az=std::atan2(d.x,-d.z),e=std::asin(clampf(el,-1,1));float u=(az+3.1415927f)/6.2831853f*CW-.5f,v=(e+.02f)/1.2f*CH-.5f;if(v<CH-2){int i=int(std::floor(u)),j=std::max(0,int(v));float fu=u-i,fv=clampf(v-j);auto q=[&](int a,int b,int k){return cm[((std::min(j+b,CH-1))*CW+((i+a+CW)&(CW-1)))*2+k];};float cov=mixf(mixf(q(0,0,0),q(1,0,0),fu),mixf(q(0,1,0),q(1,1,0),fu),fv);float L=mixf(mixf(q(0,0,1),q(1,0,1),fu),mixf(q(0,1,1),q(1,1,1),fu),fv);if(cov>.004f)c=mix(c,mix(hor*.62f,V3(.25f)+sunC*.26f,clampf(L)),clampf(cov));}}
    return c*sky; }
  // silver: rough body feathers mirror more than the smooth wing feathers
  static float metal(const World::Hit&h){return h.mat!=M_SILVER?.04f:h.r>.4f?.50f:.14f;}
  V3 direct(const World::Hit&h,V3 n,V3 ng,V3 v,Rng&g,bool spec)const{ V3 L(0);float a=std::max(h.r*h.r,.0016f),nv=clampf(dot(n,v),.02f,1);V3 off=h.p+ng*(5e-4f+h.t*2e-5f);bool leaf=h.mat==M_LEAF;float f0=metal(h);
    auto one=[&](V3 l,V3 c,float far){float nl=dot(n,l);if(leaf){V3 o=h.p+(dot(ng,l)>0?ng:-ng)*2e-3f;if(!w.occ(o,l,far))L+=(nl>0?h.c*(.62f*nl):h.c*V3(1.15f,1.1f,.8f)*(-.45f*nl))*c*.43f;return;}if(nl<=0||dot(ng,l)<=0||(!xworld&&w.occ(off,l,far)))return;V3 hh=norm(l+v);float F=World::fres(dot(hh,v),f0),sp=0;if(spec){sp=World::D(clampf(dot(n,hh)),a)*F*World::G1(nl,a)*World::G1(nv,a)/(4*nv*nl);sp=std::min(sp,h.mat==M_EYE?40.f:4.f);}L+=c*nl*(h.c*((1-F)/3.14159f)+V3(sp));};
    V3 u,q;World::onb(sun,u,q);float t=6.2831853f*g.f(),r=.035f*std::sqrt(g.f());if(sunC.x>0)one(norm(sun+u*(r*std::cos(t))+q*(r*std::sin(t))),sunC,1e9f);
    auto lit=[&](const auto&k,float m){V3 d=k.p+V3(g.r(-.05f,.05f),g.r(-.05f,.05f),g.r(-.05f,.05f))-h.p;float D2=dot(d,d),D=std::sqrt(D2);one(d/D,k.c*m/(D2+.05f),D-.12f);};
    // many lamps: what the camera sees takes three of them, bounced light one, picked by strength (much faster, same light on average)
    size_t N=std::min<size_t>(32,lamps.size()),K=spec?3:1;if(N<=K)for(auto&k:lamps)lit(k,1);else{float W[32],S=0;for(size_t i=0;i<N;i++){V3 d=lamps[i].p-h.p;S+=W[i]=lum(lamps[i].c)/(dot(d,d)+.05f)+1e-6f;}float x=g.f(),c=0;size_t i=0;for(size_t k=0;k<K;k++){float q=(k+x)/K*S;while(i+1<N&&c+W[i]<q){c+=W[i];i++;}lit(lamps[i],S/(W[i]*K));}}
    return L; }
  V3 path(V3 o,V3 d,Rng&g,V3&alb,V3&nor,float&z)const{ V3 T(1),L(0);alb=V3(1);nor=V3(0);z=1e6f;bool first=true;int layers=0;float dist=0;V3 od=d;
    for(int b=0;b<3;){World::Hit h;if(!w.trace(o,d,1e-4f,h)){V3 s=bg(d,first||b==0);if(first)alb=V3(std::min(s.x,1.f),std::min(s.y,1.f),std::min(s.z,1.f));L+=T*s;break;}
      V3 v=-d;if(h.mat==M_XRAY){float c=std::fabs(dot(h.n,v));float rim=std::pow(1-clampf(c),2.6f);L+=T*h.c*(.05f+.95f*rim)*(layers<4?.8f:.15f);T*=V3(1-.22f*rim);o=h.p+d*1e-3f;if(++layers>16)break;if(layers==1){nor=h.n;alb=h.c*clampf(.2f+rim);first=false;}dist+=h.t;continue;}
      dist+=h.t;if(b==0&&z>1e5f)z=dist;
      if(h.mat==M_GLOW){if(first){alb=V3(1);nor=h.n;}L+=T*h.c*h.r;break;}
      V3 n=dot(h.n,d)>0?-h.n:h.n,ng=dot(h.ng,d)>0?-h.ng:h.ng;V3 fg(1);if(b==0&&!xworld){float k=std::exp(-std::max(0.f,dist-6)*fog);L+=T*fogC*(1-k)*sky;T*=V3(k);}
      if(h.mat==M_WATER){V3 q=w.waterN?w.waterN(h.p.x,h.p.z):n;float c=clampf(dot(q,v),.02f,1),F=World::fres(c,.03f);if(first){nor=q;alb=mix(h.c,V3(1),F*.6f);first=false;}V3 l=sun;float nl=clampf(dot(q,l));bool sh=w.occ(h.p+V3(0,.01f,0),l);L+=T*(1-F)*h.c*(sunC*(nl*(sh?.12f:.34f))+hor*.35f*sky);V3 hh=norm(l+v);if(!sh)L+=T*sunC*std::min(6.f,std::pow(clampf(dot(q,hh)),420.f)*3.f);V3 r=d-q*(2*dot(d,q));r.y=std::max(r.y,.01f);T*=V3(F);d=norm(r);o=h.p+V3(0,.004f,0);b++;continue;}
      if(first){alb=h.c;nor=n;first=false;}
      L+=T*direct(h,n,ng,v,g,b==0);
      if(b==1){L+=T*h.c*bg(n,false)*.42f;break;}
      float a=std::max(h.r*h.r,.0016f),nv=clampf(dot(n,v),.02f,1),F=World::fres(nv,metal(h))*(1-.6f*h.r);V3 off=h.p+ng*(5e-4f+h.t*2e-5f);float pS=h.mat==M_LEAF?0:clampf(F,.04f,.9f);
      if(g.f()<pS){V3 u1,u2;World::onb(n,u1,u2);float x=g.f(),ph=6.2831853f*g.f(),ct=std::sqrt((1-x)/(1+(a*a-1)*x)),st=std::sqrt(1-ct*ct);V3 m=u1*(st*std::cos(ph))+u2*(st*std::sin(ph))+n*ct;V3 r=d-m*(2*dot(d,m));if(dot(r,ng)<=0)break;T*=V3(F/pS);d=norm(r);}else{T*=h.c*((1-F)/(1-pS));if(h.mat==M_LEAF&&g.f()<.35f)n=-n;d=World::cosH(n,g);if(h.mat==M_LEAF)off=h.p+(dot(ng,d)>0?ng:-ng)*2e-3f;else if(dot(d,ng)<=0)break;}
      o=off;b++;}
    (void)od;return L; }
  void basis(){cz=norm(cam.at-cam.pos);cx=norm(cross(cz,V3(0,1,0)));cy=cross(cx,cz);V3 rx=cx*std::cos(cam.roll)+cy*std::sin(cam.roll);cy=cy*std::cos(cam.roll)-cx*std::sin(cam.roll);cx=rx;}
  // turn the camera so that point p lands at (x,y) of the picture, both 0..1; k = how strongly
  void hold(V3 p,float x,float y,float k=1){V3 a0=cam.at;const int W=540,H=960;for(int i=0;i<4;i++){basis();float a,b,z;if(!project(p,a,b,z,W,H))return;float D=dot(cam.at-cam.pos,cz);cam.at+=cx*((a/W-x)*W/(cam.f*H)*D)-cy*((b/H-y)/cam.f*D);}cam.at=mix(a0,cam.at,k);basis();}
  bool project(V3 p,float&x,float&y,float&z,int W,int H)const{V3 d=p-cam.pos;z=dot(d,cz);if(z<.05f)return false;x=W*.5f+dot(d,cx)/z*cam.f*H;y=H*.5f-dot(d,cy)/z*cam.f*H;return true;}
  oidn::DeviceRef dv;oidn::BufferRef B[4];oidn::FilterRef F;int bw=0,bh=0;
  Img frame(int W,int H,uint32_t seed){ w.sunC=sunC;w.sun=sun;rtcReleaseScene(w.top);w.top=rtcNewScene(w.dev);w.obj.clear();for(size_t i=0;i<st.size();i++)w.add(*st[i].first,st[i].second,tint[i],1);size_t nb=w.bl.size();w.fast=true;for(auto&m:dyn)w.add(m,Xf(),V3(1),2);w.fast=false;w.commit();
    basis();
    Img I{W,H};I.c.assign(W*H,V3());I.a=I.n=I.c;I.z.assign(W*H,1e6f);
#pragma omp parallel for schedule(dynamic,4)
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){Rng g(uint64_t(j)*W+i+1+uint64_t(seed)*7919777);V3 L(0),A(0),N(0);float z=1e6f;for(int s=0;s<spp;s++){float px=i+(s+g.f())/spp,py=j+std::fmod(s*.618034f+g.f()/spp,1.f);V3 d=cz+cx*((px-W*.5f)/(cam.f*H))-cy*((py-H*.5f)/(cam.f*H));V3 o=cam.pos;if(cam.ap>0){V3 fp=o+d*cam.focus;float a=6.2831853f*g.f(),r=cam.ap*std::sqrt(g.f());o=o+cx*(r*std::cos(a))+cy*(r*std::sin(a));d=fp-o;}d=norm(d);V3 a,n;float zz;V3 c=path(o,d,g,a,n,zz);if(!std::isfinite(c.x+c.y+c.z))c=V3(0);if(!std::isfinite(a.x+a.y+a.z))a=V3(0);if(!std::isfinite(n.x+n.y+n.z))n=V3(0);/* one bad sample would become a black square */float m=std::max({c.x,c.y,c.z});if(m>8)c=c*(8/m);L+=c;A+=a;N+=n;z=std::min(z,zz);}int k=j*W+i;I.c[k]=L/float(spp);I.a[k]=A/float(spp);I.n[k]=N/float(spp);I.z[k]=z;}
    if(!dv){dv=oidn::newDevice(oidn::DeviceType::CPU);dv.commit();}size_t Z=W*H*12;if(bw!=W||bh!=H){bw=W;bh=H;for(auto&b:B)b=dv.newBuffer(Z);F=dv.newFilter("RT");F.setImage("color",B[0],oidn::Format::Float3,W,H);F.setImage("albedo",B[1],oidn::Format::Float3,W,H);F.setImage("normal",B[2],oidn::Format::Float3,W,H);F.setImage("output",B[3],oidn::Format::Float3,W,H);F.set("hdr",true);F.commit();}
    memcpy(B[0].getData(),I.c.data(),Z);memcpy(B[1].getData(),I.a.data(),Z);memcpy(B[2].getData(),I.n.data(),Z);F.execute();memcpy(I.c.data(),B[3].getData(),Z);
    puffs(I);while(w.bl.size()>nb){rtcReleaseScene(w.bl.back().second);w.bl.pop_back();}dyn.clear();fx.clear();return I; }
  void puffs(Img&I){ struct Q{float x,y,z,r;const Puffy*p;};std::vector<Q> q;for(auto&p:fx){float x,y,z;if(project(p.p,x,y,z,I.W,I.H)&&z>.15f)q.push_back({x,y,z,p.r/z*cam.f*I.H,&p});}std::sort(q.begin(),q.end(),[](const Q&a,const Q&b){return a.z>b.z;});
#pragma omp parallel for schedule(dynamic,16)
    for(int j=0;j<I.H;j++)for(auto&s:q){if(std::fabs(j-s.y)>s.r)continue;int x0=std::max(0,int(s.x-s.r)),x1=std::min(I.W-1,int(s.x+s.r));float near=sstep(.2f,.8f,s.z);for(int i=x0;i<=x1;i++){float dx=(i-s.x)/s.r,dy=(j-s.y)/s.r,r2=dx*dx+dy*dy;if(r2>1)continue;int k=j*I.W+i;float dep=clampf((I.z[k]-s.z)/(s.p->r*.7f)+.3f);if(dep<=0)continue;V3 n3(dx*1.5f+h01(s.p->s)*50,dy*1.5f+h01(hsh(s.p->s))*50,s.p->age*1.4f);float n=fbm(n3,3);float a=sstep(.05f,.85f,(1-std::sqrt(r2))*1.25f+n*.75f)*s.p->a*dep*near;if(a<=0)continue;
        if(s.p->fire){a*=sstep(.5f,1.7f,s.z);float lick=fbm(V3(n3.x*2.3f+n*1.2f,n3.y*1.5f+s.p->age*2.2f,n3.z),4);float hot=clampf(.42f+(.62f-std::sqrt(r2))*.75f+lick*1.25f);V3 g=hot<.45f?mix(V3(.20f,.035f,.02f),V3(.85f,.42f,.32f),hot/.45f):mix(V3(.85f,.42f,.32f),V3(1.25f,1.45f,1.9f),(hot-.45f)/.55f);a*=.55f+.45f*sstep(.12f,.5f,hot);I.c[k]=I.c[k]*(1-.80f*a)+s.p->c*g*(a*1.05f);}else{float lit=.62f+.38f*clampf(-dy*.7f-dx*.35f+n*.6f+.3f);I.c[k]=mix(I.c[k],s.p->c*lit,a);}}} }
};
inline V3 tone(V3 c){auto f=[](float x){x=std::max(0.f,x);return x<.55f?x:.55f+.45f*(1-std::exp(-(x-.55f)/.45f));};float l=lum(c);c=mix(V3(l),c,1.10f);return V3(f(c.x),f(c.y),f(c.z));}
// ---- fire, smoke, steam as functions of time
inline V3 heat(float t){return t<.25f?mix(V3(2.1f,1.45f,.55f),V3(1.75f,.72f,.10f),t*4):t<.6f?mix(V3(1.75f,.72f,.10f),V3(1.15f,.22f,.03f),(t-.25f)/.35f):mix(V3(1.15f,.22f,.03f),V3(.30f,.04f,.02f),clampf((t-.6f)/.4f));}
// flame thrown from o along d. t = seconds since it began, dur = how long it blows
inline void jet(std::vector<Puffy>&f,V3 o,V3 d,float t,float dur,float speed,float size,float life=.55f,uint32_t sd=1,int rate=170){d=norm(d);int n=int(std::min(t,dur)*rate);for(int i=std::max(0,int((t-life)*rate));i<n;i++){float b=i/float(rate),a=(t-b)/life;if(a<0||a>1)continue;Rng g(sd*1000+i);V3 u,v;World::onb(d,u,v);float th=g.r(0,6.283f),q=std::sqrt(g.f())*.20f;V3 dir=norm(d+u*(q*std::cos(th))+v*(q*std::sin(th)));float s=speed*life*(1-std::pow(1-a,1.7f))*g.r(.75f,1.1f);V3 p=o+dir*s+V3(0,.45f*a*a*life*speed*.25f,0);f.push_back({p,size*mixf(.16f,1.f,std::pow(a,.7f))*g.r(.7f,1.2f),heat(a),.62f*sstep(1.f,.6f,a),1,g.u(),t});}}
// standing fire
inline void blaze(std::vector<Puffy>&f,V3 o,float w,float h,float t,int n=70,uint32_t sd=3){for(int i=0;i<n;i++){Rng g(sd*77+i);float life=g.r(.45f,.9f),ph=std::fmod(t/life+g.f(),1.f);uint32_t cyc=uint32_t(t/life+h01(hsh(sd*77+i)));Rng q(sd*991+i*13+cyc);float an=q.r(0,6.283f),r=std::sqrt(q.f())*w;V3 p=o+V3(std::cos(an)*r*(1-.6f*ph),ph*h*q.r(.6f,1.1f),std::sin(an)*r*(1-.6f*ph));f.push_back({p,w*mixf(.55f,.22f,ph)*q.r(.7f,1.2f),heat(ph*.95f),.6f*sstep(0,.12f,ph)*sstep(1,.6f,ph),1,q.u(),t});}}
inline void smoke(std::vector<Puffy>&f,V3 o,float size,float t,float rise,V3 c,float a,float life=1.6f,int rate=12,float dur=1e9f,V3 drift=V3(.25f,0,0),uint32_t sd=5){int n=int(std::min(t,dur)*rate);for(int i=std::max(0,int((t-life)*rate));i<=n;i++){float b=i/float(rate);if(b>dur)break;float g0=(t-b)/life;if(g0<0||g0>1)continue;Rng g(sd*331+i);V3 p=o+V3(g.r(-.3f,.3f),0,g.r(-.3f,.3f))*size+V3(0,rise*life*g0,0)+drift*(g0*life);f.push_back({p,size*mixf(.35f,1.5f,g0)*g.r(.8f,1.2f),c,a*sstep(0,.12f,g0)*(1-g0),0,g.u(),t});}}
