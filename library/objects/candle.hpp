// Candle on a brass dish. Wick tip at (0,0.40,0).
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh candle(){Mesh m;solid::lathe(m,{0,0,0},{{0,.012f},{.10f,.012f},{.125f,.035f},{.132f,.035f},{.11f,0},{0,0}},hex(0xc08a34),.25f,40);solid::lathe(m,{0,0,0},{{.055f,.01f},{.054f,.33f},{.048f,.345f},{.03f,.335f},{0,.332f}},hex(0xf4ead2),.35f,40);Rng g(3);for(int i=0;i<7;i++){float a=g.r(0,6.28f),L=g.r(.05f,.16f);solid::ball(m,{std::cos(a)*.052f,.33f-L*.5f,std::sin(a)*.052f},{.012f,L*.5f,.012f},hex(0xf4ead2),.35f,12);}solid::tube(m,{0,.33f,0},{.006f,.40f,0},.005f,.004f,hex(0x1c1613),8);return m;}
}
