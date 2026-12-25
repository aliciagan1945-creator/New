// "Snow Street": my own C++ drawing of the snow scene at 11.00 s, laid out to positions measured on that frame.
// Every shape is drawn here in code; no pixel of the reference is used. Build: ./build.sh
const float HEAD=132,INK=HEAD*.059f;        // measured in this shot: head 6.9% of frame height, outline 5.9% of head width
#include "toon2d.hpp"
const float LX=673,LY=200;                  // street lamp
// ---------- helpers for this scene ----------
static void bevel(T c,const vector<P>&v,float w,int f,int edge,float ink=INK){  // capsule with a soft shaded rim just inside the ink
  poly(c,v);line(c,BLACK,w);float in=w-2*ink;C a=hex(edge),b=hex(f);const int N=9;for(int i=0;i<N;i++){float t=i/(N-1.f);poly(c,v);col(c,mx(a,b,ss(0,1,t)));cairo_set_line_width(c,in*(1-.42f*t));cairo_stroke(c);} }
static void clipDo(T c,std::function<void()> path,std::function<void()> f){cairo_save(c);path();cairo_clip(c);f();cairo_restore(c);}
static float edgeSnow(float x){return 1394+7*sinf(x*.011f+1.2f)+5*noi(x*.02f,3)-9*expf(-powf((x-432)/34,2))+6*ss(700,900,x);}
// ---------- wall ----------
static void wall(Img&I){ const float Y[]={0,120,330,560,800,1100,1420};const int K[]={0x322b3a,0x3b3341,0x493f4f,0x4f4659,0x554b5f,0x544a5e,0x51465c}; rows([&](int y){int i=0;while(i<5&&y>Y[i+1])i++;C a=mx(hex(K[i]),hex(K[i+1]),cl((y-Y[i])/(Y[i+1]-Y[i])));for(int x=0;x<W;x++){
   int r=y/22;float bx=x+(r%2)*27,mort=max(1-ss(0,1.6f,fmodf(y,22)),1-ss(0,1.6f,fmodf(bx,54)));float n=hsh((int)(bx/54),r);C k=a;float m=1+(n-.5f)*.035f-mort*.028f+(fbm(x*.006f,y*.006f)-.5f)*.07f;float e=1-.10f*powf(fabsf(x-560)/560.f,2.2f);float*o=I.at(x,y);o[0]=k.r*m*e;o[1]=k.g*m*e;o[2]=k.b*m*e;o[3]=1;}}); }
static void person(T c,float x,float hy,float bot,int k,float al){circ(c,x,hy,16);col(c,k,al);cairo_fill(c);rect(c,x-21,hy+22,42,bot-hy+10,18);col(c,k,al);cairo_fill(c);}
static void windowL(T c,float x,float y,bool on,int who){ const float w=158,h=222; 
  rect(c,x-15,y-13,w+30,h+26,3);col(c,0x3b2b35);cairo_fill(c);rect(c,x-11,y-9,w+22,h+18,2);col(c,0x4a3740);cairo_fill(c);rect(c,x-4,y-4,w+8,h+8);col(c,0x2d2029);cairo_fill(c);
  clipDo(c,[&]{rect(c,x,y,w,h);},[&]{ if(on){rect(c,x,y,w,h);vgrad(c,y,y+h,{{0,0xf6cd85},{.5f,0xf0c47c},{1,0xdcae6c}});cairo_fill(c);
      if(who)person(c,x+(who==2?74:92),y+(who==2?114:113),y+h,who==2?0x3a2b2c:0x6a5038,who==2?.95f:.82f);
      for(int s=0;s<2;s++){float a=s?x+w-34:x;rect(c,a,y,34,h);vgrad(c,y,y+h,{{0,0xa57f4e},{1,0x977348}},.93f);cairo_fill(c);for(int i=0;i<3;i++){poly(c,{{a+7+i*10,y},{a+7+i*10,y+h}});line(c,0x7d5f3f,2.2f,.45f);}poly(c,{{s?a:a+34,y},{s?a:a+34,y+h}});line(c,0xffe3a6,2,.5f);}
    }else{rect(c,x,y,w,h);vgrad(c,y,y+h,{{0,0x233364},{.6f,0x1f2c54},{1,0x1d2649}});cairo_fill(c);poly(c,{{x+40,y},{x+76,y},{x+18,y+h},{x-18,y+h}},true);col(c,0x5a78b8,.20f);cairo_fill(c);poly(c,{{x+100,y},{x+142,y},{x+104,y+h*.7f},{x+76,y+h*.6f}},true);col(c,0x5a78b8,.14f);cairo_fill(c);}
    rect(c,x,y,w,14);vgrad(c,y,y+14,{{0,0x2a1c22},{1,0x2a1c22}},.25f);cairo_fill(c); });
  rect(c,x+74,y,10,h);col(c,0x35262d);cairo_fill(c);rect(c,x,y+94,w,10);cairo_fill(c);poly(c,{{x+76,y},{x+76,y+h}});line(c,0x56414a,1.6f,.7f);
  rect(c,x-20,y+h+11,w+40,16,3);vgrad(c,y+h+11,y+h+27,{{0,0x4d3b46},{1,0x33272f}});cairo_fill(c); 
  smooth(c,{{x-20,y+h+12},{x+20,y+h+6},{x+70,y+h+9},{x+118,y+h+5},{x+178,y+h+12}});line(c,0xb9bdd6,3.2f,.40f);}       // a dusting of snow on the sill
