// BACKGROUND: spaceSky(d) = deep violet space with stars and a soft milky band. launchSky(d) = early morning over the launch pad. nightSky(d) = blue night for the wolf.
#pragma once
#include "../core/core.hpp"
inline float starsAt(V d,float size=46){ float s=0; for(int l=0;l<2;l++){ float k=size*(1+l*.8f),u=atan2f(d.x,-d.z)*k*.62f,v=asinf(clampf(d.y,-1,1))*k; int i=floorf(u),j=floorf(v); float r=hash(i,j,l+3); if(r<.80f) continue; float x=u-i-.3f-.4f*hash(i,j,9),y=v-j-.3f-.4f*hash(i,j,11),R=.045f+.10f*hash(i,j,5)*(r>.95f?1.6f:1); float q=fabsf(x)+fabsf(y); s=max(s,r>.95f?ss(R*1.5f,R*.8f,q*(1+1.2f*min(fabsf(x),fabsf(y))/R)):ss(R,R*.6f,hypotf(x,y))); } return s; }
inline V spaceSky(V d){ float n=fbm(d.x*3+2,d.y*3+d.z*2+6),b=ss(.55f,.0f,fabsf(d.y-.35f*d.x+.05f)); V c=mix(hex(0x1c1838),hex(0x2c2456),ss(.35f,.65f,n)); c=mix(c,hex(0x5a3f86),b*ss(.45f,.62f,n)*.75f); return mix(c,hex(0xfff4d6),starsAt(d)); }
inline V launchSky(V d){ float t=clampf(d.y/.55f); V c=mix(hex(0xffd29a),hex(0x86bfe0),ss(.0f,.75f,t)); c=mix(c,hex(0x4f92cc),ss(.6f,1.f,t)); float n=fbm(d.x*4+2,d.y*11+3); return mix(c,hex(0xfff3dc),ss(.55f,.61f,n)*.85f); }
inline V nightSky(V d){ float t=clampf(d.y/.6f+.1f); V c=mix(hex(0x5f6fae),hex(0x232a5c),ss(0,.8f,t)); return mix(c,hex(0xfff4d6),starsAt(d,34)*ss(.02f,.15f,d.y)); }
