// Consequência e reputação (Entrega 19): o que o mago faz em público gera reação.
// Barra visível no HUD (-100 a 100), magia testemunhada pesa, objetos da rua
// quebram com magia e podem ser reparados, pedidos rotativos do dia, donos da
// Praça Grande que conversam, amizade e presentes. Sem testemunha, sem
// consequência: o segredo continua valendo. Tudo é recuperável.
import * as B from './bab.js';
import {reais} from './trabalhos.js';
import {material} from './materiais.js';
import {PREDIOS} from './expansao.js';

const V=B.Vector3,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const um=l=>l[Math.random()*l.length|0];

// objetos destrutíveis das ruas e da Praça Grande: nome, posição, custo de reparo, cor
const PROPS=[
 ['caixa',6.5,-34,14,[.55,.4,.24]],['barril',-6.5,-24,16,[.45,.3,.18]],['vaso',6.8,16,12,[.6,.3,.2]],
 ['caixa',-6.8,42,14,[.55,.4,.24]],['barril',36,-18,16,[.45,.3,.18]],['vaso',44,8,12,[.6,.3,.2]],
 ['caixa',36,40,14,[.55,.4,.24]],['banco',24,72,26,[.4,.3,.2]],['vaso',12,84,12,[.6,.3,.2]],
 ['barril',-4,64,16,[.45,.3,.18]],['cerca',14,58,20,[.5,.42,.3]],['caixa',44,58,14,[.55,.4,.24]],
 ['caixa',8,138,14,[.55,.4,.24]],['barril',32,138,16,[.45,.3,.18]],['vaso',12,162,12,[.6,.3,.2]],
 ['banco',30,164,26,[.4,.3,.2]],['caixa',-2,146,14,[.55,.4,.24]],['barril',42,150,16,[.45,.3,.18]],
 ['vaso',-24,146,12,[.6,.3,.2]],['cerca',-18,132,20,[.5,.42,.3]],['caixa',24,178,14,[.55,.4,.24]],
 ['lampiao',16,146,34,[.25,.28,.34]],['lampiao',-6,-8,34,[.25,.28,.34]],['lampiao',38,20,34,[.25,.28,.34]],
];
const SEGREDOS={teatro:'Lira conta que a peça nova é sobre um mago que mora na cidade. Ela jura que é ficção.',
 mercado:'Tomás guarda uma lanterna que acende sozinha quando alguém mente perto dela.',
 torre:'Íris diz que as runas cantam mais alto em noite de lua cheia.',
 cha:'Dona Marta conhece o pedido de todo mundo antes de a pessoa sentar.',
 oficina:'Beto já consertou a bicicleta do prefeito três vezes. Sem cobrar. Ele conta isso para todo mundo.',
 livros:'Seu Aldo tem um livro que ninguém consegue abrir. Ele tenta toda manhã.',
 flores:'Flor conversa com as plantas. Segundo ela, as rosas respondem.'};
const DONOS=PREDIOS.map(p=>({id:p.id,nome:p.npc,loja:p.nome,ix:p.ix}));

