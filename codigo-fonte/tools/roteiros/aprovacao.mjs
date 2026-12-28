// Entrega 16: roteiro longo equivalente ao teste de aprovação de 20 minutos.
// Percorre cidade antiga, Praça Grande, eventos, canal, noite, luta e dormir.
export default async({j,B,passos,foto,espera})=>{await j.entrar();await j.gente;passos(1);
 const{P,C,Ex,Re,Ge,K,W,H,E}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const V=B.Vector3,ir=(x,y,z,ry=0)=>{P.ir(new V(x,y,z),ry);C.giro=ry;passos(.6)};
 const andar=(seg,ry)=>{C.giro=ry;E.y=1;passos(seg);E.y=0;passos(.4)};
 // 1) cidade antiga a pé
 Re.hora=9.8;ir(.4,.2,-45,0);andar(4,0);ok('andou na Rua do Arco',P.corpo.position.z>-42,P.corpo.position.toString());
 await foto('rua_arco');
 ir(0,.2,84,0);await foto('praca_relogio');
 // 2) avenida e Praça Grande, show das 10h
 Re.hora=10.1;ir(20,.2,112,0);andar(5,0);ok('chegou a Praca Grande',P.corpo.position.z>118,P.corpo.position.toString());
 ir(20,.2,162,0);passos(1);ok('show acontecendo',Ex.testar.eventoDe()?.id==='show'&&Ex.testar.multidao()>0);
 let ctx=Ex.contexto();ctx?.f();
 for(let i=0;i<10&&Ex.eventoFeito.show!==Re.dia;i++){passos(1.3);Ex.contexto()?.f();passos(.15)}
 ok('show participado',Ex.eventoFeito.show===Re.dia);
 await foto('show_praca_grande');
 // 3) prédios que abrem
 for(const id of['teatro','mercado','torre']){
  const pred=Ex.testar.PREDIOS.find(p=>p.id===id);
  ir(pred.porta.x,.2,pred.porta.z,pred.ry+Math.PI);ctx=Ex.contexto();ctx.f();passos(.6);
  ok('entrou '+id,Ex.dentroId===id);
  ir(pred.ix,.2,-6.2,Math.PI);Ex.contexto().f();passos(.6);ok('saiu '+id,!Ex.dentroFlag)}
 // 4) feira e festival
 Re.hora=12.2;W.dinheiro=Math.max(W.dinheiro,200);passos(1);
 ok('feira acontecendo',Ex.testar.eventoDe()?.id==='feira');
 Re.hora=16.2;passos(1);ok('festival acontecendo',Ex.testar.eventoDe()?.id==='festival');
 for(const l of Ex.testar.LANT.slice(0,3)){ir(l.x,.2,l.z,0);ctx=Ex.contexto();if(ctx?.t.includes('lanterna'))ctx.f();passos(.15)}
 ok('lanternas acesas',Ex.testar.LANT.filter(l=>l.acesa).length>=3);
 // 5) canal e barco
 ir(-31.5,.3,132,-Math.PI/2);ctx=Ex.contexto();ok('barco disponivel',ctx?.t.includes('barco'),ctx?.t);
 ctx.f();passos(28);ok('passeio de barco feito',!Ex.testar.passeio());
 await foto('canal');
 // 6) noite: moradores em casa, criatura e luta
 Re.hora=20.5;H.aprender(true);passos(3);
 ok('moradores em casa',Ge.recolhidos());
 const poste=Ex.testar.postesPraca[1];
 ir(poste.x+6,.2,poste.z,-Math.PI/2);passos(2);
 const e=Ex.criaturas.find(c=>c.poste.x===poste.x&&c.poste.z===poste.z);
 ok('criatura acordou',e.acordado,e.estado);ok('luta da noite engajou',K.ativo&&K.noite);
 await foto('noite_luta');
 e.ferir(999,{forte:true});passos(1);ok('criatura vencida',!e.vivo());
 K.encerrar();passos(.5);
 // 7) dormir com escolha e save
 Re.dormirAte(7);passos(2);ok('amanheceu',!Re.noite()&&!Ge.recolhidos(),Re.texto());
 const dados=JSON.parse(JSON.stringify(Ex.dados()));Ex.restaurar(dados);
 ok('save volta igual',JSON.stringify(Ex.dados())===JSON.stringify(dados));
 // 8) peso das piores vistas (Média ou Alta, conforme o nível do roteiro)
 const g=j.engine._gl,c=g.__calls;
 for(const[n,o,a]of[['arco',[2,1.7,-14],[2,2,60]],['praca_grande',[20,1.7,128],[20,3,170]],
  ['praca_grande_alto',[20,18,126],[20,0,160]],['canal',[-28,1.7,132],[-42,2,165]]]){
  P.ir(new V(...o),Math.atan2(a[0]-o[0],a[2]-o[2]));C.vitrine={olho:new V(...o),alvo:new V(...a)};passos(.4);
  let dr=0,tr=0,md=0,mt=0;for(let i=0;i<6;i++){c.draw=c.tris=0;j.render();dr+=c.draw/6;tr+=c.tris/6e3;md=Math.max(md,c.draw);mt=Math.max(mt,c.tris/1e3)}
  console.log('peso',n,Math.round(dr)+'/'+Math.round(tr),'media',md+'/'+Math.round(mt),'maximo');await foto('peso_'+n)}
 C.vitrine=null;
 console.log(mal?mal+' FALHAS':'TUDO CERTO')};
