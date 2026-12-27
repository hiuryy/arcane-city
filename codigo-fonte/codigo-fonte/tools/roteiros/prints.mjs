// repete as três vistas dos prints do dono e as entradas da travessa
export default async({j,B,passos,foto,p})=>{const{E,C,P}=j;const V=B.Vector3;await j.entrar();passos(1);
 const v=(n,x,y,z,g,a,voa=true,d)=>{P.ir(new V(x,y,z),g);if(P.voando!==voa)P.voar(voa);C.giro=g;C.altura=a;passos(voa?.5:1.2);P.ir(new V(x,y,z),g);C.giro=g;C.altura=a;passos(.15);foto(n);console.log(n,p())};
 const S=Math.PI;
 v('p2',20.5,5.5,-9,S,.35);v('p3',19,17,-4,S,.95);v('p3b',19,17,6,S,1.0);v('p1',24,14.6,28,S,.75);v('p1b',24,14.6,28,0,.75);
 v('sul',20.5,4,-24,S,.25);v('trav',20,3,20,0,.25);v('fim',20,4,52,0,.3);v('praca',19.5,1,72,S,.2,false)}