export function criarConsequencia(scene,k){
 const {P,Ge,O,W,I,som,X,Re,M,A,Ex,dentro}=k;
 const Cq={valor:0,amizade:{},presentes:{buque:0,livro:0},quebrados:{},multa:0,
  pedidos:{dia:-1,lista:[]},servicoGratis:-1,doacaoDia:-1,agradecimento:false,mudou:null,malhas:[]};
 let t=0,ultimoAviso=-99,diaVisto=Re.dia,showVisto=null;
 const eu=()=>P.corpo.position;
 const rotulo=()=>Cq.valor>=60?'Querido do bairro':Cq.valor>=30?'Bem-visto':Cq.valor>=10?'Conhecido por ajudar':
  Cq.valor>-10?'Neutro':Cq.valor>-30?'Visto com desconfiança':Cq.valor>-60?'Malvisto':'Temido na rua';

 // ---------- barra no HUD ----------
 const el=document.querySelector('#consequencia'),marca=el?.querySelector('i'),texto=el?.querySelector('b');
 const pintar=()=>{if(!el)return;marca.style.left=((Cq.valor+100)/2)+'%';
  texto.textContent=rotulo()+' ('+(Cq.valor>0?'+':'')+Cq.valor+')';
  el.classList.toggle('boa',Cq.valor>=10);el.classList.toggle('ma',Cq.valor<=-10)};
 pintar();
 if(el){el.style.pointerEvents='auto';el.style.cursor='pointer';
  el.title='Toque para saber como recuperar a reputação';
  el.addEventListener('click',()=>{I.dica(Cq.valor<=-30?
   `Reputação ${Cq.valor}: pague a multa de ${reais(Cq.multaValor())} na Praça do Relógio para limpar a ficha, doe à fonte da Praça Grande, repare estragos e cumpra pedidos do dia`:
   Cq.valor<0?'Reputação negativa: ajude moradores, cumpra pedidos do dia, doe à fonte da Praça Grande e repare estragos para subir a barra':
   'Reputação boa: preços melhores e serviço por conta da casa. Magia e estrago em público derrubam a barra',9)})}

 const testemunhas=(q,raio=17)=>{if(dentro())return[];
  const l=(Ge.todos||[]).filter(r=>r.estado!=='dentro'&&r.estado!=='porta'&&
   Math.hypot(r.m.p.x-q.x,r.m.p.z-q.z)<raio&&Math.abs(r.m.p.y-q.y)<6);
  return l};
 const multidaoPerto=q=>Math.hypot(q.x-20,q.z-152)<30?(Ex.testar?.multidao?.()||0):0;

 // registrar uma ação com consequência. Sem testemunha e sem forçar: nada acontece.
 Cq.registrar=(delta,motivo,q=eu(),op={})=>{
  const test=op.testemunhas??testemunhas(q,op.raio);
  const gente=test.length+multidaoPerto(q);
  if(!op.forcado&&gente===0)return 0;
  const antes=Cq.valor;Cq.valor=lim(Math.round(Cq.valor+delta),-100,100);pintar();
  if(Cq.valor!==antes&&t-ultimoAviso>1.2){ultimoAviso=t;
   I.dica(`${delta>0?'▲':'▼'} Reputação ${delta>0?'+':''}${delta}: ${motivo}`+
    (gente?` (${gente} ${gente===1?'testemunha':'testemunhas'})`:''),5)}
  // reação visível: quem viu comenta, aplaude ou foge
  const perto=test.slice(0,4);
  perto.forEach((r,i)=>{
   if(delta<=-5){r.susto=2.6;if(r.de)r.de.set(q.x,q.y+.4,q.z)}
   else if(delta>0)Ge.gesto?.(r,'Aceno',.4);
   if(i===0&&Ge.balao)Ge.balao(r,um(delta>0?
    ['Isso aí! Obrigado!','Viu? Ele ajuda a gente.','Bonito de ver!']:
    delta<=-8?['Socorro! Ele destruiu tudo!','Chama a guarda!','Corre, gente!']:
    ['Ei! Cuidado com isso!','Isso não se faz na rua…','Alguém viu isso?']))});
  Cq.mudou?.();return Cq.valor-antes};

 // magia em público: chamada a partir de Ge.magia (que já faz a reação de espanto)
 let ultimaMagia=-99;
 Cq.magiaPublica=(tipo,q,viram)=>{
  if(t-ultimaMagia<6)return; // não punir cada quadro do mesmo feitiço
  const gente=(viram?.length||0)+multidaoPerto(q);
  if(!gente)return;ultimaMagia=t;
  if(tipo==='fogo')Cq.registrar(-4,'fogo solto perto de gente',q,{testemunhas:testemunhas(q)});
  else if(tipo==='raio')Cq.registrar(-6,'um raio no meio da rua',q,{testemunhas:testemunhas(q)});
  else if(Cq.valor>=30)Cq.registrar(2,'magia que o bairro já aplaude',q,{testemunhas:testemunhas(q)});
  else Cq.registrar(-2,'magia usada em público',q,{testemunhas:testemunhas(q)})};

 // ---------- objetos destrutíveis ----------
 const mt=new B.PBRMaterial('consequencia',scene);mt.metallic=0;mt.roughness=.9;mt.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);
  for(let i=0;i<n;i++)a.set([c[0]*.55,c[1]*.55,c[2]*.55,1],i*4);m.setVerticesData('color',a);return m};
 const props=PROPS.map(([nome,x,z,reparo,cor],i)=>{
  const partes=[];
  const caixa=(w,h,d,dx,dy,dz,c)=>{const m=B.CreateBox('cq',{width:w,height:h,depth:d},scene);
   m.position.set(dx,dy,dz);m.bakeCurrentTransformIntoVertices();partes.push(pinta(m,c))};
  const cil=(r,h,dx,dy,dz,c)=>{const m=B.CreateCylinder('cq',{height:h,diameter:r*2,tessellation:10},scene);
   m.position.set(dx,dy,dz);m.bakeCurrentTransformIntoVertices();partes.push(pinta(m,c))};
  if(nome==='barril'){cil(.34,.85,0,.43,0,cor);cil(.37,.1,0,.7,0,[.3,.3,.34]);cil(.37,.1,0,.16,0,[.3,.3,.34])}
  else if(nome==='vaso'){cil(.3,.55,0,.28,0,cor);const e=B.CreateSphere('cq',{diameter:.75,segments:8},scene);
   e.position.set(0,.8,0);e.bakeCurrentTransformIntoVertices();partes.push(pinta(e,[.25,.5,.25]))}
  else if(nome==='banco'){caixa(1.9,.12,.55,0,.48,0,cor);caixa(1.9,.5,.1,0,.82,-.26,cor);
   caixa(.12,.48,.5,-.8,.24,0,[.3,.3,.34]);caixa(.12,.48,.5,.8,.24,0,[.3,.3,.34])}
  else if(nome==='cerca'){for(let s=-2;s<=2;s++)caixa(.12,1,.08,s*.45,.5,0,cor);caixa(2.2,.1,.06,0,.78,0,cor);caixa(2.2,.1,.06,0,.35,0,cor)}
  else if(nome==='lampiao'){cil(.07,3.1,0,1.55,0,cor);
   const e=B.CreateSphere('cq',{diameter:.42,segments:8},scene);e.position.set(0,3.25,0);
   e.bakeCurrentTransformIntoVertices();partes.push(pinta(e,[1,.78,.42]))}
  else{caixa(.8,.8,.8,0,.4,0,cor);caixa(.86,.1,.86,0,.82,0,[cor[0]*.7,cor[1]*.7,cor[2]*.7])}
  const m=B.Mesh.MergeMeshes(partes,true,true);m.name='destrutivel_'+nome+'_'+i;m.material=material('r_madeira')||mt;
  m.isPickable=false;m.receiveShadows=true;m.position.set(x,0,z);m.setEnabled(false);
  Cq.malhas.push(m);
  return{id:i,nome,x,z,reparo,malha:m,quebrado:false}});
 // destroços: pool pequeno reaproveitado
 const destrocos=[];
 for(let i=0;i<36;i++){const m=B.CreateBox('destroco',{width:.16,height:.1,depth:.16},scene);
  m.material=mt;m.isPickable=false;pinta(m,[.45,.36,.26]);m.setEnabled(false);
  destrocos.push({m,v:new V(),t:0});Cq.malhas.push(m)}
 const espalhar=(p,cor)=>{let n=0;for(const d of destrocos){if(d.t>0)continue;
  d.t=2.2+Math.random();d.m.setEnabled(true);d.m.position.set(p.x,.5,p.z);
  d.v.set((Math.random()-.5)*5,2.5+Math.random()*2.5,(Math.random()-.5)*5);
  if(++n>=10)break}};

 Cq.quebrarPerto=(q,raio,causa)=>{
  if(dentro())return 0;let n=0;
  for(const p of props){if(p.quebrado)continue;
   if(Math.hypot(p.x-q.x,p.z-q.z)>raio)continue;
   p.quebrado=true;p.malha.setEnabled(false);Cq.quebrados[p.id]=Re.dia;n++;
   espalhar(new V(p.x,0,p.z));X.explodir(new V(p.x,.7,p.z),70,new B.Color3(.8,.65,.45),1.1);
   som.tocar?.('impacto',.5,.8);
   const test=testemunhas(new V(p.x,0,p.z));
   Cq.registrar(-9,`destruiu ${p.nome==='lampiao'?'um lampião':'um '+p.nome} na rua`,
    new V(p.x,0,p.z),{testemunhas:test});
   if(!test.length&&!multidaoPerto(new V(p.x,0,p.z)))
    I.dica('Ninguém viu. Mas o estrago ficou — dá para reparar depois',5);
   if(Cq.valor<=-35&&test.length&&!Cq.multa)abordarGuarda(p);
  }
  if(n)Cq.mudou?.();return n};
 // multa que limpa a ficha: proporcional à gravidade, pagável com o que o jogo paga
 Cq.multaValor=()=>Cq.multa||(Cq.valor<=-30?60+2*(-Cq.valor-20):0);
 Cq.pagarMulta=()=>{const v=Cq.multaValor();if(!v)return false;
  if(W.dinheiro<v){I.dica(`Faltam ${reais(v-W.dinheiro)} para a multa de ${reais(v)}. Trabalhos e pedidos do dia pagam bem`,6);return false}
  W.dinheiro-=v;I.saldo(W.dinheiro);Cq.multa=0;
  const antes=Cq.valor;Cq.valor=Math.max(Cq.valor,-20);pintar();
  I.dica(`Multa de ${reais(v)} paga: ficha limpa, reputação de ${antes} para ${Cq.valor}. Recibo guardado na maleta`,7);
  som.brilho([784,988,1318],.05);navigator.vibrate?.([20,40,30]);Cq.mudou?.();return true};
 Cq.doar=()=>{const v=30;
  if(Cq.doacaoDia===Re.dia){I.dica('Você já doou hoje. Amanhã a fonte aceita de novo',4);return false}
  if(W.dinheiro<v){I.dica(`Faltam ${reais(v-W.dinheiro)} para a doação de ${reais(v)}`,4);return false}
  W.dinheiro-=v;I.saldo(W.dinheiro);Cq.doacaoDia=Re.dia;
  Cq.registrar(4,'doou para a manutenção da Praça Grande',eu(),{forcado:true});
  I.dica('Doação feita: a praça agradece e o bairro comenta',6);Cq.mudou?.();return true};
 const abordarGuarda=p=>{Cq.multa=Cq.multaValor()||60;
  O.cena({quem:'Guarda do bairro',oficio:'fiscalização',paginas:[
   'Parado aí. A rua inteira viu o estrago, e não foi a primeira vez.',
   `A multa é de ${reais(Cq.multa)}, proporcional ao estrago e à sua fama. Pagando, a ficha limpa e o bairro esquece um pouco.`],
   opcoes:[['Pagar a multa de '+reais(Cq.multa),'pagar'],['Não tenho agora','depois']],
   fim:x=>{if(x==='pagar'){if(!Cq.pagarMulta())I.dica('Sem dinheiro para a multa agora: ela fica pendente e pode ser paga na Praça do Relógio',7)}
    else I.dica('A multa ficou pendente. Preços piores até pagar — a guarda aceita depois, na Praça do Relógio',7);
    Cq.mudou?.()}})};

 // ---------- pedidos rotativos do dia + donos que conversam ----------
 const ALVOS=[...DONOS.map(d=>{const p=PREDIOS.find(x=>x.id===d.id);
   return{nome:d.loja,x:p.porta.x,z:p.porta.z,quem:d.id,quemNome:d.nome}}),
  {nome:'fonte da Praça do Relógio',x:20,z:84,quem:'valdemar',quemNome:'Valdemar'},
  {nome:'portal do bosque',x:0,z:-64,quem:'tome',quemNome:'Tomé'},
  {nome:'píer do canal',x:-31.5,z:132,quem:'flores',quemNome:'Flor'}];
 const gerarPedidos=()=>{if(Cq.pedidos.dia===Re.dia)return;
  let s=(Re.dia+1)*7919;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};
  const itens=['uma encomenda','um recado selado','uma caixa leve','um pacote de sementes','um livro emprestado'];
  Cq.pedidos={dia:Re.dia,lista:[0,1,2].map(i=>{const a=ALVOS[Math.floor(rnd()*ALVOS.length)];
   return{id:Re.dia+'_'+i,quem:a.quem,quemNome:a.quemNome,item:itens[Math.floor(rnd()*itens.length)],
    alvo:a,paga:18+Math.floor(rnd()*20),feito:false,aceito:false}})}};
 gerarPedidos();

 const amizade=id=>Cq.amizade[id]||0;
 const darPresente=(id,nome,tipo)=>{
  if(tipo==='buque'){if(!Cq.presentes.buque)return false;Cq.presentes.buque--}
  else if(tipo==='livro'){if(!Cq.presentes.livro)return false;Cq.presentes.livro--}
  else if(tipo==='dourado'){if(!(A.pocoes?.dourado>0))return false;A.pocoes.dourado--}
  const hoje=Re.dia;if(Cq.amizade[id+'_dia']===hoje){I.dica(nome+' já ganhou presente hoje',4);return true}
  Cq.amizade[id+'_dia']=hoje;Cq.amizade[id]=lim(amizade(id)+1,0,5);
  Cq.registrar(3,'presenteou '+nome,eu(),{forcado:true});
  const seg=amizade(id)>=3&&SEGREDOS[id]?' '+SEGREDOS[id]:'';
  I.dica(`${nome} adorou o presente. Amizade ${amizade(id)} de 5.${seg}`,7);
  Cq.mudou?.();return true};
 const temPresente=()=>Cq.presentes.buque>0?'buque':Cq.presentes.livro>0?'livro':
  (A.pocoes?.dourado>0?'dourado':null);

 // preços conforme reputação (integra com o desconto dos pedidos)
 {const desc0=O.desconto;A.desconto=()=>desc0()+(Cq.valor>=50?5:Cq.valor<=-60?-25:Cq.valor<=-30||Cq.multa?-15:0)}

 Cq.contexto=()=>{
  if(dentro()&&!Ex.dentroFlag)return null;const p=eu();
  // dentro de um prédio da Praça Grande: dono conversa, presente, serviço grátis, recusa
  if(Ex.dentroFlag&&Ex.dentroId!=='sala_oculta'){
   const dono=DONOS.find(d=>d.id===Ex.dentroId);
   if(dono&&Math.hypot(p.x-(dono.ix+3.4),p.z-4.9)<3.2){
    const ped=Cq.pedidos.lista.find(x=>x.aceito&&!x.feito&&x.quem===dono.id);
    // reputação baixa fecha a conversa, mas nunca a compra: a ação da loja
    // (Ex.contexto) continua valendo, com o preço da fama aplicado
    if(Cq.valor>=40&&Cq.servicoGratis!==Re.dia)return{t:'Serviço por conta da casa ('+dono.nome+')',f:()=>{
     Cq.servicoGratis=Re.dia;const nome=A.ganhar('cha');
     I.dica(nome?dono.nome+' fez questão: '+nome+' por conta da casa, pela sua reputação':'Obrigado pela visita, '+ (O.nome||'amigo')+'!',6);
     Cq.mudou?.()}};
    const tp=temPresente();
    if(tp)return{t:'Dar presente para '+dono.nome,f:()=>darPresente(dono.id,dono.nome,tp)};
    if(dono.id==='flores')return{t:'Comprar buquê para presente, R$ 9',f:()=>{
     if(W.dinheiro<9){I.dica('Falta dinheiro',3);return}
     W.dinheiro-=9;I.saldo(W.dinheiro);Cq.presentes.buque++;
     I.dica('Buquê guardado para presentear alguém',4);Cq.mudou?.()}};
    if(dono.id==='livros')return{t:'Comprar livro para presente, R$ 12',f:()=>{
     if(W.dinheiro<12){I.dica('Falta dinheiro',3);return}
     W.dinheiro-=12;I.saldo(W.dinheiro);Cq.presentes.livro++;
     I.dica('Livro guardado para presentear alguém',4);Cq.mudou?.()}};
    return{t:'Conversar com '+dono.nome,f:()=>{
     const chama=Cq.valor>=30&&O.nome?O.nome+', ':'';
     O.cena({quem:dono.nome,oficio:dono.loja,paginas:[
      chama+um(['Que bom ver você por aqui.','O bairro anda comentando de você.','Volte sempre, a casa é sua.']),
      Cq.valor<=-10?'Confesso que ando preocupado com os estragos na rua…':
      amizade(dono.id)>=3&&SEGREDOS[dono.id]?SEGREDOS[dono.id]:
      'Se precisar de algo, os pedidos do dia ficam na maleta.'],
      fim:()=>{}})}}}
   return null}
  if(dentro())return null;
  // reparo de objeto quebrado / multa pendente
  for(const pr of props)if(pr.quebrado&&Math.hypot(p.x-pr.x,p.z-pr.z)<2.4&&p.y<3)
   return{t:`Reparar o estrago (${pr.nome}), ${reais(pr.reparo)}`,f:()=>{
    if(W.dinheiro<pr.reparo){I.dica('Falta dinheiro para o reparo',3);return}
    W.dinheiro-=pr.reparo;I.saldo(W.dinheiro);pr.quebrado=false;delete Cq.quebrados[pr.id];
    Cq.registrar(8,'reparou o que quebrou',eu(),{forcado:true});
    I.dica('Reparado. A rua agradece',5);Cq.mudou?.()}};
  if(Cq.multaValor()&&Math.hypot(p.x-20,p.z-84)<6&&p.y<3)
   return{t:'Pagar a multa e limpar a ficha, '+reais(Cq.multaValor()),f:()=>Cq.pagarMulta()};
  if(Math.hypot(p.x-20,p.z-147.4)<3.4&&p.y<3&&Cq.doacaoDia!==Re.dia)
   return{t:'Doar R$ 30 para a Praça Grande (reputação +4)',f:()=>Cq.doar()};
  // pedido rotativo: entregar no alvo
  gerarPedidos();
  for(const ped of Cq.pedidos.lista)if(ped.aceito&&!ped.feito&&
   Math.hypot(p.x-ped.alvo.x,p.z-ped.alvo.z)<2.6&&p.y<3)
   return{t:'Entregar '+ped.item+' ('+ped.quemNome+')',f:()=>{
    ped.feito=true;W.dinheiro+=ped.paga;I.saldo(W.dinheiro,ped.paga);
    Cq.amizade[ped.quem]=lim(amizade(ped.quem)+1,0,5);
    Cq.registrar(4,'cumpriu um pedido do dia',eu(),{forcado:true});
    I.dica(`Pedido do dia cumprido: ${reais(ped.paga)}`,6);som.brilho([659,880,1174],.05);
    Cq.mudou?.()}};
  // morador perto: presente ou recusa por reputação
  const r=Ge.perto?.();
  if(r){
   if(Cq.valor<=-50&&O.ativo?.id!==r.id)return{t:r.nome+' evita você',f:()=>
    I.dica('Sua reputação assusta o bairro. Repare estragos, pague a multa e ajude nos pedidos do dia',7)};
   const tp=temPresente();
   if(tp&&Cq.amizade[r.id+'_dia']!==Re.dia)
    return{t:'Dar presente para '+r.nome,f:()=>darPresente(r.id,r.nome,tp)}};
  // barraca extra da feira para quem é bem-visto
  if(Cq.valor>=30&&Re.hora>=12&&Re.hora<14.5&&Math.hypot(p.x-26,p.z-139)<2.2)
   return{t:'Barraca extra da feira (bem-vistos)',f:()=>{
    const preco=A.val(10);if(W.dinheiro<preco){I.dica('Falta dinheiro',3);return}
    W.dinheiro-=preco;I.saldo(W.dinheiro);const nome=A.ganhar('biscoito');
    I.dica(nome?nome+' na mochila, da barraca extra':'Mochila cheia; devolveram o dinheiro',4);
    if(!nome){W.dinheiro+=preco;I.saldo(W.dinheiro)}Cq.mudou?.()}};
  return null};

 // seção na maleta: reputação, pedidos do dia, amizades
 Cq.secao=fechar=>{gerarPedidos();const s=document.createElement('section');
  const h=document.createElement('h3');h.textContent='Reputação: '+rotulo()+' ('+Cq.valor+')';s.append(h);
  const nota=document.createElement('small');
  nota.textContent=Cq.multaValor()?`Multa de ${reais(Cq.multaValor())} para limpar a ficha (paga aqui ou na Praça do Relógio). Preços piores até pagar.`:
   Cq.valor>=50?'Preços melhores e serviço por conta da casa uma vez por dia.':
   Cq.valor<0?'Para recuperar: pedidos do dia (+4), reparar estragos (+8), presentes (+3), doação diária à fonte da Praça Grande (+4 por R$ 30) e patrocinar o Festival (+10).':
   'Magia e estrago em público pesam. Ajudar, presentear e reparar sobem a barra.';
  s.append(nota);
  const botoes=document.createElement('div');botoes.className='f-pe';
  if(Cq.multaValor()){const bt=document.createElement('button');bt.type='button';
   bt.textContent='Pagar multa de '+reais(Cq.multaValor());
   bt.addEventListener('click',()=>{if(Cq.pagarMulta())fechar()});botoes.append(bt)}
  {const bt=document.createElement('button');bt.type='button';
   bt.textContent=Cq.doacaoDia===Re.dia?'Doação de hoje já feita':'Doar R$ 30 à Praça Grande (+4)';
   bt.disabled=Cq.doacaoDia===Re.dia;
   bt.addEventListener('click',()=>{if(Cq.doar())fechar()});botoes.append(bt)}
  s.append(botoes);
  for(const ped of Cq.pedidos.lista){const c=document.createElement('article');c.className='ficha';
   const topo=document.createElement('div');topo.className='f-topo';
   topo.innerHTML='';const b=document.createElement('b');
   b.textContent=ped.feito?'✓ ':'Pedido do dia: '+ped.item;
   const st=document.createElement('strong');st.textContent=reais(ped.paga);
   topo.append(b,st);const tx=document.createElement('p');
   tx.textContent=`${ped.quemNome} pede: levar ${ped.item} até ${ped.alvo.nome}.`;
   c.append(topo,tx);
   if(!ped.feito&&!ped.aceito){const bt=document.createElement('button');bt.type='button';
    bt.textContent='Aceitar';bt.addEventListener('click',()=>{ped.aceito=true;Cq.mudou?.();fechar();
     I.dica('Pedido aceito: leve '+ped.item+' até '+ped.alvo.nome,6)});c.append(bt)}
   else if(ped.aceito&&!ped.feito){const sm=document.createElement('small');
    sm.textContent='Em andamento: leve até '+ped.alvo.nome;c.append(sm)}
   s.append(c)}
  const amigos=Object.keys(Cq.amizade).filter(x=>!x.endsWith('_dia')&&Cq.amizade[x]>0);
  if(amigos.length){const sm=document.createElement('small');
   sm.textContent='Amizades: '+amigos.map(id=>{
    const nome=DONOS.find(d=>d.id===id)?.nome||Ge.por?.[id]?.nome||id;
    return nome+' '+'♥'.repeat(Cq.amizade[id])}).join(' · ');s.append(sm)}
  return s};

 Cq.passo=dt=>{t+=dt;const p=eu();
  for(const pr of props){const ve=!pr.quebrado&&!dentro()&&
    Math.hypot(p.x-pr.x,p.z-pr.z)<70&&p.y<60;
   if(pr.malha.isEnabled()!==ve)pr.malha.setEnabled(ve)}
  for(const d of destrocos){if(d.t<=0)continue;d.t-=dt;
   d.v.y-=9.8*dt;d.m.position.addInPlaceFromFloats(d.v.x*dt,d.v.y*dt,d.v.z*dt);
   if(d.m.position.y<.06){d.m.position.y=.06;d.v.setAll(0)}
   d.m.rotation.x+=dt*4;if(d.t<=0)d.m.setEnabled(false)}
  if(Re.dia!==diaVisto){diaVisto=Re.dia;gerarPedidos();
   // decaimento sensato: a barra anda 2 por dia em direção ao zero
   if(Cq.valor)Cq.valor+=Cq.valor>0?-2:2,pintar();
   // reparo da prefeitura no dia seguinte
   for(const pr of props)if(pr.quebrado&&Cq.quebrados[pr.id]<Re.dia){
    pr.quebrado=false;delete Cq.quebrados[pr.id]}}
  // público maior e bônus do show para quem é bem-visto
  if(Ex.eventoFeito?.show===Re.dia&&showVisto!==Re.dia){showVisto=Re.dia;
   if(Cq.valor>=30){W.dinheiro+=15;I.saldo(W.dinheiro,15);
    I.dica('O público era maior por sua causa: +R$ 15 do show',6)}}
  // evento de agradecimento ao fechar os 14 pedidos
  if(!Cq.agradecimento&&O.feitos?.size>=14){Cq.agradecimento=true;
   Cq.registrar(15,'ajudou o bairro inteiro',p,{forcado:true});
   setTimeout(()=>O.cena({quem:'O bairro inteiro',oficio:'agradecimento',paginas:[
    'Quatorze pedidos, quatorze vizinhos ajudados. A praça se juntou para agradecer.',
    'Daqui para frente, esta cidade é sua também.'],fim:()=>{}}),1500)}};

 Cq.dados=()=>({valor:Cq.valor,amizade:Cq.amizade,presentes:Cq.presentes,
  quebrados:Cq.quebrados,multa:Cq.multa,pedidos:Cq.pedidos,
  servicoGratis:Cq.servicoGratis,doacaoDia:Cq.doacaoDia,agradecimento:Cq.agradecimento});
 Cq.restaurar=d=>{if(!d)return;Cq.valor=lim(+d.valor||0,-100,100);
  Cq.amizade=d.amizade||{};Cq.presentes={buque:0,livro:0,...d.presentes};
  Cq.quebrados=d.quebrados||{};Cq.multa=+d.multa||0;
  if(d.pedidos?.dia===Re.dia)Cq.pedidos=d.pedidos;else gerarPedidos();
  Cq.servicoGratis=d.servicoGratis??-1;Cq.doacaoDia=d.doacaoDia??-1;Cq.agradecimento=!!d.agradecimento;
  for(const pr of props)if(Cq.quebrados[pr.id]!=null)pr.quebrado=true;
  pintar()};
 Cq.testar={props,rotulo,testemunhas,gerarPedidos,DONOS,pintar};
 pintar();return Cq}
