// BACKGROUND: inside of a concrete bunker. Origin: floor, middle. s = half width, height, half length. door: a way out in the far wall at doorX. The light behind the door is the sky.
#pragma once
#include "../core/letters.hpp"
struct Bunker : Item { V s{4.6f,3.9f,6.5f}; bool door=true; float doorX=0; int map=1; enum { FLOOR, WALL, BEAM, PIPE, FRAME_ };
  void shape(Hit&h,V q) const override { add(h,q.y,FLOOR); float w=min(s.x-fabsf(q.x),min(s.z-fabsf(q.z),s.y-q.y)); if(door){ w=max(w,-box(q,{doorX,1.35f,-s.z},{.95f,1.40f,1.2f},.02f)); float f=max(box(q,{doorX,1.4f,-s.z},{1.12f,1.58f,.09f},.03f),-box(q,{doorX,1.30f,-s.z},{.93f,1.42f,.5f},.01f)); add(h,f,FRAME_); } add(h,w,WALL);
    float z=q.z-clampf(roundf(q.z/2.6f),-2,2)*2.6f; add(h,min(box(V(q.x,q.y,z),{0,s.y-.12f,0},{s.x,.20f,.17f},.03f),box(V(fabsf(q.x),q.y,z),{s.x-.10f,s.y*.5f,0},{.18f,s.y*.5f,.17f},.03f)),BEAM);
    for(int i=0;i<2;i++) add(h,cap(q,{-s.x+.30f,s.y-.62f-i*.26f,-s.z},{-s.x+.30f,s.y-.62f-i*.26f,s.z},.085f,.085f),PIPE+(i?0:0)); }
  Mat paint(const Hit&h,V q) const override { if(h.id==FLOOR){ float n=fbm(q.x*.8f+3,q.z*.8f); float gx=q.x/1.5f,gz=q.z/1.5f; gx-=floorf(gx); gz-=floorf(gz); V c=mix(hex(0x9b9488),hex(0x877f76),ss(.50f,.53f,n)); if(gx<.02f||gz<.02f) c=c*.72f; Mat m{c,BG_SH}; m.ground=true; return m; }
    if(h.id==FRAME_) return{hex(0x5c6a62),BG_SH}; if(h.id==PIPE) return{hex(0xb46a42),BG_SH}; if(h.id==BEAM) return{hex(0x8c877e),BG_SH};
    bool back=fabsf(q.z)>s.z-.05f; float u=back?q.x:q.z,n=fbm(u*.9f+q.x,q.y*1.3f+5); V c=mix(hex(0xb3ab9a),hex(0x9f9788),ss(.50f,.54f,n)); if(q.y<1.25f) c=mix(hex(0x6f8472),hex(0x64776a),ss(.50f,.54f,n)); if(fabsf(q.y-1.27f)<.035f) c=hex(0x4a5a50); float b=q.y/.95f; b-=floorf(b); if(q.y>1.35f&&b<.022f) c=c*.80f;
    if(map&&back&&q.z<0){ float x=q.x-(doorX>0?-2.6f:2.6f),y=q.y-2.15f; if(fabsf(x)<1.15f&&fabsf(y)<.75f){ c=hex(0xf0dcb0); if(fabsf(x)>1.08f||fabsf(y)>.68f) c=hex(0x8a5a34); else { float k=fbm(x*1.7f+2,y*1.7f+8); if(k>.52f) c=hex(0xc9a878); if(fabsf(k-.52f)<.008f) c=hex(0x7a5232); for(int i=0;i<3;i++){ float px=-.6f+i*.6f,py=.2f*sinf(i*2.f+1),d=hypotf(x-px,y-py); if(d<.06f) c=hex(0xc83a30); } } } }
    if(!back&&q.x>0&&q.y>1.5f&&q.y<3.0f){ float z=q.z/3.2f; z-=floorf(z); z=(z-.5f)*3.2f; if(fabsf(z)<.55f&&fabsf(q.y-2.25f)<.68f) c=fabsf(z)>.50f||fabsf(q.y-2.25f)>.63f?hex(0xd9cfae):inkOf("SHH!",z,q.y-2.42f,.34f)<.030f||fabsf(q.y-2.02f)<.022f&&fabsf(z)<.36f||fabsf(q.y-1.88f)<.022f&&fabsf(z)<.26f?hex(0x4a4238):hex(0xe6c36a); }
    Mat m{c,BG_SH}; m.jump=.4f; return m; }
  Frame frame() const override { return{{0,2,0},5,false}; } Frame ball() const override { return{{0,0,0},-1,false}; } };
