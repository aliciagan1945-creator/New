// White caption with a black ring and a soft shadow below. fitW = text width in 480-wide units, 0 = natural.
#pragma once
#include "../core/canvas.hpp"
inline void caption(const std::string&s,float K,float fitW=0,float cx=240,float baseY=674){Glyphs t=text(s,50*K,cx*2.25f*K,baseY*2.25f*K,0,fitW*2.25f*K);for(int q=1;q<=5;q++)draw(t,V3(0),5.3f*K+(5-q)*1.6f*K,3*K,.16f,0,5*K);draw(t,h8(0x020202),5.3f*K,1.2f,1);draw(t,h8(0xfffeff),0,1,1);}
