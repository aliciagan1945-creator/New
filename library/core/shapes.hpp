// Building pieces shared by the objects: plank/box, beam, tube, ball.
#pragma once
#include "vec.hpp"
namespace lake{
inline void box(Mesh&m,V3 c,V3 hx,V3 hy,V3 hz,V3 col,float r=.8f,float wob=0,uint32_t seed=1){ Rng g(seed);V3 P[8];for(int i=0;i<8;i++)P[i]=c+hx*(i&1?1.f:-1.f)+hy*(i&2?1.f:-1.f)+hz*(i&4?1.f:-1.f)+V3(g.r(-wob,wob),g.r(-wob,wob),g.r(-wob,wob)); const int F[6][4]={{0,2,3,1},{4,5,7,6},{0,1,5,4},{2,6,7,3},{0,4,6,2},{1,3,7,5}};
  for(auto&f:F){V3 n=norm(cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]]));V3 cc=(P[f[0]]+P[f[2]])*.5f;if(dot(n,cc-c)<0)n=-n;float k=g.r(.86f,1.1f);uint32_t a=m.v(P[f[0]],n,col*k,r),b=m.v(P[f[1]],n,col*k*.94f,r),d=m.v(P[f[2]],n,col*k*1.05f,r),e=m.v(P[f[3]],n,col*k,r);m.t(a,b,d);m.t(a,d,e);} }
inline void beam(Mesh&m,V3 a,V3 b,float w,float h,V3 col,uint32_t s=1,float wob=0){V3 d=(b-a)*.5f;V3 z=norm(d);V3 up=std::fabs(z.y)>.9f?V3(1,0,0):V3(0,1,0);V3 x=norm(cross(up,z)),y=cross(z,x);box(m,(a+b)*.5f,x*w,y*h,d,col,.85f,wob,s);}
inline void tube(Mesh&m,V3 a,V3 b,float r0,float r1,V3 col,int A=9){V3 z=norm(b-a),x=norm(cross(std::fabs(z.y)>.9f?V3(1,0,0):V3(0,1,0),z)),y=cross(z,x);uint32_t s=m.p.size();for(int e=0;e<2;e++)for(int i=0;i<A;i++){float t=i*6.2831853f/A;V3 n=x*std::cos(t)+y*std::sin(t);V3 P=(e?b:a)+n*(e?r1:r0);m.v(P,n,col*(.8f+.4f*h01(hsh3(int(P.x*40),int(P.y*9),int(P.z*40)))),.9f);}for(int i=0;i<A;i++){uint32_t p=s+i,q=s+(i+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}}
inline void ball(Mesh&m,V3 p,V3 r,V3 col,float ro,int A){uint32_t b=m.p.size();int B=A*3/4;for(int i=0;i<=B;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/B,th=a*6.28318f/A;V3 n(std::sin(ph)*std::cos(th),std::cos(ph),std::sin(ph)*std::sin(th));m.v(p+n*r,norm(V3(n.x/r.x,n.y/r.y,n.z/r.z)),col,ro);}for(int i=0;i<B;i++)for(int a=0;a<A;a++){uint32_t p0=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p0,q,q+A);m.t(p0,q+A,p0+A);}}
}
