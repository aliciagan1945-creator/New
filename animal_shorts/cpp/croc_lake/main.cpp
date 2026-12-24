// Scene: a giant crocodile lifts its head out of the lake. Writes linear picture data; finish.cpp grades it and adds the graphics.
// usage: scene <mesh cell> <samples> <scale> <out.bin> [x0 y0 x1 y1]
#include <cstring>
#include <functional>
#include <chrono>
#include "croc.hpp"
#include "lake.hpp"
#include "render.hpp"
int main(int c,char**v){ float cell=atof(v[1]);int spp=atoi(v[2]);float sc=atof(v[3]);auto t0=std::chrono::steady_clock::now();auto tick=[&](const char*s){printf("%5.1fs %s\n",std::chrono::duration<float>(std::chrono::steady_clock::now()-t0).count(),s);fflush(stdout);};
  World w; Sky&s=w.sky; s.add(.115f,.300f,.115f,.050f,60,3);s.add(-.175f,.170f,.10f,.055f,55,8);s.add(.02f,.115f,.16f,.040f,60,12);s.add(.21f,.19f,.09f,.045f,45,21);s.add(-.215f,.235f,.13f,.075f,70,33);s.add(.10f,.205f,.12f,.060f,60,41);Rng cr(4);for(int i=0;i<26;i++){float a=cr.r(.4f,5.9f);if(a>3.1416f)a-=6.2832f;s.add(a,cr.r(.12f,.75f),cr.r(.15f,.5f),cr.r(.06f,.14f),50,100+i);}s.bake();
  // ---- crocodile
  const float S=1.20f,YAW=.70f,PITCH=-.06f;const V3 T(.50f,.74f,-6.05f);auto W=[&](V3 p){return rotY(rotZ(p*S,PITCH),YAW)+T;};auto IW=[&](V3 p){return rotZ(rotY(p-T,-YAW),-PITCH)/S;};
  Xf X;X.x=rotY(rotZ(V3(S,0,0),PITCH),YAW);X.y=rotY(rotZ(V3(0,S,0),PITCH),YAW);X.z=rotY(rotZ(V3(0,0,S),PITCH),YAW);X.t=T;
  Mesh skin=croc::build(cell,[&](V3 p){return W(p).y>-.22f;});tick("skin");printf("  %zu vertices\n",skin.p.size());
  for(size_t i=0;i<skin.p.size();i++){float y=W(skin.p[i]).y;float wet=sstep(.10f,.0f,y);skin.c[i]*=1-.45f*wet;skin.r[i]*=1-.45f*wet;}
  Mesh tee=croc::teeth(),ton=croc::tongue(),eye=croc::eyes();for(Mesh*m:{&skin,&tee,&ton,&eye})w.add(*m,X,V3(1),2);
  // beads of water on the skin
  Mesh drop;drop.mat=M_DROP;Rng g(9);auto ball=[&](Mesh&m,V3 p,V3 r,V3 col,float ro,int A){uint32_t b=m.p.size();int B=A*3/4;for(int i=0;i<=B;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/B,th=a*6.28318f/A;V3 n(std::sin(ph)*std::cos(th),std::cos(ph),std::sin(ph)*std::sin(th));m.v(p+n*r,norm(V3(n.x/r.x,n.y/r.y,n.z/r.z)),col,ro);}for(int i=0;i<B;i++)for(int a=0;a<A;a++){uint32_t p0=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p0,q,q+A);m.t(p0,q+A,p0+A);}};
  for(int k=0,n=0;k<60000&&n<300;k++){size_t i=size_t(g.f()*skin.p.size());V3 P=W(skin.p[i]),N=norm(X.vec(skin.n[i]));if(P.y<.12f||N.z<.05f||N.y<-.35f)continue;if(vnoise(P*3.5f)<-.05f)continue;float r=.0060f+.0085f*std::pow(g.f(),2.2f);ball(drop,P+N*r*.35f,V3(r,r*g.r(1,1.35f),r),V3(1),0,16);n++;}
  for(int k=0,n=0;k<400000&&n<26;k++){size_t i=size_t(g.f()*skin.p.size());V3 P=W(skin.p[i]),N=norm(X.vec(skin.n[i]));if(P.y<.05f||N.y>-.86f||P.z<-6.4f)continue;float r=g.r(.0045f,.0075f);ball(drop,P-V3(0,g.r(.01f,.16f),0),V3(r,r*g.r(1.4f,2.6f),r),V3(1),0,14);n++;}
  w.add(drop,Xf(),V3(1),4);
  // splash where the neck breaks the surface
  Mesh foam;for(int k=0;k<420000;k++){V3 P(g.r(.70f,1.75f),0,g.r(-6.6f,-4.7f));float d=croc::base(IW(P)).d*S;if(d<-.01f||d>.26f)continue;float side=sstep(.70f,1.25f,P.x);if(g.f()>side*std::exp(-d*9)*(.35f+1.3f*clampf(.5f+1.2f*fbm(V3(P.x*7,2,P.z*7),3))))continue;float up=std::pow(g.f(),2.6f)*(.06f+.30f*side)*std::exp(-d*3);P=P+V3(g.r(-.05f,.05f),up,g.r(-.05f,.05f));float r=.0016f+.0062f*std::pow(g.f(),5.f);ball(foam,P,V3(r*g.r(.8f,1.2f),r*g.r(.9f,1.9f),r),hex(0xe9fbff),.35f,6);}w.add(foam,Xf(),V3(1),4);tick("water beads and splash");
  // ---- land
  Mesh ter=lake::terrain(),hil=lake::hills(),mil=lake::mill(),jet=lake::jetty(),boa=lake::boat();w.add(ter,Xf(),V3(1),1);w.add(hil,Xf(),V3(1),1);
  auto gy=[&](float x,float z){return lake::ground(x,z);};
  w.add(mil,xf({2.55f,gy(2.55f,-24.5f)-.05f,-24.5f},1.22f,0),V3(1),1);
  w.add(jet,xf({-1.55f,.02f,-13.95f},1,.95f),V3(1),1);w.add(boa,xf({-1.72f,.03f,-12.7f},1.0f,.42f),V3(1),1);
  std::vector<lake::Tree> tr;tr.push_back(lake::tree(11,5.6f,.66f,hex(0x3f6a26),hex(0x6f9433),.060f,120));tr.push_back(lake::tree(23,5.4f,.74f,hex(0x7f8f2c),hex(0xb2b440),.060f,120));tr.push_back(lake::tree(37,6.0f,.60f,hex(0x2f5a2c),hex(0x557f38),.062f,120));tr.push_back(lake::bush(5,hex(0x5a9a28),hex(0x9ccc3c)));tr.push_back(lake::bush(6,hex(0x3f7630),hex(0x74a03a)));for(auto&t:tr)printf("  tree: %zu leaves\n",t.leaf.f.size()/2);
  struct P{float x,z,s,y;int k;};const P pl[]={{-4.75f,-20.8f,1.02f,.4f,0},{-3.0f,-22.0f,.98f,2.1f,1},{-6.4f,-25.5f,1.12f,1.2f,2},{-1.55f,-26.5f,.98f,3.0f,2},{-4.2f,-29.f,1.15f,.2f,2},{.15f,-29.f,.80f,4.f,0},{1.35f,-31.f,.92f,.7f,1},{3.55f,-30.f,1.12f,3.3f,2},{4.75f,-22.4f,1.10f,5.2f,2},{4.3f,-29.f,1.0f,1.0f,0},{6.6f,-27.f,1.2f,2.f,1},{1.2f,-33.f,.7f,1,2}};
  auto put=[&](int k,V3 p,float s,float y,V3 t){w.add(tr[k].leaf,xf(p,s,y),t,1);if(!tr[k].wood.p.empty())w.add(tr[k].wood,xf(p,s,y),V3(1),1);};for(auto&p:pl)put(p.k,{p.x,gy(p.x,p.z)-.05f,p.z},p.s,p.y,V3(1));
  Rng b(31);for(int i=0;i<46;i++){float x=b.r(-7.5f,7.5f),z=b.r(-24,-17.2f);if(std::fabs(x-2.55f)<1.1f&&z>-25)continue;if(x<-2.2f&&z>-18.6f)continue;put(b.f()<.55f?3:4,{x,gy(x,z)-.1f,z},b.r(.55f,1.25f),b.r(0,6),V3(b.r(.85f,1.15f)));}
  std::vector<Mesh> tu;for(int i=0;i<5;i++)tu.push_back(lake::tuft(50+i,46,.20f,.13f,hex(0x7e8a30),hex(0xb9bb55)));for(int i=0;i<3;i++)tu.push_back(lake::tuft(70+i,44,.75f,.22f,hex(0x5f8f2c),hex(0xa3c04a)));for(int i=0;i<5200;i++){float x=b.r(-7,7),z=b.r(-23,-14.4f);float d=lake::shore(x)-z;if(d<.12f)continue;if(fbm(V3(x*.9f,3,z*.9f),3)<-.12f)continue;int k=int(b.f()*5);w.add(tu[k],xf({x,gy(x,z),z},b.r(.45f,1.0f),b.r(0,6)),V3(b.r(.8f,1.15f)),1);}
  for(int i=0;i<120;i++){float x=b.f()<.5f?b.r(-.6f,1.4f):b.r(2.2f,6.f);float z=lake::shore(x)+b.r(-.25f,.22f);w.add(tu[5+int(b.f()*3)],xf({x,gy(x,z)-.03f,z},b.r(.6f,1.15f),b.r(0,6)),V3(b.r(.85f,1.15f)),1);}
  std::vector<Mesh> rk;for(int i=0;i<6;i++)rk.push_back(lake::rock(i+3,i%2?hex(0x5b4b40):hex(0x77664f)));for(int i=0;i<62;i++){float x=b.r(-6.5f,6.5f),d=std::pow(b.f(),2.f)*4.5f;float z=lake::shore(x)-d+.12f;float q=b.r(.07f,.24f)*(b.f()<.12f?2.f:1.f);w.add(rk[int(b.f()*6)],xf({x,gy(x,z)+q*.15f,z},q,b.r(0,6)),V3(b.r(.7f,1.2f)),1);}
  // ---- water
  V3 cen(.55f,0,-6.f);auto H=[&](float x,float z){return lake::wave(x,z,cen);};Mesh wat;wat.mat=M_WATER;const int NX=620,NZ=1500;for(int j=0;j<=NZ;j++)for(int i=0;i<=NX;i++){float t=j/float(NZ);float z=-.75f*std::pow(16.5f/.75f,t);float x=(i/float(NX)*2-1)*(.25f*-z+.35f);float d=-z;V3 col=mix(hex(0x077c88),hex(0x1a8580),sstep(2.2f,5.5f,d));col=mix(col,hex(0x4c9676),sstep(6.f,13.5f,d));col=col*(1+.30f*fbm(V3(x*.9f,6,z*1.4f),4));{float nr=sstep(5.0f,2.6f,d);float fz=std::pow(3.2f/std::max(d,.8f),.75f);V3 q0(x*2.0f*fz+.5f*fbm(V3(x*2,1,z*2),3),3,std::log(d)*9.5f);float ri=1-std::fabs(fbm(q0,3))*3.2f;float pa=sstep(.55f,.95f,ri)*sstep(-.05f,.25f,fbm(V3(x*1.3f*fz,9,std::log(d)*5.f),3));col=mix(col,hex(0x63cdec),pa*nr*.85f);float br=sstep(.10f,.42f,fbm(V3(x*1.6f,14,z*2.6f),3));col=mix(col,hex(0x4f6f6e),br*nr*.75f);float ln=std::exp(-std::pow((z+3.55f+.10f*fbm(V3(x*2,4,0),3))/.035f,2.f))*sstep(.55f,-.2f,x);col=mix(col,hex(0x8fe0f5),ln*.9f);}float fo=0;if(std::fabs(z-cen.z)<2.2f&&x>-1.6f){V3 q=IW(V3(x,0,z));float dc=croc::base(q).d*S;float nn=.5f+.7f*fbm(V3(x*13,1,z*13),4)+.25f*fbm(V3(x*42,1,z*42),3);float nk=sstep(.70f,1.2f,x);fo=sstep(mixf(.030f,.34f,nk),0,dc)*sstep(.18f,.62f,nn+.35f*nk*sstep(.12f,0,dc))*(.45f+.5f*nk);}wat.v({x,H(x,z),z},{0,1,0},col,fo);}
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){uint32_t a=j*(NX+1)+i;wat.t(a,a+1,a+NX+2);wat.t(a,a+NX+2,a+NX+1);}w.add(wat,Xf(),V3(1),3);
  w.waterN=[&](float x,float z){float e=.002f+.0006f*-z;return norm(V3(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)));};
  w.commit();tick("scene built");Cam C;C.focus=5.6f;C.ap=.0065f; Img I=c>8?render(w,C,spp,sc,atoi(v[5]),atoi(v[6]),atoi(v[7]),atoi(v[8])):render(w,C,spp,sc);tick("rendered");
  FILE*f=fopen(v[4],"wb");fwrite(&I.W,4,1,f);fwrite(&I.H,4,1,f);fwrite(I.c.data(),12,I.c.size(),f);fwrite(I.z.data(),4,I.z.size(),f);fwrite(I.id.data(),4,I.id.size(),f);fclose(f);
  auto pr=[&](const char*n,V3 l){V3 p=W(l);printf("  %s at 480-px screen %.0f,%.0f\n",n,(C.cx+p.x/-p.z*C.f)/2.25f,(C.cy-(p.y-C.pos.y)/-p.z*C.f)/2.25f);};pr("snout tip",{-1.12f,.05f,0});pr("nostril",{-1.035f,.25f,.066f});pr("eye",croc::EYE);pr("brow top",{.07f,.38f,.22f}); }
