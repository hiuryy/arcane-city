export default async({j,B,passos,foto,p})=>{const{E,C,P,M}=j,V=B.Vector3;await j.entrar();
 const v=(n,x,y,z,g,a=.12,voa=false)=>{P.ir(new V(x,y,z),g);P.voar(voa);C.giro=g;C.altura=a;passos(1.6);console.log(n,p());foto(n)};
 v('1norte',20,.2,-9,0);v('2meio',20,.2,12,0);v('3arco',20.5,.2,38,0);v('4volta',19.5,.2,50,Math.PI);v('5passagem',19.5,.2,62,0,.05);v('6quintal',22,.2,-37,2.6);v('7quintalN',26,.2,-45,-.35);v('8beco',14,.2,-18,Math.PI/2,.08);v('9praca',19.5,.2,74,Math.PI,.05);v('10alto',20,9,-14,0,.35,true);v('11sul',21.5,.2,-24,Math.PI)}
