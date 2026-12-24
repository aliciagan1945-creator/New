// Big stick nest with eggs. Radius about 0.7. burnt=1 gives black sticks and no eggs.
#pragma once
#include "../core/solids.hpp"
namespace beach{
inline Mesh nest(bool burnt=false){Mesh m;Rng g(11);for(int i=0;i<430;i++){float a=g.r(0,6.283f),h=std::pow(g.f(),1.2f)*(burnt?.16f:.34f),r=.50f+h*.42f+g.r(-.07f,.09f);V3 c(std::cos(a)*r,h,std::sin(a)*r),t(-std::sin(a),g.r(-.25f,.35f),std::cos(a));V3 d=norm(t+V3(g.r(-.4f,.4f),g.r(-.1f,.1f),g.r(-.4f,.4f)));float L=g.r(.14f,.34f);V3 k=burnt?mix(hex(0x0d0b0a),hex(0x35302c),g.f()):mix(hex(0x5a4028),hex(0xb28a56),g.f());solid::tube(m,c-d*L,c+d*L,g.r(.010f,.020f),g.r(.004f,.010f),k,7);}solid::lathe(m,{0,.02f,0},{{0,.03f},{.4f,.05f},{.55f,.12f}},burnt?hex(0x14110f):hex(0x6a4c30),1,40);if(!burnt)for(int i=0;i<3;i++){float a=i*2.1f+.4f;solid::ball(m,{std::cos(a)*.17f,.20f,std::sin(a)*.17f},{.115f,.155f,.115f},hex(0xf3ead6),.45f,28);}return m;}
}
