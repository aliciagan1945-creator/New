// Fast renderer for moving pictures: any camera, scene light, firelight, haze, flashes. Same ink and shading rules as render.hpp.
#pragma once
#include "render.hpp"
struct Set { std::vector<std::shared_ptr<Item>> v; template<class T> T& add(T x){ auto p=std::make_shared<T>(std::move(x)); v.push_back(p); return *p; } };
struct View { V eye,look; float tanf=.25f, roll=0; };
struct Mood { V tint=1, key=L, fire, fireCol=V(1.f,.55f,.22f); float fireR=0; V haze=hex(0xe9c9a8); float h0=30,h1=110,hmax=.55f, glow=.10f, flash=0; V flashCol=1; float dark=1; std::function<V(V)> sky; };
inline void renderFrame(const Set&S,const View&vw,const Mood&M,int W,int H,int SS,std::vector<unsigned char>&out,int seed=0){
  const int w=W*SS,h=H*SS; const float px=OUTLINE_PX*H/1920.f*SS; Img I(w,h); std::vector<int>id(w*h); std::vector<float>Z(w*h,1e9f),J(w*h,1e9f); std::vector<int>ln(w*h,0x21171f); std::vector<unsigned char>fl(w*h); enum{NOINK=1,FINE=2,GROUND=8};
  V f=norm(vw.look-vw.eye),r=norm(V(-f.z,0,f.x)),u{r.y*f.z-r.z*f.y,r.z*f.x-r.x*f.z,r.x*f.y-r.y*f.x}; { float c=cosf(vw.roll),s=sinf(vw.roll); V a=r*c+u*s; u=u*c-r*s; r=a; }
  const int N=S.v.size(); struct B{V c;float r2;bool inf;}; std::vector<B> ball(N); for(int i=0;i<N;i++){ Frame b=S.v[i]->ball(); float R=b.r*S.v[i]->scale; ball[i]={S.v[i]->world(b.c),R*R,b.r<0}; }
  const V o=vw.eye,key=norm(M.key);
  // first pass on blocks of 8x8 rays: which objects can this block touch, and from how far
  struct Ent{int i;float a,b;}; const int TB=8,tw=(w+TB-1)/TB,th=(h+TB-1)/TB; std::vector<std::vector<Ent>> tile(tw*th); const float ct=vw.tanf/(h*.5f)*TB*.72f*1.15f;
  par(th,[&](int ty){ for(int tx=0;tx<tw;tx++){ V d=norm(f+r*((tx*TB+TB*.5f-w*.5f)/(h*.5f)*vw.tanf)-u*((ty*TB+TB*.5f-h*.5f)/(h*.5f)*vw.tanf)); auto&L=tile[ty*tw+tx];
      for(int q=0;q<N;q++){ float a=.05f,b=140; if(!ball[q].inf){ V m=ball[q].c-o; float bb=dot(m,d),R=sqrtf(ball[q].r2)+len(m)*ct,c=dot(m,m)-bb*bb; if(c>R*R) continue; float e=sqrtf(R*R-c); if(bb+e<.05f) continue; a=max(.05f,bb-e);b=bb+e; }
        const Item*it=S.v[q].get(); float t=a,st=.80f*it->scale; bool touch=false; for(int s=0;s<90;s++){ if(t>b) break; Hit l; it->shape(l,it->local(o+d*t)); float g=l.d*st-t*ct; if(g<.004f*t){ touch=true;break; } t+=g; if(s==89) touch=true; }
        if(touch) L.push_back({q,max(.05f,t*(1-ct)-.002f),b*1.01f}); } } });
  par(h,[&](int j){ std::vector<int> act(N),sh(N); std::vector<float> ta(N),tb(N); for(int i=0;i<w;i++){ int k=j*w+i; V d=norm(f+r*((i+.5f-w*.5f)/(h*.5f)*vw.tanf)-u*((j+.5f-h*.5f)/(h*.5f)*vw.tanf)); int n=0; float t=1e9f,tm=0;
      for(const Ent&x:tile[(j/TB)*tw+i/TB]){ act[n]=x.i;ta[n]=x.a;tb[n]=x.b; tm=max(tm,x.b);n++; }
      // every object is traced by itself, nearest ball first; a hit shortens the way for the others
      for(int a=1;a<n;a++) for(int b=a;b>0&&ta[b]<ta[b-1];b--){ std::swap(ta[b],ta[b-1]);std::swap(tb[b],tb[b-1]);std::swap(act[b],act[b-1]); }
      Hit h1; int who=-1; float far=tm; for(int pass=0;pass<2;pass++) for(int a=0;a<n;a++){ if(ball[act[a]].inf!=(pass==1)) continue; const Item*it=S.v[act[a]].get(); float q=ta[a],e=min(far,tb[a]),st=.80f*it->scale;
        for(int s=0;s<200&&q<e;s++){ Hit l; it->shape(l,it->local(o+d*q)); float g=l.d*st; if(g<.0003f*q||(s==199&&g<.03f*q)){ far=q;h1=l;who=act[a];break; } q+=max(g,.0003f*q); } }
      t=far;
      if(who<0){ I.c[k]=M.sky?M.sky(d):V(0); I.a[k]=1; fl[k]=NOINK; continue; }
      const Item*it=S.v[who].get(); V p=o+d*t,lp=it->local(p); float e=max(.0006f,.0002f*t)/it->scale; auto D=[&](V q){Hit l;it->shape(l,q);return l.d;};
      Mat m=it->paint(h1,lp); V c=m.c;
      if(!m.glow){ V n1=norm(V(1,-1,-1)*D(lp+V(e,-e,-e))+V(-1,-1,1)*D(lp+V(-e,-e,e))+V(-1,1,-1)*D(lp+V(-e,e,-e))+V(1,1,1)*D(lp+V(e,e,e))),n2=norm(it->world(n1)-it->pos); float nl=dot(n2,key),vis=1;
        if(nl>-.05f&&!m.flat){ V s0=p+n2*(.004f*t*.3f+.004f); int m2=0; for(int q=0;q<N;q++){ if(ball[q].inf) continue; V mm=ball[q].c-s0; float b=dot(mm,key); if(b<0&&dot(mm,mm)>ball[q].r2) continue; if(dot(mm,mm)-b*b<ball[q].r2) sh[m2++]=q; }
          for(int a=0;a<m2&&vis>.02f;a++){ const Item*x=S.v[sh[a]].get(); const B&bb=ball[sh[a]]; V mm=bb.c-s0; float b0=dot(mm,key),hh=sqrtf(max(0.f,bb.r2-dot(mm,mm)+b0*b0)),q=max(.03f,b0-hh),qe=min(7.f,b0+hh);
            for(int s=0;s<30&&q<qe;s++){ Hit l; x->shape(l,x->local(s0+key*q)); float g=l.d*x->scale; vis=min(vis,clampf(.5f+.5f*g*40/q)); if(vis<.02f) break; q+=clampf(g*.85f,.03f,.9f); } } }
        float wd=m.flat?.10f:.06f,k1=ss(-wd+.06f,wd+.06f,nl)*ss(.25f,.75f,vis); c=c*mix(m.sh,V(1),k1)*(1+.055f*ss(.62f,.72f,nl)*k1); float tx=fbm(lp.x*5+n1.y*2,lp.y*5+lp.z*3); c=c*(1+.10f*(tx-.5f))*M.tint;
        if(M.fireR>0){ V fd=M.fire-p; float l=len(fd),a=ss(-.05f,.12f,dot(n2,fd)/l)/(1+l*l/(M.fireR*M.fireR)); c=c+m.c*M.fireCol*(a*.62f); }
        c=mix(c,M.haze,ss(M.h0,M.h1,t)*M.hmax); }
      I.c[k]=c; I.a[k]=1; id[k]=m.ground?1<<28:(who+1)*1000+h1.id; Z[k]=t; J[k]=(m.jump>0?m.jump*.18f:.010f)*t+.01f*it->scale; ln[k]=m.line?m.line:0x21171f; fl[k]=(m.ink?0:NOINK)|(m.fine?FINE:0)|(m.ground?GROUND:0); } });
  std::vector<unsigned char> E(w*h); for(int j=0;j<h-1;j++)for(int i=0;i<w-1;i++){ int k=j*w+i; for(int q:{k+1,k+w}){ if(id[k]==id[q]&&!(fabsf(Z[k]-Z[q])>J[k]&&!(fl[k]&GROUND))) continue; int n=Z[k]<Z[q]?k:q; if(fl[n]&NOINK) continue; if(((fl[k]|fl[q])&GROUND)&&fabsf(Z[k]-Z[q])<.03f*Z[n]) continue; E[k]=(fl[k]&fl[q]&FINE)?3:1; ln[k]=ln[n]; } }
  std::vector<float> A(w*h); std::vector<int> C(w*h); float R=px*.5f; int rr=ceilf(R+1); for(int j=0;j<h;j++)for(int i=0;i<w;i++) if(int e=E[j*w+i]){ float q0=e==3?R*.66f:R; for(int y=max(0,j-rr);y<=min(h-1,j+rr);y++)for(int x=max(0,i-rr);x<=min(w-1,i+rr);x++){ float v=clampf(q0+.5f-hypotf(x-i-.5f,y-j-.5f)); int q=y*w+x; if(v>A[q]){A[q]=v;C[q]=ln[j*w+i];} } }
  std::vector<V> O(W*H); for(int y=0;y<H;y++)for(int x=0;x<W;x++){ V c; for(int j=0;j<SS;j++)for(int i=0;i<SS;i++){ int k=(y*SS+j)*w+x*SS+i; c=c+(A[k]>0?mix(I.c[k],hex(C[k]),A[k]):I.c[k]); } O[y*W+x]=c*(1.f/(SS*SS)); }
  int gw=W/4,gh=H/4; std::vector<V> g(gw*gh); for(int y=0;y<gh;y++)for(int x=0;x<gw;x++){ V c; for(int j=0;j<4;j++)for(int i=0;i<4;i++) c=c+O[(y*4+j)*W+x*4+i]; g[y*gw+x]=c*(1/16.f); } blur(g,gw,gh,22*H/1920.f/4);
  out.resize(W*H*3); for(int y=0;y<H;y++)for(int x=0;x<W;x++){ float gx=clampf((x+.5f)/4-.5f,0,gw-1.001f),gy=clampf((y+.5f)/4-.5f,0,gh-1.001f); int a=gx,b=gy; V G=mix(mix(g[b*gw+a],g[b*gw+a+1],gx-a),mix(g[(b+1)*gw+a],g[(b+1)*gw+a+1],gx-a),gy-b);
    V c=O[y*W+x]; c=V(1)-(V(1)-V(clampf(c.x),clampf(c.y),clampf(c.z)))*(V(1)-V(clampf(G.x),clampf(G.y),clampf(G.z))*M.glow); c=grade(c); float uu=(x+.5f)/W*2-1,vv=(y+.5f)/H*2-1; c=c*mixf(1,VIGNETTE_CORNER,ss(.35f,1.f,sqrtf((uu*uu+vv*vv)*.5f)))*M.dark; c=mix(c,M.flashCol,clampf(M.flash)); float gr=(hash(x,y,3+seed)-.5f)*.018f; int q=(y*W+x)*3; out[q]=byte(c.x+gr);out[q+1]=byte(c.y+gr);out[q+2]=byte(c.z+gr); }
}
