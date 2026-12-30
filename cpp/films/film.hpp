// A small 2D film engine: baked painted backgrounds, live vector cast, camera, light, transitions. Frames go to stdout as raw BGR0.
#pragma once
#include "props.hpp"
#include <cstring>
#include <map>
typedef cairo_surface_t* Tex;
static void(*POST)(Tex,float)=nullptr;               // optional colour grade, run on every finished shot
static float gT=0;                                   // seconds inside the current shot
// ---------- timing ----------
static float E(float t,float a,float b){return ss(a,b,t);}
static float LN(float t,float a,float b){return cl((t-a)/(b-a));}
static float outB(float x){x=cl(x);float c=1.9f,y=x-1;return 1+(c+1)*y*y*y+c*y*y;}            // overshoot
static float popIn(float t,float a,float d=.28f){return t<a?0:outB((t-a)/d);}
static float bump(float t,float a,float d){return t<a||t>a+d?0:sinf((t-a)/d*PI);}
static float decay(float t,float a,float k){return t<a?0:expf(-(t-a)*k);}
static float wob(float t,float f,float p=0){return sinf((t*f+p)*2*PI);}
static float K(float t,std::initializer_list<P> k){const P*a=k.begin();if(t<=a->x)return a->y;for(auto*b=a+1;b!=k.end();a=b++)if(t<b->x)return mx(a->y,b->y,ss(0,1,(t-a->x)/(b->x-a->x)));return a->y;}
// ---------- poses ----------
static Fig mixF(const Fig&a,const Fig&b,float k){Fig f=a;auto m=[&](float x,float y){return mx(x,y,k);};auto mp=[&](P x,P y){return P{m(x.x,y.x),m(x.y,y.y)};};f.x=m(a.x,b.x);f.y=m(a.y,b.y);f.s=m(a.s,b.s);f.lean=m(a.lean,b.lean);f.hipY=m(a.hipY,b.hipY);f.hipX=m(a.hipX,b.hipX);f.hN=mp(a.hN,b.hN);f.hF=mp(a.hF,b.hF);f.fN=mp(a.fN,b.fN);f.fF=mp(a.fF,b.fF);f.headTilt=m(a.headTilt,b.headTilt);if(k>.5f){f.dir=b.dir;f.eN=b.eN;f.eF=b.eF;f.kN=b.kN;f.kF=b.kF;f.nearArm=b.nearArm;}return f;}
struct PK{float t;Fig f;}; static Fig seq(float t,std::initializer_list<PK> k){const PK*a=k.begin();if(t<=a->t)return a->f;for(auto*b=a+1;b!=k.end();a=b++)if(t<b->t)return mixF(a->f,b->f,ss(0,1,(t-a->t)/(b->t-a->t)));return a->f;}
static P footAt(float p,float st,float lift){p-=floorf(p);if(p<.5f)return{mx(st,-st,p*2),-27};float q=(p-.5f)*2;return{mx(-st,st,ss(0,1,q)),-27-lift*sinf(PI*q)};}
static Fig walkF(Fig f,float dist,float st=58,float lift=30){float ph=dist/(4*st*f.s);f.fN=footAt(ph,st,lift);f.fF=footAt(ph+.5f,st,lift);f.hipY+=5*cosf(ph*4*PI)-2;float a=cosf(ph*2*PI);f.hN={f.hipX+30-a*52,-292+10*fabsf(a)};f.hF={f.hipX+30+a*52,-292+10*fabsf(a)};f.eN=f.eF=1;f.lean+=.03f;return f;}
static Fig runF(Fig f,float dist,float st=92){float ph=dist/(5.2f*st*f.s);f.fN=footAt(ph,st,86);f.fF=footAt(ph+.5f,st,86);f.fN.x-=16;f.fF.x-=16;f.hipY+=-6-12*fabsf(sinf(ph*2*PI));float a=cosf(ph*2*PI);f.lean+=.26f;float sx=f.hipX+236*sinf(f.lean);f.hN={sx+18-a*92,-370-34*a};f.hF={sx+18+a*92,-370+34*a};f.eN=f.eF=1;return f;}
static Fig breathe(Fig f,float t,float p=0){f.lean+=.012f*wob(t,.42f,p);f.headTilt+=.03f*wob(t,.31f,p+.2f);f.hN.y+=3*wob(t,.42f,p);return f;}
static Fig at(float x,float y,float s,int d=1,float lean=.04f){Fig f;f.x=x;f.y=y;f.s=s;f.dir=d;f.lean=lean;return f;}
static Fig hands(Fig f,P n,P r,float en=1,float ef=1){f.hN=n;f.hF=r;f.eN=en;f.eF=ef;return f;}
static Fig cheer(Fig f,float t,float p=0){float j=fabsf(wob(t,1.6f,p));f.y-=34*j*f.s;f.hN={-60+14*wob(t,3,p),-720};f.hF={112+14*wob(t,3,p+.3f),-716};f.eN=-1;f.eF=1;f.fN={-34,-27-10*j};f.fF={34,-27-10*j};f.headTilt=-.14f;return f;}
static Fig sitC(float x,float y,float s,int d){Fig f=at(x,y,s,d);f.hipY=-196;f.fN={112,-27};f.fF={132,-27};f.kN=f.kF=-1;f.hN={120,-330};f.hF={136,-330};return f;}      // on a chair
// ---------- surfaces ----------
static Tex newS(int w=W,int h=H){return cairo_image_surface_create(CAIRO_FORMAT_ARGB32,w,h);}
static Tex toTex(const Img&I){Tex s=newS();unsigned char*d=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);rows([&](int y){for(int x=0;x<W;x++){const float*o=I.at(x,y);float dz=(hsh(x*3,y)-.5f)*.9f;for(int c=0;c<3;c++)d[y*st+x*4+2-c]=(unsigned char)cl(o[c]*255+.5f+dz,0,cl(o[3])*255);d[y*st+x*4+3]=(unsigned char)(cl(o[3])*255+.5f);}});cairo_surface_mark_dirty(s);return s;}
static Tex bake(std::function<void(Img&)> f){Img I;f(I);return toTex(I);}
static Tex bakeL(Fn f,float b=0){Img a=layer(f,b);return toTex(a);}
struct Cam{float x=540,y=960,z=1,r=0;};
static void use(T c,const Cam&m,float p=1){float z=1+(m.z-1)*p;cairo_translate(c,540,960);cairo_rotate(c,m.r*p);cairo_scale(c,z,z);cairo_translate(c,-(540+(m.x-540)*p),-(960+(m.y-960)*p));}
static void show(T c,Tex s,const Cam&m,float p=1,float al=1,bool ext=true){if(al<=.003f)return;cairo_save(c);use(c,m,p);cairo_set_source_surface(c,s,0,0);if(ext)cairo_pattern_set_extend(cairo_get_source(c),CAIRO_EXTEND_REFLECT);cairo_pattern_set_filter(cairo_get_source(c),CAIRO_FILTER_BILINEAR);if(al<1)cairo_paint_with_alpha(c,al);else cairo_paint(c);cairo_restore(c);}
static Tex vig(float corner,float from=.62f){static std::map<int,Tex> m;int k=(int)(corner*1000)*1000+(int)(from*100);if(m[k])return m[k];Tex s=newS();unsigned*d=(unsigned*)cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s)/4;for(int y=0;y<H;y++)for(int x=0;x<W;x++){float q=hypotf((x-W/2.f)/(W/2.f),(y-H/2.f)/(H/2.f))/sqrtf(2);float a=(1-corner)*ss(from,1.f,q);d[y*st+x]=(unsigned)(cl(a+(hsh(x,y)-.5f)/255)*255)<<24;}cairo_surface_mark_dirty(s);return m[k]=s;}
struct Lit{float x=540,y=960,R=600;C warm{1,1,1},cool{1,1,1};float gy=0,k=0,wob=0;}; // light on the cast + floor reflection
static void stage(T c,const Cam&m,Fn f,Lit L=Lit()){ static Tex s=newS();static T q=nullptr;if(!q){q=cairo_create(s);cairo_set_line_cap(q,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(q,CAIRO_LINE_JOIN_ROUND);}
  cairo_save(q);cairo_identity_matrix(q);cairo_set_operator(q,CAIRO_OPERATOR_CLEAR);cairo_paint(q);cairo_restore(q);cairo_save(q);use(q,m);f(q);cairo_restore(q);cairo_surface_flush(s);
  if(L.cool.r!=1||L.cool.b!=1||L.warm.r!=1||L.warm.b!=1){ cairo_matrix_t M;cairo_save(q);use(q,m);cairo_get_matrix(q,&M);cairo_restore(q);double lx=L.x,ly=L.y;cairo_matrix_transform_point(&M,&lx,&ly);float R=L.R*m.z;static int tb[3][256];for(int i=0;i<256;i++){float k=expf(-powf(i/64.f,1.6f));tb[0][i]=256*mx(L.cool.b,L.warm.b,k);tb[1][i]=256*mx(L.cool.g,L.warm.g,k);tb[2][i]=256*mx(L.cool.r,L.warm.r,k);}
    unsigned char*d=cairo_image_surface_get_data(s);int st=cairo_image_surface_get_stride(s);for(int y=0;y<H;y++){unsigned char*p=d+y*st;for(int x=0;x<W;x++,p+=4){if(!p[3])continue;float a=(x-lx)/R,b=(y-ly)/R;int i=min(255,(int)(64*sqrtf(a*a+b*b)));for(int k=0;k<3;k++){int v=p[k]*tb[k][i]>>8;p[k]=v>p[3]?p[3]:v;}}}cairo_surface_mark_dirty(s);}
  if(L.k>0){ static Tex sm=newS(W/3,H/3);T u=cairo_create(sm);cairo_set_operator(u,CAIRO_OPERATOR_SOURCE);cairo_scale(u,1/3.,1/3.);cairo_set_source_surface(u,s,0,0);cairo_pattern_set_filter(cairo_get_source(u),CAIRO_FILTER_GOOD);cairo_paint(u);cairo_destroy(u);
    double gx=0,gy=L.gy;cairo_matrix_t M;cairo_save(q);use(q,m);cairo_get_matrix(q,&M);cairo_restore(q);gx=540;cairo_matrix_transform_point(&M,&gx,&gy);const int N=9;for(float y=gy;y<min((float)H,(float)gy+460*m.z);y+=N){float a=L.k*(1-(y-gy)/(460*m.z)),dx=L.wob*sinf(y*.055f+gT*3)+L.wob*.5f*sinf(y*.13f-gT*4);cairo_save(c);cairo_rectangle(c,0,y,W,N);cairo_clip(c);cairo_translate(c,dx,2*gy);cairo_scale(c,3,-3);cairo_set_source_surface(c,sm,0,0);cairo_paint_with_alpha(c,a);cairo_restore(c);}}
  cairo_save(c);cairo_identity_matrix(c);cairo_set_source_surface(c,s,0,0);cairo_paint(c);cairo_restore(c); }
static void world(T c,const Cam&m,Fn f,float p=1){cairo_save(c);use(c,m,p);f(c);cairo_restore(c);}
static void add(T c,float x,float y,float r,int k,float a){cairo_save(c);cairo_set_operator(c,CAIRO_OPERATOR_ADD);rgrad(c,x,y,r,k,a*.6f);cairo_restore(c);}
static void shade(T c,float x,float y,float a,float b,float al=.45f){cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,a,b);auto*p=cairo_pattern_create_radial(0,0,0,0,0,1);cairo_pattern_add_color_stop_rgba(p,0,.02f,.02f,.06f,al);cairo_pattern_add_color_stop_rgba(p,.6f,.02f,.02f,.06f,al*.75f);cairo_pattern_add_color_stop_rgba(p,1,.02f,.02f,.06f,0);cairo_set_source(c,p);cairo_pattern_destroy(p);cairo_rectangle(c,-1,-1,2,2);cairo_fill(c);cairo_restore(c);}
static void full(T c,int k,float a){if(a<=.003f)return;cairo_save(c);cairo_identity_matrix(c);col(c,k,min(a,1.f));cairo_paint(c);cairo_restore(c);}
static void scaled(T c,float x,float y,float s,Fn f){if(s<=.01f)return;cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,s,s);cairo_translate(c,-x,-y);f(c);cairo_restore(c);}
static float TOPY=150;                               // bubbles stay below this line
static bool toScreen(T c,float&x,float&y,P&tip,float w,float h){double a=x,b=y,p=tip.x,q=tip.y;cairo_user_to_device(c,&a,&b);cairo_user_to_device(c,&p,&q);x=cl(a,w/2+30,W-w/2-30);y=cl(b,h/2+TOPY,H-h/2-200);tip={cl((float)p,40,W-40),max((float)q,y+h/2+34)};cairo_identity_matrix(c);return true;}   // bubbles live in screen space, always whole
static void say(T c,float t,float a,float b,float x,float y,const std::string&s,P tip,float size=66){if(t<a||t>b)return;float k=popIn(t,a,.26f)*(1-E(t,b-.14f,b));cairo_save(c);size*=1.16f;font(c,size);cairo_text_extents_t e;cairo_text_extents(c,s.c_str(),&e);toScreen(c,x,y,tip,e.width+76,e.height+68);scaled(c,tip.x,tip.y,k,[&](T q){bubble(q,x,y,s,tip,size);});cairo_restore(c);}
static void sayDark(T c,float t,float a,float b,float x,float y,vector<std::string> L,P tip,float size=52){if(t<a||t>b)return;float k=popIn(t,a,.26f)*(1-E(t,b-.14f,b));cairo_save(c);{font(c,size);float w=0;for(auto&s:L){cairo_text_extents_t e;cairo_text_extents(c,s.c_str(),&e);w=max(w,(float)e.width);}toScreen(c,x,y,tip,w+64,L.size()*size*1.16f+42);}scaled(c,tip.x,tip.y,k,[&](T q){font(q,size);float w=0;for(auto&s:L){cairo_text_extents_t e;cairo_text_extents(q,s.c_str(),&e);w=max(w,(float)e.width);}w+=64;float h=L.size()*size*1.16f+42,l=x-w/2,tp=y-h/2,r=20,b2=y+h/2,tx=cl(tip.x,l+50,l+w-50);cairo_new_path(q);cairo_move_to(q,l+r,tp);cairo_line_to(q,l+w-r,tp);cairo_arc(q,l+w-r,tp+r,r,-PI/2,0);cairo_arc(q,l+w-r,b2-r,r,0,PI/2);cairo_line_to(q,tx+18,b2);cairo_line_to(q,tip.x,tip.y);cairo_line_to(q,tx-18,b2);cairo_arc(q,l+r,b2-r,r,PI/2,PI);cairo_arc(q,l+r,tp+r,r,PI,1.5f*PI);cairo_close_path(q);col(q,0x05060c,.95f);cairo_fill_preserve(q);line(q,0xe8ebf4,3.5f);for(size_t i=0;i<L.size();i++){textP(q,L[i],x,tp+21+size*1.16f*(i+.5f),size);col(q,0xffffff);cairo_fill(q);}});cairo_restore(c);}
static void words(T c,float x,float y,const std::string&s,float size,float a=1,int k=0xffffff,float ink=16){if(a<=.01f)return;cairo_push_group(c);textP(c,s,x,y,size);line(c,0x05060c,ink);textP(c,s,x,y,size);col(c,k);cairo_fill(c);cairo_pop_group_to_source(c);cairo_paint_with_alpha(c,min(a,1.f));}
static void ha(T c,float t,float x,float y,float size,float p){float u=t*.9f+p;u-=floorf(u);cairo_save(c);cairo_translate(c,x+14*sinf(u*7),y-70*u);cairo_rotate(c,.18f*sinf(p*9));words(c,0,0,"HA",size*(.8f+.3f*u),sinf(PI*u)*.95f,0xe9ecf5,12);cairo_restore(c);}
// ---------- shots ----------
enum{CUT,WHIPR,WHIPL,WHIPU,WHITE,FADE};
struct Shot{float len;int in;std::function<void(T,float)> draw;float start=0;};
static vector<Shot> film; static float total=0; static void shot(float len,int in,std::function<void(T,float)> d){Shot s{len,in,d};s.start=total;total+=len;film.push_back(s);}
static void boxRow(const unsigned char*p,unsigned char*q,int n,int step,int off,int w){ // one line: shift by off, average over w pixels, mirrored at the ends
  auto m=[n](int i){int k=2*n;i=((i%k)+k)%k;return i<n?i:k-1-i;};int h=w/2;int s[3]={0,0,0};int N=2*h+1;for(int i=-h;i<=h;i++){const unsigned char*z=p+m(i-off)*step;for(int c=0;c<3;c++)s[c]+=z[c];}
  for(int x=0;x<n;x++){for(int c=0;c<3;c++)q[x*step+c]=s[c]/N;q[x*step+3]=255;const unsigned char*a=p+m(x+h+1-off)*step,*b=p+m(x-h-off)*step;for(int c=0;c<3;c++)s[c]+=a[c]-b[c];}}
