// Half coconut full of water, opening up. Radius 0.16.
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh coconut(){Mesh m;std::vector<std::array<float,2>> o,i;for(int k=0;k<=14;k++){float a=k/14.f*1.5708f;o.push_back({.17f*std::sin(a),.17f-.17f*std::cos(a)});}solid::lathe(m,{0,0,0},o,hex(0x5a3a22),.95f,48);for(auto&p:m.p){float n=vnoise(p*60.f)*.004f;p=p+V3(n,n,n);}solid::lathe(m,{0,0,0},{{.17f,.17f},{.150f,.172f},{.145f,.15f},{.12f,.08f}},hex(0xfdfbf2),.5f,48);solid::lathe(m,{0,0,0},{{.146f,.150f},{.08f,.151f},{0,.150f}},hex(0xbfe4ea),.04f,48);return m;}
}
