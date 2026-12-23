// FACE PIECE: one eye (white, pupil, lids, ring). side -1 = left in the picture, +1 = right.
#pragma once
#include "../../core/ink2d.hpp"
struct EyeLook {
  float lid=LID_COVER;               // how much of the eye the upper lid covers, 0 to 1
  float tilt=-.006f;                 // lid slant: + = inner end lower (angry), - = outer end lower (sad)
  float low=0;                       // how much the lower lid pushes up, 0 to 1
  float gx=.036f, gy=-.0235f;        // where the pupil sits, from the middle of the eye
  float pupil=1;                     // pupil size
  float size=1;                      // eye size
  float shut=0; };                   // blink: 0 = as set above, 1 = closed
inline void paintEye(Ink2D&k,float x,float y,int s,const EyeLook&e,V skin){
  const float ex=s*.152f,ey=.352f,rx=.119f*e.size,ry=.123f*e.size; float u=(x-ex)/rx,v=(y-ey)/ry,r=sqrtf(u*u+v*v);
  if(r<1){ float open=1-e.shut, lid=ey+ry*(1-2*mixf(e.lid,.70f,e.shut))+e.tilt*open*(s*u)-.050f*e.shut*(1-u*u), lo=ey-ry+2*ry*e.low*open*(1-.45f*u*u); const V LID=skin*V(.985f,.93f,.88f);
    k.over(mix(hex(0xfdf1d2),hex(0xeed9b4),ss(.2f,-1.f,v)*.6f),1);
    float px=ex+e.gx,py=ey+e.gy+(fabsf(e.tilt)<.01f?e.tilt*(s*u):0),pu=(x-px)/(.0290f*e.pupil),pv=(y-py)/(.037f*e.pupil); k.over(hex(0x1b1216),1-ss(.95f,1.05f,sqrtf(pu*pu+pv*pv)));
    float g=max(.6f,e.pupil); k.over(V(1),1-ss(.0062f*g,.0082f*g,hypotf(x-px-.006f*g,y-py-.002f-.010f*(g-1))));
    if(e.shut>.95f) k.over(LID,1);      // closed: skin above and below a low "u" line
    if(e.low*open>.002f){ if(y<lo) k.over(mix(hex(0xe79a72),LID,ss(0,.030f,lo-y)),1); k.line(fabsf(y-lo),EYE_RING*1.15f,FACE_INK); }
    if(e.lid>.01f||e.shut>0){ if(y>lid) k.over(mix(hex(0xe79a72),LID,ss(0,.045f,y-lid)),1); k.line(fabsf(y-lid),LID_LINE,FACE_INK); } }
  k.line(fabsf((r-1)*min(rx,ry)),EYE_RING,FACE_INK); }
