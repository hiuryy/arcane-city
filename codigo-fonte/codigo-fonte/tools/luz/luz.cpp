// Luz pré-calculada: para cada vértice da rua, quanto céu ele vê (R), rebote do sol (G), lâmpadas (B) e oclusão curta (A).
#include <cstdio>
#include <vector>
#include <cmath>
#include <algorithm>
#include <thread>
#include <atomic>
#include <cstdint>
using namespace std;struct V{float x,y,z;};
static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static V nz(V a){float l=sqrtf(dot(a,a));return a*(1/max(l,1e-9f));}
struct T{V a,e1,e2,n;V lo,hi,c;};struct N{V lo,hi;int l,r,i,n;};vector<T>t;vector<N>nd;
bool dentro=false;struct E{V c;float rx,ry,op;};vector<E>el;struct L{V p;float f,r;};vector<L>lu;
int build(int i,int n){int id=nd.size();nd.push_back({});V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9};for(int k=i;k<i+n;k++){lo={min(lo.x,t[k].lo.x),min(lo.y,t[k].lo.y),min(lo.z,t[k].lo.z)};hi={max(hi.x,t[k].hi.x),max(hi.y,t[k].hi.y),max(hi.z,t[k].hi.z)};}
 N q{lo,hi,-1,-1,i,n};if(n>4){V d=hi-lo;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);nth_element(t.begin()+i,t.begin()+i+n/2,t.begin()+i+n,[ax](const T&a,const T&b){return ax==0?a.c.x<b.c.x:ax==1?a.c.y<b.c.y:a.c.z<b.c.z;});q.l=build(i,n/2);q.r=build(i+n/2,n-n/2);q.n=0;}nd[id]=q;return id;}
// primeira face de frente; faces de costas não bloqueiam (vértices recuados dentro do volume simplificado)
bool ray(V o,V d,float mx,float&th,V&nn,int*back=nullptr){V iv{1/(d.x?d.x:1e-9f),1/(d.y?d.y:1e-9f),1/(d.z?d.z:1e-9f)};int st[64],s=0;st[s++]=0;th=mx;bool h=false;float bt=1e9;
 while(s){N&q=nd[st[--s]];float x0=(q.lo.x-o.x)*iv.x,x1=(q.hi.x-o.x)*iv.x,y0=(q.lo.y-o.y)*iv.y,y1=(q.hi.y-o.y)*iv.y,z0=(q.lo.z-o.z)*iv.z,z1=(q.hi.z-o.z)*iv.z;float a=max(max(min(x0,x1),min(y0,y1)),max(min(z0,z1),0.f)),b=min(min(max(x0,x1),max(y0,y1)),max(z0,z1));if(a>b||a>th)continue;
  if(q.n)for(int k=q.i;k<q.i+q.n;k++){T&f=t[k];V p=cr(d,f.e2);float de=dot(f.e1,p);if(fabsf(de)<1e-9f)continue;float iv2=1/de;V tv=o-f.a;float u=dot(tv,p)*iv2;if(u<0||u>1)continue;V qv=cr(tv,f.e1);float v=dot(d,qv)*iv2;if(v<0||u+v>1)continue;float w=dot(f.e2,qv)*iv2;if(w<1e-4f)continue;if(dot(f.n,d)>0){bt=min(bt,w);continue;}if(w<th){th=w;nn=f.n;h=true;}}
  else{st[s++]=q.l;st[s++]=q.r;}}
 if(back&&bt<th)*back+=1;if(!dentro&&d.y<-1e-4f){float w=-o.y/d.y;if(w>0&&w<th&&fabsf(o.x+d.x*w)<200){th=w;nn={0,1,0};h=true;}}return h;}
float folha(V o,V d,float mx){float k=1;for(auto&e:el){V p=o-e.c;V q{p.x/e.rx,p.y/e.ry,p.z/e.rx},w{d.x/e.rx,d.y/e.ry,d.z/e.rx};float a=dot(w,w),b=dot(q,w),c=dot(q,q)-1,D=b*b-a*c;if(D<0)continue;float t0=max(0.f,(-b-sqrtf(D))/a),t1=min(mx,(-b+sqrtf(D))/a);if(t1>t0)k*=exp(-(t1-t0)*e.op);}return k;}
const V S0{.36f,.5f,.79f};V S;
int NS0=160;struct O{float r,g,b,a;int back;};
O calc(V p,V n,bool esfera,int NS){float r=0,g=0,oc=0;int back=0;V up=fabsf(n.y)<.9f?V{0,1,0}:V{1,0,0};V tx=nz(cr(up,n)),bt=cr(n,tx);float w=0;
 for(int i=0;i<NS;i++){float u=(i+.5f)/NS,ph=i*2.39996323f;V d;if(esfera){float y=1-2*u,q=sqrtf(1-y*y);d={cosf(ph)*q,y,sinf(ph)*q};}else{float q=sqrtf(u),y=sqrtf(1-u);d=tx*(cosf(ph)*q)+bt*(sinf(ph)*q)+n*y;}
  float th;V hn;if(!ray(p,d,400,th,hn,&back)){if(d.y>0||!esfera){r+=folha(p,d,400);}if(d.y>0)w++;oc++;}
  else{if(!esfera||d.y>0)w++;oc+=min(1.f,th/1.2f);V hp=p+d*(th-.03f);float nl=dot(hn,S);float k=folha(p,d,th);r+=.16f*k;if(nl>0){float t2;V n2;if(!ray(hp+hn*.05f,S,300,t2,n2))g+=nl*folha(hp,S,300)*k;}}}
 r/=esfera?max(w,1.f):NS;g/=NS;oc/=NS;float b=0;for(auto&l:lu){V d=l.p-p;float D=sqrtf(dot(d,d));if(D>l.r||D<1e-3f)continue;d=d*(1/D);float nl=esfera?.55f:max(0.f,dot(n,d)*.85f+.15f);if(nl<=0)continue;float th;V hn;if(ray(p,d,D-.25f,th,hn))continue;float f=1-powf(D/l.r,4);f=max(0.f,f);b+=l.f*nl*f*f*6.f/(D*D+1.2f);}
 return{r,g,b,oc,back};}
