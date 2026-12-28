// Bairro da Praça Grande, ao norte da Biblioteca: praça pública, prédios que abrem,
// eventos com hora marcada e, nas entregas seguintes, a noite, os segredos e o canal.
// Tudo é feito em código e juntado em poucas malhas com cor por vértice, para a
// cidade maior não pesar nas vistas antigas.
import * as B from './bab.js';
import {reais} from './trabalhos.js';

const V=B.Vector3;
const CENTRO={x:20,z:152},RAIO=25;
const OURO=new B.Color3(1,.72,.28),ROXO=new B.Color3(.62,.4,1),AZUL=new B.Color3(.45,.75,1);
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(p,x,z)=>Math.hypot(p.x-x,p.z-z);

// prédios em volta da praça: todos abrem, todos têm algo para fazer dentro
export const PREDIOS=[
 {id:'teatro',nome:'Teatro Lira',oficio:'palco e ensaio aberto',x:-12,z:176,w:17,d:12,h:13,cor:[.72,.48,.34],telha:[.36,.16,.14],acao:'assistir ao ensaio',npc:'Lira',roupa:[.55,.16,.3]},
 {id:'mercado',nome:'Mercado das Lanternas',oficio:'poções e lanternas',x:20,z:187,w:19,d:12,h:12,cor:[.78,.62,.4],telha:[.2,.34,.3],acao:'comprar Elixir de Ímpeto',npc:'Tomás',roupa:[.16,.4,.36]},
 {id:'torre',nome:'Torre do Festival',oficio:'runas e fogos de magia',x:52,z:176,w:15,d:12,h:19,cor:[.55,.5,.68],telha:[.24,.18,.44],acao:'tocar as runas',npc:'Íris do Festival',roupa:[.36,.24,.62]},
 {id:'cha',nome:'Casa de Chá da Praça',oficio:'chá e bolo',x:56,z:152,w:15,d:11,h:11,cor:[.66,.74,.58],telha:[.42,.3,.18],acao:'tomar um chá',npc:'Dona Marta',roupa:[.3,.5,.34]},
 {id:'oficina',nome:'Oficina das Rodas',oficio:'bicicletas e carros',x:46,z:128,w:16,d:11,h:10,cor:[.62,.56,.48],telha:[.3,.26,.22],acao:'pedir uma revisão',npc:'Beto das Rodas',roupa:[.44,.3,.16]},
 {id:'livros',nome:'Sebo da Praça Grande',oficio:'livros usados',x:-6,z:128,w:15,d:11,h:11,cor:[.7,.58,.44],telha:[.34,.2,.3],acao:'folhear um livro raro',npc:'Seu Aldo',roupa:[.4,.32,.2]},
 {id:'flores',nome:'Floricultura Girassol',oficio:'flores e sementes',x:-16,z:152,w:15,d:11,h:10,cor:[.8,.66,.52],telha:[.5,.24,.2],acao:'comprar um buquê',npc:'Flor',roupa:[.72,.4,.16]},
];
for(const p of PREDIOS){p.ry=Math.atan2(CENTRO.x-p.x,CENTRO.z-p.z);const s=Math.sin(p.ry),c=Math.cos(p.ry);p.porta={x:p.x+s*(p.d/2+1.1),z:p.z+c*(p.d/2+1.1)};p.ix=1700+PREDIOS.indexOf(p)*50}