// ---------- shutter, sign, shop ----------
static void glyphs(T c,float x,float y,float h,float st,int k,float al){ auto S=[&]{line(c,k,st,al);}; cairo_save(c);cairo_set_line_cap(c,CAIRO_LINE_CAP_BUTT);cairo_set_line_join(c,CAIRO_LINE_JOIN_MITER);float g=st/2,t=y+g,b=y+h-g,m=(t+b)/2,r=(b-t)/2,wd=30-st,p=43; auto L=[&](int i){return x+i*p+g;};
  auto bowl=[&](float cx,float a0,float a1){cairo_new_path(c);cairo_save(c);cairo_translate(c,cx,m);cairo_scale(c,(wd/2+1)/r,1);cairo_arc(c,0,0,r,a0,a1);cairo_restore(c);};
  bowl(L(0)+wd/2,.72f,2*PI-.72f);S(); poly(c,{{L(1),y},{L(1),b},{L(1)+wd+1,b}});S(); bowl(L(2)+wd/2,0,2*PI);S();
  {float a=L(3),w2=wd;cairo_new_path(c);cairo_move_to(c,a+w2+1,t+6);cairo_curve_to(c,a+w2-4,t-3,a,t-3,a,t+r*.5f);cairo_curve_to(c,a,m+1,a+w2+1,m-3,a+w2+1,b-r*.5f);cairo_curve_to(c,a+w2+1,b+4,a+3,b+4,a-2,b-6);S();}
  poly(c,{{L(4)+wd+1,t},{L(4),t},{L(4),b},{L(4)+wd+1,b}});S();poly(c,{{L(4),m},{L(4)+wd-2,m}});S();
  {float a=L(5);cairo_new_path(c);cairo_move_to(c,a,t);cairo_line_to(c,a+6,t);cairo_curve_to(c,a+wd+8,t,a+wd+8,b,a+6,b);cairo_line_to(c,a,b);cairo_close_path(c);S();} cairo_restore(c); }
static void snowCap(T c,const vector<P>&v,bool blue=true){smooth(c,v,true);cairo_path_t*p=cairo_copy_path(c);vgrad(c,840,900,{{0,0xffffff},{.45f,0xf4f3fb},{1,0xb9bfe0}});cairo_fill(c);cairo_append_path(c,p);cairo_path_destroy(p);line(c,0x8f94b8,2,.55f);}
static void shutter(T c){ rect(c,-10,942,592,470);vgrad(c,942,1400,{{0,0x454c62},{.6f,0x434a61},{1,0x363d55}});cairo_fill(c);
  for(int i=0;i<15;i++){float y=952+i*31;rect(c,-10,y,580,12);vgrad(c,y,y+12,{{0,0x5a6178},{1,0x5a6178}},.20f);cairo_fill(c);poly(c,{{-10,y+25},{566,y+25}});line(c,0x232639,3.4f,.85f);poly(c,{{-10,y+28.5f},{566,y+28.5f}});line(c,0x6b7189,1.6f,.45f);}
  rect(c,566,942,18,470);col(c,0x3a3444);cairo_fill(c);poly(c,{{570,942},{570,1400}});line(c,0x231d2b,4);poly(c,{{582,942},{582,1400}});line(c,0x2a2331,3);
  rect(c,-20,868,608,74,6);vgrad(c,868,942,{{0,0x3f3848},{1,0x4d4555}});cairo_fill_preserve(c);line(c,0x241e2b,4);rect(c,-14,926,596,9,4);col(c,0x2f2937,.7f);cairo_fill(c);
  glyphs(c,133,884,44,11.5f,0x262030,.7f);glyphs(c,130,880,44,11.5f,0xc3bccd,1);
  rect(c,250,1374,62,9,4);col(c,0x20223a);cairo_fill(c);
  snowCap(c,{{-30,846},{120,848},{300,845},{470,844},{575,842},{612,850},{636,864},{606,871},{480,876},{330,872},{180,877},{60,872},{-30,876}});
  for(float x:{70.f,214.f,452.f,540.f}){float l=12+14*hsh(x,5);poly(c,{{x-4,872},{x,872+l},{x+4,872}},true);col(c,0xdfe4f8,.85f);cairo_fill(c);} }