static void smear(Tex src,Tex dst,float ox,float oy,float bx_,float by_){cairo_surface_flush(src);unsigned char*p=cairo_image_surface_get_data(src),*q=cairo_image_surface_get_data(dst);int st=cairo_image_surface_get_stride(src);bool v=oy!=0||by_!=0;static vector<unsigned char> t(st*H);
  for(int k=0;k<2;k++){const unsigned char*a=k?t.data():p;unsigned char*b=k?q:t.data();float w=(v?by_:bx_)*.6f;if(!v)for(int y=0;y<H;y++)boxRow(a+y*st,b+y*st,W,4,k?0:(int)ox,(int)w);else for(int x=0;x<W;x++)boxRow(a+x*4,b+x*4,H,st,k?0:(int)oy,(int)w);}cairo_surface_mark_dirty(dst);}
static void(*OVER)(T,float)=nullptr;                 // a layer that stays still on top of every shot (titles, lists)
static void frame(Tex out,float t){ static Tex tmp=newS();size_t i=0;while(i+1<film.size()&&t>=film[i+1].start-1e-4f)i++;Shot&s=film[i];float u=t-s.start;gT=u;T c=cairo_create(tmp);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);col(c,0);cairo_paint(c);s.draw(c,u);cairo_destroy(c);if(POST){cairo_surface_flush(tmp);POST(tmp,t);cairo_surface_mark_dirty(tmp);}
  const float F=1/30.f;float ox=0,oy=0,bx_=0,by_=0;auto whip=[](int k){return k>=WHIPR&&k<=WHIPU;};auto mv=[&](int k,float q,float v){if(k==WHIPR){ox=-q*W;bx_=v*W;}if(k==WHIPL){ox=q*W;bx_=v*W;}if(k==WHIPU){oy=q*H*.6f;by_=v*H*.6f;}};
  float left=s.len-u;if(i+1<film.size()&&whip(film[i+1].in)&&left<=4.5f*F){float a=1-left/(4.5f*F);a=cl(a+.1f);mv(film[i+1].in,.62f*a*a*a,.42f*a*a);}
  if(whip(s.in)&&u<5*F){float a=1-u/(5*F);mv(s.in,-.62f*a*a*a,.40f*a*a);}
  T o=cairo_create(out);cairo_set_operator(o,CAIRO_OPERATOR_OVER);if(ox||oy||bx_||by_){cairo_surface_flush(out);smear(tmp,out,ox,oy,bx_,by_);}else{cairo_set_source_surface(o,tmp,0,0);cairo_paint(o);}
  if(OVER)OVER(o,t);
  float wh=0,bk=0;if(s.in==WHITE)wh=1-E(u,0,.36f);if(i+1<film.size()&&film[i+1].in==WHITE)wh=max(wh,E(left,.18f,0.f)>0?1-cl(left/.18f):0);if(s.in==FADE)bk=1-E(u,0,.30f);if(i+1<film.size()&&film[i+1].in==FADE)bk=max(bk,1-cl(left/.30f));if(i+1==film.size())bk=max(bk,1-cl((left-.12f)/.38f));
  full(o,0xffffff,wh);full(o,0x000004,bk);cairo_destroy(o);cairo_surface_flush(out);}
