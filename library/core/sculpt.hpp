// Sculpt-and-rig tool. A character is a list of joints plus round cones hung on them. The cones melt together into one skin,
// the skin follows the joints, and legs find the ground by themselves. Characters face -x, up is +y, their left side is +z.
#pragma once
#include <functional>
#include <thread>
#include <atomic>
#include <string>
#include "vec.hpp"
struct M3{V3 x{1,0,0},y{0,1,0},z{0,0,1};V3 operator*(V3 a)const{return x*a.x+y*a.y+z*a.z;}};
inline M3 operator*(const M3&a,const M3&b){return {a*b.x,a*b.y,a*b.z};}
inline M3 rot(float rx,float ry,float rz){auto f=[&](V3 v){return rotY(rotZ(rotX(v,rx),rz),ry);};return {f({1,0,0}),f({0,1,0}),f({0,0,1})};}
inline M3 turn(V3 a,V3 b){a=norm(a);b=norm(b);V3 v=cross(a,b);float c=dot(a,b);if(c<-.9999f)return rot(0,0,3.14159f);float k=1/(1+c);auto f=[&](V3 p){return p*c+cross(v,p)+v*(dot(v,p)*k);};return {f({1,0,0}),f({0,1,0}),f({0,0,1})};}
inline Mesh meshSDF(V3 lo,V3 hi,float cell,const std::function<float(V3)>&base,const std::function<float(V3)>&sdf,const std::function<void(V3,V3,V3&,float&)>&colour){ const int B=16;auto grad=[&](V3 p,float e){V3 a(1,-1,-1),b(-1,-1,1),c(-1,1,-1),d(1,1,1);return a*sdf(p+a*e)+b*sdf(p+b*e)+c*sdf(p+c*e)+d*sdf(p+d*e);}; int nx=int((hi.x-lo.x)/cell/B)+1,ny=int((hi.y-lo.y)/cell/B)+1,nz=int((hi.z-lo.z)/cell/B)+1;
  struct Blk{int x,y,z;std::vector<float>v;std::vector<int>id;std::vector<V3>P,N,C;std::vector<float>R;int off=0;}; std::vector<Blk> bl;std::vector<int> map(nx*ny*nz,-1); float hd=cell*B*.5f*1.7321f;
  std::vector<char> on(nx*ny*nz,0);auto par=[&](int n,auto fn){std::atomic<int> i{0};std::vector<std::thread> T;for(unsigned t=0;t<std::thread::hardware_concurrency();t++)T.emplace_back([&]{int k;while((k=i.fetch_add(16))<n)for(int q=k;q<std::min(n,k+16);q++)fn(q);});for(auto&t:T)t.join();};
  par(nx*ny*nz,[&](int q){int x=q%nx,y=q/nx%ny,z=q/nx/ny;V3 c=lo+V3(x+.5f,y+.5f,z+.5f)*(cell*B);if(std::fabs(base(c))<hd*2.2f+.02f)on[q]=1;});
  for(int q=0;q<nx*ny*nz;q++)if(on[q]){map[q]=bl.size();bl.push_back({q%nx,q/nx%ny,q/nx/ny,{}, {}, {}, {}, {}, {}});}
  const int S=B+1;par(bl.size(),[&](int bi){Blk&b=bl[bi];b.v.resize(S*S*S);V3 o=lo+V3(b.x,b.y,b.z)*(cell*B);bool pos=false,neg=false;for(int k=0;k<S;k++)for(int j=0;j<S;j++)for(int i=0;i<S;i++){float d=sdf(o+V3(i,j,k)*cell);b.v[(k*S+j)*S+i]=d;(d<0?neg:pos)=true;}
    if(!(pos&&neg)){b.v.clear();return;} b.id.assign(B*B*B,-1);
    for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float c[8];int m=0;for(int q=0;q<8;q++){c[q]=b.v[((k+(q>>2&1))*S+j+(q>>1&1))*S+i+(q&1)];if(c[q]<0)m|=1<<q;}if(m==0||m==255)continue;V3 s(0);int n=0;
      for(int a=0;a<8;a++)for(int ax=1;ax<8;ax<<=1)if(!(a&ax)){int e=a|ax;if((c[a]<0)!=(c[e]<0)){float t=c[a]/(c[a]-c[e]);V3 A(a&1,a>>1&1,a>>2&1),E(e&1,e>>1&1,e>>2&1);s+=A+(E-A)*t;n++;}}
      V3 P=o+(V3(i,j,k)+s/float(n))*cell;V3 g=grad(P,cell*.6f);V3 N=norm(g);float gl=len(g)/(4*cell*.6f);P=P-N*clampf(sdf(P)/std::max(gl,.3f),-cell*.5f,cell*.5f);b.id[(k*B+j)*B+i]=b.P.size();V3 C;float R;colour(P,N,C,R);b.P.push_back(P);b.N.push_back(N);b.C.push_back(C);b.R.push_back(R);}});
  Mesh M;for(auto&b:bl){b.off=M.p.size();M.p.insert(M.p.end(),b.P.begin(),b.P.end());M.n.insert(M.n.end(),b.N.begin(),b.N.end());M.c.insert(M.c.end(),b.C.begin(),b.C.end());M.r.insert(M.r.end(),b.R.begin(),b.R.end());}
  auto cellId=[&](int X,int Y,int Z)->int{if(X<0||Y<0||Z<0)return -1;int x=X/B,y=Y/B,z=Z/B;if(x>=nx||y>=ny||z>=nz)return -1;int m=map[(z*ny+y)*nx+x];if(m<0||bl[m].v.empty())return -1;int i=bl[m].id[((Z%B)*B+Y%B)*B+X%B];return i<0?-1:i+bl[m].off;};
  for(auto&b:bl)if(!b.v.empty())for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float a=b.v[(k*S+j)*S+i];int X=b.x*B+i,Y=b.y*B+j,Z=b.z*B+k;for(int ax=0;ax<3;ax++){float e=b.v[((k+(ax==2))*S+j+(ax==1))*S+i+(ax==0)];if((a<0)==(e<0))continue;int c[4];
      if(ax==0){c[0]=cellId(X,Y-1,Z-1);c[1]=cellId(X,Y,Z-1);c[2]=cellId(X,Y,Z);c[3]=cellId(X,Y-1,Z);}else if(ax==1){c[0]=cellId(X-1,Y,Z-1);c[1]=cellId(X-1,Y,Z);c[2]=cellId(X,Y,Z);c[3]=cellId(X,Y,Z-1);}else{c[0]=cellId(X-1,Y-1,Z);c[1]=cellId(X,Y-1,Z);c[2]=cellId(X,Y,Z);c[3]=cellId(X-1,Y,Z);}
      if(c[0]<0||c[1]<0||c[2]<0||c[3]<0)continue;if(a>=0)std::swap(c[1],c[3]);M.t(c[0],c[1],c[2]);M.t(c[0],c[2],c[3]);}}
  return M; }
