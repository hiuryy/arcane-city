// A tela de personalizar o mago: abre no primeiro acesso e depois em Ajustes, Meu personagem.
import * as B from './bab.js';import {PECAS} from './roupas.js';import {recurso,existe} from './recursos.js';
import {PELES,CABELOS,CORES_CABELO,BARBAS,CICATRIZES,MARCAS,CORES_MARCA,CORES_LABIO,CORES_SOMBRA,FICHA,controles,iris,sobrancelhas,limparNome,arrumar} from './rosto.js';
const V=B.Vector3,$=q=>document.querySelector(q),lim=B.Scalar.Clamp;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},bot=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',f);return b};
const ABAS=[['nome','Nome'],['corpo','Corpo'],['pele','Pele'],['rosto','Rosto'],['olhos','Olhos'],['nariz','Nariz'],['boca','Boca'],['sobrancelha','Sobrancelhas'],['cabelo','Cabelo'],['barba','Barba'],['marcas','Marcas'],['roupa','Roupa']];
const LONGE=new Set(['nome','corpo','roupa']); // nestas abas a câmera mostra o corpo inteiro
// roupas de começo: cada conjunto fica do jogador, sem pagar
export const CONJUNTOS=[['arco','Do Arco',{}],['mata','Da mata',{casaco:'floresta',calca:'marrom',forro:'dourado',botas:'caramelo'}],['vinho','Vinho',{casaco:'vinho',calca:'grafite',cachecol:'gelo',botas:'pretas'}],['noite','Da noite',{casaco:'preto',modelo:'curto',calca:'marinho',cachecol:'vermelho',forro:'azul',botas:'pretas'}],['magia','Magia',{casaco:'roxo',modelo:'longo',forro:'dourado',cachecol:'dourado',blusa:'preta',calca:'preta',botas:'pretas',botao:'latao',metal:'latao'}],['anos60','Anos 60',{casaco:'turquesa',modelo:'curto',forro:'rosa',cachecol:'rosa',blusa:'branca',calca:'branca',botas:'brancas',botao:'prata',metal:'prata'}],['anos80','Anos 80',{casaco:'azulroyal',modelo:'curto',forro:'rosa',cachecol:'rosa',blusa:'rosa',calca:'jeansclaro',botas:'brancas',botao:'prata',metal:'prata'}],['anos90','Anos 90',{casaco:'oliva',modelo:'medio',forro:'preto',cachecol:'preto',blusa:'branca',calca:'jeans',botas:'pretas',botao:'preto',metal:'preta'}],['anos2000','Anos 2000',{casaco:'rosa',modelo:'curtissimo',forro:'marfim',cachecol:'gelo',blusa:'branca',calca:'jeansclaro',botas:'brancas',botao:'prata',metal:'dourada'}]];
// pontos de partida, com retrato tirado no próprio jogo
export const PRONTOS=[{},
 {fem:1,forca:.2,altura:.2,pele:'70442c',cabelo:'dreads',corCabelo:'17110f',barba:'lisa',iris:'mel',sob:'arqueada',labio:'7a2438',sombra:'a8803e',sardas:0,rosto:{r_oval:.8,n_larg:.5,b_sup:.7,b_inf:.7,macas:.5}},
 {fem:1,peso:-.3,altura:-.5,pele:'e2b08e',cabelo:'longo',corCabelo:'8c3518',barba:'lisa',iris:'verde',sob:'fina',sardas:1,labio:'c46a58',rosto:{r_triang:.8,o_tam:.5,n_comp:-.5}},
 {peso:.3,forca:1,altura:.9,pele:'a97049',cabelo:'raspado',corCabelo:'17110f',barba:'cheia',iris:'ambar',sob:'grossa',cic:'cic_sobrancelha',rosto:{r_quadrado:1,mandib:.8,n_dorso:.6}},
 {fem:1,forca:.3,pele:'c08a62',cabelo:'coque',corCabelo:'2d1c13',barba:'lisa',iris:'castanho',sob:'natural',labio:'9c4a48',sardas:.1,rosto:{r_losango:.7,o_canto:.6,o_epic:.7,n_dorso:-.3}},
 {peso:.8,altura:-.3,pele:'e2b08e',cabelo:'atras',corCabelo:'dedad2',barba:'longa',iris:'azul',rugas:1,sardas:0,rosto:{idade:1,cheio:.6,o_bolsa:.8}},
 {pele:'c08a62',cabelo:'moicano',corCabelo:'5c3488',barba:'cavanhaque',iris:'violeta',marca:'marca_runas',corMarca:'5b3a8c',cic:'cic_face',rosto:{macas:.6,q_larg:-.4}},
 {fem:1,peso:.6,altura:.1,pele:'8d5a3a',cabelo:'crespo',corCabelo:'17110f',barba:'lisa',iris:'castanho',sob:'natural',labio:'b0303a',sardas:0,rosto:{r_redondo:.8,cheio:.4,b_inf:.4}},
 {fem:1,peso:-.5,altura:.6,pele:'52311f',cabelo:'crespo_vol',corCabelo:'17110f',barba:'lisa',iris:'escuro',sob:'arqueada',labio:'7a2438',sombra:'a8803e',sardas:0,rosto:{r_oval:.7,macas:.8,o_tam:.4,b_sup:.6,b_inf:.8}},
 {peso:-.2,forca:.5,altura:.3,pele:'f0c8a8',cabelo:'lateral2',corCabelo:'b98a4e',barba:'porfazer',iris:'azul',sob:'reta',sardas:.7,rosto:{r_retang:.7,n_comp:.4,q_proj:.4}},
 {fem:1,forca:.4,altura:-.2,pele:'a97049',cabelo:'rabo',corCabelo:'2d1c13',barba:'lisa',iris:'castanho',sob:'natural',labio:'9c4a48',sardas:.2,rosto:{r_losango:.5,o_canto:.4,n_larg:.3}},
 {peso:.5,forca:.8,altura:-.4,pele:'3c241a',cabelo:'raspado',corCabelo:'17110f',barba:'cheia_curta',iris:'escuro',sob:'grossa',sardas:0,rosto:{r_quadrado:.9,mandib:.9,n_larg:.6,b_larg:.4}},
 {fem:1,peso:.2,altura:.8,pele:'e2b08e',cabelo:'longo_cheio',corCabelo:'dcc190',barba:'lisa',iris:'ciano',sob:'fina',labio:'c46a58',sombra:'2c4a6e',sardas:.3,rosto:{r_triang:.6,o_tam:.6,n_ponta:.5}},
 {forca:.2,altura:0,pele:'70442c',cabelo:'dreads_curto',corCabelo:'17110f',barba:'cavanhaque_largo',iris:'mel',sob:'natural',sardas:0,rosto:{r_oval:.6,macas:.5,n_dorso:.4}},
 {fem:1,peso:-.1,altura:.1,pele:'c08a62',cabelo:'coque_alto',corCabelo:'5c3488',barba:'lisa',iris:'violeta',sob:'arqueada',labio:'4b2036',sombra:'6b3f6d',marca:'marca_estrela',corMarca:'c9902a',sardas:.1,rosto:{r_oval:.5,o_epic:.5,b_arco:.6}},
 {peso:.1,forca:.3,altura:-.7,pele:'8d5a3a',cabelo:'curto_alto',corCabelo:'8c3518',barba:'rala',iris:'verde',sob:'grossa',sardas:.9,rugas:.2,rosto:{r_redondo:.6,bochecha:.5,n_nari:.4,covinha:.7}}];
