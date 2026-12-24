// Round stone windmill with a shingled cap and four cream sails.
#pragma once
#include "../core/shapes.hpp"
namespace lake{
inline Mesh mill(){Mesh m;const int A=360,S=260;float H=2.25f;auto rad=[&](float t){return mixf(.66f,.46f,std::pow(t,.9f));};
  for(int j=0;j<=S;j++)for(int i=0;i<A;i++){float t=j/float(S),th=i*6.2831853f/A;float R=rad(t);float row=t*H/.115f;int ir=(int)std::floor(row);float u=th*R/.21f+(ir&1)*.5f+.3f*h01(hsh(ir));int iu=(int)std::floor(u);float fu=u-iu,fr=row-ir;float ed=std::min(std::min(fu,1-fu)*.21f,std::min(fr,1-fr)*.115f);float gr=1-sstep(.004f,.016f,ed);uint32_t h=hsh3(iu,ir,3);V3 n(std::cos(th),0,std::sin(th));V3 P=n*(R+.012f*(1-gr)+.010f*h01(h))+V3(0,t*H,0);float ns=fbm(P*9.f,4);V3 c=mix(hex(0x6a6a68),hex(0xa39d90),h01(hsh(h))*.8f+.2f*ns);c=c*(1+.35f*ns);c=mix(c,hex(0x3b3936),gr*.8f);c=mix(c,hex(0x6d7434),sstep(.35f,0,t+.3f*ns)*.45f);m.v(P,norm(n+V3(0,.09f,0)+V3(vnoise(P*22.f),vnoise(P*22.f+V3(4)),vnoise(P*22.f+V3(8)))*.35f),c,.95f);}
  for(int j=0;j<S;j++)for(int i=0;i<A;i++){uint32_t p=j*A+i,q=j*A+(i+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}
  // shingled cap
  uint32_t s=m.p.size();const int K=70;for(int j=0;j<=K;j++)for(int i=0;i<A;i++){float t=j/float(K),th=i*6.2831853f/A;float row=t*9;int ir=(int)row;float fr=row-ir;float R=.565f*std::pow(1-std::pow(t,1.7f),.62f)+.002f;float lip=.018f*(1-fr);int iu=(int)std::floor(th*14/std::max(.25f,1-t*.6f)+(ir&1)*.5f);uint32_t h=hsh3(iu,ir,9);V3 n(std::cos(th),0,std::sin(th));V3 c=mix(hex(0x5b3a2a),hex(0x8d6246),h01(h));c=c*(.55f+.55f*sstep(0,.35f,1-fr));m.v(n*(R+lip)+V3(0,H+t*.62f,0),norm(n+V3(0,.35f+1.4f*t*t,0)),c,.8f);}
  for(int j=0;j<K;j++)for(int i=0;i<A;i++){uint32_t p=s+j*A+i,q=s+j*A+(i+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}
  V3 cr=hex(0xe6dcc0),wd=hex(0x5d4430),dk=hex(0x15161a);auto win=[&](float th,float y,float w,float h){V3 n(std::cos(th),0,std::sin(th)),x(-std::sin(th),0,std::cos(th));float R=rad(y/H)+.012f;V3 c=n*R+V3(0,y,0);box(m,c,x*(w+.03f),V3(0,h+.03f,0),n*.03f,cr);box(m,c+n*.022f,x*w,V3(0,h,0),n*.014f,dk,.2f);};
  float f=1.5708f;win(f+.35f,1.18f,.06f,.085f);win(f-.55f,1.72f,.05f,.07f);win(f+.9f,1.75f,.05f,.07f);{V3 n(std::cos(f-.18f),0,std::sin(f-.18f)),x(-n.z,0,n.x);box(m,n*.665f+V3(0,.26f,0),x*.13f,V3(0,.27f,0),n*.03f,wd);}
  // four lattice sails
  V3 hub(-.10f,H+.18f,.80f),ax=norm(V3(-.22f,.06f,1));V3 X=norm(cross(V3(0,1,0),ax)),Y=cross(ax,X);beam(m,hub-ax*.7f,hub+ax*.05f,.045f,.045f,wd);for(int k=0;k<4;k++){float a=.42f+k*1.5707963f;V3 u=X*std::cos(a)+Y*std::sin(a),v=X*-std::sin(a)+Y*std::cos(a);float L=1.42f,w=.30f;beam(m,hub-u*.1f,hub+u*L,.022f,.022f,wd);for(int i=0;i<=11;i++){float t=.22f+i*(L-.24f)/11;beam(m,hub+u*t-v*.04f,hub+u*t+v*w,.007f,.007f,wd*1.2f,i);}for(int i=1;i<=3;i++)beam(m,hub+u*.22f+v*(w*i/3),hub+u*(L-.02f)+v*(w*i/3),.007f,.007f,wd*1.2f,i);uint32_t b=m.p.size();const int N=20;for(int j=0;j<=N;j++)for(int i=0;i<=6;i++){float t=mixf(.24f,L-.05f,j/float(N)),q=i/6.f*w*.96f;float bl=.035f*std::sin(q/w*3.1f)*std::sin((t-.2f)*2.5f);m.v(hub+u*t+v*q+ax*(.014f+bl),ax,hex(0xefe4c6)*(1+.10f*vnoise(V3(t*9,q*20,k))),.9f);}for(int j=0;j<N;j++)for(int i=0;i<6;i++){uint32_t p=b+j*7+i;m.t(p,p+1,p+8);m.t(p,p+8,p+7);}}
  return m;}
}
