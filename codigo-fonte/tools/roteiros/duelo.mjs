// O duelo do começo ao fim: vencer, perder, defender, aparar, esquivar, chamas, desistir, sair no meio, guardar
export default async({j,B,passos,espera,dica})=>{const V3=B.Vector3,{L,N,P,C,U,H,W}=j,E=j.E;let erros=0;const ok=(n,c,x='')=>{console.log(`${c?'certo':'ERRADO'}  ${n} ${x}`);if(!c)erros++};
 const cls=()=>document.querySelector('#hud').className;await j.entrar();await passos(.5);L.entrar();await espera(260);await passos(.4);
 const c=N.centroDuelo,ir=()=>P.ir(c.add(new V3(3,.02,0)),-Math.PI/2);ir();await passos(.3);ok('sem abrir a sala não há duelo',!U.contexto(P.corpo.position));N.abrirDuelo(true);H.aprender(true);await passos(.4);ok('convite aparece',!!U.contexto(P.corpo.position),U.contexto(P.corpo.position)?.t);
 // empurra a armadura parada
 P.ir(c.add(new V3(-1.5,.02,0)),-Math.PI/2);let min=9;await passos(2,()=>{E.y=1;min=Math.min(min,Math.hypot(P.corpo.position.x-U.S.p.x,P.corpo.position.z-U.S.p.z))});
 const S=U.S,p=()=>P.corpo.position,D=()=>Math.hypot(p().x-S.p.x,p().z-S.p.z);
 const parar=()=>{H.apagar();U.defender(false);S.braco.parar();S.fila=[];S.estado='guarda';S.pensa=99;U.vida=100;U.S.vida=S.max};
 const comeca=async()=>{ir();await passos(.2);U.comecar();await passos(1.7)};
 await comeca();ok('começa',U.ativo&&U.fase==='luta'&&/duelo/.test(cls()),U.fase+' '+cls());
 // golpe da sentinela sem defesa, defendido, aparado, esquivado
 const sofre=async(n,antes)=>{parar();P.ir(S.p.add(new V3(Math.sin(S.giro)*1.5,.02,Math.cos(S.giro)*1.5)),S.giro+Math.PI);await passos(.7);S.estado='ataque';S.t=9;S.alvo=S.giro;S.braco.iniciar(n,1);const g=S.braco.g;await passos(g.ativo[0]-.12);antes?.();await passos(.75);U.defender(false);const r={v:U.vida,e:S.estado,x:S.vida};await passos(.5);return r};
 let r=await sofre('s1');ok('sem defesa machuca',r.v<100,JSON.stringify(r));r=await sofre('s1',()=>{U.defender(true);});ok('defesa na hora apara e atordoa',r.v===100&&r.e==='tonta',JSON.stringify(r));
 parar();U.defender(true);await passos(.6);{P.ir(S.p.add(new V3(Math.sin(S.giro)*1.5,.02,Math.cos(S.giro)*1.5)),S.giro+Math.PI);await passos(.2);S.estado='ataque';S.t=9;S.alvo=S.giro;S.braco.iniciar('s3',1);await passos(1.2);ok('defesa segurada reduz o dano',U.vida<100&&U.vida>90,U.vida.toFixed(1));U.defender(false)}
 r=await sofre('s2',()=>U.esquivar(0,0));ok('esquiva escapa',r.v===100,JSON.stringify(r));
 // chamas do mago e da sentinela
 parar();ir();S.p.copyFrom(c.add(new V3(-3,0,0)));await passos(.6);H.espera=0;U.vida=100;const v0=S.vida;ok('lança chamas',U.chamas());await passos(1.2,()=>{S.pensa=99});ok('chamas acertam',S.vida<v0,`${v0} -> ${S.vida.toFixed(1)}`);ok('chamas têm recarga',!U.chamas());
 parar();ir();S.p.copyFrom(c.add(new V3(-3,0,0)));await passos(.5);H.disparar(S.p.add(new V3(.6,1.5,0)),p().add(new V3(0,1.1,0)),'sentinela',12);await passos(1);ok('bola dela machuca',U.vida<100,U.vida.toFixed(0));
 parar();ir();S.p.copyFrom(c.add(new V3(-3,0,0)));S.pensa=99;await passos(.8);H.disparar(S.p.add(new V3(.6,1.5,0)),p().add(new V3(0,1.1,0)),'sentinela',12);{let feito=false;const v1=S.vida;for(let i=0;i<60;i++){S.pensa=99;await passos(1/30);const b=j.H.bolas?.find?.(b=>b.viva);if(!feito&&(b?V3.Distance(b.m.position,p())<3:i===8)){feito=true;U.defender(true)}}U.defender(false);ok('bola rebatida volta',U.vida===100&&S.vida<v1,`eu ${U.vida} ela ${S.vida.toFixed(0)}`)}
 // círculo
 parar();let fora=0;for(let k=0;k<8;k++){const a=k*Math.PI/4;P.ir(c.add(new V3(Math.sin(a)*4,.02,Math.cos(a)*4)),a);await passos(.1);for(let i=0;i<3;i++){P.empurrar(Math.sin(a)*9,Math.cos(a)*9,.27);await passos(.5,()=>{S.pensa=99;fora=Math.max(fora,Math.hypot(p().x-c.x,p().z-c.z))})}}ok('não sai do círculo',fora<7.6,fora.toFixed(2));
 // desistir e sair da biblioteca no meio
 U.encerrar();await passos(.3);ok('desistir limpa tudo',!U.ativo&&!/duelo/.test(cls())&&!H.canhota,cls());await comeca();L.sairJa?.();await passos(.5);ok('sair no meio encerra',!U.ativo&&!/duelo/.test(cls()));L.entrar();await espera(260);await passos(.3);
 // perder parado
 await comeca();let t=0;while(U.fase==='luta'&&t<90){await passos(.5);t+=.5}ok('quem não faz nada perde',U.fase==='derrota',`em ${t}s, ela ${S.vida.toFixed(0)}`);await passos(2);ok('volta ao normal depois de perder',!U.ativo&&P.corpo.position.y>-.2);
 // jogador mediano: bate quando perto, defende metade dos golpes
 const joga=async(hab)=>{await comeca();let t=0,golpes=0;const n=U.S.max;while(U.fase==='luta'&&t<150){const g=S.braco.g;if(S.estado==='ataque'&&g&&S.braco.t>g.ativo[0]-.2&&S.braco.t<g.ativo[0]){if(!S._d){S._d=true;if(Math.random()<hab)U.defender(true)}}else{if(!g)S._d=false;if(S.estado!=='ataque')U.defender(false)}
   if(S.estado!=='ataque'&&D()<2.5&&Math.random()<.18){U.golpe();golpes++}if(S.estado==='lanca'||D()>3)H.espera<=0&&Math.random()<.1&&U.chamas();E.y=D()>2.1?1:0;await passos(1/30);t+=1/30}E.y=0;U.defender(false);const f=U.fase;const o={f,t:+t.toFixed(0),vida:U.vida|0,ela:S.vida|0,max:n,nivel:Math.min(5,U.vitorias)};await passos(5.5);return o};
 const d0=W.dinheiro;const q=[];for(const h of(process.env.H||'.5,.5,.5,.5').split(','))q.push(await joga(+h));console.log(q.map(x=>JSON.stringify(x)).join('\n'));ok('dá para vencer',q.some(x=>x.f==='vitoria'));ok('paga ao vencer',W.dinheiro>d0,`${d0} -> ${W.dinheiro}`);ok('guarda vitórias',L.dados().duelo.vitorias===U.vitorias,U.vitorias+'');
 await passos(2);ok('armadura volta ao posto',S.estado==='descanso',S.estado);console.log(erros?`FALHAS: ${erros}`:'TUDO CERTO')}
