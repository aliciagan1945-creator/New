// Wooden jetty.
#pragma once
#include "../core/shapes.hpp"
namespace lake{
inline Mesh jetty(){Mesh m;Rng g(5);V3 w=hex(0x8a7355);for(int i=0;i<17;i++){float x=-1.6f+i*.125f;V3 c=w*g.r(.75f,1.15f);box(m,{x,.20f+g.r(-.006f,.006f),0},{.055f,0,0},{0,.014f,0},{0,0,.27f+g.r(-.02f,.02f)},c,.9f,.006f,i+1);}for(int s=-1;s<=1;s+=2){beam(m,{-1.7f,.165f,s*.2f},{.45f,.165f,s*.2f},.02f,.025f,w*.6f);for(int i=0;i<4;i++){float x=-1.3f+i*.55f;tube(m,{x,-1.f,s*.235f},{x,.24f+(i%2)*.16f,s*.235f},.036f,.032f,hex(0x5b4a38),12);}}return m;}
}
