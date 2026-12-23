// OBJECTS: things that stand on a battlefield. Hedgehog = three crossed steel beams. Sandbags = a low wall. Origin: ground, middle.
#pragma once
#include "../core/core.hpp"
struct Hedgehog : Item { void shape(Hit&h,V q) const override { V p=q-V(0,.62f,0); const V D[3]={norm(V(1,.85f,.3f)),norm(V(-1,.85f,.25f)),norm(V(.05f,.75f,-1))}; for(int i=0;i<3;i++){ V d=D[i],s=norm(V(d.y,-d.x,.2f*d.z)); V n=norm(V(d.y*s.z-d.z*s.y,d.z*s.x-d.x*s.z,d.x*s.y-d.y*s.x)); V l{dot(p,s),dot(p,d),dot(p,n)}; float b=min(box(l,{0,0,0},{.10f,.95f,.025f},.01f),box(V(fabsf(l.x),l.y,l.z),{.09f,0,0},{.02f,.95f,.09f},.01f)); add(h,b*.9f,i); } }
  Mat paint(const Hit&,V q) const override { float n=fbm(q.x*5,q.y*5+q.z*3); return{mix(hex(0x6e6468),hex(0x9a5a3a),ss(.54f,.60f,n)),CLOTH_SH}; } Frame frame() const override { return{{0,.62f,0},.95f,true}; } Frame ball() const override { return{{0,.62f,0},1.05f,true}; } };
struct Sandbags : Item { int n=5,rows=3; Sandbags(int k=5,int r=3):n(k),rows(r){}
  void shape(Hit&h,V q) const override { for(int r=0;r<rows;r++){ float o=(r%2)*.36f,x=q.x-o; float i=clampf(roundf(x/.72f+(n-1)*.5f),0,n-1-(r%2)); V c{o+(i-(n-1)*.5f)*.72f,.17f+r*.29f,.05f*sinf(i*3+r)}; add(h,box(q,c,{.35f,.165f,.24f},.15f)-.012f*sinf(q.x*9+i)*sinf(q.y*8),((int)i*2+r)%8); } }
  Mat paint(const Hit&h,V q) const override { float n_=fbm(q.x*3+h.id,q.y*4); V c=mix(hex(0xc9a878),hex(0xb08e62),ss(.5f,.55f,n_)); return{c*(h.id%3==0?.94f:1.f),CLOTH_SH}; } Frame frame() const override { return{{0,.45f,0},n*.40f,true}; } Frame ball() const override { return{{0,.45f,0},n*.38f+.35f,true}; } };
