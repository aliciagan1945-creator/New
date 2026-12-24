// Puffy cumulus: overlapping lit balls with a noisy edge. Positions are sky angles in radians.
#pragma once
#include "../core/vec.hpp"
struct Puff{float x,y,r;};
struct Cloud{float x0,x1,y0,y1;std::vector<Puff>p;
  // colour at (az,el); returns how solid the cloud is there, 0-1
  float shade(float az,float el,V3&out)const{ V3 q(az*26,el*26,3.3f);float wx=.016f*fbm(q,4),wy=.016f*fbm(q+V3(9),4);float x=az+wx,y=el+wy;float best=-9;V3 N(0,0,1);float z=-1;for(auto&p:this->p){float dx=(x-p.x)/p.r,dy=(y-p.y)/p.r,r2=dx*dx+dy*dy;float e=1-r2;best=std::max(best,e);if(e>0){float h=std::sqrt(e)*p.r;if(h>z){z=h;N=V3(dx,dy,std::sqrt(e));}}}
      float er=.42f*fbm(V3(az*70,el*70,1),5);float a=sstep(-.12f,.34f,best+er);if(a<=0)return 0;float l=clampf(.60f+.42f*dot(norm(N+V3(fbm(V3(az*90,el*90,5),4),fbm(V3(az*90,el*90,8),4),0)*.55f),norm(V3(-.45f,.75f,.45f))));float base=sstep(y0,y0+(y1-y0)*.55f,el);V3 col=mix(hex(0x8db4ee),hex(0xf6fbff),sstep(.28f,.95f,l*(.62f+.38f*base)+.04f));out=col;return a;}
};
