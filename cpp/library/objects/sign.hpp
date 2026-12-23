// OBJECT: a sign with glowing letters. Origin: its middle, faces +z. text: capitals; lit: 0..1; arrow: small arrow under the text pointing down.
#pragma once
#include "../core/letters.hpp"
struct Sign : Item { std::string text="RADIO"; float lit=1,w=1.5f,hh=.42f,size=.46f; V col=hex(0x3a3440),glow_=hex(0xffd23a); Sign(std::string t="RADIO",float wide=1.5f,float high=.42f,float sz=.46f):text(t),w(wide),hh(high),size(sz){}
  void shape(Hit&h,V q) const override { add(h,box(q,{0,0,0},{w,hh,.07f},.05f),0); }
  Mat paint(const Hit&,V q) const override { V c=col; if(q.z>.05f){ float e=max(fabsf(q.x)-w,fabsf(q.y)-hh); if(e>-.05f) c=hex(0xd9b04a); else { float d=inkOf(text.c_str(),q.x,q.y,size); if(d<size*.115f){ Mat m{mix(hex(0x7a6a5a),glow_,lit),V(1)}; m.glow=lit>.5f; return m; } c=mix(c,glow_,lit*.45f*ss(size*.42f,size*.10f,d)); } } return{c,CLOTH_SH}; }
  Frame frame() const override { return{{0,0,0},w*1.03f,true}; } Frame ball() const override { return{{0,0,0},hypotf(w,hh)+.08f,true}; } };
