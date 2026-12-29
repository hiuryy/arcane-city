// Entrega 27: regressão dos prints do dono (barra no centro, barco sem barco,
// água prendendo, sem entrada na Praça Grande, portal sem entrada) + QA de
// navegação andando com colisão real (sem teleporte/voo nos trechos a pé).
export default async({j,B,passos,foto,p,espera})=>{await j.entrar();await j.gente;passos(1);
 // barra de consequência: topo central compacta, sem sobrepor objetivo/topo
 {const css=(await import('fs')).readFileSync(new URL('../../game/estilo.css',import.meta.url),'utf8');
  const regra=css.match(/#consequencia\{[^}]+\}/)[0],media=css.match(/@media\(max-width:900px\)\{#consequencia\{[^}]+\}/)[0];
  console.log('barra css',regra.slice(0,90),'|',media.slice(0,80));
  if(/bottom:/.test(regra+media)||!/top:(6|8)px/.test(regra))throw Error('barra de consequencia fora do topo')}
 const{P,C,E,Ex,Re}=j;const V=B.Vector3;Re.hora=9;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const anda=async(alvo,seg=45)=>{let parado=0,ult=P.corpo.position.clone();
  for(let t=0;t<seg;t+=.25){const q=P.corpo.position,dx=alvo[0]-q.x,dz=alvo[1]-q.z;
   if(Math.hypot(dx,dz)<1.3){E.y=0;passos(.3);return true}
   C.giro=Math.atan2(dx,dz);C.quieta=-99;E.y=1;E.correr=true;passos(.25);
   if(P.corpo.position.subtract(ult).length()<.04){parado+=.25;if(parado>=2){E.y=0;console.log('  travou em',p(),'indo',alvo);return false}}else parado=0;
   ult=P.corpo.position.clone()}E.y=0;console.log('  tempo esgotado',p(),'indo',alvo);return false};
 // centro antigo -> praça grande a pé pela travessa, e volta
 P.ir(new V(0,.2,84),0);passos(.5);
 ok('centro->boca da travessa',await anda([20,94]));
 C.vitrine={olho:new V(20,2.6,88),alvo:new V(20,3.4,106)};passos(.3);j.render();await foto('travessa_sul');C.vitrine=null;
 ok('atravessa o tunel',await anda([20,128],30));
 C.vitrine={olho:new V(20,2.6,134),alvo:new V(20,3.4,118)};passos(.3);j.render();await foto('travessa_norte');C.vitrine=null;
 ok('chega ao meio da praca',await anda([20,144],30));
 ok('volta pelo tunel',await anda([20,128],30)&&await anda([20,94],30));
 // ruas principais
 P.ir(new V(0,.2,-56),0);passos(.4);ok('Rua do Arco sul->norte',await anda([0,60],70));
 P.ir(new V(40,.2,-30),0);passos(.4);ok('Rua do Poente sul->norte',await anda([40,62],60));
 // pontes do canal
 P.ir(new V(-28,.2,140),-Math.PI/2);passos(.4);ok('ponte z140 leste->oeste',await anda([-48,140],30));
 ok('ponte z140 volta',await anda([-28,140],30));
 P.ir(new V(-28,.2,164),-Math.PI/2);passos(.4);ok('ponte z164 leste->oeste',await anda([-48,164],30));
 // cair na água e subir
 P.ir(new V(-39,.2,150),0);passos(1.2);
 const ctx=Ex.contexto();ok('contexto subir na margem',ctx?.t==='Subir na margem do canal',ctx?.t);
 ctx?.f();passos(.6);ok('saiu da agua',Math.abs(P.corpo.position.x+39)>5,p());
 // barco: embarcar, passear, desembarcar
 P.ir(new V(-31.5,.2,132),-Math.PI/2);passos(.6);
 const cb=Ex.contexto();ok('contexto barco',cb?.t==='Passear de barco pelo canal',cb?.t);cb?.f();
 passos(6);const barco=Ex.testar.barco();
 ok('barco visivel no passeio',barco.getChildMeshes().every(m=>m.isEnabled()));
 ok('jogador embarcado',Math.abs(P.corpo.position.x+39)<1&&P.corpo.position.z>140,p());
 C.vitrine={olho:new V(-30,4,P.corpo.position.z-9),alvo:new V(-39,1.4,P.corpo.position.z)};passos(.3);j.render();await foto('barco_passeio');C.vitrine=null;
 passos(24);ok('desembarcou no pier',!Ex.testar.passeio()&&Math.hypot(P.corpo.position.x+31.5,P.corpo.position.z-132)<2,p());
 // portal ida e volta
 P.ir(new V(0,.2,-56),Math.PI);passos(.4);ok('anda ate o portal',await anda([0,-63.5],25));
 const cp=j.Bq.contexto();ok('contexto portal',cp?.t==='Ir para a floresta',cp?.t);
 if(cp){cp.f();for(let i=0;i<240&&!j.B2.dentro;i++){await espera(250);passos(.2)}
  for(let i=0;i<40&&j.Bq.ocupado;i++){await espera(300);passos(.2)}ok('entrou no bosque',j.B2.dentro&&P.corpo.position.x>2000,p());await anda([3000,-82.4],20);
  const cv=j.Bq.contexto();ok('contexto voltar',cv?.t==='Voltar para a cidade',cv?.t);
  cv?.f();for(let i=0;i<120&&j.B2.dentro;i++){await espera(250);passos(.2)}
  ok('voltou pra cidade',!j.B2.dentro,p())}
 // interiores da praça: entrar e sair de cada prédio pela porta
 for(const pred of Ex.testar.PREDIOS){P.ir(new V(pred.porta.x,.2,pred.porta.z),0);passos(.6);
  const c=Ex.contexto();const entrou=c?.t?.startsWith('Entrar');c?.f();passos(.6);
  const dentro=Ex.dentroFlag&&Ex.dentroId===pred.id;
  P.ir(new V(pred.ix,.2,-5.6),Math.PI);passos(.5);const cs=Ex.contexto();cs?.f();passos(.6);
  ok('interior '+pred.id,entrou&&dentro&&!Ex.dentroFlag,(c?.t||'sem contexto')+' / '+(cs?.t||'sem sair'))}
 // lojas antigas por dentro: entrar e sair de cada uma
 for(const loja of j.Lj.testar.LOJAS){const {LUGARES}=await import('../../game/src/lugares.js');
  const L=LUGARES[loja.id];P.ir(new V(L.p[0]+L.n[0]*1.6,.2,L.p[1]+L.n[1]*1.6),0);passos(.6);
  const c=j.Lj.contexto();const entrou=c?.t?.startsWith('Entrar');c?.f();passos(.6);
  const dentro=j.Lj.dentroFlag&&j.Lj.dentroId===loja.id;
  P.ir(new V(loja.ix,.2,-4.8),Math.PI);passos(.5);const cs=j.Lj.contexto();cs?.f();passos(.6);
  ok('loja antiga '+loja.id,entrou&&dentro&&!j.Lj.dentroFlag,(c?.t||'sem contexto')+' / '+(cs?.t||'sem sair'))}
 // praça de dia e de noite (foto p/ conferência visual)
 Re.hora=10;P.ir(new V(20,.2,140),0);C.giro=0;passos(1.5);
 C.vitrine={olho:new V(8,3,138),alvo:new V(24,3,160)};passos(.3);j.render();await foto('praca_dia');C.vitrine=null;
 Re.hora=21.5;passos(2);C.vitrine={olho:new V(8,3,138),alvo:new V(24,3,160)};passos(.3);j.render();await foto('praca_noite');C.vitrine=null;
 Re.hora=9;
 if(mal)throw Error(mal+' falhas');console.log('CORRECOES27 OK');
};
