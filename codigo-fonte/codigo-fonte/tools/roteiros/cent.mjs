export default async({j,B,passos,foto,p})=>{const{E,C,P,Z}=j;const V=B.Vector3;await j.entrar();passos(1);const v=(n,x,y,z,g,a,s=.8)=>{P.ir(new V(x,y,z),g);if(!P.voando)P.voar(true);C.giro=g;C.altura=a;C.quieta=-99;passos(s);foto(n)};
 v('a',0,16,-20,.75,.1);v('b',2,20,45,0,.05,1.2);v('c',12,2,-18,Math.PI/2,-.1);v('d',8,14,70,0,.2);v('e',20,48,-40,.15,.45);
 P.voar(false);P.ir(new V(-6,.2,76),.3);C.giro=.3;C.altura=.05;passos(1.5);foto('f');P.ir(new V(40,.2,-28),0);C.giro=0;C.altura=.08;passos(1);foto('g');P.ir(new V(40,.2,58),.4);C.giro=.05;passos(1);foto('h')}
