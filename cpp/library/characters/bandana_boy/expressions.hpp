// The expressions: each one is two eyes, two eyebrows and a mouth. Mix pieces freely to make new ones.
#pragma once
#include "eye.hpp"
#include "eyebrow.hpp"
#include "mouth.hpp"
struct Expression { const char*name; EyeLook eye[2]; BrowLook brow[2]; MouthLook mouth; };       // [0] = left in the picture, [1] = right
//                                    lid   tilt  low   gx    gy   pupil                          outer x,y     inner x,y    bend
inline Expression calm(){       return{"calm",{{},{}},                                            {{-.215f,.512f,-.090f,.512f,.012f},{.215f,.518f,.085f,.522f,.030f}},mouthCalm()}; }        // the approved picture
inline Expression neutral(){    EyeLook e{.50f,-.006f,0,0,-.024f,1};           return{"neutral",{e,e},   {{-.212f,.508f,-.088f,.512f,.012f},{.212f,.508f,.088f,.512f,.012f}},mouthNeutral()}; }
inline Expression happy(){      EyeLook e{.20f,-.010f,.24f,0,.010f,1.22f};     return{"happy",{e,e},     {{-.218f,.500f,-.090f,.510f,.030f},{.218f,.500f,.090f,.510f,.030f}},mouthHappy()}; }
inline Expression angry(){      EyeLook a{.36f,.050f,.10f,.022f,-.018f,.82f},b=a; b.gx=-.022f; return{"angry",{a,b}, {{-.222f,.520f,-.062f,.448f,.004f},{.222f,.520f,.062f,.448f,.004f}},mouthAngry()}; }
inline Expression scared(){     EyeLook e{0,0,0,0,.004f,.50f};                 return{"scared",{e,e},    {{-.222f,.482f,-.080f,.530f,.008f},{.222f,.482f,.080f,.530f,.008f}},mouthScared()}; }
inline Expression sad(){        EyeLook e{.36f,-.046f,0,0,-.036f,1.22f};       return{"sad",{e,e},       {{-.224f,.462f,-.086f,.524f,.010f},{.224f,.462f,.086f,.524f,.010f}},mouthSad()}; }
inline Expression suspicious(){ return{"suspicious",{{.54f,.012f,.20f,.056f,-.022f,.92f},{.42f,.004f,.16f,.056f,-.006f,.92f}},{{-.218f,.486f,-.074f,.462f,.006f},{.220f,.504f,.080f,.516f,.034f}},mouthSuspicious()}; }
inline std::vector<Expression> sheetExpressions(){ return{neutral(),happy(),angry(),scared(),sad(),suspicious()}; }
