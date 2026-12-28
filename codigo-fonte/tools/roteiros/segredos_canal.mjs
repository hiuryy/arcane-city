// Entrega 15: canal com barco, seis fragmentos, página perdida e sala oculta.
export default async({j,B,passos,foto,espera})=>{await j.entrar();passos(.5);
 const{P,C,Ex,Re,W}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const V=B.Vector3,ir=(x,y,z,ry=0)=>{P.ir(new V(x,y,z),ry);C.giro=ry;passos(.6)};
 ok('6 fragmentos',Ex.testar.FRAGMENTOS.length===6);
 // canal: ponte, píer e passeio de barco
 Re.hora=10;ir(-39,.8,140,0);ok('ponte do canal',P.corpo.position.y<2,P.corpo.position.toString());
 let ctx=Ex.contexto();ok('fragmento do canal',ctx?.t.includes('fragmento'),ctx?.t);ctx.f();
 ok('pegou 1',Ex.fragmentos.length===1);
 C.vitrine={olho:new V(-24,6,126),alvo:new V(-40,1,150)};passos(.3);j.render();await foto('canal');C.vitrine=null;
 ir(-31.5,.3,132,-Math.PI/2);ctx=Ex.contexto();ok('barco no pier',ctx?.t.includes('barco'),ctx?.t);
 const antes=W.dinheiro;ctx.f();passos(28);
 ok('passeio completo e pago',!Ex.testar.passeio()&&W.dinheiro>antes,antes+'->'+W.dinheiro);
 // fragmento da fonte
 ir(20,.2,147.4,0);ctx=Ex.contexto();ok('fragmento da fonte',ctx?.t.includes('fragmento'),ctx?.t);ctx.f();
 // fragmento do poste só à noite
 ir(-4,.2,-2,0);ctx=Ex.contexto();ok('poste de dia avisa',ctx?.t.includes('noite'),ctx?.t);
 Re.hora=21;passos(1);ctx=Ex.contexto();ok('fragmento do poste a noite',ctx?.t.includes('fragmento'),ctx?.t);ctx.f();
 // fragmentos de interior: teatro, sebo, torre
 for(const id of['teatro','livros','torre']){
  const pred=Ex.testar.PREDIOS.find(p=>p.id===id);
  Re.hora=10;ir(pred.porta.x,.2,pred.porta.z,pred.ry+Math.PI);
  ctx=Ex.contexto();ctx.f();passos(.6);
  ir(pred.ix-3.4,.2,4.6,0);ctx=Ex.contexto();
  ok('fragmento '+id,ctx?.t.includes('fragmento'),ctx?.t);ctx.f();
  ir(pred.ix,.2,-6.2,Math.PI);ctx=Ex.contexto();ctx.f();passos(.6)}
 ok('6 fragmentos pegos',Ex.fragmentos.length===6,Ex.fragmentos.join(','));
 // sala oculta pela fonte e página perdida
 ir(20,.2,147.4,0);ctx=Ex.contexto();ok('sala oculta abre',ctx?.t.includes('sala oculta'),ctx?.t);ctx.f();passos(.6);
 ok('dentro da sala oculta',Ex.dentroFlag&&Ex.dentroId==='sala_oculta');
 C.vitrine={olho:new V(2050,3.2,-6.4),alvo:new V(2050,1.4,5)};passos(.2);j.render();await foto('sala_oculta');C.vitrine=null;
 ir(2050,.2,3.4,0);ctx=Ex.contexto();ok('pagina perdida',ctx?.t.includes('página'),ctx?.t);
 const antes2=W.dinheiro;j.K.encerrar();passos(.5);ctx.f();await espera(400);
 for(let i=0;i<4;i++){const b=[...document.querySelectorAll('#c-op button')].find(x=>x.textContent.includes('Continuar')||x.textContent.includes('Certo'));
  if(!b)break;b.click();await espera(300);passos(.3)}
 ok('pagina lida e paga',Ex.pagina&&W.dinheiro>antes2,antes2+'->'+W.dinheiro);
 ir(2050,.2,-6.2,Math.PI);ctx=Ex.contexto();ok('sair da sala',ctx?.t.includes('Sair'),ctx?.t);ctx.f();passos(.6);
 ok('fora da sala',!Ex.dentroFlag);
 // save
 const d=JSON.parse(JSON.stringify(Ex.dados()));Ex.restaurar(d);
 ok('save dos segredos volta',Ex.fragmentos.length===6&&Ex.pagina);
 // peso do canal
 const g=j.engine._gl,c=g.__calls;
 for(const[n,o,a]of[['canal',[-28,1.7,132],[-42,2,165]],['canal_alto',[-20,16,128],[-42,0,165]]]){
  P.ir(new V(...o),Math.atan2(a[0]-o[0],a[2]-o[2]));C.vitrine={olho:new V(...o),alvo:new V(...a)};passos(.4);
  let dr=0,tr=0;for(let i=0;i<6;i++){c.draw=c.tris=0;j.render();dr+=c.draw/6;tr+=c.tris/6e3}
  console.log('peso',n,Math.round(dr),'chamadas',Math.round(tr),'mil triangulos');await foto('peso_'+n)}
 C.vitrine=null;
 console.log(mal?mal+' FALHAS':'TUDO CERTO')};
