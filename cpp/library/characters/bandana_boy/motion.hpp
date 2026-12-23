// MOTION RULES for the face and head. Times are in seconds, made for 30 fps.
//  1. Blink every 3 to 4 seconds (3 frames down, 2 closed, 4 up).
//  2. Reacting to a sound: the eyes go first, the head follows 6 frames later.
//  3. Expressions are exaggerated for small phone screens.
//  4. Expressions change with a bounce: squash, pop past the pose, settle. Never an abrupt jump.
#pragma once
#include "../bandana_boy.hpp"
namespace motion {
const float FPS=30, BLINK_MIN=3, BLINK_MAX=4, HEAD_DELAY=6/FPS, PHONE=1.35f;
// ---- 1. blinking
inline float blinkGap(int i,int seed){ return mixf(BLINK_MIN,BLINK_MAX,hash(i,seed,5)); }
inline float blink(float t,int seed=1){ float b=0; for(int i=0;b<=t+1;i++){ b+=blinkGap(i,seed); float f=(t-b)*FPS; if(f>-3&&f<6) return f<0?ss(-3,0,f):f<=2?1:1-ss(2,6,f); } return 0; }      // 0 = open, 1 = closed
// ---- 4. the bounce: 0 before, dips below 0 (gather), passes 1, settles at 1
const float GATHER=.10f;
inline float bounce(float t,float damp=13){ if(t<=0) return 0; if(t<GATHER) return -.12f*sinf(3.1416f*.5f*t/GATHER); t-=GATHER; return 1-1.12f*expf(-damp*t)*cosf(22*t); }
// ---- mixing expressions (k may pass 1, that is the bounce)
inline Expression blend(const Expression&a,const Expression&b,float k){ Expression e=k<.5f?a:b; for(int i=0;i<2;i++){
    const EyeLook&p=a.eye[i],&q=b.eye[i]; EyeLook&r=e.eye[i]; r.lid=clampf(mixf(p.lid,q.lid,k),0,.9f); r.tilt=mixf(p.tilt,q.tilt,k); r.low=clampf(mixf(p.low,q.low,k),0,.4f); r.gx=clampf(mixf(p.gx,q.gx,k),-.082f,.082f); r.gy=mixf(p.gy,q.gy,k); r.pupil=max(.50f,mixf(p.pupil,q.pupil,k)); r.size=clampf(mixf(p.size,q.size,k),.8f,1.18f);
    const BrowLook&m=a.brow[i],&n=b.brow[i]; e.brow[i]={mixf(m.xo,n.xo,k),min(.545f,mixf(m.yo,n.yo,k)),mixf(m.xi,n.xi,k),min(.545f,mixf(m.yi,n.yi,k)),mixf(m.arch,n.arch,k)}; } return e; }
inline void scaleMouth(MouthLook&m,float w,float h,float cy=.120f){ auto f=[&](V p){return V(p.x*w,cy+(p.y-cy)*h,0);}; for(auto&p:m.path) p=f(p); for(auto&x:m.extra) x={f(x.first),f(x.second)}; if(m.teethY<9) m.teethY=cy+(m.teethY-cy)*h; m.tongue=f(m.tongue); }
// ---- 3. exaggeration: pushes everything away from the neutral face
inline Expression forPhone(const Expression&e,float amount=PHONE){ Expression n=neutral(),r=blend(n,e,amount); r.name=e.name; r.mouth=e.mouth; scaleMouth(r.mouth,1+(amount-1)*.80f,1+(amount-1)*1.05f); for(auto&y:r.eye) if(y.lid<.02f) y.size=1+(amount-1)*.40f; return r; }
// ---- change from one expression to another, starting at t = 0
inline Expression change(const Expression&a,const Expression&b,float t){ float k=bounce(t); Expression e=blend(a,b,k); bool old=t<GATHER; e.mouth=old?a.mouth:b.mouth; float s=old?mixf(1,.35f,max(0.f,t/GATHER)):mixf(.35f,1,min(1.16f,max(0.f,k))); scaleMouth(e.mouth,mixf(.75f,1,s),s); return e; }
inline float headStretch(float t){ if(t<=0) return 1; if(t<GATHER) return 1-.07f*sinf(3.1416f*.5f*t/GATHER); t-=GATHER; return 1-.07f*expf(-9*t)*cosf(22*t); }      // squash, then stretch
// ---- 2. hearing something: side -1 = left in the picture, +1 = right
struct Reaction { float at; int side; Expression before, after; float turn=.55f; };
struct State { Expression face; float yaw, stretch, blink; };
inline State react(const Reaction&r,float t,int seed=1){ State s; float e=t-r.at-2/FPS, h=e-HEAD_DELAY;                       // 2 frames to notice, then the eyes, then the head
  float look=ss(0,3/FPS,e), centre=ss(.02f,.30f,h); s.yaw=r.side*r.turn*(h<=0?0:1-expf(-14*h)*cosf(15*h));
  float c=h-.26f; s.face=change(r.before,r.after,c); s.stretch=headStretch(c);
  for(auto&y:s.face.eye){ y.gx=clampf(mixf(y.gx,r.side*.078f,look*(1-centre)),-.082f,.082f); if(c<GATHER) y.lid=max(0.f,y.lid-.16f*look); }
  s.blink=blink(t,seed); return s; }
inline void apply(Boy&b,const State&s){ b.face=s.face; for(auto&y:b.face.eye) y.shut=s.blink; b.headTurn(s.yaw,-s.yaw*.10f,0); b.stretch=s.stretch; }
}