static void loaf(T c,float x,float y,float a,float b){ell(c,x,y+b*.75f,a*1.05f,5);col(c,0x7a3f1c,.35f);cairo_fill(c);ell(c,x,y,a,b);cairo_path_t*p=cairo_copy_path(c);vgrad(c,y-b,y+b,{{0,0xd99146},{1,0x9c5a2a}});cairo_fill(c);cairo_append_path(c,p);cairo_path_destroy(p);line(c,0x7a4320,2.4f,.8f);for(int i=-1;i<2;i++){smooth(c,{{x+i*a*.42f-3,y-b*.55f},{x+i*a*.42f+5,y+b*.05f}});line(c,0xf6c98a,3.2f,.85f);}}
static void shop(T c){ rect(c,922,960,190,450);vgrad(c,960,1400,{{0,0x3d2c35},{1,0x35262f}});cairo_fill(c);poly(c,{{924,970},{924,1400}});line(c,0x231820,4);
  rect(c,952,972,160,366,4);col(c,0x2a1a1e);cairo_fill(c);rect(c,961,975,150,358);vgrad(c,975,1333,{{0,0xffe697},{.32f,0xfdd37f},{.72f,0xf6b362},{1,0xcf8848}});cairo_fill(c);
  poly(c,{{990,975},{1034,975},{961,1160},{961,1050}},true);col(c,0xffffff,.16f);cairo_fill(c);
  for(float y:{1230.f,1322.f}){rect(c,961,y,150,9);col(c,0x94572c);cairo_fill(c);rect(c,961,y,150,3);col(c,0xffcf83,.75f);cairo_fill(c);} loaf(c,1014,1206,32,20);loaf(c,1084,1208,28,18);loaf(c,1016,1296,37,22);loaf(c,1090,1298,30,20);
  for(int i=0;i<4;i++){poly(c,{{1000+i*22.f,975},{1000+i*22.f,1004+i%2*10}});line(c,0x8d5a30,2);circ(c,1000+i*22,1012+i%2*10,8);col(c,0,0);cairo_new_path(c);cairo_arc(c,1000+i*22,1012+i%2*10,7,0,2*PI);line(c,0xb06a30,5);}   // hanging pretzel rings
  const int R[]={0xc2433f,0xe8dccf,0xc2433f};for(int i=0;i<3;i++){float x=901+i*87,h2=966;cairo_new_path(c);cairo_move_to(c,x+6,893);cairo_line_to(c,x+91,893);cairo_line_to(c,x+87,h2);cairo_curve_to(c,x+78,h2+28,x+10,h2+28,x,h2);cairo_close_path(c);auto*p=cairo_copy_path(c);C k=hex(R[i]);auto*g=cairo_pattern_create_linear(0,893,0,990);cairo_pattern_add_color_stop_rgb(g,0,k.r*.74f,k.g*.74f,k.b*.78f);cairo_pattern_add_color_stop_rgb(g,.5f,k.r,k.g,k.b);cairo_pattern_add_color_stop_rgb(g,1,k.r*.86f,k.g*.80f,k.b*.80f);cairo_set_source(c,g);cairo_fill(c);cairo_pattern_destroy(g);cairo_append_path(c,p);cairo_path_destroy(p);line(c,0x4a1f28,2.5f,.7f);poly(c,{{x+5,952},{x+86,952}});line(c,0x4a1f28,2.2f,.35f);}
  snowCap(c,{{869,880},{884,864},{908,857},{960,862},{1030,868},{1110,864},{1110,896},{1040,892},{985,896},{930,890},{890,892}});
  rect(c,940,1334,180,16);col(c,0x4b3440);cairo_fill(c);poly(c,{{940,1335},{1100,1335}});line(c,0x6b4d55,3); }
// ---------- lamp and lights ----------
static void lampPost(T c){ auto pipe=[&](float w,int k,float al=1){cairo_new_path(c);cairo_move_to(c,722,172);cairo_curve_to(c,790,170,838,196,838,290);cairo_line_to(c,838,1420);line(c,k,w,al);};
  pipe(33,0x1a131b);pipe(23,0x3a3139);pipe(9,0x4f454d); rect(c,819,286,38,12,5);inked(c,0x4c434b,4);rect(c,816,1130,44,14,5);inked(c,0x4c434b,4);rect(c,812,1330,52,90,8);inked(c,0x4c434b,5);
  poly(c,{{832,310},{832,1120}});line(c,0x8a7d80,2.4f,.55f); }
static void lampHead(T c){ cairo_new_path(c);cairo_move_to(c,630,152);cairo_line_to(c,718,152);cairo_curve_to(c,724,152,726,156,729,162);cairo_line_to(c,746,196);cairo_curve_to(c,748,204,744,206,738,206);cairo_line_to(c,608,206);cairo_curve_to(c,601,206,599,202,602,196);cairo_line_to(c,619,162);cairo_curve_to(c,622,156,624,152,630,152);cairo_close_path(c);auto*p=cairo_copy_path(c);vgrad(c,152,206,{{0,0x3b3a47},{1,0x23222d}});cairo_fill(c);cairo_append_path(c,p);cairo_path_destroy(p);line(c,0x0b0a10,5);
  poly(c,{{632,161},{716,161}});line(c,0x6a6976,3,.7f);ell(c,LX,201,53,14);col(c,0xfff6d8);cairo_fill_preserve(c);line(c,0xe9bd74,3);smooth(c,{{628,150},{650,141},{690,143},{722,150},{690,153}},true);col(c,0xf2f3fc);cairo_fill(c); }
