// Entrega 19: barra de consequência, magia testemunhada, objetos destrutíveis,
// multa/reparo, pedidos rotativos, amizade/presentes e reputação com efeitos.
export default async({j,B,passos,foto,espera})=>{const{Cq,Ge,Re,W,P,C,O,A,Ex}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();await j.gente;passos(2);
 const V=B.Vector3;
 ok('barra no HUD',!!document.querySelector('#consequencia'));
 // sem testemunha: longe de todo mundo (canal norte vazio)
 Re.hora=10;P.ir(new V(-39,.2,185),0);passos(1);
 const v0=Cq.valor;Cq.magiaPublica('raio',P.corpo.position,[]);
 ok('magia sem testemunha não pesa',Cq.valor===v0,v0+'->'+Cq.valor);
 // com testemunha: perto de um morador na rua
 const r=Ge.todos[0];r.estado='faz';r.m.p.x=20;r.m.p.y=0;r.m.p.z=84;P.ir(new V(22,.2,84),0);r.m.giro=Math.PI/2;r.ry=r.m.giro;
 const viram=Ge.magia('raio',new V(22,1.6,84));
 ok('morador viu a magia',viram.length>0,viram.join(','));
 ok('barra desceu com testemunha',Cq.valor<v0,v0+'->'+Cq.valor);
 // destruir objeto com testemunha
 const prop=Cq.testar.props[0];P.ir(new V(prop.x+2,.2,prop.z),0);
 const r2=Ge.todos[0];r2.m.p.x=prop.x+3;r2.m.p.z=prop.z;passos(.3);
 const v1=Cq.valor;const n=Cq.quebrarPerto(new V(prop.x,0,prop.z),2.6,'fogo');
 ok('objeto quebrou',n===1&&prop.quebrado);
 ok('destruição testemunhada pesa mais',Cq.valor<=v1-9,v1+'->'+Cq.valor);
 // reparar recupera
 W.dinheiro=500;passos(.3);const ctx=Cq.contexto();
 ok('contexto de reparo',ctx&&/Reparar/.test(ctx.t),ctx?.t);ctx?.f();passos(.3);
 ok('reparado e reputação recuperou',!prop.quebrado&&Cq.valor>v1-9,'valor '+Cq.valor);
 // destruir sem testemunha não pesa, mas fica o estrago
 const prop2=Cq.testar.props[5];for(const m of Ge.todos){m.m.p.x=0;m.m.p.z=-60}
 P.ir(new V(prop2.x+2,.2,prop2.z),0);passos(.5);const v2=Cq.valor;
 Cq.quebrarPerto(new V(prop2.x,0,prop2.z),2.6,'raio');
 ok('destruição sem testemunha não pesa',prop2.quebrado&&Cq.valor===v2,v2+'->'+Cq.valor);
 // pedidos rotativos do dia
 ok('três pedidos do dia',Cq.pedidos.lista.length===3);
 const ped=Cq.pedidos.lista[0];ped.aceito=true;
 P.ir(new V(ped.alvo.x,.2,ped.alvo.z),0);passos(.5);
 const ctx2=Cq.contexto();ok('entrega do pedido do dia',ctx2&&/Entregar/.test(ctx2.t),ctx2?.t);
 const d0=W.dinheiro,vAntes=Cq.valor;ctx2?.f();passos(.3);
 ok('pedido pagou e subiu reputação',ped.feito&&W.dinheiro>d0&&Cq.valor>vAntes);
 // amizade e presente com dono da Praça Grande
 Cq.presentes.buque=1;const dono=Cq.testar.DONOS[0];
 Ex.testar.entrar(Ex.testar.PREDIOS[0]);passos(.5);
 P.ir(new V(dono.ix+3.4,.2,4.9),0);passos(.3);
 const ctx3=Cq.contexto();ok('presente para o dono',ctx3&&/presente/.test(ctx3.t),ctx3?.t);
 ctx3?.f();passos(.3);ok('amizade subiu',Cq.amizade[dono.id]>=1);
 Ex.testar.sair();passos(.5);
 // preços conforme reputação
 Cq.valor=-70;const descMa=A.desconto();Cq.valor=70;const descBoa=A.desconto();
 ok('preço pior com reputação má, melhor com boa',descBoa>descMa,descMa+' -> '+descBoa);
 Cq.valor=0;
 // save
 j.guardar();const salvo=JSON.parse(localStorage.getItem('arcane-city.progresso.a')||localStorage.getItem('arcane-city.progresso.b')||'{}');
 ok('save leva consequência',!!salvo.dados?.consequencia&&'valor' in salvo.dados.consequencia);
 P.ir(new V(20,.2,140),0);C.giro=0;passos(1);await foto('barra_consequencia');
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
