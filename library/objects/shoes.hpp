// A pair of brown leather shoes with nobody in them. Toes at -z.
#pragma once
#include "../core/solids.hpp"
namespace school{
inline Mesh shoes(){Mesh m;for(int s=-1;s<=1;s+=2){float x=s*.12f;solid::rbox(m,{x,.018f,0},{.058f,.018f,.17f},.016f,hex(0x20140e),.6f);solid::ball(m,{x,.055f,-.09f},{.056f,.050f,.085f},hex(0x6a3a1c),.22f,24);solid::ball(m,{x,.062f,.06f},{.052f,.060f,.10f},hex(0x6a3a1c),.22f,24);solid::lathe(m,{x,.07f,.075f},{{.045f,0},{.048f,.05f},{.044f,.055f},{.036f,.05f},{.034f,.0f},{0,-.005f}},hex(0x3a2012),.4f,24,{1,1,1.4f});for(int i=0;i<3;i++)solid::tube(m,{x-.03f,.112f-.004f*i,.01f-.028f*i},{x+.03f,.112f-.004f*i,.0f-.028f*i},.006f,.006f,hex(0x1a100a),8);}return m;}
}