export function sortear(r=Math.random){const um=l=>l[Math.floor(r()*l.length)],id=l=>um(l)[0],fem=r()<.5?1:0,talvez=(p,v,n)=>r()<p?v():n,s=()=>(r()+r()-1); // valores do meio aparecem mais
 const f={fem,peso:s(),forca:r()*r(),altura:s(),pele:um(PELES),iris:id(iris()),sob:id(sobrancelhas()),cabelo:id(CABELOS),corCabelo:talvez(.8,()=>um(CORES_CABELO.slice(0,9))[0],um(CORES_CABELO)[0]),barba:fem?'lisa':id(BARBAS),sardas:talvez(.35,r,0),rugas:talvez(.2,r,0),labio:fem?um(CORES_LABIO):null,sombra:fem?talvez(.5,()=>um(CORES_SOMBRA),null):null,cic:talvez(.2,()=>id(CICATRIZES),'nenhuma'),marca:talvez(.15,()=>id(MARCAS),'nenhuma'),corMarca:um(CORES_MARCA),rosto:{}};
 f.rosto[um(controles().filter(c=>c.g==='formato')).k]=.4+r()*.6;for(const c of controles())if(c.g!=='formato'&&c.k!=='idade'&&r()<.55)f.rosto[c.k]=c.n?s()*.9:r()*r()*.6;return f}