static int filmMain(int n,char**v){ Tex out=newS();if(n>1&&!strcmp(v[1],"-info")){printf("%.4f\n",total);for(auto&s:film)printf("%.3f %.3f %d\n",s.start,s.len,s.in);return 0;}
  if(n>3&&!strcmp(v[1],"-png")){for(int i=3;i<n;i++){frame(out,atof(v[i]));char b[256];snprintf(b,256,"%s%06.2f.png",v[2],atof(v[i]));cairo_surface_write_to_png(out,b);}return 0;}
  int a=atoi(v[1]),b=atoi(v[2]);for(int f=a;f<b;f++){frame(out,f/30.f);fwrite(cairo_image_surface_get_data(out),4,W*H,stdout);}return 0;}
// ---------- shared scene helpers ----------
static void bloomI(Img&I,float k=.16f){Img b=I;rows([&](int y){for(int x=0;x<W;x++){float*o=b.at(x,y);float q=ss(.80f,1.f,max(o[0],max(o[1],o[2])));for(int c=0;c<3;c++)o[c]*=q;}});blur(b,24);lightUp(I,b,k);}
static P loc(const Fig&f,P w){return{(w.x-f.x)/(f.s*f.dir),(w.y-f.y)/f.s};}          // world point -> hand target
static Cam shake(Cam m,float t,float a,float amp,float k=7){float d=amp*decay(t,a,k);m.x+=d*sinf(t*71);m.y+=d*cosf(t*83);m.r+=d*.0006f*sinf(t*57);return m;}
static Cam camK(float t,std::initializer_list<std::array<float,4>> k){auto*a=k.begin();if(t<=(*a)[0])return{(*a)[1],(*a)[2],(*a)[3]};for(auto*b=a+1;b!=k.end();a=b++)if(t<(*b)[0]){float e=ss(0,1,(t-(*a)[0])/((*b)[0]-(*a)[0]));return{mx((*a)[1],(*b)[1],e),mx((*a)[2],(*b)[2],e),mx((*a)[3],(*b)[3],e)};}return{(*a)[1],(*a)[2],(*a)[3]};}
static void fly(T c,float t,int n,int seed,float g,std::function<void(int)> one,float x,float y,float v,float up,float life=1.2f){if(t<0||t>life)return;for(int i=0;i<n;i++){float vx=(hsh(i,seed)-.5f)*2*v,vy=-up*(.4f+.6f*hsh(i,seed+1));cairo_save(c);cairo_translate(c,x+vx*t,y+vy*t+g*t*t/2);cairo_rotate(c,(hsh(i,seed+2)-.5f)*14*t+i);one(i);cairo_restore(c);}}
static void confFall(T c,float t,int n,int seed,float y1=H,float v=420,vector<int> K={0xff5d6c,0xffd23f,0x55d6be,0x6ea8ff,0xff9f45,0xc78bff}){for(int i=0;i<n;i++){float y=fmodf(hsh(i,seed+1)*y1+t*v*(.6f+.8f*hsh(i,seed+4)),y1+60)-40,x=hsh(i,seed)*W+30*sinf(t*4+i);cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,t*(3+5*hsh(i,seed+2))+i);float a=6+9*hsh(i,seed+3),b=a*(.2f+.5f*fabsf(sinf(t*7+i)));rect(c,-a,-b/2,2*a,b,2);col(c,K[i%K.size()]);cairo_fill_preserve(c);line(c,0x20182a,1.8f,.6f);cairo_restore(c);}}
static void speed(T c,float t,int n,float dir,float al,int k=0xffffff,float y0=0,float y1=H,int seed=700){for(int i=0;i<n;i++){float v=2400+2600*hsh(i,seed),l=160+380*hsh(i,seed+1),y=mx(y0,y1,hsh(i,seed+2)),x=fmodf(hsh(i,seed+3)*2400+t*v,2400)-700;if(dir<0)x=W-x;seg(c,{{x,y},{x-dir*l,y}},k,2+4*hsh(i,seed+4),al*(.3f+.7f*hsh(i,seed+5)));}}
static void dust(T c,float t,float x,float y,float s,int k=0xffffff){if(t<0||t>.5f)return;float q=t/.5f;for(int i=0;i<7;i++){float a=PI+i*PI/6,r=s*(30+70*outB(q)*.7f);circ(c,x+r*cosf(a)*1.4f,y+r*sinf(a)*.45f,s*(22-14*q));col(c,k,.75f*(1-q));cairo_fill(c);}}
static void ringP(T c,float t,float x,float y,float r,int k=0xffffff){if(t<0||t>.4f)return;float q=t/.4f;ell(c,x,y,r*(.3f+q),r*.22f*(.3f+q));line(c,k,14*(1-q),1-q);}
