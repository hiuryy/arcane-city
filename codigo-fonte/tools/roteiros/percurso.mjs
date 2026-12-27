// Percurso completo a pé (ida e volta), voo com pouso em cada lugar e limite da cidade.
export default async({j,B,passos,foto,p})=>{const{E,C,P,M}=j,V=B.Vector3;await j.entrar();const sc=M.scene;let falhas=0;const ok=(n,v,x='')=>{if(!v)falhas++;console.log(v?'PASSA':'FALHA',n,x)};
 const chao=()=>P.corpo.position;const parar=()=>{E.x=E.y=0;E.correr=false};
 // anda até o ponto usando só o controle
 const ate=(x,z,seg=40,r=.9)=>{let t=0,pr=0,ux=1e9,uz=1e9;while(t<seg){const q=chao(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<r){return true}C.giro=Math.atan2(dx,dz);E.x=0;E.y=1;E.correr=d>5;passos(.1);t+=.1;if(Math.hypot(q.x-ux,q.z-uz)<.02)pr++;ux=q.x;uz=q.z}parar();return false};
 const rota=(n,pts)=>{for(const[x,z]of pts)if(!ate(x,z)){ok(n+' até '+x+','+z,false,p());return false}parar();passos(.4);ok(n,true,p());return true};
 const IDA=[[0,-20],[0,30],[0,57],[0,70],[6,76],[19.5,73],[19.5,69],[19.5,58],[20.4,46],[20.2,40],[20,28],[20,15],[21,3],[21.4,-14.6],[21.4,-18],[21.4,-21.5],[21.5,-33],[22,-37],[27.5,-37.5]];
 P.voar(false);P.ir(new V(.4,.1,-45),0);passos(.5);rota('ida: rua, portão, praça, travessa, beco, quintal',IDA);foto('quintal');rota('volta: quintal até a nascente',[...IDA].reverse());
 rota('beco até a Rua do Poente e praça',[[0,-18],[10,-17.6],[21,-18],[31,-18],[38,-18],[40,10],[40,50],[38.2,66],[40,80],[24,88],[9,93],[0,93],[0,98]]);foto('biblioteca');
 rota('volta pela Rua do Poente',[[0,93],[9,93],[24,88],[40,80],[38.2,66],[40,50],[40,-15],[31,-18],[10,-17.6],[0,-18]]);
 // voo: desce e pousa em cada lugar, levanta de novo e sai
 const LUG={rua:[0,20],beco:[16,-18],travessa_norte:[20.4,-8],travessa_meio:[20,36],travessa_fim:[20,50],passagem:[19.5,63.5],faixa_sul:[21.5,-28],quintal:[22,-40],praca:[-18,80],praca_leste:[40,82],poente:[40,20],largo:[-14,18],escada:[0,-62],biblioteca:[0,93]};
 for(const[n,[x,z]]of Object.entries(LUG)){P.voar(false);P.ir(new V(x,24,z),0);P.voar(true);passos(.3);C.altura=.3;E.descendo=true;let t=0;while(P.voando&&t<9){passos(.1);t+=.1;}E.descendo=false;passos(.5);const q=chao(),b=P.noChao&&q.y<2.2;ok('pousa em '+n,b,p());P.voar(true);E.segurando=true;passos(3.2);E.segurando=false;ok('sai de '+n,chao().y>9,p())}
 // borda da cidade
 let dicas=0;const od=P.eventos.borda;P.eventos.borda=()=>{dicas++;od()};const dentro=(x,z)=>M.dados.limites.area.some(r=>x>=r[0]-.3&&x<=r[2]+.3&&z>=r[1]-.3&&z<=r[3]+.3);
 for(const[x,z]of[[0,20],[40,20],[0,85],[25,-41]])for(let k=0;k<8;k++){P.voar(false);P.ir(new V(x,28,z),0);P.voar(true);C.giro=k*Math.PI/4;C.altura=0;E.y=1;E.correr=true;passos(6);parar();const q=chao();if(!dentro(q.x,q.z))ok('borda '+x+','+z+' '+k,false,p())}ok('voo não sai da cidade',true);ok('aviso de paisagem',dicas>0,dicas);
 // cair da borda do telhado para fora
 P.voar(false);P.ir(new V(-15,14,-24),0);passos(1);C.giro=-Math.PI/2;E.y=1;E.correr=true;passos(4);parar();passos(2);{const q=chao();ok('telhado não derruba para fora',dentro(q.x,q.z)&&q.y>-.5,p())}
 console.log(falhas?'FALHAS '+falhas:'TUDO CERTO')}
