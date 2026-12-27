// O que se enxerga de cada canto da cidade: para células de 3 m e três faixas de altura, quais partes da cidade têm linha de visão livre.
#define main luz_main
#include "luz.cpp"
#undef main
static bool dentro(V p){float th;V n;int b=0;ray(p,V{.01f,1,.013f},200,th,n,&b);return b>0;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int h[2];fread(h,4,2,f);for(int i=0;i<h[0];i++){V p[3];fread(p,4,9,f);T q;q.a=p[0];q.e1=p[1]-p[0];q.e2=p[2]-p[0];q.n=nz(cr(q.e1,q.e2));q.lo={min({p[0].x,p[1].x,p[2].x}),min({p[0].y,p[1].y,p[2].y}),min({p[0].z,p[1].z,p[2].z})};q.hi={max({p[0].x,p[1].x,p[2].x}),max({p[0].y,p[1].y,p[2].y}),max({p[0].z,p[1].z,p[2].z})};q.c=(p[0]+p[1]+p[2])*(1/3.f);t.push_back(q);}
 vector<vector<V>>Z(h[1]);for(auto&z:Z){int n;fread(&n,4,1,f);z.resize(n);fread(z.data(),12,n,f);}fclose(f);nd.reserve(t.size()*2);build(0,t.size());
 const float x0=-33,z0=-72,D=3;const int W=31,H=64;const float ys[3][3]={{.6f,1.6f,3},{3.6f,5,6.4f},{7,8.4f,10}};vector<uint16_t>o(W*H*3);atomic<int>nx{0};vector<thread>th;
 for(int k=0;k<4;k++)th.emplace_back([&]{for(;;){int i=nx++;if(i>=W*H*3)break;int a=i%W,b=i/W%H,l=i/(W*H);uint16_t m=0;for(int s=0;s<18;s++){V p{x0+D*(a+((s%3)+.5f)/3),ys[l][(s/3+s)%3],z0+D*(b+((s/3%3)+.5f)/3)};if(s>8)p.y=ys[l][s%3];if(dentro(p))continue;
   for(size_t z=0;z<Z.size();z++)if(!(m>>z&1)){auto&P=Z[z];float soma=0;for(size_t q=(s%2);q<P.size();q++){V d=P[q]-p;float L=sqrtf(dot(d,d));if(L<1.5f){m|=1<<z;break;}d=d*(1/L);float t2;V n;if(!ray(p,d,L-1.f,t2,n)&&(soma+=L<30?1.f:L<55?.34f:.12f)>=.99f){m|=1<<z;break;}}}}o[i]=m;}});for(auto&x:th)x.join();
 f=fopen(v[2],"wb");fwrite(o.data(),2,o.size(),f);fclose(f);}
