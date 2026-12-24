// Long yellow ruler from x=0 to x=length, one tick per foot (0.305 units), taller tick every ten feet.
#pragma once
#include "../core/solids.hpp"
namespace street{
inline Mesh ruler(float feet){Mesh m;float L=feet*.3048f;solid::box(m,{L/2,0,0},{L/2,0,0},{0,.16f,0},{0,0,.02f},hex(0xf5c93a),.5f);for(int i=0;i<=int(feet);i++){float h=i%10==0?.13f:i%5==0?.09f:.055f;solid::box(m,{i*.3048f,.16f-h,.022f},{i%10==0?.022f:.012f,0,0},{0,h,0},{0,0,.004f},hex(0x1c1a14),.8f);}return m;}
}