struct Bulb{float x,y;int k;}; const Bulb BU[]={{68,756,0x7fe08f},{141,775,0x8cc4ff},{213,789,0xf6b05e},{285,797,0xff6b78},{431,793,0x7fe0a0},{504,781,0x9cc9ff},{577,764,0xf9b964},{649,741,0xff6b78},{721,712,0xffe272},{794,711,0xff6b7c},{866,739,0xffdc7c},{938,762,0x72e08f},{1011,778,0x7db9ff},{1083,788,0xf6a55e}};
static void lights(T c){ smooth(c,{{-20,712},{60,744},{140,763},{213,776},{290,783},{360,785},{431,780},{504,768},{577,751},{649,727},{716,700},{757,682},{798,700},{866,727},{938,750},{1011,766},{1100,777}});line(c,0x1d1721,4);
  for(auto&b:BU){float a=.12f*sinf(b.x);rect(c,b.x-5,b.y-20,10,9,2);col(c,0x1d1721);cairo_fill(c);ell(c,b.x,b.y,10.5f,14,a);cairo_path_t*p=cairo_copy_path(c);C k=hex(b.k),w=mx(k,hex(0xffffff),.72f);auto*g=cairo_pattern_create_radial(b.x-2,b.y,0,b.x,b.y,14);cairo_pattern_add_color_stop_rgb(g,0,w.r,w.g,w.b);cairo_pattern_add_color_stop_rgb(g,1,k.r,k.g,k.b);cairo_set_source(c,g);cairo_fill(c);cairo_pattern_destroy(g);cairo_append_path(c,p);cairo_path_destroy(p);col(c,mx(k,hex(0x201018),.45f));cairo_set_line_width(c,2);cairo_stroke(c);ell(c,b.x-3.5f,b.y-5,2.2f,4,.3f);col(c,0xffffff,.95f);cairo_fill(c);} }
// ---------- snow ground ----------
static void ground(Img&I){ const float Y[]={1390,1430,1480,1540,1600,1680,1760,1850,1920};
  const int A[]={0xdfe5f8,0xd9e0f6,0xbfcae5,0xacb8de,0x8f9cc3,0x6d7aa8,0x5e6993,0x687298,0x5c6489},B[]={0xeeeef8,0xf3efef,0xf7ebe2,0xf4eeee,0xcad1ec,0xa5b5e4,0x7f93c3,0x7684af,0x6d79a3},D[]={0xe0dfe9,0xd9d6de,0xcfcacd,0xb4b6c8,0x979fbb,0x7585ae,0x7484ab,0x66749c,0x4a5880};
  rows([&](int y){int i=0;while(i<7&&y>Y[i+1])i++;float t=ss(Y[i],Y[i+1],y)*.35f+.65f*cl((y-Y[i])/(Y[i+1]-Y[i]));C a=mx(hex(A[i]),hex(A[i+1]),t),b=mx(hex(B[i]),hex(B[i+1]),t),d=mx(hex(D[i]),hex(D[i+1]),t);
   for(int x=0;x<W;x++){float e=edgeSnow(x),cov=ss(e-1,e+1,y);if(cov<=0)continue;C k=x<560?mx(a,b,ss(20,560,x)):mx(b,d,ss(620,1040,x));
     float q=expf(-powf(fabsf((x-665)/330.f),2.2f)-powf(fabsf((y-1512)/(y<1512?52.f:70.f)),2));k=mx(k,hex(0xfff2c6),q*.72f);                          // warm pool under the lamp
     float n=fbm(x*.0035f+4,y*.021f),dr=ss(.56f,.66f,n)*ss(1560,1650,y)*(1-ss(1800,1900,y));k=mx(k,hex(0xb9c5ec),dr*.16f);                                 // low drifts
     float n2=ss(.60f,.68f,fbm(x*.004f+40,y*.026f+8))*ss(1500,1600,y);k=mx(k,hex(0x5c6da6),n2*.13f);
     float rim=expf(-powf((y-e-3)/5,2));k=mx(k,hex(0xffffff),rim*.45f);
     if(hsh(x,y)>.9991f)k=mx(k,hex(0xffffff),.75f*(1-ss(1700,1900,y)*.6f));                                                                                    // sparkle
     float*o=I.at(x,y);o[0]=mx(o[0],k.r,cov);o[1]=mx(o[1],k.g,cov);o[2]=mx(o[2],k.b,cov);}}); }
static void prints(T c){for(float x:{18.f,120.f,240.f,292.f}){ell(c,x,1467,27,7.5f);col(c,0x7c86ad,.72f);cairo_fill(c);smooth(c,{{x-24,1472},{x,1476},{x+24,1472}});line(c,0xffffff,2.4f,.65f);}}
// ---------- the cast ----------
static void hero(T c){ const int w=0xfbf8f4,e=0xd9d3d6; const float t=62,a=56,l=59;
  bevel(c,{{322,1152},{393,1286},{396,1456}},54,0xa7a7af,0x85858f);                                                     // far leg
  bevel(c,{{319,908},{309,1138}},t,w,e); bevel(c,{{311,1146},{377,1288},{344,1456}},l,w,e);
  bevel(c,{{324,922},{322,1045},{368,1146}},a,w,e);
  const float hx=351,hy=827,r=HEAD/2-INK/2;circ(c,hx,hy,r);inked(c,w);clipDo(c,[&]{circ(c,hx,hy,r-INK/2);},[&]{auto*p=cairo_pattern_create_radial(hx+9,hy-9,r*.62f,hx+2,hy-2,r*1.04f);cairo_pattern_add_color_stop_rgba(p,0,.80,.77,.80,0);cairo_pattern_add_color_stop_rgba(p,1,.76,.73,.78,.85);cairo_set_source(c,p);cairo_paint(c);cairo_pattern_destroy(p);}); }
