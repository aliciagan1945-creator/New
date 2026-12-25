// Thumbnails: ./thumb <film> out.png  (sunburst poster, huge characters, one prop, no text)
#include "film.hpp"
static void sunburst(Img&I,int a,int b,int d,float cx,float cy,int ray,float k){grad(I,{{0,a},{1000,b},{1920,d}});rows([&](int y){for(int x=0;x<W;x++){float an=atan2f(y-cy,x-cx),s=ss(-.12f,.12f,sinf(an*15)),r=1-ss(300,2000,hypotf(x-cx,y-cy))*.5f;C c=hex(ray);float*q=I.at(x,y);q[0]=mx(q[0],c.r,s*k*r);q[1]=mx(q[1],c.g,s*k*r);q[2]=mx(q[2],c.b,s*k*r);}});glow(I,[=](T c){rgrad(c,cx,cy,900,ray,.8f);});}
int main(int n,char**v){std::string f=v[1];Img I;
  if(f=="kindness"){sunburst(I,0xff8a1e,0xf0394a,0x6a2a9c,610,900,0xffd23f,.55f);
    Img st=layer([](T c){{Fig g=sitF(905,2360,2.05f,-1);g.headTilt=-.22f;g.lean=-.02f;g.hN={130,-440};gramps(c,905,2360,2.05f,-1,&g);}Fig f=at(190,2330,2.05f,1,.12f);P G{470,1290};f.hN=loc(f,{G.x-8,G.y+30});f.hF=loc(f,{G.x-14,G.y-36});f.headTilt=.06f;fig(c,HERO,f,[&]{umbrella(c,G.x,G.y,.30f,2.05f);});});
    Img sh=st;for(auto&z:sh.p)z=z;put(I,[](T c){rain(c,150,150,-.16f,.75f,[](float x,float y){return x>330&&y>620;});});over(I,st);
    put(I,[](T c){splashes(c,0,0,0);for(int i=0;i<18;i++){float a=PI*1.02f+i*.95f*PI/18;P q{250+165*cosf(a),1010+165*sinf(a)};seg(c,{q,{q.x+34*cosf(a),q.y+34*sinf(a)}},0xffffff,7,.95f);}heart(c,640,930,1.7f);});}
  bloomI(I,.12f);finish(I,v[2],.05f,.86f);}
