// Wings for the lizard: small chicken wings with feathers, and giant skin wings on finger bones (also used by Quetzalcoatlus).
#pragma once
#include "../core/sculpt.hpp"
#include "../core/solids.hpp"
namespace wings{
// one feather lying along d, flat side facing n
inline void feather(Mesh&m,V3 o,V3 d,V3 n,float L,float w,V3 c0,V3 c1){d=norm(d);V3 s=norm(cross(d,n));n=cross(s,d);solid::sheet(m,10,6,[&](float u,float v){float k=(v-.5f)*2;float ww=w*std::pow(std::sin(3.1416f*std::min(1.f,.12f+u*.88f)),.55f);return o+d*(L*u*(1-.10f*k*k))+s*(ww*k)+n*(.10f*L*u*(1-u)+.12f*w*(1-k*k)-.12f*L*u*u);},[&](float u,float v,V3){float k=std::fabs(v-.5f)*2;return mix(c0,c1,clampf(u*1.1f-.2f))*(k<.12f?.82f:1.f)*(.94f+.06f*std::sin(u*40+k*9));},.6f);}
// flap in radians, up is positive; root = shoulder point, R = body turn
inline Mesh chicken(V3 root,const M3&R,int s,float size,float flap){Mesh m;m.mat=M_LEAF;V3 out=R*V3(.25f,std::sin(flap),s*std::cos(flap)),back=R*V3(1,0,0),up=norm(cross(back,out))*float(s>0?-1:1);if(dot(up,R*V3(0,1,0))<0)up=-up;V3 c0=hex(0xffffff),c1=hex(0xe8dcc6);
  for(int r=0;r<3;r++){int N=9-r*2;for(int i=0;i<N;i++){float t=i/float(N-1);V3 o=root+out*(size*(.06f+.50f*t*(1-.2f*r)))+up*(size*(.02f+.03f*r))+back*(size*.02f*r);V3 d=norm(back*mixf(1,.25f,t*t)+out*mixf(.10f,1.f,t*t));feather(m,o,d,up,size*mixf(.42f,.62f,t)*(1-.27f*r),size*.072f,c0,r==0?hex(0xf0a050):c1);}}
  std::vector<V3> p;for(int i=0;i<=8;i++)p.push_back(root+out*(size*.56f*i/8.f));solid::hose(m,p,[=](float t){return size*mixf(.075f,.035f,t);},[](float,V3){return hex(0xfff8ee);},.7f);return m;}
struct Arm{V3 sh,el,wr,tip,hip;int fingers=4;};
struct Look{V3 bone,skin,skin2;float thick=1;bool xray=false;};
inline void giant(std::vector<Mesh>&out,const Arm&a,const Look&k,float billow=.10f,V3 up=V3(0,1,0)){float S=len(a.tip-a.wr);std::vector<V3> T;V3 b=a.hip-a.wr;T.push_back(a.tip);for(int i=1;i<a.fingers;i++){float t=i/float(a.fingers);V3 d=norm(mix(norm(a.tip-a.wr),norm(b),t));T.push_back(a.wr+d*mixf(S,len(b)*1.02f,t)*(1-.05f*std::sin(3.14f*t)));}T.push_back(a.hip);
  Mesh sk;sk.mat=k.xray?M_XRAY:M_LEAF;
  for(size_t i=0;i+1<T.size();i++){V3 A=T[i],B=T[i+1],nn=norm(cross(A-a.wr,B-a.wr));if(dot(nn,up)<0)nn=-nn;solid::sheet(sk,26,16,[&](float u,float v){float q=u*(1-.24f*std::sin(3.14159f*v)*u*u);return a.wr+(mix(A,B,v)-a.wr)*q+nn*(billow*S*.5f*std::sin(3.14159f*v)*std::sin(3.14159f*std::min(1.f,u*.9f)));},[&](float u,float v,V3 p){if(k.xray)return hex(0x3fa7af);float n=.5f+.5f*fbm(V3(u*5+i*3,v*5,2),4);float vein=std::pow(std::fabs(std::sin(v*16+3*vnoise(V3(u*6,v*4,float(i))))),14.f)*.35f;V3 c=mix(k.skin,k.skin2,clampf(n*.5f+u*.6f));return c*(1-vein)*mixf(.55f,1,sstep(0,.10f,std::min(v,1-v)));},.6f);}
  // arm panel: shoulder, elbow, wrist, hip
  solid::sheet(sk,18,14,[&](float u,float v){V3 e=u<.5f?mix(a.sh,a.el,u*2):mix(a.el,a.wr,u*2-1);V3 h=mix(a.sh+(a.hip-a.sh)*.9f,a.hip,u);return mix(e,mix(h,a.wr,u*u*u*u),v);},[&](float u,float v,V3){return k.xray?hex(0x3fa7af):mix(k.skin,k.skin2,.4f*v+.2f*vnoise(V3(u*8,v*8,1)));},.6f);out.push_back(sk);
  Mesh bn;bn.mat=k.xray?M_STD:M_STD;auto rod=[&](V3 p,V3 q,float r0,float r1){std::vector<V3> P;for(int i=0;i<=8;i++)P.push_back(mix(p,q,i/8.f));solid::hose(bn,P,[=](float t){return k.thick*S*mixf(r0,r1,t)*(1+.5f*std::pow(std::fabs(2*t-1),8.f));},[&](float t,V3){return k.bone*(.85f+.2f*vnoise(V3(t*20,r0*99,1)));},.55f,12,norm(up+V3(.01f,.02f,.03f)));solid::ball(bn,q,V3(k.thick*S*r1*1.35f),k.bone,.55f,12);};
  rod(a.sh,a.el,.042f,.030f);rod(a.el,a.wr,.032f,.024f);for(size_t i=0;i+1<T.size();i++)rod(a.wr,T[i],i?.013f:.020f,.004f);if(a.fingers>1)spike(bn,a.wr,norm(a.wr-a.el+V3(-.6f,.3f,0)),S*.10f,S*.016f,hex(0x3a322c),hex(0x14110f));out.push_back(bn);}
// flap angle for both halves, fold 0 open .. 1 closed along the back
inline Arm arm(V3 sh,V3 hip,const M3&R,int s,float size,float flap,float tipLag,float fold,int fingers=4){auto dir=[&](float a,float back){return R*norm(V3(back,std::sin(a),s*std::cos(a)));};Arm A;A.sh=sh;A.hip=hip;A.fingers=fingers;float f=fold;A.el=sh+dir(flap+f*.9f,mixf(.35f,1.2f,f))*(size*.26f);A.wr=A.el+dir(flap*.8f+tipLag*.4f+f*1.0f,mixf(-.45f,-1.6f,f))*(size*.32f);A.tip=A.wr+dir(flap*.55f+tipLag+f*.3f,mixf(.55f,4.f,f))*(size*.62f);return A;}
}