static void scarfInk(T c,const vector<P>&v,int k=0xe8262f){smooth(c,v,true);inked(c,k,6.6f);}
static void man(T c){ auto body=[&]{cairo_new_path(c);cairo_move_to(c,432,1468);cairo_curve_to(c,414,1468,424,1446,434,1424);cairo_curve_to(c,452,1384,462,1330,474,1282);cairo_curve_to(c,482,1238,512,1230,546,1240);cairo_curve_to(c,560,1244,566,1250,572,1254);cairo_line_to(c,566,1170);cairo_curve_to(c,590,1150,640,1152,656,1176);cairo_curve_to(c,690,1232,700,1300,710,1378);cairo_curve_to(c,716,1424,734,1436,750,1454);cairo_curve_to(c,756,1464,750,1470,738,1470);cairo_close_path(c);};
  body();vgrad(c,1160,1470,{{0,0xbb8b5e},{.6f,0xb18157},{1,0xa2744b}});cairo_fill(c);
  clipDo(c,body,[&]{ for(auto s:{std::array<P,4>{P{530,1236},P{510,1290},P{497,1380},P{492,1475}},{P{622,1270},P{636,1340},P{652,1410},P{674,1475}}})for(int k=0;k<2;k++){float o=k?21:0;vector<P>v;for(auto q:s)v.push_back({q.x+o-(q.y<1240?6*k:0),q.y});smooth(c,v);line(c,0x7b532f,12.5f,.45f);smooth(c,v);line(c,0xe0b981,8.5f);}
     cairo_new_path(c);cairo_move_to(c,740,1150);cairo_curve_to(c,684,1240,694,1380,752,1475);line(c,0x6f4a2c,46,.34f);smooth(c,{{470,1410},{540,1428},{610,1422}});line(c,0x7b532f,4,.45f);smooth(c,{{590,1452},{640,1440},{690,1446}});line(c,0x7b532f,4,.4f);smooth(c,{{478,1310},{486,1262},{514,1246}});line(c,0xdcae7a,6,.6f);
     for(int i=0;i<230;i++){float x=430+320*hsh(i,201),y=1180+290*hsh(i,202);poly(c,{{x,y},{x+5,y+3}});line(c,hsh(i,203)>.5f?0xc99a69:0x855b36,1.8f,.5f);}   // wool flecks
  }); body();line(c,BLACK,INK);
  for(int i=0;i<18;i++){float x=440+i*17;poly(c,{{x,1468},{x-1.5f,1478}});line(c,0x4c3020,3.2f);}        // blanket fringe
  // scarf end, gathered in his arm
  scarfInk(c,{{492,1300},{500,1268},{532,1250},{572,1256},{604,1284},{606,1330},{584,1362},{546,1370},{508,1354}}); smooth(c,{{508,1290},{536,1268},{572,1276}});line(c,0xff6a63,6,.9f);smooth(c,{{516,1346},{556,1352},{592,1326}});line(c,0x9d1420,4.5f);smooth(c,{{528,1358},{566,1350},{590,1346}});line(c,0x9d1420,3,.7f);
  for(int i=0;i<4;i++){P a{552+i*11.f,1360-i*4.f},b{556+i*13.f,1394-i*5.f};poly(c,{a,b});line(c,BLACK,14);}for(int i=0;i<4;i++){P a{552+i*11.f,1358-i*4.f},b{556+i*13.f,1392-i*5.f};poly(c,{a,b});line(c,0xe8262f,6);}
  // head: brown skin, white hair at the sides, short white beard above the scarf
  const float hx=598,hy=1092,r=63; circ(c,hx,hy,r);inked(c,0x9a7450); clipDo(c,[&]{circ(c,hx,hy,r-INK/2);},[&]{ rect(c,520,1060,160,32);vgrad(c,1078,1100,{{0,0x4d3424},{1,0x9a7450}},.55f);cairo_fill(c); smooth(c,{{628,1070},{634,1100},{626,1122},{640,1160},{680,1150},{680,1060}},true);inked(c,0xf1eff4,5);smooth(c,{{552,1070},{548,1096},{556,1116},{540,1150},{520,1130},{520,1060}},true);inked(c,0xf1eff4,5);for(int i=0;i<3;i++){smooth(c,{{642+i*7.f,1082},{645+i*6.f,1100},{641+i*6.f,1116}});line(c,0xb7b6c6,2.4f);} }); circ(c,hx,hy,r);line(c,BLACK,INK);
  // knitted beanie
  auto dome=[&]{cairo_new_path(c);cairo_move_to(c,538,1052);cairo_curve_to(c,542,1016,576,1006,592,1002);cairo_curve_to(c,598,1000,600,990,605,990);cairo_curve_to(c,611,990,612,1000,619,1003);cairo_curve_to(c,646,1012,664,1024,668,1052);cairo_close_path(c);};
  dome();inked(c,0x6b793b);clipDo(c,dome,[&]{for(int i=-4;i<=4;i++){smooth(c,{{605+i*2.f,1000},{604+i*10.f,1022},{603+i*15.f,1056}});line(c,0x46562a,3.4f,.85f);smooth(c,{{609+i*2.f,1002},{610+i*10.f,1024},{610+i*15.f,1056}});line(c,0x90a457,2.4f,.6f);}rect(c,520,1036,170,16);col(c,0x33401e,.35f);cairo_fill(c);});dome();line(c,BLACK,INK);
  rect(c,519,1045,167,37,17);inked(c,0x85914f);clipDo(c,[&]{rect(c,523,1049,159,29,13);},[&]{for(int i=0;i<16;i++){smooth(c,{{526+i*10.4f,1048},{523+i*10.4f,1064},{527+i*10.4f,1080}});line(c,0x56682f,3,.75f);}rect(c,522,1049,162,7);col(c,0xb7c983,.45f);cairo_fill(c);});
  smooth(c,{{590,1006},{598,997},{606,993},{613,1000},{621,1007},{606,1010}},true);col(c,0xf4f5fd);cairo_fill(c);
  // scarf round the neck: two soft folds
  scarfInk(c,{{556,1138},{566,1172},{600,1192},{638,1176},{662,1142},{640,1130},{590,1140}},0xcf1c28);
  scarfInk(c,{{550,1132},{553,1110},{574,1104},{598,1114},{622,1098},{650,1106},{660,1128},{646,1148},{618,1156},{598,1166},{572,1156}}); smooth(c,{{612,1114},{604,1134},{606,1156}});line(c,BLACK,5.5f);smooth(c,{{562,1122},{578,1114},{594,1122}});line(c,0xff7069,5.5f);smooth(c,{{624,1112},{640,1112},{650,1122}});line(c,0xff7069,5);smooth(c,{{566,1144},{584,1148},{598,1156}});line(c,0x9d1420,3.6f,.85f);smooth(c,{{618,1146},{636,1140},{648,1132}});line(c,0x9d1420,3.6f,.85f);
  bevel(c,{{624,1184},{590,1297},{472,1324}},55,0xe4d8c6,0xbfae98); }
