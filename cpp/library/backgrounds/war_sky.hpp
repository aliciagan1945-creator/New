// BACKGROUND: smoky sky over a battlefield: orange glow at the horizon, blue-grey above, dark smoke bands. calm = a clean morning for the potato field.
#pragma once
#include "../core/core.hpp"
inline V warSky(V d){ float t=clampf(d.y/.42f); V c=mix(hex(0xf2b070),hex(0xb79a94),ss(0,.40f,t)); c=mix(c,hex(0x6b7a92),ss(.30f,1.f,t)); float n=fbm(d.x*4+5,d.y*9+1),m=fbm(d.x*9+1,d.y*16+4); c=mix(c,hex(0x5a5666),ss(.52f,.60f,n)*.60f); c=mix(c,hex(0xf7cf9a),ss(.60f,.66f,m)*.40f*(1-t)); return c; }
inline V calmSky(V d){ float t=clampf(d.y/.50f); V c=mix(hex(0xd9ecec),hex(0x6fb0d6),ss(0,1.f,t)); float n=fbm(d.x*4+2,d.y*12+3); return mix(c,hex(0xfdf6e4),ss(.55f,.61f,n)*.85f); }
