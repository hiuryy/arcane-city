export default async({j,B,passos,foto,p,dica,espera,ver})=>{const{E,C,P,T}=j;await j.entrar();passos(2);const L=()=>console.log(p(),'rap',P.rapidez.toFixed(2),'giro',P.giro.toFixed(2),'vis',P.vis.rotationQuaternion.toEulerAngles().asArray().map(x=>x.toFixed(2)).join());
 const lado=()=>{C.giro=P.giro+1.35;C.quieta=-9;passos(.4)};
 E.y=.5;C.quieta=-99;passos(1.5);L();const g=C.giro;// de lado
 const filma=(n)=>{const a=C.giro;C.passoOrig??=C.passo;const o=C.passo;C.passo=(dt,P_,m)=>{const s=C.giro;C.giro=P.giro+1.9;C.dist=3;o(dt,P_,m);C.giro=s;C.frente.set(Math.sin(s),0,Math.cos(s))};passos(.7);foto(n);C.passo=o};
 filma('anda');E.y=1;passos(1);L();filma('corre');E.correr=true;passos(1);L();filma('dispara');E.correr=false;E.y=0;passos(.12);filma('freia');passos(2);L();
 E.saltar=true;E.segurando=true;let m=0;passos(.36,()=>m=Math.max(m,P.corpo.position.y));filma('salto');passos(1);console.log('salto',m.toFixed(2),P.noChao);E.segurando=false;
 P.voar(true);passos(1.2);L();filma('paira');E.y=1;C.altura=-.3;passos(2);L();filma('voa');E.correr=true;C.altura=0;passos(2);L();filma('turbo');E.correr=false;E.y=0;passos(2.5);L();P.voar(false);passos(4);L();console.log('chao',P.noChao);filma('fim')}
