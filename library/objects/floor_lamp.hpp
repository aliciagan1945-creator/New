// Reading lamp on the floor with a glowing bulb. Shines towards -z.
#pragma once
#include "../core/solids.hpp"
namespace school{
inline Mesh lampBody(){Mesh m;V3 c=hex(0xd8432f);solid::lathe(m,{0,0,0},{{0,.05f},{.16f,.045f},{.18f,.02f},{.18f,0}},c,.3f);solid::tube(m,{0,.04f,0},{.0f,.45f,.12f},.014f,.014f,hex(0xb8bcc2),12);Mesh h;solid::lathe(h,{0,0,0},{{.03f,-.16f},{.05f,-.14f},{.07f,-.08f},{.15f,.08f},{.145f,.08f},{.06f,-.07f}},c,.3f);for(auto*v:{&h.p,&h.n})for(auto&p:*v)p=rotX(p,-1.75f);for(auto&p:h.p)p=p+V3(0,.47f,.06f);solid::join(m,h);return m;}
inline Mesh lampBulb(){Mesh m;m.mat=6;solid::ball(m,{0,.46f,.0f},V3(.045f),hex(0xffe2a8),6,16);return m;}
}
