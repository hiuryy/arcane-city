// Vida na cidade (Entrega 20): destino para o dinheiro (decorar a casa,
// melhorar a floricultura, patrocinar o Festival), game feel de combate
// (números de dano, indicador de alvo), onboarding (o que fazer agora,
// diário de conquistas, dicas contextuais) e som (música da noite e do
// festival, sino da Praça Grande, passos por superfície).
import * as B from './bab.js';
import {reais} from './trabalhos.js';
import {material} from './materiais.js';

const V=B.Vector3;
const MOVEIS=[
 ['sofa','Sofá de veludo',450],['quadro','Quadro da praça',180],['planta','Planta grande',90],
 ['tapete','Tapete persa',220],['estante','Estante de livros',380],['luminaria','Luminária de pé',260]];
export function criarVida(scene,k){
 const {P,W,I,som,Re,O,Cq,Ex,K,dentro,casaX}=k;
 const Vd={moveis:{},lojaMelhorada:false,patrocinio:0,dicas:{},mudou:null,malhas:[]};
 let t=0,sinoHora=-1;
 const mt=new B.PBRMaterial('vida',scene);mt.metallic=0;mt.roughness=.85;mt.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);
  for(let i=0;i<n;i++)a.set([c[0]*.55,c[1]*.55,c[2]*.55,1],i*4);m.setVerticesData('color',a);return m};
 const monta=partes=>{const m=B.Mesh.MergeMeshes(partes,true,true);m.material=material('r_madeira')||mt;
  m.isPickable=false;m.setEnabled(false);Vd.malhas.push(m);return m};
 const caixa=(l,w,h,d,x,y,z,c)=>{const m=B.CreateBox('vd',{width:w,height:h,depth:d},scene);
  m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c))};
 const cil=(l,r,h,x,y,z,c)=>{const m=B.CreateCylinder('vd',{height:h,diameter:r*2,tessellation:10},scene);
  m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c))};
 const esq=(l,d,x,y,z,c)=>{const m=B.CreateSphere('vd',{diameter:d,segments:10},scene);
  m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c))};

 // móveis da casa (interior em casaX): aparecem quando comprados
 const X=casaX,decor={};
 {let l=[];caixa(l,2.1,.55,.95,X-2.6,.45,1.2,[.42,.2,.5]);caixa(l,2.1,.8,.25,X-2.6,.95,.78,[.38,.17,.46]);
  caixa(l,.3,.75,.95,X-3.75,.6,1.2,[.38,.17,.46]);caixa(l,.3,.75,.95,X-1.45,.6,1.2,[.38,.17,.46]);
  decor.sofa=monta(l)}
 {let l=[];caixa(l,1.5,1.05,.07,X-2.6,1.9,.32,[.55,.4,.2]);caixa(l,1.3,.85,.09,X-2.6,1.9,.34,[.45,.65,.8]);
  esq(l,.35,X-2.9,2.1,.4,[1,.8,.4]);decor.quadro=monta(l)}
 {let l=[];cil(l,.34,.6,X+3.1,.3,1,[.6,.32,.2]);esq(l,1.15,X+3.1,1.25,1,[.22,.5,.28]);
  esq(l,.8,X+2.8,1.65,.8,[.28,.58,.32]);decor.planta=monta(l)}
 {let l=[];caixa(l,3,.04,2.1,X-1.2,.03,2.6,[.55,.22,.3]);caixa(l,2.6,.05,1.7,X-1.2,.035,2.6,[.7,.45,.3]);
  decor.tapete=monta(l)}
 {let l=[];caixa(l,1.7,2.1,.4,X+3.3,1.05,4.6,[.42,.3,.18]);
  for(let i=0;i<12;i++)caixa(l,.09,.42,.3,X+2.7+i*.11,.75+(i%3)*.62,4.6,
   [[.7,.3,.3],[.3,.45,.7],[.35,.6,.4],[.75,.6,.25]][i%4]);
  decor.estante=monta(l)}
 {let l=[];cil(l,.05,1.6,X-4,.8,2.6,[.3,.3,.34]);cil(l,.34,.45,X-4,1.75,2.6,[1,.8,.45]);
  decor.luminaria=monta(l)}
 // melhoria da floricultura: toldo e floreiras na frente do prédio
 let lojaMesh;{let l=[];const p=Ex.testar.PREDIOS.find(x=>x.id==='flores');
  caixa(l,7,.18,1.8,p.porta.x,3.1,p.porta.z-1.2,[.3,.6,.4]);
  for(const dx of[-2.6,-1.3,0,1.3,2.6]){caixa(l,1,.5,.5,p.porta.x+dx,.3,p.porta.z-1.1,[.5,.35,.22]);
   esq(l,.55,p.porta.x+dx,.75,p.porta.z-1.1,[.85,.4,.55])}
  lojaMesh=monta(l)}
 // patrocínio do festival: bandeirolas sobre a praça
 let festMesh;{let l=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;
   caixa(l,.5,.7,.05,20+Math.sin(a)*14,5.6+Math.sin(i*2.3)*.4,152+Math.cos(a)*14,
    [[.85,.4,.4],[.4,.65,.85],[.95,.75,.3],[.5,.8,.5]][i%4])}
  festMesh=monta(l)}

 const aplicar=()=>{for(const[id]of MOVEIS)decor[id].setEnabled(!!Vd.moveis[id]&&k.naCasa());
  lojaMesh.setEnabled(Vd.lojaMelhorada&&!dentro());
  festMesh.setEnabled(Vd.patrocinio>0&&!dentro())};

 // ---------- números de dano e indicador de alvo ----------
 const camada=document.querySelector('#danos');const numeros=[];
 const numero=(pos,valor,critico)=>{if(k.aj.danos===false||!camada)return;
  let el=numeros.find(n=>n.t<=0);
  if(!el){if(numeros.length>=14)return;el={el:document.createElement('span'),t:0,p:new V()};
   camada.append(el.el);numeros.push(el)}
  el.t=.9;el.p.copyFrom(pos);el.el.textContent=Math.round(valor);
  el.el.className='dano'+(critico?' critico':'');el.el.style.display='block'};
 const anel=B.CreateTorus('alvo',{diameter:1.5,thickness:.06,tessellation:28},scene);
 anel.material=mt;pinta(anel,[1,.75,.3]);anel.rotation.x=Math.PI/2;anel.isPickable=false;
 anel.setEnabled(false);Vd.malhas.push(anel);
 const embrulhar=e=>{if(!e||e._dano)return;e._dano=true;const f=e.ferir;
  e.ferir=(d,o={})=>{const antes=e.vida;f(d,o);
   if(e.vida<antes)numero(e.centro(),antes-e.vida,!!o.forte)}};

 // ---------- o que fazer agora + diário ----------
 const sugestoes=()=>{const s=[];const ped=Cq.pedidos.lista.find(x=>x.aceito&&!x.feito);
  if(ped)s.push('Entregar '+ped.item+' em '+ped.alvo.nome+' ('+reais(ped.paga)+')');
  else if(Cq.pedidos.lista.some(x=>!x.feito))s.push('Aceitar um pedido do dia na maleta');
  if(Cq.multa)s.push('Pagar a multa de '+reais(Cq.multa)+' na Praça do Relógio');
  else if(Cq.valor<=-20)s.push('Recuperar a reputação: reparar estragos e ajudar moradores');
  if(Ex.calendario?.festivalHoje&&Re.hora>=15&&Re.hora<18.5)s.push('Festival de Magia na Praça Grande, às 16h');
  else if(Ex.calendario?.estreia)s.push('Sexta de estreia no Teatro Lira, show às 10h');
  else if(Ex.calendario?.feiraGrande)s.push('Feira grande de sábado na Praça Grande, preços menores');
  else if(Ex.calendario?.hoje===0)s.push('Piquenique de domingo no canal, às 11h');
  if(Re.noite())s.push('Noite: mariposas de poste pagam bem, mas mergulham em você');
  if(W.dinheiro>=450&&MOVEIS.some(([id])=>!Vd.moveis[id]))s.push('Decorar a casa com o dinheiro guardado (maleta)');
  s.push('Trabalhar de entregador: vagas na maleta');
  s.push('Conversar com um morador e aceitar um pedido');
  return[...new Set(s)].slice(0,3)};
 Vd.secao=fechar=>{const s=document.createElement('section');
  const h=document.createElement('h3');h.textContent='O que fazer agora';s.append(h);
  const ul=document.createElement('ul');ul.className='sugestoes';
  for(const x of sugestoes()){const li=document.createElement('li');li.textContent=x;ul.append(li)}
  s.append(ul);
  const h2=document.createElement('h3');h2.textContent='Diário de conquistas';s.append(h2);
  const feitos=[...O.feitos];const sm=document.createElement('small');
  sm.textContent=`Pedidos de moradores: ${feitos.length} de 14 · Reputação: ${Cq.valor} · `+
   `Móveis em casa: ${MOVEIS.filter(([id])=>Vd.moveis[id]).length} de ${MOVEIS.length}`+
   (Vd.lojaMelhorada?' · Floricultura reformada':'')+
   (Vd.patrocinio?' · Patrocinador do Festival':'');
  s.append(sm);
  const h3=document.createElement('h3');h3.textContent='Sua casa e a cidade';s.append(h3);
  const nota=document.createElement('small');
  nota.textContent='Dinheiro guardado vira casa bonita, loja melhor e festival maior. Tudo aparece no mundo.';
  s.append(nota);
  const botao=(rotulo,preco,feito,acao)=>{const c=document.createElement('article');c.className='ficha';
   const topo=document.createElement('div');topo.className='f-topo';
   const b=document.createElement('b');b.textContent=(feito?'✓ ':'')+rotulo;
   const st=document.createElement('strong');st.textContent=feito?'':reais(preco);
   topo.append(b,st);c.append(topo);
   if(!feito){const bt=document.createElement('button');bt.type='button';bt.textContent='Comprar';
    bt.disabled=W.dinheiro<preco;
    bt.addEventListener('click',()=>{if(W.dinheiro<preco)return;
     W.dinheiro-=preco;I.saldo(W.dinheiro);acao();Vd.mudou?.();fechar()});c.append(bt)}
   s.append(c)};
  for(const[id,nome,preco]of MOVEIS)botao(nome+' para a casa',preco,!!Vd.moveis[id],()=>{
   Vd.moveis[id]=true;I.dica(nome+' instalado em casa. Vá ver!',6);aplicar()});
  botao('Reformar a Floricultura (toldo e floreiras)',600,Vd.lojaMelhorada,()=>{
   Vd.lojaMelhorada=true;Cq.registrar(12,'reformou a floricultura do bairro',P.corpo.position,{forcado:true});
   I.dica('A Floricultura ganhou toldo e floreiras. Flor está radiante',7);aplicar()});
  botao('Patrocinar o Festival de Magia',500,Vd.patrocinio>0,()=>{
   Vd.patrocinio=Re.dia+1;Cq.registrar(10,'patrocinou o Festival de Magia',P.corpo.position,{forcado:true});
   I.dica('Bandeirolas no céu da praça: você é o patrocinador do Festival',7);aplicar()});
  return s};

 Vd.passo=dt=>{t+=dt;const p=P.corpo.position;
  aplicar();
  // alvo e números de dano
  for(const e of K.inimigos||[])embrulhar(e);
  for(const e of Ex.testar.criaturas||[])embrulhar(e);
  const alvo=K.ativo?K.alvo:null;
  anel.setEnabled(!!(alvo&&alvo.vivo()));
  if(alvo){const c=alvo.centro();anel.position.set(c.x,Math.max(.15,c.y-1),c.z);
   const s=1+Math.sin(t*6)*.08;anel.scaling.set(s,s,s)}
  for(const n of numeros){if(n.t<=0)continue;n.t-=dt;n.p.y+=dt*1.1;
   const v=B.Vector3.Project(n.p,B.Matrix.Identity(),scene.getTransformMatrix(),
    scene.activeCamera.viewport.toGlobal(innerWidth,innerHeight));
   n.el.style.transform=`translate(${v.x}px,${v.y}px) translate(-50%,-100%)`;
   n.el.style.opacity=Math.min(1,n.t*2.2);
   if(n.t<=0)n.el.style.display='none'}
  // dicas contextuais, uma vez cada
  const dica=(id,cond,txt)=>{if(cond&&!Vd.dicas[id]){Vd.dicas[id]=true;I.dica(txt,8);Vd.mudou?.()}};
  dica('praca',Math.hypot(p.x-20,p.z-152)<26&&!dentro(),
   'Praça Grande: teatro, mercado, festival e os donos conversam. Pedidos do dia ficam na maleta');
  dica('noite',Re.noite()&&!dentro(),
   'Noite na cidade: as mariposas de poste acordam e mergulham — defenda no instante do brilho');
  dica('canal',Math.hypot(p.x+31.5,p.z-140)<16&&!dentro(),
   'Canal: barco para passear, piquenique aos domingos e um segredo na água');
  // sino da Praça Grande a cada hora, música por clima do lugar
  const hora=Math.floor(Re.hora);
  if(hora!==sinoHora){sinoHora=hora;
   if(!dentro()&&Math.hypot(p.x-20,p.z-152)<55)som.sino?.(1,20)}
  const festival=Ex.calendario?.festivalHoje&&Re.hora>=16&&Re.hora<18.5&&
   Math.hypot(p.x-20,p.z-152)<40;
  som.musica?.(dentro()?null:festival?'festival':Re.noite()?'noite':null)};
 Vd.dados=()=>({moveis:Vd.moveis,lojaMelhorada:Vd.lojaMelhorada,
  patrocinio:Vd.patrocinio,dicas:Vd.dicas});
 Vd.restaurar=d=>{if(!d)return;Vd.moveis=d.moveis||{};Vd.lojaMelhorada=!!d.lojaMelhorada;
  Vd.patrocinio=+d.patrocinio||0;Vd.dicas=d.dicas||{};aplicar()};
 Vd.testar={MOVEIS,sugestoes,decor,numero};
 aplicar();return Vd}
