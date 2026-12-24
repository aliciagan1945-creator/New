// Smooth building pieces: turned shapes, rounded boxes, bent tubes, and a sheet from a function.
#pragma once
#include <functional>
#include "shapes.hpp"
namespace solid{
using lake::box;using lake::tube;using lake::ball;using lake::beam;
// sheet from f(u,v), normals worked out from neighbours
inline void sheet(Mesh&m,int U,int V,const std::function<V3(float,float)>&f,const std::function<V3(float,float,V3)>&col,float rough){uint32_t b=m.p.size();std::vector<V3>P((U+1)*(V+1));for(int j=0;j<=V;j++)for(int i=0;i<=U;i++)P[j*(U+1)+i]=f(i/float(U),j/float(V));auto at=[&](int i,int j){return P[std::clamp(j,0,V)*(U+1)+std::clamp(i,0,U)];};for(int j=0;j<=V;j++)for(int i=0;i<=U;i++){V3 n=norm(cross(at(i+1,j)-at(i-1,j),at(i,j+1)-at(i,j-1)));m.v(at(i,j),n,col(i/float(U),j/float(V),at(i,j)),rough);}for(int j=0;j<V;j++)for(int i=0;i<U;i++){uint32_t a=b+j*(U+1)+i;m.t(a,a+1,a+U+2);m.t(a,a+U+2,a+U+1);}}
// turned on a lathe: profile of (radius,height)
inline void lathe(Mesh&m,V3 o,const std::vector<std::array<float,2>>&pr,V3 c,float r,int A=36,V3 ax=V3(1)){uint32_t b=m.p.size();int S=pr.size();for(int i=0;i<S;i++){auto p0=pr[std::max(0,i-1)],p1=pr[std::min(S-1,i+1)];float dr=p1[0]-p0[0],dh=p1[1]-p0[1];for(int a=0;a<A;a++){float t=a*6.28318f/A;V3 n=norm(V3(std::cos(t)*dh,-dr,std::sin(t)*dh));m.v(o+V3(std::cos(t)*pr[i][0]*ax.x,pr[i][1]*ax.y,std::sin(t)*pr[i][0]*ax.z),n,c,r);}}for(int i=0;i+1<S;i++)for(int a=0;a<A;a++){uint32_t p=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}}
// box with round edges
inline void rbox(Mesh&m,V3 c,V3 h,float r,V3 col,float ro=.4f,float yaw=0,float tilt=0){uint32_t b=m.p.size();const int A=24,S=13;for(int i=0;i<S;i++)for(int a=0;a<A;a++){float ph=(i+.0f)*3.14159f/(S-1),t=(a+.5f)*6.28318f/A;V3 n(std::sin(ph)*std::cos(t),std::cos(ph),std::sin(ph)*std::sin(t));if(i==S/2)n.y=0;V3 s(std::cos(t)>0?1:-1,i<S/2?1:i==S/2?0:-1,std::sin(t)>0?1:-1);V3 p=s*(h-V3(r))+n*r;if(i==S/2)p.y=0;m.v(c+rotY(rotZ(p,tilt),yaw),rotY(rotZ(n,tilt),yaw),col,ro);}for(int i=0;i+1<S;i++)for(int a=0;a<A;a++){uint32_t p=b+i*A+a,q=b+i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}for(int e=0;e<2;e++){uint32_t k=b+(e?S-1:0)*A;m.t(k+0,k+A/4,k+A/2);m.t(k+0,k+A/2,k+3*A/4);}}
// tube through points
inline void hose(Mesh&m,const std::vector<V3>&p,const std::function<float(float)>&r,const std::function<V3(float,V3)>&c,float ro,int A=14,V3 up=V3(0,1,0)){uint32_t b=m.p.size();int S=p.size();for(int i=0;i<S;i++){V3 z=norm(p[std::min(i+1,S-1)]-p[std::max(i-1,0)]),x=norm(cross(up,z)),y=cross(z,x);float t=i/float(S-1);for(int a=0;a<A;a++){float th=a*6.28318f/A;V3 n=x*std::cos(th)+y*std::sin(th);m.v(p[i]+n*r(t),n,c(t,V3(std::cos(th),std::sin(th),0)),ro);}}for(int i=0;i+1<S;i++)for(int a=0;a<A;a++){uint32_t q=b+i*A+a,w=b+i*A+(a+1)%A;m.t(q,w,w+A);m.t(q,w+A,q+A);}}
inline Mesh moved(Mesh m,Xf x){for(auto&p:m.p)p=x.pt(p);for(auto&n:m.n)n=norm(x.vec(n));return m;}
inline void join(Mesh&a,const Mesh&b){uint32_t o=a.p.size();a.p.insert(a.p.end(),b.p.begin(),b.p.end());a.n.insert(a.n.end(),b.n.begin(),b.n.end());a.c.insert(a.c.end(),b.c.begin(),b.c.end());a.r.insert(a.r.end(),b.r.begin(),b.r.end());for(auto f:b.f)a.t(f[0]+o,f[1]+o,f[2]+o);}
}
