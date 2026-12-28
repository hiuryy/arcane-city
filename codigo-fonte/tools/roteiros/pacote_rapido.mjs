// Entrega 18: pacote rápido — trabalhos na Praça Grande/canal + entrega noturna,
// calendário da semana, acessibilidade e save (enigma guardado, meu progresso).
export default async({j,B,passos,foto,espera})=>{const{W,Re,Ex,I,C,P,T}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const $=q=>document.querySelector(q);
 await j.entrar();await j.gente;passos(1);
 // trabalhos: destinos novos aparecem nas ofertas ao longo de sorteios
 W.trab.entregador.xp=400;W.trab.motorista.xp=400;Re.hora=10;let viuPG=false,viuVagaPG=false;
 for(let i=0;i<60&&!(viuPG&&viuVagaPG);i++){W.sortear();
  for(const o of W.ofertas.entregador)if(o.paradas.some(l=>l.rua==='Praça Grande'||l.rua==='Canal')||o.origem.rua==='Praça Grande')viuPG=true;
  for(const o of W.ofertas.motorista)if(o.vaga&&o.vaga[3]==='Praça Grande')viuVagaPG=true}
 ok('oferta de entrega alcança Praça Grande/canal',viuPG);
 ok('vaga de motorista na Praça Grande',viuVagaPG);
 // entrega noturna: só à noite, nível 3+
 Re.hora=21;let noturna=null;for(let i=0;i<60&&!noturna;i++){W.sortear();noturna=W.ofertas.entregador.find(o=>o.tipo==='noturna')}
 ok('entrega noturna ofertada à noite',!!noturna,noturna&&noturna.paradas[0].nome);
 Re.hora=10;let noturnaDia=false;for(let i=0;i<30;i++){W.sortear();if(W.ofertas.entregador.some(o=>o.tipo==='noturna'))noturnaDia=true}
 ok('sem entrega noturna de dia',!noturnaDia);
 // calendário: semana começa sexta (dia 0 = sexta)
 const cal=Ex.calendario;Re.dia=0;ok('sexta é estreia',cal.estreia()&&Re.nome()==='sexta');
 Re.dia=1;ok('sábado feira grande',cal.feiraGrande()&&Re.nome()==='sábado');
 Re.dia=2;ok('domingo piquenique',cal.hoje().piquenique&&Re.nome()==='domingo');
 ok('festival em dia par',(()=>{Re.dia=2;return cal.festivalHoje()})());
 ok('sem festival em dia ímpar',(()=>{Re.dia=3;return !cal.festivalHoje()})());
 // piquenique domingo no canal
 Re.dia=2;Re.hora=11.5;P.ir(new B.Vector3(-31.5,.2,140),0);passos(.5);
 const ctx=j.Ex.contexto();ok('contexto do piquenique no canal',ctx&&/piquenique/i.test(ctx.t),ctx?.t);
 const antes=W.dinheiro;ctx?.f();passos(.3);
 // cena de conversa: avançar páginas
 for(let i=0;i<6&&j.O.aberta;i++){document.querySelector('#c-op button')?.click();await espera(60);passos(.2)}
 ok('piquenique pagou',W.dinheiro>antes,antes+'->'+W.dinheiro);
 // festival ímpar avisa
 Re.dia=3;Re.hora=17;P.ir(new B.Vector3(20,.2,152),0);passos(.5);
 const ctx2=j.Ex.contexto();ok('festival ímpar avisa quando volta',ctx2&&/hoje não tem/.test(ctx2.t),ctx2?.t);
 // acessibilidade
 const aj=j.aj;aj.botoes=1.25;aj.opacidade=.6;aj.canhoto=true;aj.texto=1.3;I.acessibilidade();
 ok('botões maiores via CSS',document.documentElement.style.getPropertyValue('--botao')==='1.25');
 ok('modo canhoto liga',document.querySelector('#hud').classList.contains('canhoto'));
 ok('opacidade aplicada',document.documentElement.style.getPropertyValue('--opacidade')==='0.6');
 const {lerAjustes}=await import('../../game/src/interface.js');
 localStorage.setItem('arcane-city.ajustes',JSON.stringify({botoes:1.2,canhoto:true,tremor:false,camAuto:false}));
 const lido=lerAjustes();ok('ajustes de acessibilidade persistem',lido.botoes===1.2&&lido.canhoto&&lido.tremor===false&&lido.camAuto===false);
 localStorage.setItem('arcane-city.ajustes','{}');const padrao=lerAjustes();
 ok('padrão de acessibilidade = comportamento atual',padrao.botoes===1&&padrao.canhoto===false&&padrao.tremor&&padrao.vibracao&&padrao.camAuto);
 aj.botoes=1;aj.opacidade=1;aj.canhoto=false;aj.texto=1;I.acessibilidade();
 // enigma guardado + meu progresso
 ok('enigma tem dados para guardar',typeof T.dadosEnigma==='function'&&'encaixadas' in T.dadosEnigma());
 j.guardar();const salvo=JSON.parse(localStorage.getItem('arcane-city.progresso.a')||localStorage.getItem('arcane-city.progresso.b')||'{}');
 ok('save leva o enigma',!!(salvo.dados&&salvo.dados.enigma),JSON.stringify(salvo.dados?.enigma));
 ok('meu progresso resume',!!j.progressoResumo&&j.progressoResumo().versao!==undefined);
 ok('tela meu progresso preenchida',/Meu progresso/.test(document.querySelector('#meu-progresso').textContent));
 Re.dia=0;Re.hora=10;P.ir(new B.Vector3(20,.2,140),0);C.giro=0;passos(1);await foto('praca_grande_18');
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
