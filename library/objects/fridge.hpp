// Old red two-door fridge, centred on its middle, 1.7 tall. Doors face +z.
#pragma once
#include "../core/solids.hpp"
namespace sky{
inline Mesh fridge(){Mesh m;V3 c=hex(0xc32a24),k=hex(0xd9dee2);solid::rbox(m,{0,0,-.05f},{.38f,.85f,.31f},.07f,c*.8f,.25f);solid::rbox(m,{0,.55f,.27f},{.375f,.285f,.06f},.05f,c,.18f);solid::rbox(m,{0,-.29f,.27f},{.375f,.535f,.06f},.05f,c,.18f);solid::rbox(m,{-.20f,.33f,.35f},{.12f,.018f,.022f},.012f,k,.12f);solid::rbox(m,{-.20f,.17f,.35f},{.12f,.018f,.022f},.012f,k,.12f);solid::rbox(m,{.10f,.62f,.335f},{.13f,.032f,.008f},.006f,k,.15f);solid::rbox(m,{.12f,-.20f,.334f},{.075f,.06f,.004f},.003f,hex(0xf7f1e2),.8f,0,.12f);solid::ball(m,{.12f,-.145f,.34f},V3(.016f),hex(0xf2b33d),.3f,12);solid::rbox(m,{-.16f,-.05f,.334f},{.05f,.065f,.004f},.003f,hex(0x8fd0f0),.8f,0,-.1f);solid::ball(m,{-.16f,.01f,.34f},V3(.016f),hex(0x62b35a),.3f,12);return m;}
}