static void cardboard(T c){cairo_save(c);cairo_translate(c,988,1400);cairo_rotate(c,.05f);rect(c,-36,-58,72,114,3);inked(c,0xb78c5e,5.5f);rect(c,-31,-53,62,8);col(c,0xd3ab7a,.8f);cairo_fill(c);auto D=[&](float x,float y,float h){cairo_new_path(c);cairo_move_to(c,x,y);cairo_line_to(c,x,y+h);cairo_curve_to(c,x+h*.85f,y+h,x+h*.85f,y,x,y);cairo_close_path(c);line(c,0x33211a,6.5f);};D(-8,-24,32);poly(c,{{-28,22},{26,20}});line(c,0x33211a,5);cairo_restore(c);}
static void dog(T c){ const int F=0xe2a25c,E=0xc08544,L=0xfae0b0,B=0x995f38;
  bevel(c,{{955,1428},{1038,1408}},37,F,E);                                                                       // wagging tail
  auto body=[&]{cairo_new_path(c);cairo_move_to(c,800,1272);cairo_curve_to(c,780,1320,790,1380,797,1420);cairo_line_to(c,812,1466);cairo_line_to(c,922,1467);cairo_curve_to(c,958,1464,964,1426,950,1388);cairo_curve_to(c,934,1344,900,1304,872,1268);cairo_close_path(c);};
  body();inked(c,F);clipDo(c,body,[&]{ell(c,798,1340,27,78,-.08f);col(c,L,.92f);cairo_fill(c);cairo_new_path(c);cairo_move_to(c,884,1262);cairo_curve_to(c,930,1320,972,1380,962,1470);line(c,E,24,.55f);});body();line(c,BLACK,INK);
  circ(c,897,1428,54);cairo_new_path(c);cairo_arc(c,898,1430,54,PI*.98f,PI*2.12f);auto*p=cairo_copy_path(c);col(c,F);cairo_fill(c);cairo_append_path(c,p);cairo_path_destroy(p);line(c,BLACK,INK*.85f);
  bevel(c,{{846,1452},{905,1452}},33,F,E,6.5f);bevel(c,{{834,1338},{824,1390},{812,1448}},43,F,E); for(int i=0;i<2;i++){poly(c,{{802+i*12.f,1455},{801+i*12.f,1464}});line(c,BLACK,3.4f);poly(c,{{904+i*7.f,1450},{905+i*7.f,1457}});line(c,BLACK,3);}
  // head
  smooth(c,{{736,1232},{742,1256},{768,1262},{806,1258},{812,1236}},true);inked(c,0xb8303c,6.5f);smooth(c,{{748,1243},{762,1252},{790,1250}});line(c,0xff8f97,7);
  auto skull=[&]{cairo_new_path(c);cairo_move_to(c,724,1206);cairo_curve_to(c,722,1192,742,1188,760,1190);cairo_curve_to(c,776,1191,782,1190,786,1184);cairo_curve_to(c,796,1156,836,1154,858,1160);cairo_curve_to(c,896,1172,900,1220,880,1246);cairo_curve_to(c,866,1262,836,1264,806,1254);cairo_curve_to(c,792,1246,780,1240,752,1238);cairo_curve_to(c,732,1236,724,1222,724,1206);cairo_close_path(c);};
  skull();inked(c,F);clipDo(c,skull,[&]{smooth(c,{{716,1180},{766,1196},{796,1212},{818,1232},{800,1262},{720,1250}},true);col(c,L);cairo_fill(c);ell(c,806,1168,16,6,-.4f);col(c,0xf0b970,.8f);cairo_fill(c);ell(c,818,1222,10,6);col(c,0xf08a72,.45f);cairo_fill(c);});skull();line(c,BLACK,INK);
  ell(c,733,1197,13,10.5f,-.1f);col(c,BLACK);cairo_fill(c);ell(c,730,1193,4,2.6f,-.3f);col(c,0xffffff,.85f);cairo_fill(c);smooth(c,{{752,1236},{784,1238},{804,1228}});line(c,BLACK,4.5f);for(P q:{P{752,1218},P{762,1224},P{766,1214}}){circ(c,q.x,q.y,1.9f);col(c,0x8a6238);cairo_fill(c);}
  circ(c,806,1197,8.8f);col(c,BLACK);cairo_fill(c);circ(c,803,1193.5f,3.3f);col(c,0xffffff);cairo_fill(c);circ(c,809,1200,1.6f);cairo_fill(c);smooth(c,{{795,1178},{804,1173},{814,1176}});line(c,0x7a4a24,4);
  auto ear=[&]{smooth(c,{{846,1164},{872,1162},{892,1186},{893,1224},{872,1257},{848,1246},{836,1210},{836,1180}},true);};ear();inked(c,B);clipDo(c,ear,[&]{smooth(c,{{848,1180},{846,1212},{858,1240}});line(c,0xb0764a,8,.7f);smooth(c,{{886,1190},{886,1224},{870,1250}});line(c,0x643a1e,9,.6f);});ear();line(c,BLACK,INK);
  cairo_save(c);cairo_translate(c,838,1276);cairo_rotate(c,-.13f);rect(c,-39,-13,78,25,10);inked(c,0x3f83d6,6.5f);poly(c,{{-28,-4},{28,-4}});line(c,0x8fc0ff,4,.9f);cairo_restore(c);circ(c,816,1297,10.5f);inked(c,0xffd24e,4.5f);circ(c,813,1294,3);col(c,0xfff6cf);cairo_fill(c); }
