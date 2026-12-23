// Camera movement that never stops. Rules and curves from the guide "Movimento de camera continua"
// (https://paullabs.github.io/historias-em-codigo/movimento.md):
//  value(t) = start + drift * t + the sum of every move * curve((t - begin) / length)
//  1. Never a constant speed: every move leaves slowly, speeds up and brakes long.
//  2. The next move begins before the last one ends.
//  3. A move ARRIVES on the important word: keep the arrival, begin earlier.
//  4. After the last move a slow drift goes on. Zoom adds up as a logarithm: zoom = exp(track(t)).
#pragma once
#include "core.hpp"
namespace camera {
inline float bezier(float x,float x1,float y1,float x2,float y2){ if(x<=0) return 0; if(x>=1) return 1; float a=0,b=1; for(int i=0;i<24;i++){ float u=(a+b)/2,q=1-u; (3*x1*u*q*q+3*x2*u*u*q+u*u*u<x?a:b)=u; } float u=(a+b)/2,q=1-u; return 3*y1*u*q*q+3*y2*u*u*q+u*u*u; }      // the same as cubic-bezier(x1, y1, x2, y2)
inline float peak(float x){ return bezier(x,.825f,0,.15f,1); }            // a new framing, a whip
inline float softPeak(float x){ return bezier(x,.695f,0,.29f,1); }        // a push, moves that follow each other
inline float longBrake(float x){ return bezier(x,.35f,0,0,1); }           // something comes in
inline float lateStart(float x){ return bezier(x,1,0,.75f,1); }           // something leaves
inline float geo(float x){ return bezier(x,.37f,0,.33f,.98f); }           // a long drift
struct Move { float begin,length,amount; float (*curve)(float); };
struct Track { float start,drift; std::vector<Move> moves; float operator()(float t) const { float v=start+drift*t; for(auto&m:moves) v+=m.amount*m.curve((t-m.begin)/m.length); return v; } };
// 0 to 1 over a scene of length D: one move that arrives at "arrive", plus a drift (share of the way) that fills the rest of the scene
inline float glide(float t,float D,float begin,float arrive,float drift=.14f,float (*curve)(float)=softPeak){ return drift*clampf(t/D)+(1-drift)*curve((t-begin)/(arrive-begin)); }
}
