// OBJECTS: Fish = goldfish. Fishbowl = upside-down glass bowl as a space helmet with the fish living inside. Place the bowl like the head: same place and turn as the boy (origin: bottom of the chin).
// The glass is only its outline and two shines: set eye = b.local(camera position) so the outline faces the camera.
#pragma once
#include "../core/core.hpp"
struct Fish : Item { float t=0,shock=0; enum { BODY, FIN, EYE, MOUTH_ };                              // looks to the right (+x), length about 1
  void shape(Hit&h,V q) const override { float w=.10f*sinf(t*9); V p{q.x,q.y,q.z-w*clampf(-q.x)*1.2f}; add(h,ell(p,{.06f,0,0},{.34f,.24f,.17f}),BODY); { V f=p-V(-.42f,0,0); float a=fabsf(f.y); add(h,max(box(f,{-.02f,0,0},{.15f,.07f+.17f*clampf(-(f.x-.13f)/.28f),.022f},.02f),.045f-a*.4f-(f.x+.17f))*.7f,FIN); }
    add(h,ell(p,{0,.24f,0},{.18f,.10f,.025f})*.8f,FIN); add(h,ell(rotX(p-V(.02f,-.12f,.16f),.6f),{0,0,0},{.11f,.06f,.02f})*.8f,FIN); for(int s=-1;s<=1;s+=2) add(h,len(p-V(.23f,.065f,s*.115f))-.080f,EYE); add(h,len(p-V(.385f,-.045f,0))-.035f-.03f*shock,MOUTH_); }
  Mat paint(const Hit&h,V q) const override { if(h.id==EYE){ V e(.23f,.065f,q.z>0?.115f:-.115f); V d=norm(q-e); float a=hypotf(d.x-.25f,d.y); return{a<(shock>.5f?.30f:.48f)&&fabsf(d.z)>.4f?hex(0x21171f):hex(0xfdf6e4),{.8f,.76f,.84f}}; } if(h.id==MOUTH_) return{hex(0x8a2f1c),CLOTH_SH}; if(h.id==FIN) return{hex(0xf6b03a),CLOTH_SH}; return{q.y<-.09f?hex(0xf9c860):hex(0xf07f22),CLOTH_SH}; }
  Frame frame() const override { return{{0,0,0},.5f,true}; } Frame ball() const override { return{{-.05f,.02f,0},.62f,true}; } };
struct Fishbowl : Item { V eye{0,.5f,6}; const V C{-.05f,.47f,0}; float R=.74f,cut=-.60f; enum { RIM, GLASS, SHINE };      // cut: where the opening is, below the middle
  void shape(Hit&h,V q) const override { V p=q-C; float rr=sqrtf(R*R-cut*cut); add(h,hypotf(hypotf(p.x,p.z)-rr,p.y-cut)-.045f,RIM); V n=norm(eye-C); float z=dot(p,n); V f=p-n*z; add(h,max(hypotf(len(f)-R,z)-.013f,cut-p.y)*.9f,GLASS);
    V x=norm(V(n.z,0,-n.x)),y{n.y*x.z-n.z*x.y,n.z*x.x-n.x*x.z,n.x*x.y-n.y*x.x}; float a=dot(p,x),b=dot(p,y),d=dot(p,n); auto arc=[&](float m,float w,float r0,float th){ float g=atan2f(b,a)-m; if(g>3.1416f) g-=6.2832f; if(g<-3.1416f) g+=6.2832f; g=clampf(g,-w,w)+m; float zz=sqrtf(R*R-r0*r0); return len(V(a-cosf(g)*r0,b-sinf(g)*r0,d-zz))-th; }; add(h,min(arc(2.35f,.26f,.64f,.024f),arc(1.90f,.05f,.64f,.022f))*.9f,SHINE); }
  Mat paint(const Hit&h,V) const override { if(h.id==SHINE){ Mat m{hex(0xffffff),V(1)}; m.glow=true; m.ink=false; return m; } if(h.id==GLASS){ Mat m{hex(0xd6f0f4),V(1)}; m.glow=true; m.fine=true; return m; } return{hex(0xa9dbe2),{.70f,.78f,.86f}}; }
  Frame frame() const override { return{C,.8f,true}; } Frame ball() const override { return{C,.82f,true}; } };
