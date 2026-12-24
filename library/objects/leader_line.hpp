// Teal leader line from a label down to a ring target at (tx,ty). Units: 480-wide picture; K = picture width / 1080.
#pragma once
#include "../core/canvas.hpp"
inline void leaderLine(float tx,float ty,float K,float fromY=152){const V3 teal=h8(0x76e0e4);float lx=tx*2.25f*K,ly=ty*2.25f*K,py1=fromY*2.25f*K;
  for(int j=int(py1)-3;j<ly;j++)for(int i=int(lx-9*K);i<lx+9*K;i++){float d=std::fabs(i+.5f-lx);over(i,j,h8(0x04121c),clampf(4.6f*K-d+.5f)*.92f);over(i,j,teal,clampf(2.0f*K-d+.5f));}
  for(int j=int(ly-24*K);j<ly+24*K;j++)for(int i=int(lx-24*K);i<lx+24*K;i++){float d=std::hypot(i+.5f-lx,j+.5f-ly);over(i,j,h8(0x04121c),clampf(19.5f*K-d+.5f)*.9f);over(i,j,teal,clampf(17.2f*K-d+.5f));over(i,j,h8(0x04121c),clampf(13.0f*K-d+.5f));over(i,j,teal,clampf(6.6f*K-d+.5f));}}
