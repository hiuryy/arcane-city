// Escudo, evolução das magias e vigília da noite (Entrega 21).
// Cada magia sobe de nível com o uso (15 e 40 usos). No nível 3 ganha um
// terceiro uso: Chamas iluminam à noite, Raio carrega carro, Passo Curto
// atravessa a grade do canal e Telecinese arremessa com onda de choque.
// O Escudo absorve dano até a energia acabar. A vigília defende os postes
// da Praça Grande das mariposas, uma vez por semana, com prêmio.
import * as B from './bab.js';
import {reais} from './trabalhos.js';
import {MOD} from './itens.js';

const V=B.Vector3,NOMES={chamas:'Chamas',raio:'Raio',tele:'Telecinese',passo:'Passo Curto'};
export function criarEvolucao(scene,k){
 const {P,W,I,som,Re,Cq,Ex,K,U,H,Y,T,Mg,M,D,X,dentro}=k;
 const Ev={usos:{chamas:0,raio:0,tele:0,passo:0},escudo:false,energia:100,
  vigiliaSemana:-1,vigilia:null,mudou:null,malhas:[]};
 let t=0,escudoVis=0,carroTimer=0;
 Ev.nivel=m=>1+(Ev.usos[m]>=15?1:0)+(Ev.usos[m]>=40?1:0);
 const usar=m=>{const antes=Ev.nivel(m);Ev.usos[m]++;
  if(Ev.nivel(m)>antes){I.dica(`${NOMES[m]} subiu para o nível ${Ev.nivel(m)}!`+
   (Ev.nivel(m)===3?' Terceiro uso desbloqueado — veja na maleta':''),7);
   som.brilho([523,659,784,1046],.05);Ev.mudou?.()}};
 const embrulhar=(obj,fn,magia)=>{const f=obj[fn];obj[fn]=(...a)=>{const r=f(...a);
  if(r!==false)usar(magia);return r}};
 embrulhar(H,'lancar','chamas');embrulhar(Y,'lancar','raio');
 embrulhar(Mg,'saltar','passo');embrulhar(T,'pegar','tele');
 // telecinese nível 3: arremesso com onda de choque
 {const f=T.arremessar;T.arremessar=()=>{const r=f();
  if(r&&Ev.nivel('tele')>=3){const q=P.corpo.position.add(
    new V(Math.sin(P.giro)*5,1,Math.cos(P.giro)*5));
   X.explodir(q,90,new B.Color4(.6,.8,1,1),1.6);som.tocar?.('impacto',.4,.7);
   for(const e of Ex.testar.criaturas||[])if(e.vivo()&&e.p.subtract(q).length()<5)
    e.ferir(18,{forte:true})}return r}}
 // escudo: absorve dano de luta e duelo
 const bolha=B.CreateSphere('escudo',{diameter:2.3,segments:18},scene);
 const mt=new B.PBRMaterial('escudo',scene);mt.metallic=0;mt.roughness=.2;
 mt.emissiveColor=new B.Color3(.25,.55,.9);mt.alpha=.28;mt.metadata={};
 bolha.material=mt;bolha.isPickable=false;bolha.setEnabled(false);Ev.malhas.push(bolha);
 const proteger=(obj)=>{if(!obj?.ferir)return;const f=obj.ferir;
  obj.ferir=(d,de,forte)=>{if(Ev.escudo&&Ev.energia>0&&d>0){
   const absorve=Math.min(Ev.energia,d*2.2);Ev.energia-=absorve;escudoVis=1.2;
   X.explodir(P.corpo.position.add(new V(0,1.1,0)),40,new B.Color4(.4,.7,1,1),1);
   som.tocar?.('toque',.3,1.6);
   const resto=d-absorve/2.2;
   if(resto<=.5){I.dica('O Escudo absorveu o golpe ('+Math.round(Ev.energia)+' de energia)',3);
    return'aparou'}
   return f(resto,de,forte)}return f(d,de,forte)}};
 proteger(K);proteger(U);
 // chamas nível 3: luz que acompanha à noite
 const luz=B.CreateSphere('luz-chamas',{diameter:.34,segments:10},scene);
 const mtLuz=new B.PBRMaterial('luz-chamas',scene);mtLuz.emissiveColor=new B.Color3(1,.62,.25);
 mtLuz.metadata={};luz.material=mtLuz;luz.isPickable=false;luz.setEnabled(false);
 Ev.malhas.push(luz);
 const ponto=new B.PointLight('luz-chamas-ponto',new V(0,3,0),scene);
 ponto.intensity=0;ponto.range=11;ponto.diffuse=new B.Color3(1,.66,.32);

 Ev.contexto=()=>{if(dentro())return null;const p=P.corpo.position;
  // vigília da noite na Praça Grande
  const semana=Math.floor(Re.dia/7);
  if(Re.noite()&&Math.hypot(p.x-20,p.z-152)<24&&!Ev.vigilia&&Ev.vigiliaSemana!==semana)
   return{t:'Começar a vigília dos postes (1x por semana)',f:()=>{
    Ev.vigiliaSemana=semana;
    Ev.vigilia={t:60,vencidas0:Ex.criaturasVencidas||0,postes:8};
    for(const e of Ex.testar.criaturas||[])e.acordar?.();
    I.dica('Vigília: proteja os postes por 60 segundos. As mariposas vêm em ondas!',8);
    Ev.mudou?.()}};
  // raio nível 3 carrega carro
  if(Ev.nivel('raio')>=3)for(const c of M.carros||[]){
   if(Math.hypot(p.x-c.p.x,p.z-c.p.z)<3&&p.y<3&&!c.carregado)
    return{t:'Carregar este carro com um raio',f:()=>{
     c.carregado=true;X.explodir(c.p.add(new V(0,1,0)),110,new B.Color4(.7,.85,1,1),1.8);
     som.tocar?.('impacto',.5,1.4);
     I.dica('Carro carregado: motor 35% mais forte por 2 minutos ao dirigir',7);
     Ev.mudou?.()}}}
  // passo nível 3 atravessa a grade do canal
  if(Ev.nivel('passo')>=3&&Math.abs(p.x+27)<2.4&&Math.abs(p.z-140)<7)
   return{t:'Passo Curto através da grade do canal',f:()=>{
    const destino=p.x<-27?-24.5:-29.5;
    X.explodir(p.add(new V(0,1,0)),60,new B.Color4(.7,.6,1,1),1.2);
    P.ir(new V(destino,.2,p.z),P.giro);
    X.explodir(new V(destino,1.2,p.z),60,new B.Color4(.7,.6,1,1),1.2);
    I.dica('Você atravessou a grade sem tocar nela',4)}};
  return null};

 Ev.secao=fechar=>{const s=document.createElement('section');
  const h=document.createElement('h3');h.textContent='Magias e evolução';s.append(h);
  const usos3={chamas:'ilumina o caminho à noite',raio:'carrega carros (perto de um carro)',
   tele:'arremesso com onda de choque',passo:'atravessa a grade do canal'};
  for(const m in NOMES){const c=document.createElement('article');c.className='ficha';
   const topo=document.createElement('div');topo.className='f-topo';
   const b=document.createElement('b');b.textContent=NOMES[m]+' · nível '+Ev.nivel(m);
   const st=document.createElement('strong');st.textContent=Ev.usos[m]+' usos';
   topo.append(b,st);const tx=document.createElement('p');
   tx.textContent=Ev.nivel(m)>=3?'Nível máximo: '+usos3[m]+'.':
    `Faltam ${(Ev.nivel(m)===1?15:40)-Ev.usos[m]} usos para o nível ${Ev.nivel(m)+1}`+
    (Ev.nivel(m)===2?` (terceiro uso: ${usos3[m]})`:'')+'.';
   c.append(topo,tx);s.append(c)}
  const c=document.createElement('article');c.className='ficha';
  const topo=document.createElement('div');topo.className='f-topo';
  const b=document.createElement('b');b.textContent=(Ev.escudo?'✓ ':'')+'Escudo arcano';
  const st=document.createElement('strong');st.textContent=Ev.escudo?
   Math.round(Ev.energia)+' de energia':reais(200);
  topo.append(b,st);const tx=document.createElement('p');
  tx.textContent='Bolha que absorve golpes sozinha até a energia acabar; recarrega fora de luta.';
  c.append(topo,tx);
  if(!Ev.escudo){const bt=document.createElement('button');bt.type='button';
   bt.textContent='Aprender o Escudo';bt.disabled=W.dinheiro<200;
   bt.addEventListener('click',()=>{if(W.dinheiro<200)return;
    W.dinheiro-=200;I.saldo(W.dinheiro);Ev.escudo=true;Ev.energia=100;
    I.dica('Escudo aprendido! Ele absorve golpes enquanto tiver energia',7);
    Ev.mudou?.();fechar()});c.append(bt)}
  s.append(c);return s};

 Ev.passo=dt=>{t+=dt;const p=P.corpo.position;
  if(Ev.energia<100&&!K.ativo)Ev.energia=Math.min(100,Ev.energia+dt*7);
  escudoVis=Math.max(0,escudoVis-dt);
  bolha.setEnabled(Ev.escudo&&escudoVis>0);
  if(bolha.isEnabled()){bolha.position.set(p.x,p.y+1.05,p.z);
   const s=1+Math.sin(t*9)*.04;bolha.scaling.set(s,s,s)}
  const acende=Ev.nivel('chamas')>=3&&Re.noite()&&!dentro();
  luz.setEnabled(acende);ponto.intensity=acende?1.6:0;
  if(acende){const q=p.add(new V(Math.sin(P.giro)*1.1,2.15+Math.sin(t*2.6)*.14,Math.cos(P.giro)*1.1));
   luz.position.copyFrom(q);ponto.position.copyFrom(q)}
  // carro carregado: motor mais forte enquanto dirige
  if(D.atual?.carregado){carroTimer+=dt;MOD.motor=1.35;
   if(carroTimer>120){D.atual.carregado=false;carroTimer=0;MOD.motor=1;
    I.dica('A carga do raio acabou',4)}}
  else if(MOD.motor!==1&&!D.atual)MOD.motor=1;
  // vigília
  if(Ev.vigilia){const v=Ev.vigilia;v.t-=dt;
   for(const e of Ex.testar.criaturas||[])if(e.vivo()&&!e.acordado)e.acordar?.();
   if(Math.hypot(p.x-20,p.z-152)>34){Ev.vigilia=null;
    I.dica('Você saiu da praça: a vigília foi interrompida',6)}
   else if(v.t<=0){const vencidas=(Ex.criaturasVencidas||0)-v.vencidas0;
    const premio=80+vencidas*20;W.dinheiro+=premio;I.saldo(W.dinheiro,premio);
    Cq.registrar(8,'protegeu os postes na vigília da noite',p,{forcado:true});
    I.dica(`Vigília cumprida! ${vencidas} mariposas afastadas e ${reais(premio)} de prêmio`,8);
    som.brilho([659,880,1174],.05);Ev.vigilia=null;Ev.mudou?.()}
   else if(Math.ceil(v.t)%15===0&&Math.abs(v.t-Math.ceil(v.t))<dt)
    I.dica('Vigília: faltam '+Math.ceil(v.t)+' segundos',3)}};
 Ev.dados=()=>({usos:Ev.usos,escudo:Ev.escudo,energia:Math.round(Ev.energia),
  vigiliaSemana:Ev.vigiliaSemana});
 Ev.restaurar=d=>{if(!d)return;Ev.usos={chamas:0,raio:0,tele:0,passo:0,...d.usos};
  Ev.escudo=!!d.escudo;Ev.energia=d.energia??100;Ev.vigiliaSemana=d.vigiliaSemana??-1};
 Ev.testar={usar,NOMES};
 return Ev}
