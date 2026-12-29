// Entrega 28: interiores da Praça Grande e das lojas antigas no padrão da
// Alfaiataria (teto, mobília, nada flutuando), compra de roupa de ponta a
// ponta (inclusive com reputação baixa), compra nas demais lojas, entrar/
// sair/reentrar nos 7 estabelecimentos e multa/doação de reputação.
export default async({j,B,passos,foto,p,espera})=>{await j.entrar();await j.gente;passos(1);
 const{P,C,A,S,W,Ex,Cq,Lj,Re,I}=j;const V=B.Vector3;Re.hora=10;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const $=q=>document.querySelector(q);
 const clica=(q,t)=>{const b=[...document.querySelectorAll(q)].find(b=>b.textContent.includes(t)&&!b.disabled);
  if(!b)return false;b.dispatchEvent(new window.Event('click',{bubbles:true}));return true};
 const caixaMalha=m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;
  return{min:b.minimumWorld,max:b.maximumWorld}};
 // ---- alfaiataria: comprar roupa de ponta a ponta, reputação -64 (print do dono)
 Cq.valor=-64;Cq.multa=0;Cq.testar.pintar();W.dinheiro=1539;
 P.ir({x:6.6,y:.2,z:28},Math.PI/2);passos(.4);
 ok('porta alfaiataria',A.contexto()?.t==='Entrar na alfaiataria',A.contexto()?.t);
 A.contexto().f();await espera(300);passos(.6);ok('dentro da alfaiataria',S.dentro);
 P.ir(S.provador,0);passos(.3);
 ok('oferece provar e comprar',/Provar e comprar/.test(A.contexto()?.t||''),A.contexto()?.t);
 A.contexto().f();passos(.5);ok('provador aberto',A.aberta==='provador');
 ok('titulo avisa preco da reputacao',/preços 25% maiores/.test($('#l-titulo').textContent),$('#l-titulo').textContent);
 clica('#l-abas button','Casaco');ok('prova casaco vinho',clica('.amostra','Vinho')&&P.roupas.estado.casaco==='vinho');
 const antes=W.dinheiro;
 ok('botao comprar habilitado',clica('#l-pe button','Comprar por'));
 ok('cobrou com acrescimo da fama (150)',antes-W.dinheiro===150,'cobrou '+(antes-W.dinheiro));
 ok('roupa comprada e vestida',A.roupas.has('casaco.vinho')&&P.roupas.estado.casaco==='vinho');
 A.fechar();passos(.4);
 // saldo insuficiente: mensagem clara, nada cobrado
 W.dinheiro=10;A.abrir('provador');clica('#l-abas button','Casaco');clica('.amostra','Dourado velho');
 ok('sem saldo: botao avisa falta',/Faltam/.test($('#l-pe').textContent)&&$('#l-pe button')?.disabled,$('#l-pe').textContent);
 ok('comprarRoupas recusa sem saldo',!A.comprarRoupas({...A.veste,casaco:'dourado'})&&W.dinheiro===10);
 ok('dica de saldo insuficiente',/Faltam/.test($('#dica').textContent),$('#dica').textContent);
 A.fechar();passos(.4);ok('sem comprar, volta a roupa paga',P.roupas.estado.casaco==='vinho');
 P.ir({x:2000,y:.05,z:1},Math.PI);passos(.4);A.contexto()?.f();await espera(300);passos(.6);
 ok('saiu da alfaiataria',!S.dentro);
 // ---- multa que limpa a ficha + doação
 W.dinheiro=1539;
 ok('multa proporcional a -64',Cq.multaValor()===148,'R$ '+Cq.multaValor());
 P.ir(new V(20,.2,84),0);passos(.5);
 const cm=Cq.contexto();ok('contexto pagar multa na Praça do Relógio',/Pagar a multa/.test(cm?.t||''),cm?.t);
 cm?.f();passos(.3);
 ok('multa paga e barra subiu',W.dinheiro===1539-148&&Cq.valor===-20&&Cq.multaValor()===0,
  'saldo '+W.dinheiro+' reputacao '+Cq.valor);
 W.dinheiro=5;Cq.valor=-64;Cq.testar.pintar();
 ok('multa sem saldo recusa com mensagem',!Cq.pagarMulta()&&W.dinheiro===5&&/Faltam/.test($('#dica').textContent));
 W.dinheiro=500;Cq.pagarMulta();ok('pagou de novo e limpou',Cq.valor===-20);
 P.ir(new V(20,.2,147.4),0);passos(.5);
 const cd=Cq.contexto();ok('contexto doacao na fonte',/Doar R\$ 30/.test(cd?.t||''),cd?.t);
 const v0=Cq.valor;cd?.f();passos(.3);
 ok('doacao sobe reputacao +4',Cq.valor===v0+4&&W.dinheiro===500-148-30,'rep '+Cq.valor);
 ok('doacao uma vez por dia',!Cq.doar());
 Cq.valor=0;Cq.testar.pintar();
 // ---- 7 interiores: entrar, interior carregado (teto/luz/dono), sair, reentrar
 for(const pred of Ex.testar.PREDIOS){
  for(let vez=0;vez<2;vez++){
   P.ir(new V(pred.porta.x,.2,pred.porta.z),0);passos(.6);
   const c=Ex.contexto();ok('porta '+pred.id+' vez '+(vez+1),c?.t?.startsWith('Entrar'),c?.t);
   c?.f();passos(.7);
   const ms=Ex.testar.interiores.get(pred.id);
   const ligadas=ms.filter(m=>m.isEnabled());
   const topo=Math.max(...ligadas.map(m=>caixaMalha(m).max.y));
   const chao=Math.min(...ligadas.map(m=>caixaMalha(m).min.y));
   ok('interior carregado '+pred.id,Ex.dentroFlag&&Ex.dentroId===pred.id&&ligadas.length>=6,
    ligadas.length+' malhas');
   ok('teto existe '+pred.id,topo>4.7,'topo '+topo.toFixed(2));
   ok('chao existe '+pred.id,chao<.1,'chao '+chao.toFixed(2));
   ok('luz interna acesa '+pred.id,Ex.testar.luzesInterior[pred.ix]?.isEnabled());
   const dono=Ex.testar.donos()[pred.id];
   ok('dono presente '+pred.id,!!dono&&dono.visivel);
   if(vez===0){C.vitrine={olho:new V(pred.ix-4.6,2.5,-5.4),alvo:new V(pred.ix+1.5,1.7,5)};
    passos(.4);j.render();await foto('interior_'+pred.id);C.vitrine=null}
   P.ir(new V(pred.ix,.2,-5.6),Math.PI);passos(.5);
   const cs=Ex.contexto();cs?.f();passos(.6);
   ok('saiu '+pred.id+' vez '+(vez+1),!Ex.dentroFlag&&!Ex.testar.luzesInterior[pred.ix]?.isEnabled())}}
 // ---- comprar nas lojas da praça (mercado, chá, flores) com dono presente
 W.dinheiro=800;
 const compraPraca=async(id,trecho)=>{const pred=Ex.testar.PREDIOS.find(x=>x.id===id);
  P.ir(new V(pred.porta.x,.2,pred.porta.z),0);passos(.6);Ex.contexto()?.f();passos(.7);
  P.ir(new V(pred.ix+3.4,.2,2.6),0);passos(.5);
  const c=Ex.contexto()||Cq.contexto();const saldo=W.dinheiro;
  ok('acao de compra '+id,!!c&&c.t.includes(trecho),c?.t);c?.f();passos(.5);
  ok('cobrou em '+id,W.dinheiro<saldo,'saldo '+saldo+' -> '+W.dinheiro);
  P.ir(new V(pred.ix,.2,-5.6),Math.PI);passos(.5);Ex.contexto()?.f();passos(.6)};
 await compraPraca('mercado','Elixir');
 await compraPraca('cha','chá');
 await compraPraca('flores','buquê');
 // ---- lojas antigas: interior com teto, entrar/sair
 for(const loja of Lj.testar.LOJAS){
  Lj.testar.entrar(loja);passos(.7);
  const ms=Lj.testar.interiores.get(loja.id).filter(m=>m.isEnabled());
  const topo=Math.max(...ms.map(m=>caixaMalha(m).max.y));
  ok('loja antiga carregada '+loja.id,Lj.dentroFlag&&ms.length>=5,ms.length+' malhas');
  ok('teto loja antiga '+loja.id,topo>4.3,'topo '+topo.toFixed(2));
  {
   C.vitrine={olho:new V(loja.ix-3.8,2.4,-4.4),alvo:new V(loja.ix+1.2,1.6,4.4)};
   passos(.4);j.render();await foto('loja_'+loja.id);C.vitrine=null}
  P.ir(new V(loja.ix,.2,-4.6),Math.PI);passos(.5);
  const cs=Lj.contexto();cs?.f();passos(.6);
  ok('saiu loja antiga '+loja.id,!Lj.dentroFlag,cs?.t)}
 // ---- casa e alfaiataria: foto de auditoria (padrão original)
 P.ir({x:6.6,y:.2,z:28},Math.PI/2);passos(.4);A.entrar();await espera(300);passos(.6);
 C.vitrine={olho:new V(1996,2.2,1.6),alvo:new V(2001,1.6,7)};passos(.4);j.render();
 await foto('auditoria_alfaiataria');C.vitrine=null;
 P.ir({x:2000,y:.05,z:1},Math.PI);passos(.4);A.contexto()?.f();await espera(300);passos(.6);
 // casa do mago: auditoria visual (padrão original)
 const Cs=j.lojas[3];
 P.ir({x:7.4,y:.2,z:-52},Math.PI/2);passos(.4);
 ok('porta da casa',Cs.contexto()?.t==='Entrar em casa',Cs.contexto()?.t);
 Cs.contexto()?.f();await espera(300);passos(.6);
 ok('dentro de casa',Cs.S.dentro);
 C.vitrine={olho:new V(Cs.S.x-3.4,2.3,1.4),alvo:new V(Cs.S.x+1.4,1.5,7)};
 passos(.4);j.render();await foto('auditoria_casa');C.vitrine=null;
 Cs.sairJa();passos(.5);ok('saiu de casa',!Cs.S.dentro);
 console.log(mal?mal+' FALHAS':'TUDO CERTO');
 if(mal)process.exitCode=1};
