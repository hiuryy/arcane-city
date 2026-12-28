// Entrega 12: Praça Grande — bairro novo, prédios que abrem e eventos com hora.
export default async({j,B,passos,foto,espera})=>{await j.entrar();await j.gente;passos(.5);
 const{P,C,Ex,Re,W}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const V=B.Vector3,ir=(x,y,z,ry=0)=>{P.ir(new V(x,y,z),ry);C.giro=ry;passos(.6)};
 ok('expansao existe',!!Ex);ok('7 predios',Ex.testar.PREDIOS.length===7);
 // chegada pela avenida ao norte da biblioteca
 Re.hora=9;ir(20,.2,112,0);foto('avenida');
 ir(20,.2,136,0);ok('chegou a praca',Math.hypot(P.corpo.position.x-20,P.corpo.position.z-136)<3,P.corpo.position.toString());
 ok('no chao da praca',P.noChao||P.corpo.position.y<1.2,P.corpo.position.y);
 C.vitrine={olho:new V(20,7,124),alvo:new V(20,2,160)};passos(.3);j.render();await foto('praca_grande');C.vitrine=null;
 // contexto da porta e interior de cada predio
 for(const pred of Ex.testar.PREDIOS){
  ir(pred.porta.x,.2,pred.porta.z,pred.ry+Math.PI);
  const ctx=Ex.contexto();ok('porta '+pred.id,!!ctx&&ctx.t.includes('Entrar'),ctx?.t);
  ctx.f();passos(.6);ok('dentro '+pred.id,Ex.dentroFlag&&Ex.dentroId===pred.id);
  C.vitrine={olho:new V(pred.ix,3.2,-6.4),alvo:new V(pred.ix,1.6,5)};passos(.2);j.render();await foto('interior_'+pred.id);C.vitrine=null;
  ir(pred.ix+3.4,.2,3.2,0);const a=Ex.contexto();ok('acao '+pred.id,!!a,a?.t);
  ir(pred.ix,.2,-6.2,Math.PI);const s=Ex.contexto();ok('sair '+pred.id,!!s&&s.t.includes('Sair'),s?.t);s.f();passos(.6);
  ok('fora '+pred.id,!Ex.dentroFlag)}
 // show das 10h
 Re.hora=10.1;ir(20,.2,162,0);passos(1);
 ok('evento show',Ex.testar.eventoDe()?.id==='show');ok('publico no show',Ex.testar.multidao()>0,Ex.testar.multidao());
 await foto('show');
 let ctx=Ex.contexto();ok('participar show',ctx?.t.includes('show'),ctx?.t);ctx.f();
 for(let i=0;i<10&&Ex.eventoFeito.show!==Re.dia;i++){passos(1.3);ctx=Ex.contexto();ctx?.f();passos(.15)}
 ok('show pago',Ex.eventoFeito.show===Re.dia,JSON.stringify(Ex.eventoFeito));
 // feira das 12h
 Re.hora=12.2;W.dinheiro=Math.max(W.dinheiro,200);passos(1);
 ok('evento feira',Ex.testar.eventoDe()?.id==='feira');
 const b=Ex.testar.BARRACAS[0];ir(b.x+Math.sin(b.ry)*1.6,.2,b.z+Math.cos(b.ry)*1.6,b.ry+Math.PI);
 ctx=Ex.contexto();ok('comprar feira',ctx?.t.includes('feira'),ctx?.t);const antes=W.dinheiro;ctx.f();ok('feira cobrou',W.dinheiro<antes,antes+'->'+W.dinheiro);
 await foto('feira_praca');
 // festival das 16h: acende todas as lanternas
 Re.hora=16.2;passos(1);ok('evento festival',Ex.testar.eventoDe()?.id==='festival');
 for(const l of Ex.testar.LANT){ir(l.x,.2,l.z,0);ctx=Ex.contexto();if(ctx?.t.includes('lanterna'))ctx.f();passos(.15)}
 ok('festival completo',Ex.testar.LANT.every(l=>l.acesa)&&Ex.eventoFeito.festival===Re.dia);
 C.vitrine={olho:new V(20,9,132),alvo:new V(20,2,156)};passos(.3);j.render();await foto('festival');C.vitrine=null;
 // save antigo (sem expansao) e save novo
 const d=JSON.parse(JSON.stringify(Ex.dados()));Ex.restaurar(undefined);ok('save sem expansao nao quebra',true);
 Ex.restaurar(d);ok('save da 12 volta',JSON.stringify(Ex.dados())===JSON.stringify(d));
 // peso das vistas novas
 const g=j.engine._gl,c=g.__calls;
 for(const[n,o,a]of[['praca_sul',[20,1.7,128],[20,3,170]],['praca_norte',[20,1.7,176],[20,3,130]],['praca_alto',[20,18,126],[20,0,160]],['avenida',[20,1.7,108],[20,4,150]]]){
  P.ir(new V(...o),Math.atan2(a[0]-o[0],a[2]-o[2]));C.vitrine={olho:new V(...o),alvo:new V(...a)};passos(.4);
  let dr=0,tr=0;for(let i=0;i<6;i++){c.draw=c.tris=0;j.render();dr+=c.draw/6;tr+=c.tris/6e3}
  console.log('peso',n,Math.round(dr),'chamadas',Math.round(tr),'mil triangulos');await foto('peso_'+n)}
 C.vitrine=null;
 console.log(mal?mal+' FALHAS':'TUDO CERTO')};