export function criarExpansao(scene,k){
 const {P,C,D,X,M,I,som,F,W,Re,Ge,O,A,H,G,K,Y,Mi,B2}=k;
 const Ex={malhas:[],dentroFlag:false,dentroId:null,mudou:null,visitou:false,feitos:{},eventoFeito:{},testar:{}};
 let t=0,eventoAtual=null,multidao=[],palco=null,barracas=null,lanternas=null,show=null,runas=null;
 const eu=()=>P.corpo.position;

 // ---------- material único com cor por vértice ----------
 const mt=new B.PBRMaterial('expansao',scene);mt.metallic=0;mt.roughness=.9;mt.metadata={};
 const mtLuz=new B.PBRMaterial('expansao_luz',scene);mtLuz.metallic=0;mtLuz.roughness=.35;mtLuz.albedoColor=new B.Color3(.08,.06,.04);mtLuz.emissiveColor=new B.Color3(.95,.66,.34);mtLuz.emissiveIntensity=.6;mtLuz.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([c[0]*.44,c[1]*.44,c[2]*.44,1],i*4);m.setVerticesData('color',a);return m};
 const caixa=(l,w,h,d,x,y,z,c,ry=0,rz=0,rx=0)=>{const m=B.CreateBox('e',{width:w,height:h,depth:d},scene);m.rotation.set(rx,ry,rz);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const cil=(l,r,h,x,y,z,c,seg=14,rt=null)=>{const m=B.CreateCylinder('e',{height:h,diameterTop:(rt??r)*2,diameterBottom:r*2,tessellation:seg},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const esfera=(l,r,x,y,z,c)=>{const m=B.CreateSphere('e',{diameter:r*2,segments:10},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const junta=(l,nome,material=mt)=>{if(!l.length)return null;const m=B.Mesh.MergeMeshes(l,true,true);m.name=nome;m.material=material;m.isPickable=false;m.receiveShadows=true;m.hasVertexAlpha=false;m.setEnabled(false);Ex.malhas.push(m);return m};

 // ---------- o bairro ----------
 const solo=[],pedra=[],luz=[];
 const GRAMA=[.32,.48,.26],GRAMA2=[.38,.54,.3],PEDRA=[.72,.64,.52],PEDRA2=[.64,.56,.46],RUA=[.5,.42,.36],MADEIRA=[.42,.28,.16],FERRO=[.16,.16,.18];
 caixa(solo,124,.1,80,20,-.05,154,GRAMA);                 // gramado do bairro
 caixa(solo,16,.1,34,20,-.04,117,RUA);                    // avenida que liga à biblioteca
 caixa(solo,7,.12,30,20,0,121,PEDRA2);
 cil(pedra,RAIO,.12,CENTRO.x,.02,CENTRO.z,PEDRA,40);      // a praça grande
 cil(pedra,RAIO-3,.14,CENTRO.x,.03,CENTRO.z,PEDRA2,40);
 cil(pedra,7,.2,CENTRO.x,.06,CENTRO.z,PEDRA,28);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;caixa(pedra,1.1,.16,RAIO-4,CENTRO.x+Math.sin(a)*(RAIO/2+2),.05,CENTRO.z+Math.cos(a)*(RAIO/2+2),i%2?PEDRA2:PEDRA,a)}
 // fonte central com água
 cil(pedra,4.6,.9,CENTRO.x,.45,CENTRO.z,[.6,.56,.5],24);cil(luz,4.1,.16,CENTRO.x,.86,CENTRO.z,[.35,.65,.85],24);
 cil(pedra,.5,2.6,CENTRO.x,1.6,CENTRO.z,[.62,.58,.52],12);cil(pedra,1.7,.35,CENTRO.x,2.9,CENTRO.z,[.66,.62,.56],18);
 esfera(luz,.55,CENTRO.x,3.6,CENTRO.z,[.75,.9,1]);
 // árvores, bancos, postes da praça
 const postesPraca=[];
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26,x=CENTRO.x+Math.sin(a)*(RAIO+4.5),z=CENTRO.z+Math.cos(a)*(RAIO+4.5);
  cil(pedra,.28,2.6,x,1.3,z,[.36,.24,.15],8);esfera(pedra,2.1,x,4.1,z,i%2?[.24,.44,.22]:[.3,.5,.26]);esfera(pedra,1.5,x+1.1,3.4,z+.6,[.34,.54,.3])}
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=CENTRO.x+Math.sin(a)*(RAIO-2.2),z=CENTRO.z+Math.cos(a)*(RAIO-2.2);
  caixa(pedra,2.2,.14,.6,x,.55,z,MADEIRA,a+Math.PI/2);caixa(pedra,2.2,.5,.12,x-Math.sin(a)*.28,.95,z-Math.cos(a)*.28,MADEIRA,a+Math.PI/2);
  caixa(pedra,.14,.55,.55,x+Math.cos(a)*.9,.28,z-Math.sin(a)*.9,FERRO,a);caixa(pedra,.14,.55,.55,x-Math.cos(a)*.9,.28,z+Math.sin(a)*.9,FERRO,a)}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.4,x=CENTRO.x+Math.sin(a)*(RAIO-5),z=CENTRO.z+Math.cos(a)*(RAIO-5);postesPraca.push({x,z,topo:new V(x,4.35,z)});
  cil(pedra,.09,4.2,x,2.1,z,FERRO,8);esfera(luz,.34,x,4.35,z,[1,.78,.42]);cil(pedra,.5,.18,x,4.78,z,FERRO,10)}
 // palco do show, ao norte da praça
 const palcoL=[];caixa(palcoL,16,1,7,20,.5,170,MADEIRA);caixa(palcoL,16,.25,7.6,20,1.05,170,[.55,.36,.2]);
 for(const s of[-1,1]){caixa(palcoL,.35,6,.35,20+s*7.6,3,167.2,FERRO);caixa(palcoL,.35,6,.35,20+s*7.6,3,172.8,FERRO)}
 caixa(palcoL,16.4,.3,6.4,20,6.1,170,[.5,.18,.3]);caixa(palcoL,15,4.6,.25,20,3.4,173.2,[.42,.16,.34]);
 for(let i=0;i<7;i++)esfera(luz,.22,14+i*2,5.7,167.1,[1,.7,.35]);
 palco=junta(palcoL,'palco_praca_grande');
 // barracas da feira da praça
 const barraL=[];const BARRACAS=[];
 for(let i=0;i<6;i++){const a=2.25+i*.36,x=CENTRO.x+Math.sin(a)*(RAIO-8),z=CENTRO.z+Math.cos(a)*(RAIO-8),ry=a+Math.PI;
  BARRACAS.push({x,z,ry,item:['biscoito','elixir','cha'][i%3],preco:[6,14,11][i%3]});
  const c=Math.cos(ry),s=Math.sin(ry),loc=(dx,dz)=>[x+c*dx+s*dz,z-s*dx+c*dz];
  let q=loc(0,0);caixa(barraL,3.2,1,1.4,q[0],.5,q[1],MADEIRA,ry);
  for(const dx of[-1.5,1.5])for(const dz of[-.8,.8]){q=loc(dx,dz);caixa(barraL,.12,2.7,.12,q[0],1.35,q[1],MADEIRA,ry)}
  q=loc(0,0);caixa(barraL,3.7,.14,2.3,q[0],2.85,q[1],[.72,.3,.24,.2,.5,.34,.3,.42,.66][i%3]?[[.72,.3,.24],[.2,.5,.34],[.3,.42,.66]][i%3]:[.72,.3,.24],ry,0,.16);
  for(let j=0;j<4;j++){q=loc(-1.1+j*.72,.1);esfera(barraL,.24,q[0],1.2,q[1],[[.85,.5,.2],[.5,.75,.9],[.8,.35,.45],[.95,.8,.35]][(i+j)%4])}}
 barracas=junta(barraL,'feira_praca_grande');
 // lanternas do festival em volta da fonte
 const lantL=[];const LANT=[];
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=CENTRO.x+Math.sin(a)*10.5,z=CENTRO.z+Math.cos(a)*10.5;LANT.push({x,z,acesa:false});
  cil(lantL,.07,2.5,x,1.25,z,FERRO,7);esfera(lantL,.42,x,2.75,z,[.45,.4,.5])}
 lanternas=junta(lantL,'lanternas_festival');
 const lantAcesas=[];
 // prédios
 const predL=[],janelaL=[];
 for(const p of PREDIOS){const c=Math.cos(p.ry),s=Math.sin(p.ry),loc=(dx,dy,dz)=>[p.x+c*dx+s*dz,dy,p.z-s*dx+c*dz];
  let q=loc(0,p.h/2,0);caixa(predL,p.w,p.h,p.d,q[0],q[1],q[2],p.cor,p.ry);
  q=loc(0,p.h+.35,0);caixa(predL,p.w+1.2,.7,p.d+1.2,q[0],q[1],q[2],p.cor.map(v=>v*.82),p.ry);
  for(const sg of[-1,1]){q=loc(0,p.h+1.7,sg*p.d/4);caixa(predL,p.w+1.6,.28,p.d/2+1.4,q[0],q[1],q[2],p.telha,p.ry,0,sg*.62)}
  q=loc(0,1.55,p.d/2+.06);caixa(predL,2.1,3.1,.18,q[0],q[1],q[2],[.3,.18,.1],p.ry);
  q=loc(0,3.55,p.d/2+.1);caixa(predL,Math.min(p.w-2,8),.85,.16,q[0],q[1],q[2],p.telha,p.ry);
  for(let andar=0;andar<Math.floor(p.h/3.4);andar++)for(let j=0;j<Math.floor(p.w/3);j++){const dx=-p.w/2+2+j*3;if(andar===0&&Math.abs(dx)<1.8)continue;
   q=loc(dx,2.2+andar*3.4,p.d/2+.07);caixa(janelaL,1.15,1.6,.1,q[0],q[1],q[2],[1,.8,.5],p.ry)}
  for(const sg of[-1,1]){q=loc(sg*(p.w/2+.07),p.h*.55,0);caixa(janelaL,.1,1.6,1.15,q[0],q[1],q[2],[1,.8,.5],p.ry)}
  q=loc(p.w/2-1.4,p.h+2.2,-p.d/4);caixa(predL,.8,2.2,.8,q[0],q[1],q[2],[.55,.4,.34],p.ry)}
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,x=CENTRO.x+Math.sin(a)*62,z=CENTRO.z+Math.cos(a)*58;
  if(z<118)continue;cil(pedra,9,7,x,2.2,z,[.26,.42,.26],10,2.5);esfera(pedra,5,x+4,5.5,z+2,[.3,.48,.28])}
 for(const s of[-1,1]){caixa(pedra,.7,6.5,.7,20+s*6.4,3.25,113,[.55,.46,.38]);esfera(luz,.4,20+s*6.4,6.9,113,[1,.78,.42])}
 caixa(pedra,13.6,.8,.8,20,6.7,113,[.5,.36,.24]);caixa(pedra,7,1,.25,20,5.7,112.6,[.42,.2,.3]);

 // ---------- canal a oeste da Praça Grande ----------
 caixa(solo,26,.1,76,-42,-.05,156,GRAMA2);
 caixa(pedra,9,.14,72,-39,.02,156,[.35,.65,.9]);                 // água do canal
 caixa(pedra,1.2,.7,72,-34.2,.3,156,PEDRA2);caixa(pedra,1.2,.7,72,-43.8,.3,156,PEDRA2);
 caixa(pedra,4,.16,72,-31.6,.06,156,PEDRA);                    // caminho de sirga
 for(const bz of[140,164]){caixa(pedra,13,.35,3.4,-39,.55,bz,MADEIRA);
  for(const sg of[-1,1])caixa(pedra,13,.14,.18,-39,1.25,bz+sg*1.6,MADEIRA);
  for(const bx of[-43,-39,-35])caixa(pedra,.35,1.1,.35,bx,.2,bz,FERRO)}
 for(let i=0;i<26;i++){const z=124+i*2.7,x=i%2?-35.2:-42.8;
  cil(pedra,.05,1.5,x,.7,z,[.3,.52,.3],6);esfera(pedra,.22,x,1.55,z,[.55,.62,.34])}
 // eclusa ao norte do canal
 caixa(pedra,10,2.6,1.2,-39,1.1,190,[.5,.46,.42]);
 for(const sg of[-1,1]){caixa(pedra,4.6,2.2,.3,-39+sg*2.2,1,188.6,MADEIRA,sg*.5);
  cil(pedra,.16,3.4,-39+sg*4.6,1.7,188.6,FERRO,8);esfera(luz,.3,-39+sg*4.6,3.6,188.6,[1,.78,.42])}
 caixa(pedra,5,.3,3,-31.5,.18,132,MADEIRA);                    // píer do barco
 const barcoL=[];caixa(barcoL,2.2,.7,6.5,0,.35,0,[.5,.3,.18]);
 caixa(barcoL,1.8,.5,1.6,0,.75,-2.2,[.62,.4,.24]);caixa(barcoL,1.8,.16,3.4,0,1.35,.4,[.72,.3,.24]);
 for(const sg of[-1,1])caixa(barcoL,.14,1.1,.14,sg*.8,.95,.4,MADEIRA);
 esfera(barcoL,.24,0,1.7,-3,[1,.78,.42]);
 const barco=junta(barcoL,'barco_canal');barco.visible=false;
 let passeio=null;
 const mSolo=junta(solo,'solo_praca_grande'),mPedra=junta(pedra,'praca_grande'),mPred=junta(predL,'predios_praca_grande'),mLuz=junta([...luz,...janelaL],'luzes_praca_grande',mtLuz);
 const bairro=[mSolo,mPedra,mPred,mLuz,palco,barracas,lanternas,barco].filter(Boolean);

 // ---------- interiores ----------
 const interiores=new Map();
 for(const p of PREDIOS){const l=[],ll=[],ix=p.ix;
  caixa(l,19,.12,15,ix,-.06,0,[.58,.46,.34]);caixa(l,19,4.8,.35,ix,2.4,7.2,p.cor.map(v=>v*.9));
  caixa(l,.35,4.8,15,ix-9.4,2.4,0,p.cor.map(v=>v*.82));caixa(l,.35,4.8,15,ix+9.4,2.4,0,p.cor.map(v=>v*.82));
  caixa(l,8,4.8,.35,ix-5.5,2.4,-7.2,p.cor.map(v=>v*.9));caixa(l,8,4.8,.35,ix+5.5,2.4,-7.2,p.cor.map(v=>v*.9));
  caixa(l,3,1.7,.35,ix,3.95,-7.2,p.cor.map(v=>v*.9));
  for(let j=0;j<4;j++)caixa(ll,1.5,1.9,.1,ix-6.6+j*4.4,2.9,7.0,[1,.82,.52]);
  for(let j=0;j<5;j++)esfera(ll,.2,ix-6+j*3,4.25,0,[1,.76,.4]);
  // mobília por tipo
  if(p.id==='teatro'){caixa(l,13,1,4.5,ix,.5,4.6,MADEIRA);caixa(l,13,3.6,.3,ix,2.8,6.8,[.5,.16,.3]);
   for(let r=0;r<3;r++)for(let j=0;j<6;j++)caixa(l,1.1,.55,.9,ix-5+j*2,.35,-3.4+r*1.7,[.55,.2,.28])}
  else if(p.id==='mercado'||p.id==='flores'){for(let j=0;j<3;j++){caixa(l,4.6,1.05,1.5,ix-5.4+j*5.4,.53,2.8,MADEIRA);
    for(let q=0;q<5;q++)esfera(l,.3,ix-7+j*5.4+q*.85,1.35,2.8,[[.9,.55,.2],[.5,.8,.9],[.85,.4,.5],[.95,.85,.4],[.6,.85,.5]][q])}
   caixa(l,10,1.1,1.3,ix,.55,5.8,MADEIRA)}
  else if(p.id==='torre'){cil(l,2.2,3.4,ix,1.7,4.4,[.4,.34,.58],16);for(let j=0;j<6;j++){const a=j/6*Math.PI*2;esfera(ll,.3,ix+Math.sin(a)*2.5,3.9,4.4+Math.cos(a)*2.5,[.75,.55,1])}
   for(let j=0;j<4;j++)caixa(l,1.2,2.6,.7,ix-7+j*4.6,1.3,6.4,[.36,.28,.2])}
  else if(p.id==='cha'){for(let j=0;j<4;j++){const x=ix-5.4+(j%2)*10.8,z=-1.5+Math.floor(j/2)*4.6;cil(l,1.05,.12,x,.82,z,[.85,.8,.72],14);cil(l,.12,.8,x,.4,z,FERRO,8);
    caixa(l,.75,.8,.75,x-1.5,.4,z,[.5,.36,.24]);caixa(l,.75,.8,.75,x+1.5,.4,z,[.5,.36,.24])}caixa(l,11,1.1,1.3,ix,.55,5.9,MADEIRA)}
  else if(p.id==='oficina'){for(let j=0;j<3;j++){caixa(l,3.6,.95,1.5,ix-5+j*5,.48,3.4,[.42,.4,.38]);
    cil(l,.55,.28,ix-6+j*5,1.25,3.4,FERRO,14);cil(l,.55,.28,ix-4+j*5,1.25,3.4,FERRO,14)}caixa(l,12,2.2,.4,ix,1.6,6.7,[.5,.44,.38])}
  else{for(let j=0;j<5;j++){caixa(l,3.1,3.4,.65,ix-7+j*3.5,1.7,6.5,MADEIRA);
    for(let q=0;q<6;q++)caixa(l,.34,1.15,.4,ix-8.1+j*3.5+q*.45,1.15,6.1,[[.6,.25,.2],[.25,.4,.6],[.3,.55,.35],[.75,.6,.3],[.5,.3,.6],[.7,.45,.25]][q])}
   caixa(l,5,.9,2,ix,.45,1.5,MADEIRA)}
  const m=junta(l,'interior_'+p.id),ml=junta(ll,'interior_luz_'+p.id,mtLuz);
  interiores.set(p.id,[m,ml].filter(Boolean))}


 // ---------- segredos: seis fragmentos, página perdida e sala oculta ----------
 const salaL=[],salaLuz=[];
 caixa(salaL,19,.12,15,2050,-.06,0,[.42,.36,.3]);caixa(salaL,19,4.8,.35,2050,2.4,7.2,[.4,.34,.44]);
 caixa(salaL,.35,4.8,15,2040.6,2.4,0,[.36,.3,.4]);caixa(salaL,.35,4.8,15,2059.4,2.4,0,[.36,.3,.4]);
 caixa(salaL,8,4.8,.35,2044.5,2.4,-7.2,[.4,.34,.44]);caixa(salaL,8,4.8,.35,2055.5,2.4,-7.2,[.4,.34,.44]);
 caixa(salaL,3,1.7,.35,2050,3.95,-7.2,[.4,.34,.44]);
 cil(salaL,1.1,1.1,2050,.55,4.6,[.55,.48,.4],14);
 caixa(salaLuz,1.3,.08,.95,2050,1.18,4.6,[1,.9,.66]);
 for(let j=0;j<6;j++){const a=j/6*Math.PI*2;esfera(salaLuz,.26,2050+Math.sin(a)*3.4,2.6,4.6+Math.cos(a)*3.4,[.75,.55,1])}
 for(let j=0;j<4;j++)caixa(salaL,2.6,3.2,.6,2043.5+j*4.4,1.6,6.6,MADEIRA);
 const salaOculta=[junta(salaL,'sala_oculta'),junta(salaLuz,'sala_oculta_luz',mtLuz)].filter(Boolean);
 const FRAGMENTOS=[
  {id:'canal',nome:'fragmento do canal',x:-39,z:140,txt:'“...onde a água passa devagar, a página dorme em seis pedaços...”'},
  {id:'poste',nome:'fragmento do poste',x:-4,z:-2,noite:true,txt:'“...quem guarda a luz dos postes guarda também o caminho...”'},
  {id:'fonte',nome:'fragmento da fonte',x:20,z:147.4,txt:'“...a fonte da praça grande ouve desejos e devolve segredos...”'},
  {id:'teatro',nome:'fragmento do teatro',dentro:'teatro',txt:'“...no palco, a verdade entra disfarçada de ensaio...”'},
  {id:'sebo',nome:'fragmento do sebo',dentro:'livros',txt:'“...entre livros usados, o vento escondeu o que faltava...”'},
  {id:'torre',nome:'fragmento da torre',dentro:'torre',txt:'“...as runas cantam juntas quando a página está inteira...”'},
 ];
 Ex.fragmentos=Ex.fragmentos||[];
 const fragMeshes=FRAGMENTOS.map((f,i)=>{const l=[];
  if(!f.dentro){esfera(l,.3,f.x,1.15,f.z,[1,.85,.45]);cil(l,.05,.9,f.x,.5,f.z,FERRO,6)}
  const m=l.length?junta(l,'fragmento_'+f.id,mtLuz):null;if(m)m.visible=false;return m});
 const pegarFragmento=f=>{Ex.fragmentos.push(f.id);const i=FRAGMENTOS.indexOf(f);
  if(fragMeshes[i]){fragMeshes[i].visible=false;fragMeshes[i].setEnabled(false)}
  X.explodir(eu().add(new V(0,1.2,0)),110,OURO,1.5);som.brilho([659,880,1174,1568],.055);
  navigator.vibrate?.([20,40,30]);
  const n=Ex.fragmentos.length;
  I.dica('Fragmento da página perdida ('+n+' de 6): '+f.txt+(n>=6?' A fonte da Praça Grande está chamando…':''),9);
  Ex.mudou?.()};
 // ---------- personagens novos no padrão original ----------
 // Donos e público usam o mesmo sistema dos moradores do Claude (gente.js):
 // malha com ossos, rosto, cabelo, roupa e gestos. Nada de figura simplificada.
 const BASES={teatro:'livia',mercado:'otavio',torre:'iris',cha:'celeste',
  oficina:'beto',livros:'baltazar',flores:'nara'};
 const donos={};
 const tintDe=roupa=>roupa.map(v=>.55+.45*v).concat([.85,.8,.75]);
 const montarPersonagens=()=>{if(donos.teatro||!Ge.clonar)return;
  for(const p of PREDIOS){const e=Ge.clonar(BASES[p.id],'dono_'+p.id,tintDe(p.roupa));
   if(!e)continue;e.m.p.set(p.ix+3.4,0,4.9);e.m.giro=Math.PI;
   e.m.fazer(p.id==='oficina'||p.id==='flores'?'Maos':'Idle',.4);
   donos[p.id]=e}
  const bases=['celeste','otavio','livia','nara','tome','zuleica','cirilo','guiomar','dora','valdemar','anselmo','iris'];
  const CORES=[[.7,.3,.25],[.25,.45,.7],[.3,.6,.35],[.75,.6,.25],[.55,.35,.7],[.8,.5,.3]];
  for(let i=0;i<12;i++){const e=Ge.clonar(bases[i],'publico_'+i,tintDe(CORES[i%6]));
   if(e)multidao.push({e,fase:i*1.7,x:0,z:0,ry:0})}};
 {const a=Ge.eventos.pronto;Ge.eventos.pronto=()=>{a?.();montarPersonagens()}}
 if(Ge.pronto)montarPersonagens();
 const porMultidao=(cx,cz,raio,olhar)=>{multidao.forEach((q,i)=>{const a=i/multidao.length*Math.PI*2;q.x=cx+Math.sin(a)*raio*(0.75+((i*37)%10)/22);q.z=cz+Math.cos(a)*raio*(0.75+((i*53)%10)/22);
  q.ry=Math.atan2(olhar.x-q.x,olhar.z-q.z);q.e.visivel=true;
  q.e.m.p.set(q.x,0,q.z);q.e.m.giro=q.ry;
  q.e.m.fazer(i%3===0?'Aceno':i%3===1?'Fala1':'Idle',.4,1.15)})};
 const tirarMultidao=()=>{for(const q of multidao)q.e.visivel=false};

 // ---------- área jogável e colisores ----------
 M.dados.limites.area.push([12,102,28,136],[-34,124,74,192],[-52,120,-28,196],[2050-9,-8,2050+9,8]);
 for(const p of PREDIOS)M.dados.limites.area.push([p.ix-8.8,-6.8,p.ix+8.8,6.8]);
 const colisores=[{c:[20,-.55,154],m:[62,.55,40]},{c:[20,-.55,117],m:[9,.55,18]},
  {c:[CENTRO.x,.45,CENTRO.z],m:[4.6,.45,4.6],r:4.6},
  ...PREDIOS.map(p=>({c:[p.x,p.h/2,p.z],m:[p.w/2,p.h/2,p.d/2],ry:p.ry})),
  {c:[20,.55,170],m:[8,.55,3.5]}];
 for(const p of PREDIOS){const ix=p.ix;colisores.push(
  {c:[ix,-.55,0],m:[9.6,.55,7.6]},{c:[ix,2.4,7.2],m:[9.6,2.4,.3]},
  {c:[ix-9.4,2.4,0],m:[.3,2.4,7.6]},{c:[ix+9.4,2.4,0],m:[.3,2.4,7.6]},
  {c:[ix-5.5,2.4,-7.2],m:[4,2.4,.3]},{c:[ix+5.5,2.4,-7.2],m:[4,2.4,.3]})}
 colisores.push({c:[-34.2,.5,156],m:[.5,.9,36]},{c:[-43.8,.5,156],m:[.5,.9,36]},
  {c:[-42,-.55,156],m:[14,.55,40]},{c:[-39,1.1,190],m:[5,1.4,.7]},
  {c:[2050,-.55,0],m:[9.6,.55,7.6]},{c:[2050,2.4,7.2],m:[9.6,2.4,.3]},
  {c:[2040.6,2.4,0],m:[.3,2.4,7.6]},{c:[2059.4,2.4,0],m:[.3,2.4,7.6]},
  {c:[2044.5,2.4,-7.2],m:[4,2.4,.3]},{c:[2055.5,2.4,-7.2],m:[4,2.4,.3]});
 F.caixasFixas(colisores,'praca_grande');

 // ---------- eventos com hora ----------
 const EVENTOS=[
  {id:'show',nome:'Show no palco da Praça Grande',ini:10,fim:11.5,onde:{x:20,z:163}},
  {id:'piquenique',nome:'Piquenique de domingo no canal',ini:11,fim:13.5,onde:{x:-31.5,z:140}},
  {id:'feira',nome:'Feira da Praça Grande',ini:12,fim:14.5,onde:{x:CENTRO.x,z:CENTRO.z-13}},
  {id:'festival',nome:'Festival de Magia',ini:16,fim:18.5,onde:{x:CENTRO.x,z:CENTRO.z}},
 ];
 const estreia=()=>Re.semana()===5,feiraGrande=()=>Re.semana()===6,festivalHoje=()=>Re.dia%2===0;
 const eventoDe=()=>EVENTOS.find(e=>{if(e.id==='feira'&&Ex.chuva)return false;if(Re.hora<e.ini||Re.hora>=(e.id==='feira'&&feiraGrande()?16.5:e.fim))return false;
  if(e.id==='festival')return festivalHoje();if(e.id==='piquenique')return Re.semana()===0;return true})||null;
 Ex.calendario={estreia,feiraGrande,festivalHoje,hoje:()=>({dia:Re.nome(),estreia:estreia(),feiraGrande:feiraGrande(),festival:festivalHoje(),piquenique:Re.semana()===0})};
 const pagar=(v,txt)=>{W.dinheiro+=v;I.saldo(W.dinheiro,v);I.dica(txt,6);som.brilho([784,988,1318],.05);navigator.vibrate?.([20,40,30]);Ex.mudou?.()};

 const acaoInterior=p=>{
  const hoje=Ex.feitos[p.id]===Re.dia;
  if(p.id==='mercado')return{t:'Comprar Elixir de Ímpeto, '+reais(A.val(18)),f:()=>{if(A.comprarPocao('elixir'))I.dica('Elixir de Ímpeto na mochila',4);else I.dica('Não deu: mochila cheia ou falta dinheiro',4)}};
  if(p.id==='cha')return{t:'Tomar chá e bolo, '+reais(A.val(8)),f:()=>{if(A.servir('bolo'))I.dica('Bolo de canela: vida aos poucos nas lutas, por 10 minutos',5);else I.dica('Falta dinheiro para o bolo',4)}};
  if(p.id==='flores')return{t:'Comprar um buquê, R$ 9',f:()=>{if(W.dinheiro<9){I.dica('Faltam '+reais(9-W.dinheiro),3);return}
   W.dinheiro-=9;I.saldo(W.dinheiro);if(A.darSorte())I.dica('Buquê comprado. Flor desejou sorte: o próximo serviço paga 30% a mais',6);else I.dica('Buquê comprado. A praça ficou mais bonita',5);Ex.mudou?.()}};
  if(hoje)return{t:p.npc+' já ajudou hoje',f:()=>I.dica('Volte amanhã: '+p.nome+' tem novidade todo dia',4)};
  if(p.id==='teatro')return{t:'Assistir ao ensaio com '+p.npc,f:()=>{Ex.feitos[p.id]=Re.dia;
   O.cena({quem:p.npc,oficio:p.nome,paginas:['Você chegou bem na hora do ensaio! Sente-se onde quiser.','A peça de hoje fala de uma praça que aprendeu a guardar a luz do dia para a noite.','Obrigada por assistir. A bilheteria separou isto para você.'],
    fim:()=>pagar(estreia()?30:18,estreia()?'Estreia de sexta assistida! Você ganhou R$ 30 da bilheteria':'Ensaio assistido. Você ganhou R$ 18 da bilheteria')})}};
  if(p.id==='torre')return{t:'Tocar as runas com '+p.npc,f:()=>{runas={n:0,t:0,alvo:1.2};I.dica('Toque na runa quando ela brilhar: use o botão de ação no instante certo, três vezes',6)}};
  if(p.id==='oficina')return{t:'Pedir revisão com '+p.npc,f:()=>{Ex.feitos[p.id]=Re.dia;
   O.cena({quem:p.npc,oficio:p.nome,paginas:['Deixa eu olhar suas botas e a correia da mochila… pronto, apertado e lubrificado.','Quem anda pela cidade inteira merece andar leve. Hoje é por conta da casa.'],
    fim:()=>{if(A.servir('oleo'))I.dica('Revisão feita: o carro arranca mais forte por 10 minutos',6);else pagar(10,'Revisão feita. Beto ainda pagou R$ 10 pelo teste')}})}};
  return{t:'Folhear um livro raro com '+p.npc,f:()=>{Ex.feitos[p.id]=Re.dia;
   O.cena({quem:p.npc,oficio:p.nome,paginas:['Este aqui não está à venda. Conta de seis fragmentos de uma página que o vento espalhou pela cidade.','Dizem que um fragmento dorme onde a água passa devagar, outro onde os postes guardam luz.','Guarde a história. Ela ainda vai servir.'],
    fim:()=>pagar(12,'Você leu o livro raro e ganhou R$ 12 ajudando a arrumar a prateleira')})}}};

 const entrar=p=>{Ex.dentroFlag=true;Ex.dentroId=p.id;Ex.visitou=true;
  for(const m of bairro)m.setEnabled(false);tirarMultidao();
  for(const[id,ms]of interiores)for(const m of ms)m.setEnabled(id===p.id);
  P.ir(new V(p.ix,.1,-5.2),0);C.giro=0;I.dica(p.nome+' — '+p.oficio,4);Ex.mudou?.()};
 const sair=()=>{const eraSala=Ex.dentroId==='sala_oculta';
  const p=PREDIOS.find(x=>x.id===Ex.dentroId);Ex.dentroFlag=false;Ex.dentroId=null;runas=null;
  for(const ms of interiores.values())for(const m of ms)m.setEnabled(false);
  for(const m of salaOculta)m.setEnabled(false);
  if(eraSala){P.ir(new V(20,.1,145.5),Math.PI);C.giro=Math.PI;return}
  P.ir(new V(p.porta.x,.1,p.porta.z),p.ry+Math.PI);C.giro=p.ry+Math.PI};
 const entrarSala=()=>{Ex.dentroFlag=true;Ex.dentroId='sala_oculta';
  for(const m of bairro)m.setEnabled(false);tirarMultidao();
  for(const m of salaOculta)m.setEnabled(true);
  P.ir(new V(2050,.1,-5.2),0);C.giro=0;I.dica('Sala oculta sob a fonte da Praça Grande',5)};

 Ex.contexto=()=>{
  if(D.atual||P.voando||O.aberta)return null;const p=eu();
  if(Ex.dentroFlag&&Ex.dentroId==='sala_oculta'){
   if(Math.abs(p.x-2050)<1.6&&p.z<-5.4)return{t:'Sair para a Praça Grande',f:sair};
   if(dist(p,2050,4.6)<2.4)return{t:Ex.pagina?'Relêr a página perdida':'Ler a página perdida',f:()=>{
    O.cena({quem:'Página perdida',oficio:'inteira, enfim',paginas:[
     '“Onde a água passa devagar, a página dorme em seis pedaços. Quem guarda a luz dos postes guarda também o caminho.”',
     '“A fonte ouve desejos, o palco disfarça a verdade, os livros escondem o vento e as runas cantam juntas.”',
     '“Quem juntou os seis pedaços não achou um tesouro: achou a cidade inteira, de dia e de noite.”'],
     fim:()=>{if(!Ex.pagina){Ex.pagina=true;const nome=A.ganhar('dourado');
      pagar(200,'Página perdida lida: R$ 200'+(nome?' e um '+nome:''))}}})}};
   return null}
  if(Ex.dentroFlag){const pred=PREDIOS.find(x=>x.id===Ex.dentroId);
   const frag=FRAGMENTOS.find(f=>f.dentro===pred.id&&!Ex.fragmentos.includes(f.id));
   if(frag&&dist(p,pred.ix-3.4,4.6)<2.8)return{t:'Pegar o '+frag.nome,f:()=>pegarFragmento(frag)};
   if(Math.abs(p.x-pred.ix)<1.6&&p.z<-5.4)return{t:'Sair para a Praça Grande',f:sair};
   if(runas)return{t:'Tocar a runa ('+(runas.n+1)+' de 3)',f:()=>{
     if(Math.abs(runas.t-runas.alvo)<.45){runas.n++;X.explodir(new V(pred.ix,3.6,4.4),90,ROXO,1.4);som.brilho([659,880,1174],.05);
      if(runas.n>=3){runas=null;Ex.feitos.torre=Re.dia;pagar(42,'As três runas cantaram juntas. Você ganhou R$ 42 do Festival')}
      else{runas.t=0;runas.alvo=1+Math.random()*1.2;I.dica('Boa! Espere a próxima runa brilhar…',3)}}
     else{I.dica('Cedo ou tarde demais. Espere o brilho e toque de novo',3);runas.t=0;runas.alvo=1+Math.random()*1.2}}};
   if(dist(p,pred.ix+3.4,4.9)<2.6)return acaoInterior(pred);
   return null}
  if(k.dentroBase())return null;
  for(const pred of PREDIOS)if(dist(p,pred.porta.x,pred.porta.z)<2.1&&p.y<2.5)
   return{t:'Entrar: '+pred.nome,f:()=>entrar(pred)};
  for(const f of FRAGMENTOS){if(f.dentro||Ex.fragmentos.includes(f.id))continue;
   if(dist(p,f.x,f.z)<2.2&&p.y<3){
    if(f.noite&&!Re.noite())return{t:'Algo brilha no poste… à noite',f:()=>I.dica('Volte depois das 19h: o fragmento do poste só aparece à noite',5)};
    return{t:'Pegar o '+f.nome,f:()=>pegarFragmento(f)}}}
  if(dist(p,20,147.4)<3&&p.y<3&&Ex.fragmentos.length>=6)
   return{t:'Descer à sala oculta',f:entrarSala};
  if(dist(p,-31.5,132)<2.6&&p.y<3&&!passeio)
   return{t:'Passear de barco pelo canal',f:()=>{passeio={t:0};I.dica('O barco desliza pelo canal. Aproveite a vista!',5);som.brilho([523,659,784],.04)}};
  if(!festivalHoje()&&Re.hora>=16&&Re.hora<18.5&&dist(p,CENTRO.x,CENTRO.z)<18&&p.y<3)
   return{t:'Festival de Magia: hoje não tem',f:()=>I.dica('O Festival de Magia acontece em dias pares, às 16h. Amanhã tem lanternas acesas',6)};
  const ev=eventoDe();
  if(ev&&ev.id==='piquenique'&&dist(p,ev.onde.x,ev.onde.z)<10&&p.y<3){
   if(Ex.eventoFeito.piquenique===Re.dia)return{t:'Piquenique de hoje já aproveitado',f:()=>I.dica('Domingo que vem tem piquenique de novo no canal',4)};
   return{t:'Participar do piquenique no canal',f:()=>{Ex.eventoFeito.piquenique=Re.dia;
    O.cena({quem:'Vizinhos da Praça Grande',oficio:'piquenique de domingo',paginas:['Senta aqui, tem bolo de canela e chá gelado para todo mundo.','Domingo no canal é assim: ninguém tem pressa e o barco passa devagar.'],fim:()=>pagar(20,'Piquenique aproveitado: R$ 20 de gorjeta dos vizinhos')})}}}
  if(ev&&dist(p,ev.onde.x,ev.onde.z)<18&&p.y<3){
   if(ev.id==='show'){if(show)return{t:'Bater palma no ritmo ('+(show.n+1)+' de '+(estreia()?5:4)+')',f:()=>{
      if(Math.abs(show.t-show.alvo)<.5){show.n++;X.explodir(new V(20,3.4,169),80,OURO,1.3);som.brilho([523,659,784],.05);
       if(show.n>=(estreia()?5:4)){show=null;Ex.eventoFeito.show=Re.dia;pagar(estreia()?45:30,estreia()?'Estreia de sexta aplaudida de pé! Você ganhou R$ 45':'O público aplaudiu junto! Você ganhou R$ 30 do show')}
       else{show.t=0;show.alvo=1.1+Math.random()*.9;I.dica('Isso! Prepare a próxima palma…',2.5)}}
      else{I.dica('Fora do ritmo. Espere a nota brilhar',2.5);show.t=0;show.alvo=1.1+Math.random()*.9}}};
    if(Ex.eventoFeito.show===Re.dia)return{t:'Show de hoje já aplaudido',f:()=>I.dica('Amanhã tem show de novo, às 10h',4)};
    return{t:'Participar do show',f:()=>{show={n:0,t:0,alvo:1.4};I.dica('Bata palma com o botão de ação quando a nota brilhar, quatro vezes',6)}}}
   if(ev.id==='feira'){for(const b of BARRACAS){const fx=b.x+Math.sin(b.ry)*1.6,fz=b.z+Math.cos(b.ry)*1.6;
     if(dist(p,fx,fz)<1.8)return{t:'Comprar na feira'+(feiraGrande()?' grande de sábado':'')+', '+reais(Math.round(A.val(b.preco)*(feiraGrande()?.8:1))),f:()=>{const preco=Math.round(A.val(b.preco)*(feiraGrande()?.8:1));
       if(W.dinheiro<preco){I.dica('Falta dinheiro',3);return}
       W.dinheiro-=preco;I.saldo(W.dinheiro);const nome=A.ganhar(b.item);
       I.dica(nome?nome+' na mochila, preço de feira':'Mochila cheia desse item; o feirante devolveu o dinheiro',4);
       if(!nome){W.dinheiro+=preco;I.saldo(W.dinheiro)}Ex.mudou?.()}}}}
   if(ev.id==='festival'){const apagada=LANT.find(l=>!l.acesa);
    if(!apagada)return{t:'Festival aceso',f:()=>I.dica('Todas as lanternas acesas. Amanhã, às 16h, tem mais',4)};
    if(dist(p,apagada.x,apagada.z)<2.4)return{t:'Acender a lanterna do festival',f:()=>{
      apagada.acesa=true;const l=[];esfera(l,.46,apagada.x,2.75,apagada.z,[1,.72,.3]);
      const m=junta(l,'lanterna_acesa',mtLuz);m.setEnabled(true);lantAcesas.push(m);
      X.explodir(new V(apagada.x,2.9,apagada.z),70,OURO,1.2);som.brilho([784,1047],.045);
      const n=LANT.filter(x=>x.acesa).length;
      if(n>=LANT.length){Ex.eventoFeito.festival=Re.dia;pagar(55,'Festival completo: dez lanternas acesas. Você ganhou R$ 55')}
      else I.dica('Lanterna acesa: '+n+' de '+LANT.length,3);Ex.mudou?.()}}}}
  return null};

 Ex.marca=()=>{if(Ex.dentroFlag||k.dentroBase())return[];
  const l=[{nome:'Praça Grande',sempre:1,x:CENTRO.x,z:CENTRO.z,cor:'#ffc35e',r:8}];
  const ev=eventoDe();if(ev)l.push({nome:ev.nome,sempre:1,x:ev.onde.x,z:ev.onde.z,cor:'#ff9a5e',r:7});
  if(Re.noite())for(const e of criaturas)if(e.vivo()&&e.acordado)l.push({nome:'Mariposa de poste',sempre:1,x:e.p.x,z:e.p.z,cor:'#b48cff',r:6});
  return l};
 Ex.objetivo=()=>{const n=Ex.fragmentos.length;
  if(Ex.pagina||!n)return false;
  I.objetivo('A página perdida',n>=6?'Desça à sala oculta pela fonte da Praça Grande':
   n+' de 6 fragmentos achados. O sebo da Praça Grande sabe da história');return true};
 Ex.dados=()=>({visitou:Ex.visitou,feitos:Ex.feitos,eventoFeito:Ex.eventoFeito,
  lanternas:LANT.map(l=>l.acesa?1:0),criaturasVencidas:Ex.criaturasVencidas||0,fragmentos:Ex.fragmentos,pagina:!!Ex.pagina});
 Ex.restaurar=d=>{if(!d)return;Ex.visitou=!!d.visitou;Ex.feitos=d.feitos||{};Ex.eventoFeito=d.eventoFeito||{};Ex.criaturasVencidas=d.criaturasVencidas|0;Ex.fragmentos=Array.isArray(d.fragmentos)?d.fragmentos.filter(id=>FRAGMENTOS.some(f=>f.id===id)):[];Ex.pagina=!!d.pagina;
  if(Array.isArray(d.lanternas))d.lanternas.forEach((v,i)=>{if(v&&LANT[i]&&!LANT[i].acesa){LANT[i].acesa=true;
   const l=[];esfera(l,.46,LANT[i].x,2.75,LANT[i].z,[1,.72,.3]);const m=junta(l,'lanterna_acesa',mtLuz);lantAcesas.push(m)}})};


 // ---------- noite: céu, postes acesos e criaturas ----------
 const c3=(r,g,b)=>new B.Color3(r,g,b);
 const DIA={sol:G.clima.sol.clone(),rebote:G.clima.rebote.clone(),lampada:G.clima.lampada.clone(),
  nevoa:G.clima.nevoa.clone(),nevoaSol:G.clima.nevoaSol.clone(),
  forcaSol:G.clima.forcaSol,ceu:G.clima.ceu,exposicao:G.clima.exposicao};
 const NOITE={sol:c3(.55,.62,1),rebote:c3(.34,.38,.78),lampada:c3(1.35,.72,.3),
  nevoa:c3(.1,.13,.34),nevoaSol:c3(.4,.26,.55),forcaSol:2.4,ceu:1.7,exposicao:.96};
 const fatorNoite=()=>{const h=Re.hora;
  if(h>=17.5&&h<19.5)return(h-17.5)/2;if(h>=19.5||h<5.5)return 1;
  if(h>=5.5&&h<7.5)return 1-(h-5.5)/2;return 0};
 let fNoite=-1;
 const pintarNoite=()=>{if(Mi?.treva?.()>.02)return;const f=fatorNoite();
  if(Math.abs(f-fNoite)<.004)return;fNoite=f;const cl=G.clima;
  for(const c of['sol','rebote','lampada','nevoa','nevoaSol'])cl[c]=B.Color3.Lerp(DIA[c],NOITE[c],f);
  for(const c of['forcaSol','ceu','exposicao'])cl[c]=DIA[c]+(NOITE[c]-DIA[c])*f;
  G.sol.diffuse=cl.sol;G.sol.specular=cl.sol;G.sol.intensity=cl.forcaSol;
  if(G.pipeline)G.pipeline.imageProcessing.exposure=cl.exposicao;
  const mc=G.domo.material;mc.setColor3('nevoa',cl.nevoa);mc.setColor3('nevoaSol',cl.nevoaSol);mc.setFloat('noite',f);
  mtLuz.emissiveIntensity=.6+f*1.5;mt.albedoColor=B.Color3.Lerp(c3(1,1,1),c3(.32,.38,.62),f)};
 Ex.fatorNoite=fatorNoite;
 // criaturas dos postes: mariposas de luz que dormem nos lampiões e acordam à noite
 const criaturas=[];
 const fazerCriatura=(poste,i)=>{
  const l=[];esfera(l,.34,0,0,0,[.16,.12,.3]);esfera(l,.22,0,.12,.3,[.22,.16,.4]);
  esfera(l,.07,-.1,.2,.48,[1,.6,.2]);esfera(l,.07,.1,.2,.48,[1,.6,.2]);
  cil(l,.05,.5,0,-.3,-.15,[.12,.09,.24],7);
  const corpo=junta(l,'criatura_poste_'+i);corpo.visible=false;
  const asas=[-1,1].map(sg=>{const a=[];caixa(a,1.15,.03,.62,sg*.62,.12,-.05,[.42,.3,.72],0,sg*.35);
   const m=junta(a,'asa_criatura_'+i+'_'+sg);m.visible=false;return m});
  const e={tipo:'poste',nome:'Mariposa de poste',cor:ROXO,raio:.5,vida:46,max:46,
   p:poste.topo.clone().add(new V(0,.55,0)),v:new V(),giro:i,acordado:false,estado:'dorme',
   t:1+Math.random()*2,dir:i%2?1:-1,poste,corpo,asas,tique:Math.random()*6};
  e.centro=()=>e.p.clone();e.vivo=()=>e.vida>0;
  e.renascer=()=>{e.vida=e.max;e.acordado=false;e.estado='dorme';e.p.copyFrom(poste.topo).addInPlaceFromFloats(0,.55,0);e.v.setAll(0)};
  e.esquecer=()=>{if(e.vivo()){e.acordado=false;e.estado='volta'}};
  e.acordar=()=>{if(e.acordado||!e.vivo()||!Re.noite())return;e.acordado=true;e.estado='ronda';e.t=1.2;
   som.brilho([349,466,622],.03);if(!Ex.avisouCriatura){Ex.avisouCriatura=true;
    I.dica('Uma mariposa de poste acordou! Golpe, Chamas ou Raio nela — e defenda o mergulho',7)}};
  e.ferir=(d,o={})=>{if(!e.vivo())return;e.acordar();e.vida-=d;
   X.explodir(e.p,60,ROXO,1.2);som.tocar('impacto',.4,1.4);
   if(e.vida<=0){e.vida=0;e.estado='some';e.t=.7;e.acordado=false;
    X.explodir(e.p,150,OURO,1.8);som.brilho([784,1047,1319],.05);K.vencidas++;
    Ex.criaturasVencidas=(Ex.criaturasVencidas||0)+1;
    pagar(16,'Mariposa de poste vencida: R$ 16 em pó de luz')}
   else{e.estado='volta';e.t=.8}K.placar?.()};
  e.passo=dt=>{const noite=Re.noite()&&!Ex.dentroFlag&&!k.dentroBase();
   const perto=Math.hypot(e.p.x-C.cam.position.x,e.p.z-C.cam.position.z)<85;
   const ve=noite&&perto&&(e.vivo()||e.estado==='some');
   corpo.visible=ve;corpo.setEnabled(ve);for(const a of asas){a.visible=ve;a.setEnabled(ve)}
   if(!noite){if(e.estado!=='dorme'&&e.vida>0)e.renascer();return}
   if(!e.vivo()){if(e.estado==='some'){e.t-=dt;e.p.y-=dt*1.4;if(e.t<=0)e.estado='morta'}return}
   e.tique+=dt;const q=eu(),d=Math.hypot(q.x-e.p.x,q.z-e.p.z);
   if(!e.acordado&&d<12.5&&q.y<7&&!D.atual)e.acordar();
   e.t-=dt;const alvo=new V();
   if(e.estado==='dorme')alvo.copyFrom(poste.topo).addInPlaceFromFloats(0,.55+Math.sin(e.tique*2)*.05,0);
   else if(e.estado==='volta'){alvo.copyFrom(poste.topo).addInPlaceFromFloats(0,.55,0);
    if(e.p.subtract(alvo).length()<.5){e.estado=e.acordado?'ronda':'dorme';e.t=1.4}}
   else if(e.estado==='ronda'){const a=e.tique*1.5*e.dir;
    alvo.set(poste.x+Math.sin(a)*3.4,poste.topo.y+1.1+Math.sin(e.tique*2.3)*.5,poste.z+Math.cos(a)*3.4);
    if(e.t<=0&&d<20){e.estado='arma';e.proximo=Math.random()<.55?'bote':'tiro';e.t=.55;som.tocar?.('arremesso',.22,2.2);X.explodir(e.centro(),26,new B.Color4(1,.8,.3,1),.7)}}
   else if(e.estado==='arma'){alvo.copyFrom(e.p).addInPlaceFromFloats(0,.35,0);
    corpo.scaling.setAll(1.18+Math.sin(e.tique*30)*.07);
    if(e.t<=0){corpo.scaling.setAll(1);e.estado=e.proximo||'bote';e.t=e.estado==='bote'?1.1:.7}}
   else if(e.estado==='tiro'){alvo.set(poste.x,poste.topo.y+1.6,poste.z);
    if(e.t<=0){const b=H.disparar(e.p.clone(),q.clone().add(new V(0,1.15,0)),'sombra',11);
     if(b){b.dano=9;b.autor=e}som.tocar('arremesso',.3,1.3);e.estado='ronda';e.t=1.8+Math.random()*1.4}}
   else if(e.estado==='bote'){alvo.copyFrom(q).addInPlaceFromFloats(0,1.05,0);
    if(e.p.subtract(alvo).length()<1.15){K.ferir(11,e.p,false);e.estado='volta';e.t=.6}
    else if(e.t<=0){e.estado='volta';e.t=.6}}
   const vel=e.estado==='bote'?10.5:e.estado==='dorme'?2:6.2;
   const dif=alvo.subtract(e.p),L=dif.length()||1;
   e.v.x+=(dif.x/L*vel-e.v.x)*(1-Math.exp(-3.2*dt));
   e.v.y+=(dif.y/L*vel-e.v.y)*(1-Math.exp(-3.2*dt));
   e.v.z+=(dif.z/L*vel-e.v.z)*(1-Math.exp(-3.2*dt));
   e.p.addInPlaceFromFloats(e.v.x*dt,e.v.y*dt,e.v.z*dt);
   if(Math.hypot(e.v.x,e.v.z)>.4)e.giro=Math.atan2(e.v.x,e.v.z);
   corpo.position.copyFrom(e.p);corpo.rotation.y=e.giro;
   const bate=e.estado==='dorme'?.12:Math.sin(e.tique*17)*.75;
   asas.forEach((a,ai)=>{a.position.copyFrom(e.p);a.rotation.y=e.giro;a.rotation.z=(ai?-1:1)*bate})};
  H.alvos.push({dono:'poste',vivo:()=>e.vivo()&&Re.noite()&&!Ex.dentroFlag,
   centro:e.centro,raio:.55,meia:.7,atingir:(q,b)=>e.ferir(b.autor?22:17,{forte:true})});
  K.inimigos.push(e);criaturas.push(e);return e};
 for(const p of postesPraca)fazerCriatura(p,criaturas.length);
 for(const p of Mi?.postes||[])fazerCriatura({x:p.x,z:p.z,topo:p.topo},criaturas.length);
 Ex.criaturas=criaturas;
 {const al=Y.alvos;Y.alvos=()=>[...al(),...criaturas.filter(e=>e.vivo()&&Re.noite()&&!Ex.dentroFlag)
   .map(e=>({vivo:()=>e.vivo(),raio:.6,centro:e.centro,ferir:()=>e.ferir(24,{forte:true})}))]}
 // derrota à noite: acorda na porta de casa, sem ir parar no bosque
 {const caiu=K.eventos.caiu;K.eventos.caiu=chefe=>{
   if(K.noite&&!B2.dentro){for(const e of criaturas)e.esquecer();
    const perda=Math.min(20,Math.round(W.dinheiro*.05));W.dinheiro-=perda;I.saldo(W.dinheiro);
    P.voar(false,true);P.ir(new V(5.9,.2,-49.2),0);C.giro=0;
    I.dica('As mariposas venceram. Você acordou na porta de casa'+(perda?`, sem ${reais(perda)}`:''),7);return}
   caiu?.(chefe)}}
 const noitePasso=dt=>{pintarNoite();K.noite=Re.noite()&&!Ex.dentroFlag&&!k.dentroBase()&&!B2.dentro;
  if(Re.noite()&&!Ex.avisouNoite&&!k.dentroBase()){Ex.avisouNoite=true;
   I.dica('Anoiteceu. Os postes acenderam — e as mariposas de poste acordaram. Os moradores foram para casa',8);
   som.brilho([392,330,262],.04)}
  if(!Re.noite())Ex.avisouNoite=false};

 let avisoEvento='';
 Ex.passo=dt=>{t+=dt;const p=eu(),cam=C.cam.position;noitePasso(dt);
  const pertoBairro=!Ex.dentroFlag&&Math.hypot(cam.x-CENTRO.x,cam.z-CENTRO.z)<150&&cam.y<90;
  const noBairroNovo=!Ex.dentroFlag&&p.z>104;M.ocultar=noBairroNovo?new Set(['borda_n','fundo']):null;M.semRecorte=noBairroNovo;
  for(const m of bairro)m.setEnabled(pertoBairro);
  for(const p of PREDIOS)if(donos[p.id])donos[p.id].visivel=Ex.dentroFlag&&Ex.dentroId===p.id;
  if(Ex.dentroFlag)return;
  FRAGMENTOS.forEach((f,i)=>{const m=fragMeshes[i];if(!m)return;
   const ve=pertoBairro&&!Ex.fragmentos.includes(f.id)&&(!f.noite||Re.noite());
   m.visible=ve;m.setEnabled(ve)});
  barco.visible=pertoBairro;barco.setEnabled(pertoBairro);
  if(passeio){passeio.t+=dt;const u=passeio.t/26,zz=132+Math.sin(u*Math.PI)*52;
   barco.position.set(-39,.12,zz);barco.rotation.y=u<.5?0:Math.PI;
   P.ir(new V(-39,1.05,zz),u<.5?0:Math.PI);C.giro=u<.5?0:Math.PI;
   if(u>=1){passeio=null;P.ir(new V(-31.5,.3,132),Math.PI/2);C.giro=Math.PI/2;
    if(Ex.feitos.barco!==Re.dia){Ex.feitos.barco=Re.dia;pagar(14,'Passeio de barco completo: R$ 14 de gorjeta do barqueiro')}
    else I.dica('Fim do passeio pelo canal',4)}}
  else barco.position.set(-39,.12,132);
  const ev=eventoDe();
  if(ev!==eventoAtual){eventoAtual=ev;show=null;
   if(ev){if(ev.id==='show')porMultidao(20,161,estreia()?10:7,{x:20,z:170});
    else if(ev.id==='piquenique')porMultidao(-31.5,140,7,{x:-31.5,z:140});
    else if(ev.id==='feira')porMultidao(CENTRO.x,CENTRO.z-13,feiraGrande()?14:9,{x:CENTRO.x,z:CENTRO.z-13});
    else porMultidao(CENTRO.x,CENTRO.z,14,{x:CENTRO.x,z:CENTRO.z});
    if(dist(p,CENTRO.x,CENTRO.z)<70&&avisoEvento!==ev.id+Re.dia){avisoEvento=ev.id+Re.dia;
     I.dica('Começou: '+ev.nome+' na Praça Grande',6);som.brilho([523,659,784,1047],.04)}}
   else tirarMultidao()}
  for(const p of PREDIOS)if(donos[p.id])donos[p.id].visivel=Ex.dentroFlag&&Ex.dentroId===p.id;
  if(ev&&pertoBairro)for(const q of multidao){q.e.m.giro=q.ry+Math.sin(t*1.4+q.fase)*.18}
  if(show){show.t+=dt;if(show.t>show.alvo+.55){show.t=0;show.alvo=1.1+Math.random()*.9;I.dica('A nota passou. Prepare a próxima palma…',2.5)}
   else if(Math.abs(show.t-show.alvo)<.12&&!show.brilhou){show.brilhou=true;X.explodir(new V(20,4.2,168),50,OURO,1)}
   if(show.t<.2)show.brilhou=false}
  if(runas){runas.t+=dt;if(Math.abs(runas.t-runas.alvo)<.12&&!runas.brilhou){runas.brilhou=true;
    const pred=PREDIOS.find(x=>x.id==='torre');X.explodir(new V(pred.ix,3.9,4.4),60,ROXO,1.1)}
   if(runas.t>runas.alvo+.6){runas.t=0;runas.alvo=1+Math.random()*1.2;I.dica('A runa apagou. Espere o próximo brilho…',2.5)}
   if(runas.t<.2)runas.brilhou=false}
 };
 Ex.testar={PREDIOS,CENTRO,RAIO,EVENTOS,eventoDe,LANT,BARRACAS,entrar,sair,postesPraca,
  bairro,interiores,criaturas,FRAGMENTOS,salaOculta,barco:()=>barco,passeio:()=>passeio,multidao:()=>multidao.filter(q=>q.e.visivel).length,donos:()=>donos};
 return Ex}
