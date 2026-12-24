// Clean-picked fish skeleton with the head left on.
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh fishbone(){Mesh m;V3 b=hex(0xf4ecd8);solid::tube(m,{-.12f,0,0},{.17f,0,0},.009f,.006f,b,10);for(int i=0;i<7;i++){float x=-.08f+i*.034f,L=.075f*(1-.09f*i);for(int s=-1;s<=1;s+=2)solid::tube(m,{x,0,0},{x+.03f,.01f,s*L},.006f,.0025f,b,8);}solid::ball(m,{-.165f,.0f,0},{.065f,.022f,.055f},hex(0xd9cfb4),.4f,24);solid::ball(m,{-.175f,.020f,.012f},{.014f,.008f,.014f},hex(0x14110f),.2f,12);for(int s=-1;s<=1;s+=2){solid::tube(m,{.17f,0,0},{.23f,.006f,s*.065f},.007f,.003f,b,8);solid::tube(m,{.17f,0,0},{.235f,.006f,s*.03f},.006f,.003f,b,8);}return m;}
}
