// BACKGROUND: ploughed brown field with rows that run away from the camera. Origin: ground level between two rows. gap = distance between rows.
#pragma once
#include "../core/core.hpp"
struct PotatoField : Item { float gap=1.5f;
  float top(float x,float z) const { return .13f*cosf(x/gap*6.2832f)+.03f*sinf(z*2.1f+x)-.13f; }
  void shape(Hit&h,V q) const override { add(h,(q.y-top(q.x,q.z))*.8f,0); }
  Mat paint(const Hit&,V q) const override { float n=fbm(q.x*1.8f+3,q.z*1.1f),k=cosf(q.x/gap*6.2832f); V c=mix(hex(0x8a5a3a),hex(0x74482e),ss(.50f,.53f,n)); c=mix(c,hex(0x5e3826),ss(-.55f,-.75f,k)); c=mix(c,hex(0xa87248),ss(.62f,.64f,fbm(q.x*4,q.z*3))*.7f); Mat m{c,BG_SH}; m.ground=true; return m; }
  Frame frame() const override { return{{0,0,0},6,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
