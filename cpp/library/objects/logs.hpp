// OBJECT: logs and sticks. Each one runs from a to b with radius r; build thrones, rafts, torches and firewood from them.
#pragma once
#include "../core/core.hpp"
struct Log { V a,b; float r; };
struct Logs : Item { std::vector<Log> v; V bark=hex(0x8a5230),wood=hex(0xe2b06c); float char_=0;       // char_: 0 = fresh, 1 = burnt black
  Logs(std::vector<Log> l={}):v(std::move(l)){}
  void shape(Hit&h,V q) const override { for(size_t i=0;i<v.size();i++){ float t; float d=cyl(q,v[i].a,v[i].b,v[i].r-.015f,&t)-.015f; if(d<h.d){h.d=d;h.id=i;h.u=t;} } }
  Mat paint(const Hit&h,V q) const override { const Log&l=v[h.id]; V n=norm(l.b-l.a); float L=len(l.b-l.a),e=min(h.u,1-h.u)*L; V c; if(e<.004f){ float r=len(q-l.a-n*(h.u*L))/l.r*3.2f; r-=floorf(r); c=r<.25f?wood*.72f:wood; } else { float g=fbm((h.u*L)*3+h.id*7,(q.x+q.y+q.z)*14); c=mix(bark,bark*.68f,ss(.50f,.58f,g)); } return{mix(c,hex(0x2a2024),char_),CLOTH_SH}; }
  Frame frame() const override { V lo(9),hi(-9); for(auto&l:v)for(V p:{l.a,l.b}){ lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)}; } float r=0; for(auto&l:v) r=max(r,l.r); return{(lo+hi)*.5f,len(hi-lo)*.36f+r,true}; } };
inline std::vector<Log> throneLogs(){ std::vector<Log> v; for(int i=0;i<4;i++) v.push_back({{-.95f,.14f,-.55f+i*.37f},{.95f,.14f,-.55f+i*.37f},.15f}); for(int i=0;i<5;i++) v.push_back({{-.74f+i*.37f,.42f,-.75f},{-.74f+i*.37f,.42f,.75f},.15f}); for(int i=0;i<4;i++) v.push_back({{-.88f,.70f,-.45f+i*.35f},{.88f,.70f,-.45f+i*.35f},.15f}); for(int i=0;i<5;i++) v.push_back({{-.66f+i*.33f,.72f,-.66f},{-.66f+i*.33f,2.75f+.45f*sinf(i*.785f),-.78f},.155f}); for(int s=-1;s<=1;s+=2){ v.push_back({{s*.92f,.8f,.55f},{s*.92f,1.42f,.55f},.12f}); v.push_back({{s*.92f,1.42f,-.7f},{s*.92f,1.42f,.72f},.13f}); } return v; }
