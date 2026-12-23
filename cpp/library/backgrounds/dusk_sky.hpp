// BACKGROUND: warm dusk sky with lilac clouds. d = direction the camera looks in.
#pragma once
#include "../core/core.hpp"
inline V duskSky(V d){ float t=clampf(d.y/.36f); V c=mix(hex(0xffdfae),hex(0xd0b8c4),ss(0,.55f,t)); c=mix(c,hex(0x8d83a8),ss(.45f,1.f,t)); float n=fbm(d.x*7+2,d.y*17); c=mix(c,hex(0xf3d9c0),ss(.52f,.62f,n)*.55f*(1-t*.6f)); c=mix(c,hex(0x7c6f90),ss(.42f,.32f,n)*.45f); return c; }
