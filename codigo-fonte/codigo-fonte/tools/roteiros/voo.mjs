// Voo: colhe as centelhas, pousa nos telhados, testa paredes e limites.
export default async({j,B,passos,foto,p,dica})=>{const{E,C,P,T,Z,M}=j;const V=B.Vector3;await j.entrar();passos(2);const ok=(n,c,x='')=>console.log(c?'PASSA':'FALHA',n,x);
 const ir=(x,y,z,s=.1)=>{P.ir(new V(x,y,z),0);if(!P.voando)P.voar(true);passos(s)};
 // telhados: solta de cima e confere o pouso
 for(const[x,z,min]of[[27.5,30.5,12],[13,-38,8],[52.5,-15,8],[0,108.6,18],[-24.5,84,10],[-13,-24,8]]){ir(x,34,z,.3);P.voar(false);let n=0;while(!P.noChao&&n++<60)passos(.1);const q=P.corpo.position;ok('pouso em '+[x,z],P.noChao&&q.y>min,p())}
 // centelhas: voa em linha reta de verdade até uma e colhe o resto por perto
 const a=Z.lista[4];ir(a[0],a[1],a[2]+11,1);ir(a[0],a[1]-.7,a[2]+11,.1);C.giro=Math.PI;C.altura=0;passos(.3);foto('centelha');E.y=1;let n=0;while(Z.vivas[4]&&n++<60)passos(.1);E.y=0;ok('colheu voando',!Z.vivas[4],Z.pegas+' '+dica());
 for(let i=0;i<Z.lista.length;i++)if(Z.vivas[i]){const q=Z.lista[i];ir(q[0],q[1]-.9,q[2],.15)}ok('todas',Z.pegas===Z.total,Z.pegas+' '+dica()+' '+document.querySelector?.('#centelhas b')?.textContent);
 // limites e teto
 const area=M.dados.limites.area,fora=q=>!area.some(r=>q.x>r[0]-1&&q.x<r[2]+1&&q.z>r[1]-1&&q.z<r[3]+1);for(const[g,n0]of[[0,'norte'],[Math.PI/2,'leste'],[Math.PI,'sul'],[-Math.PI/2,'oeste']]){ir(20,45,30,.2);C.giro=g;C.altura=.12;E.y=1;E.correr=true;passos(7);const q=P.corpo.position;ok('limite '+n0,!fora(q),p());E.y=0;E.correr=false}
 ir(20,45,30,.2);E.segurando=true;passos(5);E.segurando=false;ok('teto',P.corpo.position.y<64,p());
 // parede: contra a fachada, em voo rápido
 ir(0,5,-30,.2);C.giro=Math.PI/2;C.altura=.12;E.y=1;E.correr=true;passos(2.5);ok('fachada segura',P.corpo.position.x<9&&P.corpo.position.x>4,p());E.y=0;E.correr=false;
 // telecinese voando
 P.voar(false);passos(2);const o=M.soltos.find(o=>o.nome==='barril');const q=o.no.position;P.ir(new V(q.x-2.6,.1,q.z),0);passos(.5);P.voar(true);C.giro=Math.PI/2;C.altura=.35;passos(.8);console.log('alvo',T.alvo?.nome,p());if(T.pegar()){passos(1);E.segurando=true;passos(1.4);E.segurando=false;ok('ergue em voo',T.preso&&T.preso.no.position.y>2,T.preso?.no.position.y.toFixed(2));foto('televoo');T.soltar()}else ok('pega em voo',false);passos(2);P.voar(false);passos(3);ok('volta ao chão',P.noChao,p())}
