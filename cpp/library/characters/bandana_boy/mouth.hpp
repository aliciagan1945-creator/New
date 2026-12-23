// FACE PIECE: the mouth. A line, or a closed shape filled with teeth and tongue.
#pragma once
#include "../../core/ink2d.hpp"
struct MouthLook { std::vector<V> path; bool closed=false; std::vector<std::pair<V,V>> extra; bool gritted=false; float teethY=9; V tongue; };
inline void paintMouth(Ink2D&k,float x,float y,const MouthLook&m){
  size_t n=m.path.size(); float d=1e9f; bool in=false;
  for(size_t i=0;i+(m.closed?0:1)<n;i++){ V a=m.path[i],b=m.path[(i+1)%n]; d=min(d,segDist(x,y,a,b)); if((a.y>y)!=(b.y>y)&&x<a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)) in=!in; }
  if(m.closed&&in){ k.over(m.gritted?hex(0xfdf1d2):hex(0x5e1f28),1);
    if(!m.gritted){ k.over(hex(0xe8705f),1-ss(.97f,1.03f,hypotf((x-m.tongue.x)/.055f,(y-m.tongue.y)/.032f))); k.over(hex(0xfdf1d2),ss(m.teethY-.001f,m.teethY+.001f,y)); } }
  float w=MOUTH; for(auto&e:m.extra){ float t=segDist(x,y,e.first,e.second); if(m.gritted) k.line(in?t:9,.0065f,FACE_INK); else d=min(d,t); }
  k.line(d,w,FACE_INK); }
// ---- the shapes
template<class F> std::vector<V> curve(F f,int n=16){ std::vector<V> p; for(int i=0;i<=n;i++) p.push_back(f(i*2.f/n-1)); return p; }      // f(u), u = -1 left to +1 right
template<class F,class G> std::vector<V> lips(F top,G bottom,int n=16){ auto p=curve(top,n),q=curve(bottom,n); p.insert(p.end(),q.rbegin(),q.rend()); return p; }
inline MouthLook mouthCalm(){ MouthLook m; for(int i=0;i<=8;i++){ float t=i/8.f; m.path.push_back({-.060f+.125f*t,.108f-.018f*sinf(t*2.7f)+.018f*t,0}); } m.extra={{{.055f,.134f,0},{.076f,.110f,0}}}; return m; }
inline MouthLook mouthNeutral(){ MouthLook m; m.path=curve([](float u){return V(.056f*u,.116f+.006f*u*u,0);}); return m; }
inline MouthLook mouthHappy(){ MouthLook m; m.closed=true; m.path=lips([](float u){return V(.102f*u,.150f+.016f*u*u,0);},[](float u){return V(.102f*u,.166f-.100f*powf(max(0.f,1-u*u),.55f),0);}); m.teethY=.130f; m.tongue={.008f,.072f,0}; m.extra={{{-.112f,.180f,0},{-.092f,.157f,0}},{{.112f,.180f,0},{.092f,.157f,0}}}; return m; }
inline MouthLook mouthAngry(){ MouthLook m; m.closed=m.gritted=true; m.path=lips([](float u){return V(.090f*u,.152f-.026f*u*u,0);},[](float u){return V((.090f-.004f)*u,.098f-.022f*u*u,0);}); for(int i=0;i<8;i++){ auto P=[](float u){return V(.092f*u,.126f-.024f*u*u,0);}; m.extra.push_back({P(i/4.f-1),P((i+1)/4.f-1)}); } for(float u:{-.66f,-.22f,.22f,.66f}) m.extra.push_back({{.090f*u,.160f,0},{.088f*u,.070f,0}}); return m; }
inline MouthLook mouthScared(){ MouthLook m; m.closed=true; m.path=lips([](float u){return V(.076f*u,.150f+.007f*sinf(10*u)-.022f*u*u,0);},[](float u){return V(.084f*u,.074f+.007f*sinf(9*u+1.6f)+.020f*u*u,0);},40); m.teethY=.133f; m.tongue={0,.070f,0}; return m; }
inline MouthLook mouthSad(){ MouthLook m; m.path=curve([](float u){return V(.074f*u,.134f-.040f*u*u,0);}); m.extra={{{-.018f,.082f,0},{.018f,.082f,0}}}; return m; }
inline MouthLook mouthSuspicious(){ MouthLook m; m.path=curve([](float u){return V(.012f+.066f*u,.118f+.016f*u-.007f*sinf(3.14f*u),0);}); m.extra={{{.066f,.152f,0},{.086f,.124f,0}}}; return m; }
inline MouthLook mouthBlow(){ MouthLook m; m.closed=true; m.path=curve([](float u){return V(.026f*cosf(u*3.1416f),.112f+.028f*sinf(u*3.1416f),0);}); m.teethY=9; m.tongue={0,-1,0}; return m; }          // a small "o" for blowing
inline MouthLook mouthBite(){ MouthLook m; m.closed=m.gritted=true; m.path=lips([](float u){return V(.095f*u,.150f+.006f*u*u,0);},[](float u){return V(.095f*u,.100f-.012f*(1-u*u),0);}); for(float u:{-.6f,-.2f,.2f,.6f}) m.extra.push_back({{.095f*u,.165f,0},{.095f*u,.080f,0}}); m.extra.push_back({{-.1f,.124f,0},{.1f,.124f,0}}); return m; }      // teeth closed on something
