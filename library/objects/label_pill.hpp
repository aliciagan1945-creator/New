// Navy label pill with a teal border and white capitals. Box in 480-wide units (x0,y0)-(x1,y1); K = picture width / 1080.
#pragma once
#include "../core/canvas.hpp"
inline void labelPill(const std::string&s,float K,float textW=169,float bx0=73,float by0=114,float bx1=272,float by1=152){const V3 teal=h8(0x76e0e4),navy=h8(0x051527);float px0=bx0*2.25f*K,py0=by0*2.25f*K,px1=bx1*2.25f*K,py1=by1*2.25f*K,r=(py1-py0)/2;
  for(int j=int(py0-20*K);j<py1+26*K;j++)for(int i=int(px0-20*K);i<px1+20*K;i++){float d=rrect(i+.5f,j+.5f-5*K,px0,py0,px1,py1,r);over(i,j,V3(0),.34f*clampf(1-(d+4*K)/(15*K)));}
  for(int j=int(py0)-2;j<py1+2;j++)for(int i=int(px0)-2;i<px1+2;i++){float d=rrect(i+.5f,j+.5f,px0,py0,px1,py1,r);over(i,j,teal,clampf(.5f-d));over(i,j,navy,clampf(.5f-d-4.3f*K));}
  draw(text(s,35*K,((bx0+bx1)/2+.3f)*2.25f*K,(py0+py1)/2+17.5f*K,0,textW*2.25f*K),h8(0xffffff),0,1,1);}
