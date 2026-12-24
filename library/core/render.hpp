// Path tracer on Embree: sun with soft shadows, sky light, GGX skin, two-sided leaves, water, lens blur. Denoised with Open Image Denoise.
#pragma once
#include "vec.hpp"
#include <functional>
#include <cstring>
#include "sky.hpp"
#include <embree4/rtcore.h>
#include <OpenImageDenoise/oidn.hpp>
#include <cstdio>
#include <omp.h>
struct Xf{V3 x{1,0,0},y{0,1,0},z{0,0,1},t{0,0,0};V3 vec(V3 a)const{return x*a.x+y*a.y+z*a.z;}V3 pt(V3 a)const{return vec(a)+t;}};
inline Xf xf(V3 pos,float s,float yaw){return {rotY(V3(s,0,0),yaw),V3(0,s,0),rotY(V3(0,0,s),yaw),pos};}
struct Obj{const Mesh*m;Xf x;V3 tint{1,1,1};int id;};
struct World{ RTCDevice dev;RTCScene top;std::vector<Obj> obj;std::vector<std::pair<const Mesh*,RTCScene>> bl;Sky sky;V3 sun=norm(V3(-.40f,.52f,.80f));V3 sunC=V3(3.5f,3.2f,2.75f);float skyK=.95f;bool cutout=false; /* cutout: no sky behind the object, for transparent pictures */std::function<V3(float,float)> waterN;
  World(){dev=rtcNewDevice(nullptr);top=rtcNewScene(dev);}
  RTCScene blas(const Mesh*m){for(auto&b:bl)if(b.first==m)return b.second;RTCScene s=rtcNewScene(dev);RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);float*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m->p.size());memcpy(v,m->p.data(),m->p.size()*12);uint32_t*i=(uint32_t*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m->f.size());memcpy(i,m->f.data(),m->f.size()*12);rtcCommitGeometry(g);rtcAttachGeometry(s,g);rtcReleaseGeometry(g);rtcCommitScene(s);bl.push_back({m,s});return s;}
  void add(const Mesh&m,Xf x,V3 tint,int id){RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(g,blas(&m));rtcSetGeometryTimeStepCount(g,1);float t[12]={x.x.x,x.x.y,x.x.z,x.y.x,x.y.y,x.y.z,x.z.x,x.z.y,x.z.z,x.t.x,x.t.y,x.t.z};rtcSetGeometryTransform(g,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,t);rtcCommitGeometry(g);rtcAttachGeometryByID(top,g,obj.size());rtcReleaseGeometry(g);obj.push_back({&m,x,tint,id});}
  void commit(){rtcCommitScene(top);}
  struct Hit{float t;V3 p,n,ng,c;float r;int mat,id;};
  bool trace(V3 o,V3 d,float tn,Hit&h)const{RTCRayHit q;q.ray={o.x,o.y,o.z,tn,d.x,d.y,d.z,0,1e9f,~0u,0,0};q.hit.geomID=q.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(top,&q);if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;const Obj&b=obj[q.hit.instID[0]];const Mesh&m=*b.m;auto&f=m.f[q.hit.primID];float u=q.hit.u,v=q.hit.v,w=1-u-v;h.t=q.ray.tfar;h.p=o+d*h.t;h.n=norm(b.x.vec(m.n[f[0]]*w+m.n[f[1]]*u+m.n[f[2]]*v));h.ng=norm(b.x.vec(cross(m.p[f[1]]-m.p[f[0]],m.p[f[2]]-m.p[f[0]])));h.c=(m.c[f[0]]*w+m.c[f[1]]*u+m.c[f[2]]*v)*b.tint;h.r=m.r[f[0]]*w+m.r[f[1]]*u+m.r[f[2]]*v;h.mat=m.mat;h.id=b.id;if(dot(h.ng,h.n)<0)h.ng=-h.ng;return true;}
  bool occ(V3 o,V3 d,float tf=1e9f)const{RTCRay r={o.x,o.y,o.z,1e-3f,d.x,d.y,d.z,0,tf,~0u,0,0};rtcOccluded1(top,&r);return r.tfar<0;}
  static void onb(V3 n,V3&a,V3&b){a=norm(std::fabs(n.x)>.7f?cross(n,V3(0,1,0)):cross(n,V3(1,0,0)));b=cross(n,a);}
  static V3 cosH(V3 n,Rng&g){float a=6.2831853f*g.f(),r2=g.f(),r=std::sqrt(r2);V3 u,v;onb(n,u,v);return norm(u*(r*std::cos(a))+v*(r*std::sin(a))+n*std::sqrt(1-r2));}
  V3 sunDir(Rng&g)const{V3 u,v;onb(sun,u,v);float a=6.2831853f*g.f(),r=.022f*std::sqrt(g.f());return norm(sun+u*(r*std::cos(a))+v*(r*std::sin(a)));}
  static float D(float nh,float a){float a2=a*a,k=nh*nh*(a2-1)+1;return a2/(3.14159f*k*k);} static float G1(float c,float a){float k=a*.5f;return c/(c*(1-k)+k);}
  static float fres(float c,float f0){float x=1-clampf(c);return f0+(1-f0)*x*x*x*x*x;}
  V3 haze(V3 L,float t)const{float k=1-std::exp(-std::max(0.f,t-13)*.0085f);return mix(L,hex(0x8fbce6)*.80f,k);}
  // waterBody: colour seen inside the lake
  V3 path(V3 o,V3 d,Rng&g,V3&alb,V3&nor,float&depth,int&id)const{ V3 T(1),L(0);bool first=true;float dist=0;alb=V3(1);nor=V3(0);depth=1e6f;id=0;bool spec=true,clear=true;
    for(int b=0;b<9;b++){ Hit h; if(!trace(o,d,1e-4f,h)){if((b==0||clear)&&cutout){id=0;alb=V3(0);break;}V3 s=(b==0?sky.eval(d):sky.look(d));if(b==0){alb=s;L+=T*s;}else L+=T*s*skyK;break;}
      if(b==0){depth=h.t;id=h.id;}if(h.mat!=M_DROP)clear=false; dist+=h.t; V3 n=dot(h.n,d)>0&&h.mat!=M_WATER&&h.mat!=M_DROP?-h.n:h.n;V3 ng=dot(h.ng,d)>0?-h.ng:h.ng; V3 v=-d;
      if(h.mat==M_WATER){ V3 wn=waterN(h.p.x,h.p.z);if(first){nor=wn;} float foam=h.r;float c=clampf(dot(wn,v),.02f,1);float F=fres(c,.028f);F=std::min(F*1.35f,.86f);
        if(foam>0&&g.f()<foam){V3 fc=hex(0xd9f3f8);if(first){alb=fc;first=false;}V3 l=sunDir(g);float nl=dot(wn,l);if(nl>0&&!occ(h.p+wn*.002f,l))L+=T*fc*sunC*(nl/3.14159f);T*=fc;d=cosH(wn,g);o=h.p+wn*.002f;spec=false;first=false;continue;}
        if(g.f()<F){V3 r=d-wn*(2*dot(d,wn));if(r.y<.01f){r.y=.01f+.02f*g.f();r=norm(r);}if(first){alb=mix(V3(1),h.c,.3f);}o=h.p+V3(0,1,0)*.002f;d=r;T*=V3(.90f,.97f,.97f);spec=true;first=false;continue;}
        // see a little way into the lake, then its own colour
        float eta=1/1.33f,ci=dot(wn,v),k=1-eta*eta*(1-ci*ci);V3 r=norm(d*eta+wn*(eta*ci-std::sqrt(std::max(k,0.f))));Hit q;float tr=0;if(trace(h.p-V3(0,1,0)*.004f,r,1e-4f,q)&&q.mat!=M_WATER){tr=std::exp(-q.t*5.5f);}
        V3 l=sunDir(g);float vis=occ(h.p+V3(0,.003f,0),l)?0.f:1.f;V3 up=cosH(V3(0,1,0),g);float so=occ(h.p+V3(0,.003f,0),up)?.35f:1.f;V3 body=h.c*(.50f*vis+.50f*so); if(first){alb=h.c;first=false;}
        if(tr>.02f){V3 under=q.c*V3(.45f,.85f,.85f)*(.35f+.65f*vis)*clampf(.4f+.6f*q.n.y);body=mix(body,under,tr);}L+=T*body;break; }
      if(h.mat==M_DROP){bool in=dot(h.n,d)>0;V3 nn=in?-h.n:h.n;float eta=in?1.33f:1/1.33f;float ci=-dot(nn,d),k=1-eta*eta*(1-ci*ci);float F=k<0?1:fres(in?std::sqrt(std::max(0.f,k)):ci,.02f);if(b==0){V3 l=sunDir(g);V3 hh=norm(l+v);float s=std::pow(clampf(dot(hh,nn)),180.f);L+=T*sunC*s*1.2f;alb=V3(.8f);nor=nn;first=false;} if(g.f()<F){d=d-nn*(2*dot(d,nn));o=h.p+nn*.0008f;clear=false;}else{d=norm(d*eta+nn*(eta*ci-std::sqrt(std::max(0.f,k))));o=h.p-nn*.0008f;}spec=true;continue;}
      if(first){alb=h.c;nor=n;first=false;}
      float a=std::max(h.r*h.r,.0016f);float nv=clampf(dot(n,v),.02f,1); V3 l=sunDir(g);float nl=dot(n,l); V3 off=h.p+ng*(4e-4f+h.t*2e-5f);
      if(h.mat==M_LEAF){ V3 off2=h.p+(dot(ng,l)>0?ng:-ng)*2e-3f;if(!occ(off2,l)){float w=nl>0?.62f*nl:.48f*-nl;V3 c=nl>0?h.c:h.c*V3(1.15f,1.25f,.55f);L+=T*c*sunC*(w/3.14159f*1.35f);} bool tr=g.f()<.38f;T*=tr?h.c*V3(1.1f,1.2f,.6f):h.c;V3 m=tr?-n:n;d=cosH(m,g);o=h.p+(dot(ng,d)>0?ng:-ng)*2e-3f;spec=false;}
      else { if(nl>0&&dot(ng,l)>0&&!occ(off,l)){V3 hh=norm(l+v);float F=fres(dot(hh,v),.04f);float sp=D(clampf(dot(n,hh)),a)*F*G1(nl,a)*G1(nv,a)/(4*nv*nl);sp=std::min(sp,h.mat==M_EYE?60.f:6.f);L+=T*sunC*nl*(h.c*((1-F)/3.14159f)+V3(sp));}
        float F=fres(nv,.04f)*(1-.6f*h.r);float pS=clampf(F,.05f,.9f); if(g.f()<pS){V3 u1,u2;onb(n,u1,u2);float x=g.f(),ph=6.2831853f*g.f();float ct=std::sqrt((1-x)/(1+(a*a-1)*x)),st=std::sqrt(1-ct*ct);V3 m=u1*(st*std::cos(ph))+u2*(st*std::sin(ph))+n*ct;V3 r=d-m*(2*dot(d,m));if(dot(r,ng)<=0)break;T*=V3(F/pS);d=norm(r);}else{T*=h.c*((1-F)/(1-pS));d=cosH(n,g);if(dot(d,ng)<=0)break;}o=off;spec=false;}
      if(b>2){float p=clampf(std::max({T.x,T.y,T.z}),.05f,.95f);if(g.f()>p)break;T=T/p;} if(b>=5&&!spec)break; }
    return L; }
};
struct Cam{V3 pos{0,.69f,0};float f=2640,cx=540,cy=960,focus=6,ap=.012f,pitch=0,yaw=0;int W=1080,H=1920;};
struct Img{int W,H;std::vector<V3> c,a,n;std::vector<float> z,al;std::vector<int> id;};
inline Img render(const World&w,Cam c,int spp,float scale,int x0=0,int y0=0,int x1=0,int y1=0){ int W=int(c.W*scale),H=int(c.H*scale);if(!x1){x1=c.W;y1=c.H;}int X0=int(x0*scale),Y0=int(y0*scale),X1=int(x1*scale),Y1=int(y1*scale);Img I{W,H};I.c.assign(W*H,V3());I.a=I.n=I.c;I.z.assign(W*H,1e6f);I.id.assign(W*H,0);I.al.assign(W*H,0);
#pragma omp parallel for schedule(dynamic,4)
  for(int j=Y0;j<Y1;j++)for(int i=X0;i<X1;i++){Rng g(uint64_t(j)*W+i+1);V3 L(0),A(0),N(0);float z=0,hits=0;int id0=0;int sq=std::max(1,(int)std::sqrt((float)spp));for(int s=0;s<spp;s++){float px=(i+((s%sq)+g.f())/sq)/scale,py=(j+((s/sq%sq)+g.f())/sq)/scale;V3 d((px-c.cx)/c.f,-(py-c.cy)/c.f,-1);V3 fp=d*c.focus;float a=6.2831853f*g.f(),r=c.ap*std::sqrt(g.f());V3 lo(r*std::cos(a),r*std::sin(a),0);d=norm(fp-lo);d=rotY(rotX(d,c.pitch),c.yaw);V3 o=c.pos+rotY(rotX(lo,c.pitch),c.yaw);V3 al,no;float de;int id;V3 l=w.path(o,d,g,al,no,de,id);if(!w.cutout)l=w.haze(l,id?std::min(de,1e5f):0);float m=std::max({l.x,l.y,l.z});if(m>12)l=l*(12/m);if(!(m==m))l=V3(0);L+=l;A+=al;N+=no;hits+=id>0;if(s==0){z=de;id0=id;}}
    int k=j*W+i;I.c[k]=L/float(spp);I.a[k]=A/float(spp);I.n[k]=N/float(spp);I.z[k]=z;I.id[k]=id0;I.al[k]=hits/spp;}
  oidn::DeviceRef dv=oidn::newDevice(oidn::DeviceType::CPU);dv.commit();size_t B=W*H*12;auto bc=dv.newBuffer(B),ba=dv.newBuffer(B),bn=dv.newBuffer(B),bo=dv.newBuffer(B);memcpy(bc.getData(),I.c.data(),B);memcpy(ba.getData(),I.a.data(),B);memcpy(bn.getData(),I.n.data(),B);
  auto F=dv.newFilter("RT");F.setImage("color",bc,oidn::Format::Float3,W,H);F.setImage("albedo",ba,oidn::Format::Float3,W,H);F.setImage("normal",bn,oidn::Format::Float3,W,H);F.setImage("output",bo,oidn::Format::Float3,W,H);F.set("hdr",true);F.commit();F.execute();const char*e;if(dv.getError(e)!=oidn::Error::None)printf("oidn %s\n",e);memcpy(I.c.data(),bo.getData(),B);return I; }
