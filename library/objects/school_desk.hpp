// Tiny school desk with a book and a pencil. Top at y=0.42.
#pragma once
#include "../core/solids.hpp"
namespace school{
inline Mesh desk(){Mesh m;V3 w=hex(0xd39a55),st=hex(0x44606e);solid::rbox(m,{0,.42f,0},{.26f,.022f,.42f},.014f,w,.4f);solid::rbox(m,{0,.34f,0},{.22f,.05f,.38f},.012f,w*.7f,.5f);for(int i=0;i<4;i++){V3 a((i&1?.2f:-.2f),.32f,(i&2?.34f:-.34f));solid::tube(m,a,V3(a.x*1.15f,0,a.z*1.05f),.018f,.016f,st,12);}
  solid::rbox(m,{-.02f,.452f,-.16f},{.10f,.012f,.13f},.006f,hex(0xc9402f),.5f,.15f);solid::rbox(m,{-.02f,.462f,-.16f},{.094f,.008f,.125f},.003f,hex(0xf7f1e2),.8f,.15f);solid::tube(m,{-.12f,.452f,.12f},{.06f,.452f,.24f},.008f,.008f,hex(0xf2b33d),8);solid::tube(m,{.06f,.452f,.24f},{.08f,.452f,.253f},.008f,.001f,hex(0x2a2018),8);return m;}
}
