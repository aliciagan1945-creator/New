// BACKGROUND: dark storm sky with torn clouds.
#pragma once
#include "../core/core.hpp"
inline V stormSky(V d){ float t=clampf((d.y+.1f)/.8f); V c=mix(hex(0x7f7f9e),hex(0x3a3a5c),ss(0,.8f,t)); float n=fbm(d.x*5+2,d.y*11),m=fbm(d.x*3+9,d.y*7+4); c=mix(c,hex(0x565478),ss(.50f,.54f,n)); c=mix(c,hex(0x2c2b48),ss(.55f,.60f,m)); return c; }
