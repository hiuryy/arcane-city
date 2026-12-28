// Entrega 26: chegada a pé à Praça Grande, vida sem evento, FPS escondido,
// carregamento informativo.
export default async({j,B,passos,foto})=>{let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 // carregamento: barra, estado com %, dica e botão de música existem
 ok('barra de progresso',!!document.querySelector('#barra i'));
 ok('dica de carregamento',!!document.querySelector('#dica-carga'));
 ok('botao de musica',!!document.querySelector('#b-som-carga'));
 await j.entrar();await j.gente;passos(1);
 const{P,C,Ex,Re}=j;const V=B.Vector3;
 // hotfix 26.1: marca do mapa é chamada todo quadro no navegador (canvas de
 // verdade), mas no headless o canvas é nulo e extras() nunca roda — chamar
 // direto, como o mapa faz, senão ReferenceError passa batido
 ok('marca da expansao nao quebra',Array.isArray(Ex.marca())&&Ex.marca().some(m=>m.nome==='Praça Grande'));
 P.ir(new V(20,.2,104),0);passos(.2);
 ok('marca perto da avenida nao quebra',Array.isArray(Ex.marca()));
 // FPS escondido por padrão e ligável no menu
 ok('fps escondido por padrao',document.querySelector('#fps').classList.contains('oculto'));
 const cx=document.querySelector('#a-fps');cx.checked=true;cx.dispatchEvent(new Event('change'));
 passos(.6);
 ok('fps ligavel no menu',!document.querySelector('#fps').classList.contains('oculto'));
 cx.checked=false;cx.dispatchEvent(new Event('change'));passos(.3);
 ok('fps desligavel',document.querySelector('#fps').classList.contains('oculto'));
 // chegada a pé: da cidade antiga (z=100) pela avenida até a praça (z=140)
 Re.hora=9; // sem evento (show só às 10h)
 for(let z=100;z<=140;z+=4){P.ir(new V(20,.2,z),0);C.giro=0;passos(.35);
  ok('chao em z='+z,P.corpo.position.y<1.6,P.corpo.position.y.toFixed(2))}
 ok('chegou a praca a pe',Math.hypot(P.corpo.position.x-20,P.corpo.position.z-140)<3);
 ok('placa da praca existe',Ex.malhas.some(m=>m.name==='placa_praca'));
 C.vitrine={olho:new V(20,2.2,104),alvo:new V(20,4.5,130)};passos(.3);j.render();
 await foto('entrada_portao');C.vitrine=null;
 // vida sem evento às 9h: moradores visíveis e se mexendo
 passos(2);
 const v1=Ex.testar.vidaPraca();
 ok('vida na praca sem evento',v1>0,v1);
 await foto('vida_praca');
 // à noite recolhem
 Re.hora=23;P.ir(new V(20,.2,140),0);passos(1.2);
 ok('moradores recolhem a noite',Ex.testar.vidaPraca()===0,Ex.testar.vidaPraca());
 Re.hora=9;
 if(mal)throw Error(mal+' falhas');console.log('ENTRADA26 OK')};