int main(int c,char**v){if(c>4)NS0=atoi(v[4]);FILE*f=fopen(v[1],"rb");int h[5];fread(h,4,5,f);S=nz(S0);for(int i=0;i<h[0];i++){V p[3];fread(p,4,9,f);T q;q.a=p[0];q.e1=p[1]-p[0];q.e2=p[2]-p[0];q.n=nz(cr(q.e1,q.e2));q.lo={min({p[0].x,p[1].x,p[2].x}),min({p[0].y,p[1].y,p[2].y}),min({p[0].z,p[1].z,p[2].z})};q.hi={max({p[0].x,p[1].x,p[2].x}),max({p[0].y,p[1].y,p[2].y}),max({p[0].z,p[1].z,p[2].z})};q.c=(p[0]+p[1]+p[2])*(1/3.f);t.push_back(q);}
 el.resize(h[1]);fread(el.data(),sizeof(E),h[1],f);lu.resize(h[2]);fread(lu.data(),sizeof(L),h[2],f);vector<V>P(h[3]*2);fread(P.data(),12,h[3]*2,f);float ar[6]={-32,-72,60,104,248,372};vector<float>sy;if(h[4]){dentro=true;fread(ar,4,6,f);}if(h[4]==2){sy.resize((int)ar[4]*(int)ar[5]);fread(sy.data(),4,sy.size(),f);}fclose(f);nd.reserve(t.size()*2);build(0,t.size());
 vector<uint8_t>o(h[3]*4);auto q8=[](float x){return(uint8_t)max(0.f,min(255.f,x*255+.5f));};atomic<int>nx{0};vector<thread>th;
 for(int k=0;k<4;k++)th.emplace_back([&]{for(;;){int i=nx.fetch_add(512);if(i>=h[3])break;for(int j=i;j<min(i+512,h[3]);j++){V n=nz(P[j*2+1]);V&a=P[j*2];bool longe=!dentro&&(a.x<-33||a.x>62||a.z<-76||a.z>120);O r=longe?O{1,.2f,0,1,0}:calc(P[j*2]+n*.07f,n,false,NS0);o[j*4]=q8(r.r);o[j*4+1]=q8(r.g*2);o[j*4+2]=q8(r.b/3);o[j*4+3]=q8(r.a);}}});for(auto&x:th)x.join();
 f=fopen(v[2],"wb");fwrite(o.data(),1,o.size(),f);fclose(f);
 const int W=ar[4],H=ar[5];const float x0=ar[0],z0=ar[1],x1=ar[2],z1=ar[3];vector<O>g(W*H);th.clear();nx=0;for(int k=0;k<4;k++)th.emplace_back([&]{for(;;){int j=nx++;if(j>=H)break;for(int i=0;i<W;i++){V p{x0+(i+.5f)*(x1-x0)/W,1.f,z0+(j+.5f)*(z1-z0)/H};if(!sy.empty())p.y=sy[j*W+i];else if(dentro)p.y=1.2f;else if(fabsf(p.x)>9)p.y=1.f;else if(p.z<-66.6f)p.y=2.9f;else if(p.z<-62.f)p.y=1.f+(-62-p.z)*.42f;g[j*W+i]=calc(p,{0,1,0},true,256);}}});for(auto&x:th)x.join();
 vector<char>ok(W*H);for(int i=0;i<W*H;i++)ok[i]=g[i].back<60;for(int it=0;it<40;it++){auto a=ok;for(int j=0;j<H;j++)for(int i=0;i<W;i++)if(!ok[j*W+i]){O s{0,0,0,0,0};int n=0;for(int dy=-1;dy<2;dy++)for(int dx=-1;dx<2;dx++){int x=i+dx,y=j+dy;if(x<0||y<0||x>=W||y>=H||!ok[y*W+x])continue;O&q=g[y*W+x];s.r+=q.r;s.g+=q.g;s.b+=q.b;s.a+=q.a;n++;}if(n){g[j*W+i]={s.r/n,s.g/n,s.b/n,s.a/n,0};a[j*W+i]=1;}}ok=a;}
 vector<uint8_t>u(W*H*4);for(int i=0;i<W*H;i++){u[i*4]=q8(g[i].r);u[i*4+1]=q8(g[i].g*2);u[i*4+2]=q8(g[i].b/3);u[i*4+3]=q8(g[i].a);}f=fopen(v[3],"wb");fwrite(u.data(),1,u.size(),f);fclose(f);
 double m=0,mg=0,mb=0;for(int i=0;i<h[3];i++){m+=o[i*4];mg+=o[i*4+1];mb+=o[i*4+2];}printf("vertices %d medias R %.2f G %.2f B %.2f\n",h[3],m/h[3]/255,mg/h[3]/255,mb/h[3]/255);}
