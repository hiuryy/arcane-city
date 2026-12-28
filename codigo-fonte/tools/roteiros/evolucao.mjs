// Entrega 21: evolução por uso, escudo, terceiros usos e vigília.
export default async({j,B,passos,foto})=>{const{Ev,W,P,C,Re,K}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();passos(2);
 Ev.usos.chamas=14;Ev.testar.usar('chamas');
 ok('nível 2 com 15 usos',Ev.nivel('chamas')===2);
 Ev.usos.chamas=39;Ev.testar.usar('chamas');
 ok('nível 3 com 40 usos',Ev.nivel('chamas')===3);
 // escudo absorve
 W.dinheiro=500;const secao=Ev.secao(()=>{});document.body.append(secao);
 const bt=[...secao.querySelectorAll('button')].pop();bt.click();passos(.3);
 ok('escudo aprendido',Ev.escudo&&W.dinheiro===300,W.dinheiro);
 K.ativo=true;K.fase='luta';K.vida=100;K.max=100;
 const r=K.ferir(10,P.corpo.position.add(new B.Vector3(2,0,0)),false);
 ok('escudo absorveu o golpe',r==='aparou'&&K.vida===100&&Ev.energia<100,r+' energia '+Math.round(Ev.energia));
 K.ativo=false;K.fase='fora';
 // luz das chamas à noite
 Re.hora=22;passos(.5);
 ok('luz das chamas acesa à noite',Ev.malhas.some(m=>m.name==='luz-chamas'&&m.isEnabled()));
 // vigília na Praça Grande
 P.ir(new B.Vector3(20,.2,152),0);passos(.5);
 const ctx=Ev.contexto();ok('contexto da vigília',ctx&&/vigília/.test(ctx.t),ctx?.t);
 ctx?.f();passos(.3);ok('vigília começou',!!Ev.vigilia);
 Ev.vigilia.t=.05;const d0=W.dinheiro;passos(.3);
 ok('vigília pagou prêmio',!Ev.vigilia&&W.dinheiro>d0,W.dinheiro-d0);
 j.guardar();const salvo=JSON.parse(localStorage.getItem('arcane-city.progresso.a')||localStorage.getItem('arcane-city.progresso.b')||'{}');
 ok('save leva evolução',!!salvo.dados?.evolucao?.escudo);
 C.giro=0;passos(1);await foto('vigilia_noite');
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