struct Joint{std::string n;int par;V3 h;};
struct Cone{int b;V3 a,c;float ra,rc,k;V3 s;int tag;};
struct Skin{Mesh m;std::vector<std::array<int,3>> bi;std::vector<std::array<float,3>> bw;int kind=0;};
struct Rig{ std::vector<Joint> j;std::vector<Cone> p;std::vector<Skin> parts;float soft=.045f;bool even=false; /* even: no jump where a fourth joint takes over */std::vector<V3> refH;float refK=1; /* a character built like another one: positions given for the other are carried over */std::function<float(V3,int)> disp;std::function<void(V3,V3,int,V3&,float&)> colour;
  int bone(const std::string&n,const std::string&par,V3 h){j.push_back({n,par.empty()?-1:id(par),h});return j.size()-1;}
  int id(const std::string&n)const{for(size_t i=0;i<j.size();i++)if(j[i].n==n)return i;fprintf(stderr,"no joint %s\n",n.c_str());exit(1);}
  void cone(const std::string&b,V3 a,V3 c,float ra,float rc,float k=.05f,int tag=0,V3 s=V3(1)){p.push_back({id(b),a,c,ra,rc,k,s,tag});}
  // left and right copy; a paired bone name gets L or R
  void pair(const std::string&b,V3 a,V3 c,float ra,float rc,float k=.05f,int tag=0,V3 s=V3(1)){bool mid=false;for(auto&q:j)mid|=q.n==b;cone(mid?b:b+"L",a,c,ra,rc,k,tag,s);cone(mid?b:b+"R",V3(a.x,a.y,-a.z),V3(c.x,c.y,-c.z),ra,rc,k,tag,s);}
  void bones2(const std::string&n,const std::string&par,V3 h,bool parPair=true){bone(n+"L",par+(parPair?"L":""),h);bone(n+"R",par+(parPair?"R":""),V3(h.x,h.y,-h.z));}
  static float one(const Cone&q,V3 x){V3 is(1/q.s.x,1/q.s.y,1/q.s.z);V3 pa=(x-q.a)*is,ba=(q.c-q.a)*is;float h=clampf(dot(pa,ba)/std::max(1e-9f,dot(ba,ba)));return (len(pa-ba*h)-mixf(q.ra,q.rc,h))*std::min({q.s.x,q.s.y,q.s.z});}
  float base(V3 x,int*tag=nullptr)const{float d=9;float best=9;for(auto&q:p){float e=one(q,x);if(tag&&e<best){best=e;*tag=q.tag;}d=d>8?e:smin(d,e,q.k);}return d;}
  void weigh(Skin&s)const{size_t n=s.m.p.size();s.bi.resize(n);s.bw.resize(n);
#pragma omp parallel for
    for(size_t i=0;i<n;i++){std::vector<float> w(j.size(),0.f);float lo=9;for(auto&q:p)lo=std::min(lo,one(q,s.m.p[i]));for(auto&q:p)w[q.b]=std::max(w[q.b],std::exp(-(one(q,s.m.p[i])-lo)/soft));float t=0;for(int k=0;k<3;k++){int b=int(std::max_element(w.begin(),w.end())-w.begin());s.bi[i][k]=b;s.bw[i][k]=w[b];t+=w[b];w[b]=-1;}if(even){float q=std::max(0.f,*std::max_element(w.begin(),w.end()));t=0;for(int k=0;k<3;k++){s.bw[i][k]=std::max(0.f,s.bw[i][k]-q)+(k==0?1e-5f:0.f);t+=s.bw[i][k];}}for(int k=0;k<3;k++)s.bw[i][k]=std::max(0.f,s.bw[i][k])/t;}}
  void sculpt(float cell){V3 lo(9),hi(-9);for(auto&q:p)for(V3 e:{q.a,q.c})for(int k=0;k<3;k++){float r=std::max(q.ra,q.rc)*std::max({q.s.x,q.s.y,q.s.z})+.06f;lo[k]=std::min(lo[k],e[k]-r);hi[k]=std::max(hi[k],e[k]+r);}Skin s;
    s.m=meshSDF(lo,hi,cell,[&](V3 x){return base(x);},[&](V3 x){int t=0;float d=base(x,&t);return std::fabs(d)<.05f&&disp?d-disp(x,t):d;},[&](V3 x,V3 n,V3&c,float&r){int t=0;base(x,&t);colour(x,n,t,c,r);});weigh(s);parts.insert(parts.begin(),s);}
  // something hard fixed to one joint: tooth, eye, horn
  Skin&rigid(const std::string&b,Mesh m,int kind=0){Skin s;s.bi.assign(m.p.size(),{id(b),0,0});s.bw.assign(m.p.size(),{1,0,0});s.m=std::move(m);s.kind=kind;parts.push_back(s);return parts.back();}
};
struct Pose{ const Rig*r;std::vector<V3> e,s,t;std::vector<char> ov;std::vector<M3> W,G;std::vector<V3> P;M3 R;V3 pos;float size=1;
  Pose(const Rig&g):r(&g),e(g.j.size()),s(g.j.size(),V3(1)),t(g.j.size()),ov(g.j.size(),0),W(g.j.size()),G(g.j.size()),P(g.j.size()){}
  V3&turnOf(const std::string&n){return e[r->id(n)];} V3&scaleOf(const std::string&n){return s[r->id(n)];} V3&shift(const std::string&n){return t[r->id(n)];}
  void solve(int from=0){for(size_t i=from;i<G.size();i++){auto&b=r->j[i];M3 pr=b.par<0?M3{R.x*size,R.y*size,R.z*size}:G[b.par];V3 pp=b.par<0?pos+pr*b.h:P[b.par]+pr*(b.h-r->j[b.par].h);P[i]=pp+pr*t[i];M3 m=ov[i]?W[i]:pr*rot(e[i].x,e[i].y,e[i].z);G[i]={m.x*s[i].x,m.y*s[i].y,m.z*s[i].z};}}
  V3 at(const std::string&n,V3 rest)const{int i=r->id(n);if(!r->refH.empty())rest=r->j[i].h+(rest-r->refH[i])*r->refK;return P[i]+G[i]*(rest-r->j[i].h);}
  // two-part limb a-b with end joint c reaches the target; pole says where the knee points
  void reach(const std::string&a,const std::string&b,const std::string&c,V3 T,V3 pole){int A=r->id(a),B=r->id(b),C=r->id(c);V3 S=P[A];V3 ra=r->j[B].h-r->j[A].h,rb=r->j[C].h-r->j[B].h;float l1=len(ra)*size,l2=len(rb)*size;V3 d=T-S;float L=clampf(len(d),std::fabs(l1-l2)+.001f,(l1+l2)*.999f);d=norm(d);float x=(L*L+l1*l1-l2*l2)/(2*L),h=std::sqrt(std::max(0.f,l1*l1-x*x));V3 q=norm(pole-d*dot(pole,d));V3 K=S+d*x+q*h,E=S+d*L;M3 pr=r->j[A].par<0?R:G[r->j[A].par];W[A]=turn(pr*ra,K-S)*pr;ov[A]=1;solve(A);W[B]=turn(G[A]*rb,E-K)*G[A];ov[B]=1;solve(B);}
  void flat(const std::string&c,M3 m){int i=r->id(c);W[i]={m.x*size,m.y*size,m.z*size};ov[i]=1;solve(i);}
  Mesh skin(const Skin&k)const{Mesh m;m.mat=k.m.mat;m.f=k.m.f;m.c=k.m.c;m.r=k.m.r;size_t n=k.m.p.size();m.p.resize(n);m.n.resize(n);
#pragma omp parallel for
    for(size_t i=0;i<n;i++){V3 p(0),q(0);for(int a=0;a<3;a++){float w=k.bw[i][a];if(w<=0)continue;int b=k.bi[i][a];p+=(P[b]+G[b]*(k.m.p[i]-r->j[b].h))*w;q+=G[b]*k.m.n[i]*w;}m.p[i]=p;m.n[i]=norm(q);}return m;}
};
// ---- hard parts
inline Mesh eyeball(V3 c,float r,V3 look,V3 iris,V3 rim,float pupil,bool slit){Mesh m;m.mat=M_EYE;V3 u=norm(cross(V3(0,1,0),look)),w=cross(look,u);const int S=40,A=48;for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float ph=i*3.14159f/S,th=a*6.28318f/A;V3 n=look*std::cos(ph)+(u*std::cos(th)+w*std::sin(th))*std::sin(ph);float q=ph/1.5708f,x=std::fabs(std::sin(ph)*std::cos(th));float fib=vnoise(V3(std::cos(th)*9,std::sin(th)*9,q*3));V3 C=mix(iris,rim,clampf(sstep(.12f,.60f,q)+.35f*fib));C=mix(C,rim*.25f,sstep(.54f,.62f,q));C=mix(C,hex(0xd8cfba),sstep(.66f,.72f,q));float d=slit?std::max(x-pupil*.45f*std::sqrt(std::max(0.f,1-q*q*3.2f)),q-.5f):q-pupil;C=mix(hex(0x050303),C,sstep(-.01f,.04f,d));m.v(c+n*r,n,C,.05f);}for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=i*A+a,q=i*A+(a+1)%A;m.t(p,q+A,q);m.t(p,p+A,q+A);}return m;}
// eyelid: half a shell around the eye; turn its joint around z to blink
inline Mesh lid(V3 c,float r,bool upper,V3 col,float side){Mesh m;const int S=16,A=30;for(int i=0;i<=S;i++)for(int a=0;a<=A;a++){float th=a*3.14159f/A,ph=i*1.5708f/S;V3 n(std::cos(th),std::sin(ph)*std::sin(th),std::cos(ph)*std::sin(th));n=V3(n.x,upper?n.y:-n.y,n.z*side);float e=1-.05f*std::pow(1-ph/1.5708f,3.f);V3 C=col*(.75f+.5f*h01(hsh3(int(th*9),int(ph*9),3)))*mixf(.35f,1.f,sstep(0,.18f,ph));m.v(c+n*(r*e),n,C,.55f);}for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=i*(A+1)+a;m.t(p,p+1,p+A+2);m.t(p,p+A+2,p+A+1);}return m;}
inline void spike(Mesh&m,V3 b,V3 d,float L,float r,V3 c0,V3 c1,float rough=.3f,V3 bend=V3(0)){V3 z=norm(d),x=norm(cross(std::fabs(z.y)>.9f?V3(1,0,0):V3(0,1,0),z)),y=cross(z,x);const int A=12,S=8;uint32_t s=m.p.size();for(int i=0;i<=S;i++)for(int a=0;a<A;a++){float t=i/float(S),th=a*6.28318f/A;V3 n=x*std::cos(th)+y*std::sin(th);m.v(b+z*(L*t)+bend*(t*t)+n*(r*std::pow(1-t,.7f)),norm(n+z*(.3f+t)),mix(c0,c1,t),rough);}for(int i=0;i<S;i++)for(int a=0;a<A;a++){uint32_t p=s+i*A+a,q=s+i*A+(a+1)%A;m.t(p,q,q+A);m.t(p,q+A,p+A);}}
// bones for x-ray pictures: follows the same joints as the skin
inline Skin skeleton(const Rig&g,const std::vector<std::string>&ribs,float thick,bool hollow=false){Skin s;auto put=[&](int b,V3 a,V3 c,float r){uint32_t n0=s.m.p.size();V3 z=norm(c-a),x=norm(cross(std::fabs(z.y)>.9f?V3(1,0,0):V3(0,1,0),z)),y=cross(z,x);const int A=12,S=10;for(int i=0;i<=S;i++)for(int k=0;k<A;k++){float t=i/float(S),th=k*6.28318f/A,q=r*(1+1.1f*std::pow(std::fabs(2*t-1),6.f))*(i==0||i==S?.3f:1.f);V3 n=x*std::cos(th)+y*std::sin(th);bool hole=hollow&&(k%4==1)&&i>2&&i<8;s.m.v(mix(a,c,t)+n*q,n,hole?hex(0x2a86a0):hex(0xd9dacb),.6f);}for(int i=0;i<S;i++)for(int k=0;k<A;k++){uint32_t p=n0+i*A+k,q=n0+i*A+(k+1)%A;s.m.t(p,q,q+A);s.m.t(p,q+A,p+A);}while(s.bi.size()<s.m.p.size()){s.bi.push_back({b,0,0});s.bw.push_back({1,0,0});}};
  for(auto&q:g.p)if(q.tag!=9){float L=len(q.c-q.a);if(L>.03f*thick)put(q.b,q.a,q.c,std::max(.007f*thick,.16f*std::min(q.ra,q.rc)));}
  for(auto&n:ribs){int b=g.id(n);for(auto&q:g.p)if(q.b==b&&q.tag==0){int N=std::max(2,int(len(q.c-q.a)/(.055f*thick)));for(int i=0;i<N;i++){float t=(i+.5f)/N,R=mixf(q.ra,q.rc,t)*.86f;V3 c=mix(q.a,q.c,t);for(int sd=-1;sd<=1;sd+=2){V3 pv=c+V3(0,R*.8f*q.s.y,0);for(int k=1;k<=7;k++){float a=1.3f-k*.34f;V3 pn=c+V3(.10f*R*k/3,std::sin(a)*R*q.s.y,sd*std::cos(a)*R*q.s.z);put(b,pv,pn,.0065f*thick);pv=pn;}}}}}
  return s;}
