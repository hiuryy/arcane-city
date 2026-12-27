// Atira raios de todo o ar alcançável contra a malha que o jogo desenha e conta os que batem primeiro no avesso de uma face (dá para ver "por dentro").
#include <cstdio>
#include <vector>
#include <cmath>
#include <algorithm>
#include <thread>
#include <atomic>
#include <map>
#include <random>
using namespace std;static size_t lido;struct V{float x,y,z;};
static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
struct T{V a,e1,e2,n,lo,hi,c;int id;};struct N{V lo,hi;int l,r,i,n;};vector<T>t;vector<N>nd;
int build(int i,int n){int id=nd.size();nd.push_back({});V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9};for(int k=i;k<i+n;k++){lo={min(lo.x,t[k].lo.x),min(lo.y,t[k].lo.y),min(lo.z,t[k].lo.z)};hi={max(hi.x,t[k].hi.x),max(hi.y,t[k].hi.y),max(hi.z,t[k].hi.z)};}
 N q{lo,hi,-1,-1,i,n};if(n>4){V d=hi-lo;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);nth_element(t.begin()+i,t.begin()+i+n/2,t.begin()+i+n,[ax](const T&a,const T&b){return ax==0?a.c.x<b.c.x:ax==1?a.c.y<b.c.y:a.c.z<b.c.z;});q.l=build(i,n/2);q.r=build(i+n/2,n-n/2);q.n=0;}nd[id]=q;return id;}
int ray(V o,V d,float mx,float&th){V iv{1/(d.x?d.x:1e-9f),1/(d.y?d.y:1e-9f),1/(d.z?d.z:1e-9f)};int st[64],s=0,h=-1;st[s++]=0;th=mx;
 while(s){N&q=nd[st[--s]];float x0=(q.lo.x-o.x)*iv.x,x1=(q.hi.x-o.x)*iv.x,y0=(q.lo.y-o.y)*iv.y,y1=(q.hi.y-o.y)*iv.y,z0=(q.lo.z-o.z)*iv.z,z1=(q.hi.z-o.z)*iv.z;float a=max(max(min(x0,x1),min(y0,y1)),max(min(z0,z1),0.f)),b=min(min(max(x0,x1),max(y0,y1)),max(z0,z1));if(a>b||a>th)continue;
  if(q.n)for(int k=q.i;k<q.i+q.n;k++){T&f=t[k];V p=cr(d,f.e2);float de=dot(f.e1,p);if(fabsf(de)<1e-9f)continue;float i2=1/de;V tv=o-f.a;float u=dot(tv,p)*i2;if(u<0||u>1)continue;V qv=cr(tv,f.e1);float v=dot(d,qv)*i2;if(v<0||u+v>1)continue;float w=dot(f.e2,qv)*i2;if(w<1e-3f||w>=th)continue;th=w;h=k;}
  else{st[s++]=q.l;st[s++]=q.r;}}return h;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int h[3];lido+=fread(h,4,3,f);t.resize(h[0]);for(auto&q:t){float p[9];int id;lido+=fread(p,4,9,f);lido+=fread(&id,4,1,f);V a{p[0],p[1],p[2]},b{p[3],p[4],p[5]},d{p[6],p[7],p[8]};q.a=a;q.e1=b-a;q.e2=d-a;q.n=cr(q.e1,q.e2);q.lo={min({a.x,b.x,d.x}),min({a.y,b.y,d.y}),min({a.z,b.z,d.z})};q.hi={max({a.x,b.x,d.x}),max({a.y,b.y,d.y}),max({a.z,b.z,d.z})};q.c=(q.lo+q.hi)*.5f;q.id=id;}
 vector<V>P(h[1]);lido+=fread(P.data(),12,h[1],f);fclose(f);build(0,t.size());int NR=h[2];if(NR<0){f=fopen(v[2],"wb");int m=0;for(int i=0;i+1<h[1];i+=2){V d=P[i+1]-P[i];float l=sqrtf(dot(d,d));if(l<1e-5f)continue;d=d*(1/l);float w;int x=ray(P[i],d,l,w);if(x>=0){V q=P[i]+d*w;fwrite(&q,12,1,f);fwrite(&t[x].id,4,1,f);fwrite(&i,4,1,f);fwrite(&w,4,1,f);m++;}}fclose(f);printf("%d %d",h[1]/2,m);return 0;}atomic<int>nx{0};vector<thread>th;struct H{V p;int id,o;float d;};atomic<int>den{0};vector<vector<H>>R(4);atomic<long>tot{0};
 for(int k=0;k<4;k++)th.emplace_back([&,k]{mt19937 g(k+1);uniform_real_distribution<float>U(0,1);for(;;){int i=nx++;if(i>=h[1])break;size_t n0=R[k].size();for(int r=0;r<NR;r++){float y=1-2*(r+U(g))/NR,q=sqrtf(max(0.f,1-y*y)),a=6.2832f*U(g);V d{cosf(a)*q,y,sinf(a)*q};float w;int x=ray(P[i],d,220,w);tot++;if(x>=0&&dot(t[x].n,d)>0)R[k].push_back({P[i]+d*w,t[x].id,i,w});}if(R[k].size()-n0>NR*.22f){R[k].resize(n0);den++;tot-=NR;}}});for(auto&x:th)x.join();
 f=fopen(v[2],"wb");for(auto&r:R)fwrite(r.data(),sizeof(H),r.size(),f);fclose(f);printf("%ld %d",(long)tot,(int)den);}