static void heart(T c){ cairo_save(c);cairo_translate(c,502,925);cairo_rotate(c,.05f);auto h=[&]{cairo_new_path(c);cairo_move_to(c,0,41);cairo_curve_to(c,-18,24,-42,4,-41,-17);cairo_curve_to(c,-40,-42,-10,-46,0,-22);cairo_curve_to(c,10,-46,40,-42,41,-17);cairo_curve_to(c,42,4,18,24,0,41);cairo_close_path(c);};h();vgrad(c,-40,41,{{0,0xff6474},{1,0xd9364d}});cairo_fill(c);h();line(c,BLACK,INK);ell(c,-20,-18,8.5f,5.5f,-.5f);col(c,0xffffff,.92f);cairo_fill(c);smooth(c,{{10,26},{25,9},{32,-8}});line(c,0xa81f38,4,.6f);cairo_restore(c);}
int main(int n,char**v){
  Img I;wall(I);
  { Layer l;T c=l.c;const float X[]={-44,256,556,854};for(int j=0;j<2;j++)for(int i=0;i<4;i++)windowL(c,X[i],j?541:152,!(j&&(i==1||i==2)),j?(i==3?2:0):(i>=2?1:0));shutter(c);shop(c);
    rect(c,-10,1372,1100,50);vgrad(c,1372,1400,{{0,0x1c1728},{1,0x1c1728}},.30f);cairo_fill(c);Img a=l.img();blur(a,.8f);over(I,a);}
  // warm light spilling from lit windows, shop and bulbs onto the wall
  { Layer l;T c=l.c;for(P q:{P{35,263},P{335,263},P{635,263},P{933,263},P{35,652},P{933,652}})rgrad(c,q.x,q.y,210,0xffb860,.17f);rgrad(c,1040,1130,230,0xffb04c,.30f);Img g=l.img();lightUp(I,g,.8f);}
  { Layer l;lights(l.c);Img a=l.img();over(I,a);Layer g;for(auto&b:BU)rgrad(g.c,b.x,b.y,58,b.k,.62f);Img k=g.img();lightUp(I,k,.8f);}
  // the lamp cone, computed per pixel, with drifting haze in it
  rows([&](int y){for(int x=0;x<W;x++){float d=y-LY,hw=62+.385f*max(d-5,0.f),in=ss(hw+2+38*ss(620,1150,d),hw-2-38*ss(620,1150,d),fabsf(x-LX))*ss(200,212,y)*(1-ss(1380,1480,y)); 
     float k=in*(d<320?mx(.36f,.225f,cl(d/320)):mx(.215f,.075f,ss(300,800,d)))*(1+.22f*(fbm(x*.006f+9,y*.006f)-.5f)); float h=.46f*expf(-powf(hypotf(x-LX,(y-LY)*1.05f)/205,1.35f));k=1-(1-k)*(1-h);float*o=I.at(x,y);o[0]=mx(o[0],1,k);o[1]=mx(o[1],.84f,k);o[2]=mx(o[2],.66f,k*.95f);}});
  { Layer l;lampPost(l.c);Img a=l.img();blur(a,.5f);over(I,a);Layer g;rgrad(g.c,LX,214,140,0xffe2a8,.55f);rgrad(g.c,LX,206,64,0xfff6da,.8f);Img k=g.img();lightUp(I,k,.8f);Layer h;lampHead(h.c);Img b=h.img();blur(b,.5f);over(I,b);Layer u;clipDo(u.c,[&]{rect(u.c,0,200,W,300);},[&]{rgrad(u.c,LX,206,70,0xfff2cc,.55f);});Img w=u.img();lightUp(I,w,1);}
  ground(I);
  { Layer l;T c=l.c;prints(c);Img a=l.img();blur(a,1.6f);over(I,a);
    Layer s;auto sh=[&](float x,float y,float a,float b,float al){ell(s.c,x,y,a,b);col(s.c,0x4b3d56,al);cairo_fill(s.c);};sh(372,1484,72,9,.60f);sh(600,1474,186,11,.62f);sh(884,1470,108,10,.60f);sh(1010,1456,50,8,.5f);sh(838,1424,40,9,.5f);Img b=s.img();blur(b,5);over(I,b);}
  Layer st;cardboard(st.c);man(st.c);dog(st.c);hero(st.c);heart(st.c);Img story=st.img();
  over(I,story);
  { // lamp light catching the tops and right edges of the cast: offset of the shape's own coverage, blurred
    Img m=story;blur(m,7);rows([&](int y){for(int x=0;x<W;x++){const float*s=story.at(x,y);if(s[3]<.99f)continue;float up=m.at(min(max(x+((x<LX)?9:-9),0),W-1),max(y-15,0))[3],k=cl(1-up)*.62f;float lum=(s[0]+s[1]+s[2])/3;k*=ss(.10f,.32f,lum);float*o=I.at(x,y);o[0]=mx(o[0],1,k*.75f);o[1]=mx(o[1],.93f,k*.70f);o[2]=mx(o[2],.76f,k*.60f);}}); }
  { Layer l;T c=l.c;for(auto&q:{std::array<float,4>{541,1066,17,.95f},{526,1062,17,.85f},{510,1056,15,.60f},{497,1049,13,.35f}}){circ(c,q[0],q[1],q[2]);col(c,0xf6f7ff,q[3]);cairo_fill(c);}Img b=l.img();blur(b,6);over(I,b,.70f);}                                     // his breath
  { Layer l;T c=l.c;for(int i=0;i<95;i++){float x=hsh(i,301)*W,y=hsh(i,302)*H,r=1.7f+3.6f*powf(hsh(i,303),2.4f);if(hypotf(x-351,y-827)<80)continue;ell(c,x,y,r,r*1.12f,hsh(i,304)*3);col(c,0xffffff,.55f+.4f*hsh(i,305));cairo_fill(c);}
    Img a=l.img();blur(a,.7f);over(I,a);
    Layer g;for(int i=0;i<13;i++){circ(g.c,hsh(i,311)*W,hsh(i,312)*H,7+6*hsh(i,313));col(g.c,0xffffff,.42f);cairo_fill(g.c);}Img b=g.img();blur(b,5);over(I,b,.8f);}
  { Layer l;T c=l.c;for(auto&q:{std::array<float,5>{1085,1716,60,48,1},{1090,1905,130,62,1},{975,1938,80,40,1},{-30,1950,70,30,1}}){ell(c,q[0],q[1],q[2],q[3]);col(c,0x1e2a4a,.90f);cairo_fill(c);}Img a=l.img();blur(a,17);over(I,a);
    Layer g;ell(g.c,968,1800,64,30);col(g.c,0xdfe6fa,.42f);cairo_fill(g.c);ell(g.c,34,1850,62,36);col(g.c,0xdfe6fa,.36f);cairo_fill(g.c);Img b=g.img();blur(b,17);over(I,b);}     // out-of-focus snow and shrubs up close
  { Img b=I;rows([&](int y){for(int x=0;x<W;x++){float*o=b.at(x,y);float m=max(o[0],max(o[1],o[2])),k=ss(.88f,1.f,m)*(y<1380?1:.35f);for(int c=0;c<3;c++)o[c]*=k;}});blur(b,22);lightUp(I,b,.16f);}
  rows([&](int y){for(int x=0;x<W;x++){float d=hypotf((x-W/2.f)/(W/2.f),(y-H/2.f)/(H/2.f))/sqrtf(2),k=mx(1,.80f,ss(.70f,1.f,d));float*o=I.at(x,y);for(int c=0;c<3;c++)o[c]=cl(o[c]*k+(hsh(x*3+c,y)-.5f)/255.f);}});
  cairo_surface_t*s=cairo_image_surface_create(CAIRO_FORMAT_RGB24,W,H);unsigned char*d=cairo_image_surface_get_data(s);int sr=cairo_image_surface_get_stride(s);for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*o=I.at(x,y);for(int c=0;c<3;c++)d[y*sr+x*4+2-c]=(unsigned char)(o[c]*255+.5f);}cairo_surface_mark_dirty(s);
  const char*out=n>1?v[1]:"snow_street.png";if(cairo_surface_write_to_png(s,out)){fprintf(stderr,"cannot write %s\n",out);return 1;}cairo_surface_destroy(s);printf("wrote %s\n",out);
}