export function criarEditor(scene,k){const{P,C,I,som,F}=k,Ed={aberto:false,feito:false};let f=null,antes=null,aba='nome',primeiro=false,rumo=0,zoom=1,conj='arco',avisouNome=false,aoFechar=null,so=null,letreiro='';
 // ---------- aplicar sem engasgar: enquanto o dedo arrasta, só o valor mais novo vai para o boneco ----------
 let correndo=false,sujo=false,ultimo=0;const mudou=()=>{sujo=true;rodar()};Ed.pronto=()=>!correndo&&!sujo;
 const rodar=async()=>{if(correndo)return;correndo=true;try{while(sujo){sujo=false;const t=performance.now();await P.rosto.aplicar(f);ultimo=performance.now()-t;await new Promise(r=>setTimeout(r,Math.min(120,16+ultimo*.4)))}}finally{correndo=false}};
 const muda=(x,refaz=true)=>{Object.assign(f,x);mudou();if(refaz)montar()};
 // ---------- câmera ----------
 const cab=()=>P.ossos.get('head').getAbsolutePosition();
 const enquadrar=()=>{const p=P.corpo.position,h=cab(),pe=P.altura??p.y-.9,longe=LONGE.has(aba);const alto=h.y+.07,d=(longe?3.1:.78)*zoom,w=innerWidth||900,larg=Math.min(.47*w,470),t=Math.tan(C.cam.fov/2)*(w/(innerHeight||412)),lado=t*d*larg/w,y=longe?B.Scalar.Lerp((alto+pe)/2+.2,alto-.1,lim((1-zoom)*1.6,0,1)):alto-.045;
  const s=Math.sin(rumo),c=Math.cos(rumo),dx=c*lado,dz=-s*lado; // a câmera anda para o lado do painel e o mago fica no espaço livre
  C.vitrine={olho:new V(p.x+s*d+dx,y+(longe?.12:.02),p.z+c*d+dz),alvo:new V(p.x+dx,y,p.z+dz)}};
 // procura o lado mais livre em volta do mago, para nenhuma parede entrar na frente
 const escolherLado=()=>{const h=cab(),q=new V(P.corpo.position.x,h.y-.3,P.corpo.position.z);let m=null;for(const a of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const g=P.giro+a,l=[0,.4].map(b=>{const x=F.raio(q,new V(q.x+Math.sin(g+b)*3.9,q.y,q.z+Math.cos(g+b)*3.9));return x?x.d:3.9}),v=Math.min(...l);if(!m||v>m.v+.3)m={v,g};if(v>=3.8)break}rumo=m.g;{const w=innerWidth||900,l=Math.min(.47*w,470);P.giro=rumo+Math.atan(Math.tan(C.cam.fov/2)*(w/(innerHeight||412))*l/w)}perto=lim((m.v-.3)/3.1,.35,1)};let perto=1;
 // ---------- girar com o dedo e aproximar com dois ----------
 const giro=$('#e-giro'),dedos=new Map();let vao=0;const sai=e=>{dedos.delete(e.pointerId);vao=0};
 giro.addEventListener('pointerdown',e=>{dedos.set(e.pointerId,[e.clientX,e.clientY]);vao=0;document.activeElement?.blur?.();try{giro.setPointerCapture(e.pointerId)}catch{}});
 giro.addEventListener('pointermove',e=>{const a=dedos.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0];dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size>1){const[u,v]=[...dedos.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(vao>0&&d>0)aproximar(vao/d);vao=d}else P.giro+=dx*.011});
 for(const n of['pointerup','pointercancel'])giro.addEventListener(n,sai);const aproximar=q=>{zoom=lim(zoom*q,.6,LONGE.has(aba)?1.15*perto:1.9*perto)};giro.addEventListener('wheel',e=>aproximar(e.deltaY>0?1.08:.926),{passive:true});
 // ---------- peças da tela ----------
 const h3=t=>el('h3','',t);
 const faixa=(rot,v,min,max,poe)=>{const l=el('label','faixa e-faixa'),i=el('input'),s=el('span','',rot);i.type='range';i.min=min;i.max=max;i.step=.02;i.value=v;i.setAttribute('aria-label',rot);i.addEventListener('input',()=>{let x=+i.value;if(min<0&&Math.abs(x)<.05)x=0;poe(x);mudou()});l.append(s,i);return l};
 const cores=(lista,atual,poe,tam='')=>{const g=el('div','e-cores '+tam);for(const x of lista){const[id,nome,hex]=Array.isArray(x)?[x[0],x[1],x[2]||x[0]]:[x,x?'Tom':'Nenhum',x],b=bot('bolinha'+(id===atual?' sim':'')+(hex?'':' nada'),null,()=>{som.tocar('toque',.2,1.3);poe(id);muda({})});b.setAttribute('aria-label',nome);b.title=nome;if(hex)b.style.background='#'+String(hex).replace('#','');g.append(b)}return g};
 const escolha=(lista,atual,poe)=>{const g=el('div','e-op');for(const[id,nome]of lista){const b=bot(id===atual?'sim':'',nome,()=>{som.tocar('toque',.2,1.3);poe(id);muda({})});b.setAttribute('aria-pressed',id===atual);g.append(b)}return g};
 const grupo=g=>controles().filter(c=>c.g===g).map(c=>faixa(c.r,f.rosto[c.k]||0,c.n?-1:0,1,v=>{if(v)f.rosto[c.k]=v;else delete f.rosto[c.k]}));
 const nomeCor=(l,id)=>l.find(x=>x[0]===id)?.[1]||'';
 const TELA={
  nome:()=>{const i=el('input','e-nome');i.type='text';i.maxLength=16;i.placeholder='Escreva o nome';i.autocomplete='off';i.spellcheck=false;i.value=f.nome;i.setAttribute('aria-label','Nome do personagem');i.addEventListener('input',()=>{f.nome=limparNome(i.value)});i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')i.blur()});
   const g=el('div','e-prontos');PRONTOS.forEach((p,n)=>{const b=bot('',null,()=>{som.tocar('toque',.2,1.3);f=arrumar({...p,nome:f.nome});mudou();montar()});b.setAttribute('aria-label','Rosto pronto '+(n+1));b.style.backgroundPosition=(n*100/(PRONTOS.length-1))+'% 0';b.style.backgroundSize=(PRONTOS.length*100)+'% 100%';if(retratos)b.style.backgroundImage=`url(${retratos})`;else b.textContent=n+1;g.append(b)});return[i,h3('Comece por um destes, ou mude tudo nas outras abas'),g]},
  corpo:()=>[escolha([[0,'Masculino'],[1,'Feminino']],f.fem,v=>{f.fem=v}),faixa('Peso',f.peso,-1,1,v=>{f.peso=v}),faixa('Músculos',f.forca,0,1,v=>{f.forca=v}),faixa('Altura',f.altura,-1,1,v=>{f.altura=v})],
  pele:()=>[h3('Tom'),cores(PELES,f.pele,v=>{f.pele=v},'grandes'),faixa('Sardas',f.sardas,0,1,v=>{f.sardas=v}),faixa('Rugas',f.rugas,0,1,v=>{f.rugas=v})],
  rosto:()=>{const l=controles().filter(c=>c.g==='formato'),a=l.reduce((m,c)=>(f.rosto[c.k]||0)>(m?f.rosto[m.k]:0)?c:m,null),q=a?f.rosto[a.k]:0;const poe=(k2,v)=>{for(const c of l)delete f.rosto[c.k];if(k2)f.rosto[k2]=v};
   return[h3('Formato'),escolha([['','Natural'],...l.map(c=>[c.k,c.r])],a?.k||'',v=>poe(v,q||.8)),...(a?[faixa('Quanto',q,.1,1,v=>poe(a.k,v))]:[]),h3('Rosto'),...grupo('rosto'),h3('Queixo'),...grupo('queixo'),h3('Orelhas'),...grupo('orelhas')]},
  olhos:()=>[h3('Cor: '+nomeCor(iris(),f.iris)),cores(iris(),f.iris,v=>{f.iris=v}),...grupo('olhos'),h3('Sombra'),cores(CORES_SOMBRA,f.sombra,v=>{f.sombra=v})],
  nariz:()=>grupo('nariz'),boca:()=>[...grupo('boca'),h3('Batom'),cores(CORES_LABIO,f.labio,v=>{f.labio=v})],
  sobrancelha:()=>[escolha(sobrancelhas(),f.sob,v=>{f.sob=v}),...grupo('sobrancelha')],
  cabelo:()=>[escolha(CABELOS,f.cabelo,v=>{f.cabelo=v}),h3('Cor: '+nomeCor(CORES_CABELO,f.corCabelo)),cores(CORES_CABELO,f.corCabelo,v=>{f.corCabelo=v})],
  barba:()=>[escolha(BARBAS,f.barba,v=>{f.barba=v}),el('small','','A barba usa a cor do cabelo.')],
  marcas:()=>[h3('Cicatriz'),escolha(CICATRIZES,f.cic,v=>{f.cic=v}),h3('Marca mágica'),escolha(MARCAS,f.marca,v=>{f.marca=v}),...(f.marca==='nenhuma'?[]:[cores(CORES_MARCA,f.corMarca,v=>{f.corMarca=v})])],
  roupa:()=>{const g=el('div','amostras');for(const[id,nome,q]of CONJUNTOS){const b=bot('amostra'+(id===conj?' sim':''),null,()=>{som.tocar('toque',.2,1.3);conj=id;P.roupas.vestir(veste());montar()}),c=el('div','e-pano');for(const p of['casaco','blusa','cachecol','calca']){const i=el('i');i.style.background='#'+(PECAS.find(x=>x.id===p).op.find(o=>o.id===(q[p]||PECAS.find(x=>x.id===p).op[0].id)).cor);c.append(i)}b.append(c,el('b','',nome));g.append(b)}return[h3('Roupa de começo'),g,el('small','','Outras roupas e cores estão à venda na alfaiataria da Rua do Arco.')]}};
 const veste=()=>CONJUNTOS.find(c=>c[0]===conj)[2];let retratos=null;
 const montar=()=>{const L=$('#e-lista'),y=L.dataset.aba===aba?L.scrollTop:0;$('#e-titulo').textContent=letreiro||(primeiro?'Crie o seu personagem':'Meu personagem');const l=ABAS.filter(([id])=>so?so.includes(id):id!=='roupa'||primeiro);
  const nav=$('#e-abas'),x=nav.scrollLeft;nav.replaceChildren(...l.map(([id,n])=>{const b=bot(id===aba?'sim':'',n,()=>{if(aba===id)return;const ant=LONGE.has(aba);aba=id;if(ant!==LONGE.has(id))zoom=LONGE.has(id)?perto:1;som.tocar('toque',.18,1.5);montar()});return b}));nav.scrollLeft=x;nav.querySelector('.sim')?.scrollIntoView?.({inline:'center',block:'nearest'});
  L.replaceChildren(...TELA[aba]());L.scrollTop=y;L.dataset.aba=aba;const i=l.findIndex(q=>q[0]===aba),prox=l[i+1];
  $('#e-pe').replaceChildren(...so?[]:[bot('leve','Sortear',()=>{som.tocar('toque',.25,1.1);f=arrumar({...sortear(),nome:f.nome});mudou();montar()})],bot('leve','Desfazer',()=>{f=arrumar(antes);conj='arco';if(primeiro)P.roupas.vestir(veste());mudou();montar()}),...(primeiro&&prox?[bot('leve',prox[1]+' ›',()=>{nav.children[i+1].click()})]:[]),bot('primario',primeiro?'Começar':'Pronto',confirmar))};
 const confirmar=()=>{f.nome=limparNome(f.nome).trim();if(!f.nome&&!avisouNome){avisouNome=true;aba='nome';zoom=perto;montar();$('#e-lista').prepend(el('small','e-falta','Falta o nome. Se preferir decidir depois, toque de novo em '+(primeiro?'Começar':'Pronto')+'.'));return}fechar(true)};
 // ---------- abrir e fechar ----------
 Ed.abrir=async({novo=false,nome='',fim=null,abas=null,titulo=''}={})=>{if(Ed.aberto)return;Ed.aberto=true;primeiro=novo;so=abas;letreiro=titulo;aoFechar=fim;antes=arrumar({...P.rosto.ficha||FICHA,nome});f=arrumar(antes);aba=so?so[0]:'nome';avisouNome=!!so;conj='arco';if(!retratos&&existe('prontos.webp'))retratos=URL.createObjectURL(recurso('prontos.webp').blob('image/webp'));
  P.posando=true;I.editando(true);escolherLado();zoom=LONGE.has(aba)?perto:1;montar();$('#b-efechar').classList.toggle('oculto',novo);enquadrar();await P.rosto.abrir?.()};
 const fechar=async vale=>{if(!Ed.aberto||Ed.fechando)return;Ed.fechando=true;if(!vale)f=arrumar(antes);mudou();while(!Ed.pronto())await new Promise(r=>setTimeout(r,16));P.rosto.fechar?.();Ed.feito=true;Ed.aberto=false;Ed.fechando=false;P.posando=false;C.vitrine=null;C.giro=P.giro+Math.PI;C.altura=.12;I.editando(false);som.tocar('confirma',.3,1);const q=vale&&primeiro?veste():null;aoFechar?.({vale,nome:vale?f.nome:'',roupa:q})};Ed.fechar=fechar;
 $('#b-efechar').addEventListener('click',()=>fechar(false));addEventListener('keydown',e=>{if(!Ed.aberto)return;if(e.target?.tagName==='INPUT'&&e.code!=='Escape')return;if(e.code==='Escape'){e.stopImmediatePropagation();if(!primeiro)fechar(false)}},true);
 Ed.passo=()=>enquadrar();
 // para os testes
 Ed.ir=id=>{aba=id;zoom=LONGE.has(id)?perto:1;montar()};Ed.ficha=()=>f;Ed.por=x=>{f=arrumar({...x,nome:f.nome});mudou();montar()};
 return Ed}
