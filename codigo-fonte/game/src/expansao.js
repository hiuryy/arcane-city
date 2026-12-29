// Bairro da Praça Grande, ao norte da Biblioteca: praça pública, prédios que abrem,
// eventos com hora marcada e, nas entregas seguintes, a noite, os segredos e o canal.
// Tudo é feito em código e juntado em poucas malhas com cor por vértice, para a
// cidade maior não pesar nas vistas antigas.
import * as B from './bab.js';
import {reais} from './trabalhos.js';
import {material} from './materiais.js';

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
 let t=0,eventoAtual=null,multidao=[],show=null,runas=null;
 const eu=()=>P.corpo.position;

 // ---------- material único com cor por vértice ----------
 const mt=new B.PBRMaterial('expansao',scene);mt.metallic=0;mt.roughness=.9;mt.metadata={};
 const mtLuz=new B.PBRMaterial('expansao_luz',scene);mtLuz.metallic=0;mtLuz.roughness=.35;mtLuz.albedoColor=new B.Color3(.08,.06,.04);mtLuz.emissiveColor=new B.Color3(.95,.66,.34);mtLuz.emissiveIntensity=.6;mtLuz.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([c[0]*.44,c[1]*.44,c[2]*.44,1],i*4);m.setVerticesData('color',a);return m};
 const caixa=(l,w,h,d,x,y,z,c,ry=0,rz=0,rx=0)=>{const m=B.CreateBox('e',{width:w,height:h,depth:d},scene);m.rotation.set(rx,ry,rz);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const cil=(l,r,h,x,y,z,c,seg=14,rt=null)=>{const m=B.CreateCylinder('e',{height:h,diameterTop:(rt??r)*2,diameterBottom:r*2,tessellation:seg},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const esfera=(l,r,x,y,z,c)=>{const m=B.CreateSphere('e',{diameter:r*2,segments:10},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();l.push(pinta(m,c));return m};
 const junta=(l,nome,material=mt)=>{if(!l.length)return null;const m=B.Mesh.MergeMeshes(l,true,true);m.name=nome;m.material=material;m.isPickable=false;m.receiveShadows=true;m.hasVertexAlpha=false;m.setEnabled(false);Ex.malhas.push(m);return m};

 // ---------- mesmo padrão da cidade antiga: texturas PBR e peças originais ----------
 // Nada de primitiva chapada: chão, fachada, telhado e madeira usam os materiais
 // r_* de materiais_rua.json; árvore, poste, banco e mercadoria são as peças de
 // objetos.glb (mescladas por material, para não estourar chamadas de desenho).
 const TILE={r_paralelepipedo:2,r_laje:3,r_largo:3.2,r_asfalto:4,r_reboco:4,r_tijolo:1.25,r_telha:2,r_ardosia:2,r_madeira:1,r_pedra:3.2,r_silhar:3.2,r_granito:2,r_concreto:3,r_metal:1,r_azulejo:1.2,r_fundo:15,r_janela:1.4,r_vitrine:2.2,i_tecido:1.1,i_vitral:1.6,i_livros:1,i_frasco:.5,r_azulejo:1.2};
 const grupos=new Map();const gl=n=>grupos.get(n)||grupos.set(n,[]).get(n);
 const uvEsc=(m,su,sv)=>{const uv=m.getVerticesData('uv');if(uv){for(let i=0;i<uv.length;i+=2){uv[i]*=su;uv[i+1]*=sv}m.setVerticesData('uv',uv)}return m};
 const tinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([c[0]*.55,c[1]*.55,c[2]*.55,1],i*4);m.setVerticesData('color',a);return m};
 const CX=(mat,w,h,d,x,y,z,c=[1,1,1],ry=0,rz=0,rx=0)=>{const m=B.CreateBox('e',{width:w,height:h,depth:d},scene);m.rotation.set(rx,ry,rz);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();const t=TILE[mat]||2;uvEsc(m,Math.max(w,d)/t,Math.max(h,Math.min(w,d))/t);gl(mat).push(tinta(m,c));return m};
 const CI=(mat,r,h,x,y,z,c=[1,1,1],seg=20,rt=null)=>{const m=B.CreateCylinder('e',{height:h,diameterTop:(rt??r)*2,diameterBottom:r*2,tessellation:seg},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();const t=TILE[mat]||2;uvEsc(m,h<.35?2*r/t:2*Math.PI*r/t,h<.35?2*r/t:Math.max(h,r)/t);gl(mat).push(tinta(m,c));return m};
 const ES=(mat,r,x,y,z,c=[1,1,1])=>{const m=B.CreateSphere('e',{diameter:r*2,segments:12},scene);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();gl(mat).push(tinta(m,c));return m};
 // peça original de objetos.glb, geometria transformada e mesclada por material
 const PECA=(nome,x,y,z,ry=0,e=1)=>{const fontes=M.fontes?.get(nome);if(!fontes)return;
  const esc=Array.isArray(e)?e:[e,e,e];
  const mat=B.Matrix.Compose(new V(esc[0],esc[1],esc[2]),B.Quaternion.RotationYawPitchRoll(ry,0,0),new V(x,y,z));
  for(const f of fontes){const vd=B.VertexData.ExtractFromMesh(f,true,true);vd.transform(mat);
   const m=new B.Mesh('peca',scene);vd.applyToMesh(m);if(!m.getVerticesData('color'))tinta(m,[1.82,1.82,1.82]);gl(f.material.name).push(m)}};
 const juntaGrupos=prefixo=>{const out=[];for(const[nome,l]of grupos){if(!l.length)continue;
   const m=B.Mesh.MergeMeshes(l,true,true);m.name=prefixo+'_'+nome;
   m.material=nome==='tecido'?mt:nome==='agua'?mtAgua:nome==='luz'?mtLuz:material(nome)||mt;
   m.isPickable=false;m.receiveShadows=true;m.hasVertexAlpha=false;m.setEnabled(false);
   m.freezeWorldMatrix();Ex.malhas.push(m);out.push(m)}grupos.clear();return out};
 const mtAgua=new B.PBRMaterial('agua_canal',scene);mtAgua.metallic=0;mtAgua.roughness=.12;
 mtAgua.albedoColor=new B.Color3(.1,.28,.42);mtAgua.emissiveColor=new B.Color3(.05,.16,.28);mtAgua.emissiveIntensity=.55;mtAgua.metadata={molhado:true};

 // ---------- o bairro, no padrão visual da cidade antiga ----------
 const MADEIRA=[.85,.72,.58],FERRO=[.5,.5,.55];
 const postesPraca=[];
 // chão: paralelepípedo da praça, lajes nas calçadas, asfalto na avenida
 CX('r_laje',124,.1,80,20,-.06,154,[.82,.86,.78]);
 CX('r_paralelepipedo',11,.1,36,20,-.04,116,[.92,.92,.96]);CX('r_laje',3.4,.14,36,12.8,-.02,116);CX('r_laje',3.4,.14,36,27.2,-.02,116);
 CI('r_paralelepipedo',RAIO+3,.12,CENTRO.x,.0,CENTRO.z,[.95,.92,.88],48);
 CI('r_paralelepipedo',RAIO-4,.16,CENTRO.x,.03,CENTRO.z,[.92,.9,.86],44);
 CI('r_granito',7.4,.2,CENTRO.x,.05,CENTRO.z,[1,1,1],32);
 for(let i=0;i<10;i++){const a=i/16*Math.PI*2;CX('r_granito',.7,.18,RAIO-5,CENTRO.x+Math.sin(a)*(RAIO/2+1.6),.05,CENTRO.z+Math.cos(a)*(RAIO/2+1.6),[1,1,1],a)}
 // fonte de pedra com água de verdade
 CI('r_pedra',4.7,.95,CENTRO.x,.48,CENTRO.z,[1,1,1],28);CI('r_granito',4.85,.22,CENTRO.x,.98,CENTRO.z,[1,1,1],28);
 CI('agua',4.25,.1,CENTRO.x,.9,CENTRO.z,[1,1,1],28);
 CI('r_pedra',.55,2.7,CENTRO.x,1.7,CENTRO.z,[1,1,1],14);CI('r_granito',1.85,.3,CENTRO.x,3.05,CENTRO.z,[1,1,1],20);
 CI('agua',1.6,.08,CENTRO.x,3.16,CENTRO.z,[1,1,1],20);CI('r_metal',.16,.8,CENTRO.x,3.55,CENTRO.z,FERRO,8);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;CX('r_metal',.09,.5,.09,CENTRO.x+Math.sin(a)*1.5,2.75,CENTRO.z+Math.cos(a)*1.5,FERRO,0,Math.cos(a)*.5,Math.sin(a)*.5)}
 // árvores, bancos, postes e floreiras: as peças originais da cidade
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26,x=CENTRO.x+Math.sin(a)*(RAIO+4.5),z=CENTRO.z+Math.cos(a)*(RAIO+4.5);
  PECA(i%2?'arvore_a':'arvore_b',x,0,z,a*2.3,1.05+((i*37)%10)/38);PECA('grade_arvore',x,.02,z,a)}
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=CENTRO.x+Math.sin(a)*(RAIO-2.4),z=CENTRO.z+Math.cos(a)*(RAIO-2.4);
  PECA('banco',x,.06,z,a+Math.PI);
  if(i%2===0)PECA('floreira',CENTRO.x+Math.sin(a+.31)*(RAIO-2.4),.06,CENTRO.z+Math.cos(a+.31)*(RAIO-2.4),a)}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.4,x=CENTRO.x+Math.sin(a)*(RAIO-5),z=CENTRO.z+Math.cos(a)*(RAIO-5);
  postesPraca.push({x,z,topo:new V(x,3.95,z)});PECA('poste',x,.05,z,a)}
 // palco de madeira com telhado de telha e cortina
 CX('r_madeira',16,1,7,20,.5,170,MADEIRA);
 for(let i=0;i<10;i++)CX('r_madeira',1.55,.1,7.2,12.8+i*1.6,1.03,170,[.95,.85,.72]);
 for(const sg of[-1,1]){CX('r_madeira',.4,6.2,.4,20+sg*7.6,3.1,167.2,MADEIRA);CX('r_madeira',.4,6.2,.4,20+sg*7.6,3.1,172.8,MADEIRA)}
 for(const sg of[-1,1])CX('r_telha',16.8,.24,4.4,20,6.55,170+sg*1.75,[1,1,1],0,0,sg*.5);
 CX('tecido',15,4.8,.22,20,3.5,173.2,[.3,.07,.14]);
 for(let i=0;i<5;i++)CX('tecido',.5,4.8,.3,13.6+i*3.2,3.5,173.05,[.55,.18,.34]);
 for(let i=0;i<7;i++)PECA('lampiao',14+i*2,5.55,167.1,i);
 PECA('caixote',11.6,.05,166.6,.4);PECA('barril',28.4,.05,166.8,.9);
 // barracas da feira: mesmo desenho da feirinha de sábado (toldo listrado + mercadoria)
 const BARRACAS=[];const CORES_B=[[.62,.09,.07],[.1,.36,.17],[.12,.2,.5],[.75,.42,.06],[.45,.16,.5],[.08,.42,.48]];
 const PROD=[['cesto_frutas','caixote_pequeno','cesto_frutas'],['vaso','vaso','caixote_pequeno'],['lampiao','livros','lampiao'],['livros','cesto_frutas','lampiao'],['vaso','cesto_frutas','vaso'],['livros','lampiao','caixote_pequeno']];
 for(let i=0;i<6;i++){const a=2.25+i*.36,x=CENTRO.x+Math.sin(a)*(RAIO-8),z=CENTRO.z+Math.cos(a)*(RAIO-8),ry=a+Math.PI;
  BARRACAS.push({x,z,ry,item:['biscoito','elixir','cha'][i%3],preco:[6,14,11][i%3]});
  const c=Math.cos(ry),sn=Math.sin(ry),loc=(dx,dz)=>[x+c*dx+sn*dz,z-sn*dx+c*dz];const cor=CORES_B[i];
  for(const dx of[-1.28,1.28]){let q=loc(dx,-1.28);CX('r_madeira',.09,2.62,.09,q[0],1.31,q[1],MADEIRA,ry);
   q=loc(dx,.62);CX('r_madeira',.09,2.2,.09,q[0],1.1,q[1],MADEIRA,ry);
   q=loc(dx,-.33);CX('r_madeira',.06,.06,1.95,q[0],1.02,q[1],MADEIRA,ry)}
  for(let j=0;j<4;j++){const q=loc(0,-.28+j*.195);CX('r_madeira',2.5,.05,.19,q[0],.94,q[1],[.9,.8,.68],ry)}
  for(let j=0;j<9;j++){const q=loc(-1.05+j*.2625,.4);CX('r_madeira',.26,.82,.035,q[0],.5,q[1],[.78,.68,.56],ry)}
  {const q=loc(0,.425);CX('tecido',2.5,.2,.04,q[0],.83,q[1],cor,ry)}
  for(let j=0;j<11;j++){const dx=-1.4+(j+.5)*2.8/11,cc=j%2?[.86,.8,.66]:cor;
   for(let k2=0;k2<5;k2++){const u=k2/5,v=(k2+1)/5,z0=-1.42+u*2.36,z1=-1.42+v*2.36;
    const y=q=>2.72-.52*q+Math.sin(q*Math.PI)*.1,y0=y(u),y1=y(v);
    const q=loc(dx,(z0+z1)/2);
    const m=B.CreateBox('e',{width:2.8/11+.002,height:.025,depth:Math.hypot(z1-z0,y1-y0)+.012},scene);
    m.rotation.set(-Math.atan2(y1-y0,z1-z0),0,0);m.rotation.y=ry;m.rotation.order='YXZ';
    m.position.set(q[0],(y0+y1)/2,q[1]);m.bakeCurrentTransformIntoVertices();gl('tecido').push(tinta(m,cc))}
   const q=loc(dx,.945);CX('tecido',2.8/11+.002,.17+(j%2?.04:0),.02,q[0],2.12-(j%2?.02:0),q[1],cc.map(v=>v*.9),ry)}
  PROD[i].forEach((n,j)=>{const q=loc(-.8+j*.8,.04+(j%2)*.06);PECA(n,q[0],1.12,q[1],ry+j*.9)});
  {let q=loc(-1.75,.35);PECA('caixote',q[0],.05,q[1],ry+.4);q=loc(1.78,.1);PECA('barril',q[0],.05,q[1],ry+.8)}}
 // lanternas do festival: lampião original em poste de ferro
 const LANT=[];
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=CENTRO.x+Math.sin(a)*10.5,z=CENTRO.z+Math.cos(a)*10.5;LANT.push({x,z,acesa:false});
  CI('r_metal',.07,2.5,x,1.25,z,FERRO,8);PECA('lampiao',x,2.55,z,a,1.6)}
 const lantAcesas=[];
 // prédios: fachada de reboco tingido, base de silhar, janelas de verdade, telha/ardósia
 for(const p of PREDIOS){const c=Math.cos(p.ry),sn=Math.sin(p.ry),loc=(dx,dy,dz)=>[p.x+c*dx+sn*dz,dy,p.z-sn*dx+c*dz];
  const cor=p.cor.map(v=>Math.min(1,v*1.35)),telhaMat=PREDIOS.indexOf(p)%3===2?'r_ardosia':'r_telha';
  let q=loc(0,p.h/2,0);CX('r_reboco',p.w,p.h,p.d,q[0],q[1],q[2],cor,p.ry);
  q=loc(0,.65,0);CX('r_silhar',p.w+.35,1.3,p.d+.35,q[0],q[1],q[2],[1,1,1],p.ry);
  q=loc(0,p.h+.18,0);CX('r_granito',p.w+1,.36,p.d+1,q[0],q[1],q[2],[1,1,1],p.ry);
  for(const sg of[-1,1]){q=loc(0,p.h+1.55,sg*p.d/4);CX(telhaMat,p.w+1.8,.24,p.d/2+1.7,q[0],q[1],q[2],[1,1,1],p.ry,0,sg*.6)}
  q=loc(0,p.h+2.62,0);CX('r_granito',p.w+1.2,.22,.5,q[0],q[1],q[2],[1,1,1],p.ry);
  q=loc(p.w/2-1.6,p.h+2.4,-p.d/4);CX('r_tijolo',.85,2.4,.85,q[0],q[1],q[2],[1,1,1],p.ry);
  // porta de madeira com moldura de pedra e degrau
  q=loc(0,1.55,p.d/2+.08);CX('r_madeira',2.1,3.1,.16,q[0],q[1],q[2],[.62,.45,.3],p.ry);
  q=loc(0,3.25,p.d/2+.14);CX('r_granito',2.7,.32,.24,q[0],q[1],q[2],[1,1,1],p.ry);
  for(const sg of[-1,1]){q=loc(sg*1.22,1.6,p.d/2+.12);CX('r_granito',.34,3.3,.2,q[0],q[1],q[2],[1,1,1],p.ry)}
  q=loc(0,.12,p.d/2+.55);CX('r_granito',3,.24,1.1,q[0],q[1],q[2],[1,1,1],p.ry);
  q=loc(0,3.85,p.d/2+.16);CX('r_madeira',Math.min(p.w-2,8.5),.9,.14,q[0],q[1],q[2],[.5,.36,.24],p.ry);
  // vitrine no térreo, janelas com caixilho e veneziana nos andares
  for(const sg of[-1,1]){const dx=sg*(p.w/4+1.1);q=loc(dx,1.75,p.d/2+.07);CX('r_vitrine',3.1,2.5,.12,q[0],q[1],q[2],[1,1,1],p.ry);
   q=loc(dx,3.12,p.d/2+.12);CX('r_madeira',3.4,.22,.18,q[0],q[1],q[2],[.55,.4,.28],p.ry);
   q=loc(dx,3.42,p.d/2+.55);CX('tecido',3.5,.08,1.15,q[0],q[1],q[2],p.telha.map(v=>Math.min(1,v*1.6)),p.ry,0,.42)}
  for(let andar=1;andar<Math.floor(p.h/3.2);andar++)for(let j=0;j<Math.floor(p.w/3);j++){
   const dx=-p.w/2+2+j*3,y=1.1+andar*3.2;if(y>p.h-1.2)continue;
   q=loc(dx,y,p.d/2+.07);CX('r_janela',1.2,1.7,.1,q[0],q[1],q[2],[1,1,1],p.ry);
   q=loc(dx,y+.95,p.d/2+.12);CX('r_granito',1.5,.16,.2,q[0],q[1],q[2],[1,1,1],p.ry);
   q=loc(dx,y-.95,p.d/2+.16);CX('r_granito',1.55,.14,.3,q[0],q[1],q[2],[1,1,1],p.ry);
   for(const sg of[-1,1]){q=loc(dx+sg*.88,y,p.d/2+.09);CX('r_madeira',.5,1.7,.07,q[0],q[1],q[2],[.45,.52,.42],p.ry)}}
  for(const sg of[-1,1])for(let andar=1;andar<Math.floor(p.h/3.2);andar++){const y=1.1+andar*3.2;if(y>p.h-1.2)continue;
   for(const dz of[-p.d/4,p.d/4]){q=loc(sg*(p.w/2+.07),y,dz);CX('r_janela',.1,1.6,1.15,q[0],q[1],q[2],[1,1,1],p.ry)}}
  PECA('floreira',p.porta.x+Math.cos(p.ry)*2.1,.05,p.porta.z-Math.sin(p.ry)*2.1,p.ry);
  PECA('lampiao',p.porta.x-Math.cos(p.ry)*1.9,2.9,p.porta.z+Math.sin(p.ry)*1.9,p.ry,1.5)}
 // fundo: quarteirões distantes com janelas acesas e árvores, como o fundo da cidade antiga
 for(let i=0;i<10;i++){const a=i/16*Math.PI*2+.12,x=CENTRO.x+Math.sin(a)*64,z=CENTRO.z+Math.cos(a)*60;
  if(z<116)continue;const h=13+((i*53)%10),w=15+((i*37)%8);
  CX('r_fundo',w,h,12,x,h/2,z,[1,1,1],a+Math.PI);
  CX('r_ardosia',w+1.4,.3,13,x,h+1.4,z,[1,1,1],a+Math.PI,0,.5);
  PECA(i%2?'arvore_a':'arvore_b',CENTRO.x+Math.sin(a+.18)*52,0,CENTRO.z+Math.cos(a+.18)*49,a*3,1.25)}
 // travessa coberta até a Praça Grande: revestimento de pedra por dentro da
 // fileira de prédios (a geometria foi cortada em mundo.js), arcos nas bocas
 for(const sg of[-1,1])CX('r_silhar',.5,4.4,25,20+sg*3.25,2.2,111.5,[1,1,1]);
 CX('r_pedra',7,.5,25,20,4.65,111.5,[.92,.9,.88]);
 for(let i=0;i<6;i++)CX('r_madeira',6.4,.28,.4,20,4.32,101.5+i*4.2,MADEIRA);
 for(const bz of[103,111.5,120])for(const sg of[-1,1])PECA('lampiao',20+sg*2.85,3.1,bz,0,1.5);
 for(const bz of[98.6,124.2]){for(const sg of[-1,1]){CX('r_silhar',.9,5.2,.9,20+sg*3.55,2.6,bz,[1,1,1]);
   CX('r_granito',1.2,.42,1.2,20+sg*3.55,5.35,bz,[1,1,1]);PECA('lampiao',20+sg*3.55,5.6,bz,0,1.7)}
  CX('r_granito',8.2,.8,.8,20,5.15,bz,[1,1,1]);
  CX('r_madeira',7.4,1.05,.2,20,4.35,bz+(bz<110?-.55:.55),[.6,.44,.3])}

 // ---------- canal a oeste, nos mesmos materiais ----------
 CX('r_laje',26,.1,76,-42,-.06,156,[.8,.85,.76]);
 CX('agua',9,.14,72,-39,.0,156,[1,1,1]);
 CX('r_silhar',1.3,.85,72,-34.1,.32,156,[1,1,1]);CX('r_silhar',1.3,.85,72,-43.9,.32,156,[1,1,1]);
 CX('r_paralelepipedo',4.2,.16,72,-31.4,.05,156,[.94,.92,.88]);
 CX('r_laje',3.6,.14,72,-46.6,.04,156,[.88,.9,.84]);
 for(const bz of[140,164]){for(let i=0;i<7;i++)CX('r_madeira',1.9,.3,3.4,-44.4+i*1.85,.55,bz,[.9,.78,.62]);
  for(const sg of[-1,1]){CX('r_madeira',13,.13,.16,-39,1.3,bz+sg*1.6,MADEIRA);
   for(const bx of[-44.5,-41,-39,-37,-33.5])CX('r_madeira',.14,.85,.14,bx,.95,bz+sg*1.6,MADEIRA)}
  for(const bx of[-43,-39,-35])CX('r_pedra',.55,1.1,.55,bx,.1,bz,[1,1,1])}
 for(let i=0;i<10;i++){const z=126+i*4.1,x=i%2?-35.4:-42.6;
  PECA('arbusto',x,.1,z,i*1.3,[.9,1.5,.9]);
  if(i%3===0)PECA('floreira',-31.4,.14,z+1.6,Math.PI/2)}
 for(let i=0;i<7;i++)PECA(i%2?'arvore_b':'arvore_a',-48.5,0,128+i*9.5,i*2.1,1.1);
 // eclusa de pedra e madeira ao norte
 CX('r_pedra',10.4,2.7,1.3,-39,1.15,190,[1,1,1]);
 for(const sg of[-1,1]){CX('r_madeira',4.6,2.3,.28,-39+sg*2.2,1.05,188.6,[.75,.6,.45],sg*.5);
  CI('r_metal',.17,3.5,-39+sg*4.7,1.75,188.6,FERRO,10);PECA('lampiao',-39+sg*4.7,3.6,188.6,0,1.6)}
 for(let i=0;i<6;i++)CX('r_madeira',4.6,.24,1.5,-31.5,.16,130.6+i*.55,[.9,.78,.62]);
 for(const bz of[140,164])for(const sg of[-1,1]){
  const cxr=sg<0?-32.3:-45.7;
  CX('r_madeira',5.3,.16,3.4,cxr,.32,bz,[.88,.74,.58],0,sg*.143);
  for(const rz of[-1.6,1.6])CX('r_madeira',5.3,.12,.14,cxr,.95,bz+rz,MADEIRA,0,sg*.143)}
 CX('r_laje',46,.08,84,-78,-.09,156,[.78,.82,.74]);
 for(let i=0;i<5;i++){const z=126+i*15,h=11+((i*41)%7);
  CX('r_fundo',13,h,12,-72,h/2,z,[1,1,1],Math.PI/2);
  CX('r_ardosia',14,.3,13,-72,h+1.3,z,[1,1,1],Math.PI/2,0,.5);
  PECA(i%2?'arvore_a':'arvore_b',-60,0,z+6,i*2.4,1.2)}
 for(let i=0;i<8;i++)PECA('poste',-50.5,.05,126+i*9,i);
 const bairro=juntaGrupos('praca_grande');
 // placa "Praça Grande" no portão e no início da avenida: entrada óbvia a pé
 {const dt=new B.DynamicTexture('placa_praca',{width:1024,height:160},scene,false);
  const cx=dt.getContext();cx.fillStyle='#5a4028';cx.fillRect(0,0,1024,160);
  cx.strokeStyle='#d9b878';cx.lineWidth=8;cx.strokeRect(14,14,996,132);
  cx.fillStyle='#f6e3b8';cx.font='600 84px Georgia,serif';cx.textAlign='center';
  cx.textBaseline='middle';cx.fillText('Praça Grande',512,84);dt.update();
  const mp=new B.PBRMaterial('placa_praca',scene);mp.albedoTexture=dt;
  mp.emissiveTexture=dt;mp.emissiveIntensity=.35;mp.metallic=0;mp.roughness=.8;mp.metadata={};mp.sideOrientation=2;
  for(const[w,h,x,y,z,ry]of[[7.2,1.05,20,4.35,97.9,Math.PI],[7.2,1.05,20,4.35,124.9,0]]){
   const pl=B.CreatePlane('placa_praca',{width:w,height:h},scene);
   pl.position.set(x,y,z);pl.rotation.y=ry;pl.material=mp;pl.isPickable=false;
   pl.setEnabled(false);Ex.malhas.push(pl);bairro.push(pl)}}
 // barco de madeira do canal (nó próprio, porque navega)
 CX('r_madeira',2.2,.75,6.5,0,.38,0,[.52,.38,.26]);
 CX('r_madeira',1.9,.5,1.7,0,.55,3.9,[.52,.38,.26],0,0,-.42);
 CX('r_madeira',1.9,.5,1.7,0,.55,-3.9,[.52,.38,.26],0,0,.42);
 CX('r_madeira',1.9,.18,6.9,0,.82,0,[.78,.62,.46]);
 for(const sg of[-1,1]){CX('r_madeira',.16,.42,6.6,sg*1.02,1.02,0,[.62,.46,.32]);
  CX('r_madeira',.15,1.15,.15,sg*.82,1.35,.4,MADEIRA)}
 for(const bz of[-1.6,1.9])CX('r_madeira',1.7,.14,.55,0,1.02,bz,[.85,.7,.52]);
 CX('r_madeira',1.8,.55,1.6,0,.95,-2.2,[.7,.54,.4]);
 CI('r_madeira',.07,2.6,0,2.1,.4,MADEIRA,8);
 CX('tecido',.08,.85,1.5,.42,2.95,.4,[.68,.24,.2]);
 PECA('lampiao',0,1.75,-3.1,0,1.4);PECA('caixote_pequeno',.45,1.05,2.2,.5);
 const barco=new B.TransformNode('barco_canal',scene);
 for(const m of juntaGrupos('barco')){m.unfreezeWorldMatrix();m.parent=barco;m.setEnabled(true)}
 barco.setEnabled(false);bairro.push(barco);
 let passeio=null;
 const palco=null,barracas=null,lanternas=null;

 // ---------- interiores no padrão da Alfaiataria (Entrega 28) ----------
 // Casca completa: forro com vigas, lambril, rodapé, moldura, janelas com
 // caixilho e vitral, lustres presos por corrente ao teto, tapete e mobília
 // de verdade por ramo. Nada de céu dentro de prédio, nada flutuando.
 const luzesInterior={};
 const TO=(mat,r,tb,x,y,z,c=[1,1,1],rx=Math.PI/2,ry=0)=>{const m=B.CreateTorus('e',{diameter:r*2,thickness:tb,tessellation:24},scene);
  m.rotation.set(rx,ry,0);m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();gl(mat).push(tinta(m,c));return m};
 const CIH=(mat,r,h,x,y,z,c=[1,1,1],ry=0,rx=0)=>{const m=B.CreateCylinder('e',{height:h,diameter:r*2,tessellation:10},scene);
  m.rotation.order='YXZ';m.rotation.set(rx,ry,Math.PI/2);m.position.set(x,y,z);
  m.bakeCurrentTransformIntoVertices();gl(mat).push(tinta(m,c));return m};
 const MAD_ESC=[.62,.46,.32],MAD_CLARA=[.74,.6,.44],OURO_T=[1.5,1.12,.5];
 const lustre=(ix,z=0,cor=[1,.8,.5])=>{CI('r_metal',.035,.95,ix,4.32,z,FERRO,6);
  TO('r_metal',.62,.05,ix,3.82,z,OURO_T);
  for(let j=0;j<6;j++){const a=j/6*Math.PI*2,x=ix+Math.sin(a)*.62,zz=z+Math.cos(a)*.62;
   CI('r_metal',.025,.22,x,3.95,zz,FERRO,5);ES('luz',.11,x,4.12,zz,cor)}
  ES('luz',.16,ix,3.78,z,cor);CI('r_metal',.05,.3,ix,3.62,z,OURO_T,6)};
 const arandela=(x,y,z,ry=0)=>{const dx=Math.sin(ry),dz=Math.cos(ry);
  CX('r_metal',.09,.34,.09,x,y,z,OURO_T,ry);
  CX('r_metal',.05,.05,.34,x+dx*.16,y+.12,z+dz*.16,FERRO,ry);
  PECA('lampiao',x+dx*.34,y+.02,z+dz*.34,ry,1.15)};
 const janelaInt=(x,z,ry=0,corCortina=null)=>{const c=Math.cos(ry),sn=Math.sin(ry);
  const L=(dx,dy,dz)=>[x+c*dx+sn*dz,dy,z-sn*dx+c*dz];let q;
  q=L(0,2.95,.02);CX('i_vitral',1.5,2.05,.06,q[0],q[1],q[2],[1,1,1],ry);
  for(const sg of[-1,1]){q=L(sg*.82,2.95,.06);CX('r_madeira',.16,2.3,.14,q[0],q[1],q[2],MAD_ESC,ry)}
  q=L(0,4.12,.06);CX('r_madeira',1.85,.2,.16,q[0],q[1],q[2],MAD_ESC,ry);
  q=L(0,1.82,.1);CX('r_madeira',1.95,.13,.3,q[0],q[1],q[2],MAD_CLARA,ry);
  q=L(0,2.95,.07);CX('r_madeira',.07,2.05,.08,q[0],q[1],q[2],MAD_ESC,ry);
  for(const y of[2.45,3.45]){q=L(0,y,.07);CX('r_madeira',1.5,.07,.08,q[0],q[1],q[2],MAD_ESC,ry)}
  if(corCortina){q=L(0,4.32,.22);CIH('r_metal',.035,2.3,q[0],q[1],q[2],OURO_T,ry);
   for(const sg of[-1,1])for(let j=0;j<4;j++){const dx=sg*(.86+j*.13);
    q=L(dx,3.05,.2+(j%2)*.07);CI('i_tecido',.11,2.45,q[0],q[1],q[2],corCortina,9)}
   for(const sg of[-1,1]){q=L(sg*1.02,2.35,.26);TO('r_metal',.14,.03,q[0],q[1],q[2],OURO_T,0,ry)}}};
 const quadro=(x,y,z,w,h,cor,ry=0)=>{const c=Math.cos(ry),sn=Math.sin(ry);
  CX('r_madeira',w+.16,h+.16,.07,x,y,z,MAD_ESC,ry);
  CX('i_tecido',w,h,.09,x+sn*.02,y,z+c*.02,cor,ry);
  CX('r_metal',w+.2,.05,.09,x,y+h/2+.1,z,OURO_T,ry)};
 const tapete=(ix,z,w,d,cor)=>{CX('i_tecido',w,.035,d,ix,.02,z,cor.map(v=>v*.42));
  CX('i_tecido',w-.7,.045,d-.7,ix,.03,z,cor.map(v=>v*.55));
  CX('i_tecido',w-1.5,.055,d-1.5,ix,.04,z,cor.map(v=>v*.68))};
 const balcao=(x,z,w,cor=[.66,.5,.36])=>{CX('r_madeira',w,1.02,1.15,x,.51,z,cor);
  CX('r_granito',w+.25,.09,1.35,x,1.07,z,[1,1,1]);
  CX('r_madeira',w+.1,.14,1.25,x,.07,z,MAD_ESC);
  const n=Math.max(2,Math.round(w/1.6));
  for(let j=0;j<n;j++){const dx=-w/2+(j+.5)*w/n;
   CX('r_madeira',w/n-.34,.66,.06,x+dx,.52,z-.6,MAD_ESC);
   CX('i_tecido',w/n-.52,.5,.07,x+dx,.52,z-.61,[.5,.24,.3])}
  CIH('r_metal',.035,w,x,.18,z-.78,OURO_T)};
 const estante=(x,z,w,ry=0,livros=true)=>{const c=Math.cos(ry),sn=Math.sin(ry);
  const L=(dx,dy,dz)=>[x+c*dx+sn*dz,dy,z-sn*dx+c*dz];let q;
  q=L(0,1.65,-.28);CX('r_madeira',w,3.3,.1,q[0],q[1],q[2],MAD_ESC,ry);
  for(const sg of[-1,1]){q=L(sg*(w/2-.07),1.65,0);CX('r_madeira',.14,3.3,.62,q[0],q[1],q[2],MAD_ESC,ry)}
  q=L(0,3.38,0);CX('r_madeira',w+.2,.16,.72,q[0],q[1],q[2],MAD_CLARA,ry);
  q=L(0,.12,0);CX('r_madeira',w,.24,.66,q[0],q[1],q[2],MAD_ESC,ry);
  for(let pr=0;pr<4;pr++){const y=.32+pr*.78;q=L(0,y,0);
   CX('r_madeira',w-.2,.07,.56,q[0],q[1],q[2],MAD_CLARA,ry);
   if(livros){const n=Math.floor((w-.5)/.62);
    for(let j=0;j<n;j++){q=L(-w/2+.55+j*.62,y+.3,.02);
     CX('i_livros',.52,.56,.4,q[0],q[1],q[2],[1,1,1],ry)}}}};
 const mesaTrabalho=(x,z,w,ry=0)=>{const c=Math.cos(ry),sn=Math.sin(ry);
  const L=(dx,dy,dz)=>[x+c*dx+sn*dz,dy,z-sn*dx+c*dz];let q;
  q=L(0,.92,0);CX('r_madeira',w,.1,1.5,q[0],q[1],q[2],MAD_CLARA,ry);
  for(const sg of[-1,1])for(const t of[-1,1]){q=L(sg*(w/2-.18),.44,t*.6);
   CX('r_madeira',.14,.88,.14,q[0],q[1],q[2],MAD_ESC,ry)}
  q=L(0,.22,0);CX('r_madeira',w-.5,.07,1.2,q[0],q[1],q[2],MAD_ESC,ry)};
 const frasco=(x,y,z,cor,r=.11,h=.34)=>{CI('i_frasco',r,h,x,y+h/2,z,cor,10);
  CI('r_madeira',r*.45,.09,x,y+h+.04,z,MAD_CLARA,7)};
 const cascaInterior=(ix,cor,corTapete)=>{ 
  // chão de tábuas com veios alternados
  CX('r_madeira',19,.12,15,ix,-.06,0,[.82,.64,.46]);
  for(let j=0;j<15;j++)CX('r_madeira',19,.025,.92,ix,.012,-6.53+j*.93,
   j%2?[.92,.72,.52]:[.78,.6,.42]);
  tapete(ix,-.6,9.5,8.5,corTapete);
  // paredes: reboco tingido em cima, lambril de madeira embaixo
  const parede=(w,x,z,ry)=>{const c=Math.cos(ry),sn=Math.sin(ry);
   CX('r_reboco',w,4.8,.35,x,2.4,z,cor,ry);
   CX('r_madeira',w,1.18,.1,x+sn*.16,.59,z+c*.16,MAD_ESC,ry);
   const n=Math.max(2,Math.round(w/1.7));
   for(let j=0;j<=n;j++){const dx=-w/2+j*w/n;
    CX('r_madeira',.12,1.18,.13,x+c*dx+sn*.17,.59,z-sn*dx+c*.17,MAD_CLARA,ry)}
   CX('r_madeira',w,.11,.16,x+sn*.18,1.23,z+c*.18,MAD_CLARA,ry);
   CX('r_metal',w,.045,.17,x+sn*.18,1.31,z+c*.18,OURO_T,ry);
   CX('r_madeira',w,.2,.14,x+sn*.17,.1,z+c*.17,MAD_ESC,ry);
   CX('r_reboco',w,.34,.22,x+sn*.14,4.58,z+c*.14,cor.map(v=>Math.min(1,v*1.3)),ry);
   CX('r_metal',w,.05,.23,x+sn*.14,4.38,z+c*.14,OURO_T,ry)};
  parede(19,ix,7.2,Math.PI);parede(15,ix-9.4,0,Math.PI/2);parede(15,ix+9.4,0,-Math.PI/2);
  parede(8,ix-5.5,-7.2,0);parede(8,ix+5.5,-7.2,0);
  CX('r_reboco',3,1.7,.35,ix,3.95,-7.2,cor);
  CX('r_madeira',3.3,.16,.2,ix,3.06,-7.05,MAD_ESC);
  for(const sg of[-1,1])CX('r_madeira',.18,3.1,.2,ix+sg*1.55,1.55,-7.05,MAD_ESC);
  // forro com vigas e medalhão do lustre
  CX('r_reboco',19,.24,15,ix,4.92,0,[1.12,.98,.8]);
  for(let j=0;j<5;j++)CX('r_madeira',19,.3,.34,ix,4.66,-6+j*3,MAD_ESC);
  for(let j=0;j<3;j++)CX('r_madeira',.3,.22,15,ix-6+j*6,4.72,0,MAD_ESC);
  CI('r_granito',1.05,.1,ix,4.76,0,[1,1,1],24);
  TO('r_metal',.78,.045,ix,4.7,0,OURO_T);
  lustre(ix,0);
  for(const sg of[-1,1]){arandela(ix+sg*9.12,2.9,-3.4,sg<0?Math.PI/2:-Math.PI/2);
   arandela(ix+sg*9.12,2.9,3.6,sg<0?Math.PI/2:-Math.PI/2)}
  const luz=new B.PointLight('luz-interior-'+ix,new V(ix,3.5,0),scene);
  luz.diffuse=new B.Color3(1,.78,.52);luz.specular=new B.Color3(1,.7,.4);
  luz.intensity=13;luz.range=17;luz.setEnabled(false);luzesInterior[ix]=luz};
 const interiores=new Map();
 for(const p of PREDIOS){const ix=p.ix,cor=p.cor.map(v=>v*2.15);
  const corTapete={teatro:[.55,.16,.24],mercado:[.2,.42,.4],torre:[.38,.28,.62],
   cha:[.42,.58,.4],oficina:[.5,.42,.34],livros:[.45,.3,.42],flores:[.62,.42,.24]}[p.id];
  cascaInterior(ix,cor,corTapete);
  if(p.id==='teatro'){
   // palco de tábuas com degraus, boca de cena e cortina de veludo com dobras
   CX('r_madeira',14.5,1.05,4.6,ix,.53,4.7,MAD_ESC);
   for(let j=0;j<9;j++)CX('r_madeira',1.55,.06,4.6,ix-6.4+j*1.6,1.09,4.7,j%2?[.5,.4,.3]:[.44,.34,.25]);
   for(const sg of[-1,1])for(let d=0;d<3;d++)
    CX('r_madeira',1.5,.35*(d+1),.55,ix+sg*6.1,.18+.17*d,2.05-d*.5,MAD_CLARA);
   for(const sg of[-1,1]){CI('r_granito',.42,4.5,ix+sg*6.9,2.25,3.1,[1,1,1],14);
    CI('r_metal',.5,.22,ix+sg*6.9,4.55,3.1,OURO_T,14);
    CI('r_granito',.52,.3,ix+sg*6.9,.15,3.1,[1,1,1],14)}
   CX('r_madeira',15.4,.85,.55,ix,4.42,3.1,[.5,.2,.26]);
   CX('r_metal',15.4,.09,.6,ix,3.96,3.1,OURO_T);
   ES('r_metal',.34,ix,4.45,2.78,OURO_T);
   // cortina: dobras verticais de tecido vinho, aberta no meio com amarras
   for(const sg of[-1,1])for(let j=0;j<11;j++){const dx=sg*(2.1+j*.42);
    CI('i_tecido',.24,3.35,ix+dx,2.78,6.55+(j%2)*.14,j%2?[.62,.14,.24]:[.48,.1,.18],10)}
   CX('i_tecido',13.6,.72,.3,ix,4.28,6.45,[.55,.12,.2]);
   for(let j=0;j<12;j++)ES('i_tecido',.3,ix-6.1+j*1.11,3.92,6.42,[.62,.14,.24]);
   for(const sg of[-1,1])TO('r_metal',.3,.05,ix+sg*2.35,1.95,6.25,OURO_T,0,0);
   CX('i_tecido',4.6,3.2,.18,ix,2.7,6.92,[.3,.34,.52]);
   // luzes da ribalta presas à beira do palco
   for(let j=0;j<9;j++){const x=ix-5.6+j*1.4;
    CI('r_metal',.06,.2,x,1.2,2.62,FERRO,6);ES('luz',.13,x,1.38,2.62,[1,.78,.45])}
   // fileiras de poltronas de verdade, com corredor no meio
   const poltrona=(x,z)=>{CX('r_madeira',.78,.16,.72,x,.34,z,MAD_ESC);
    CX('i_tecido',.72,.18,.66,x,.48,z,[.58,.16,.26]);
    CX('i_tecido',.74,.82,.16,x,.92,z-.36,[.52,.13,.22],0,0,-.1);
    CX('r_madeira',.8,.1,.1,x,1.36,z-.42,MAD_CLARA);
    for(const sg of[-1,1]){CX('i_tecido',.14,.34,.66,x+sg*.42,.68,z,[.48,.12,.2]);
     CX('r_madeira',.16,.07,.7,x+sg*.42,.88,z,MAD_CLARA)}
    for(const sg of[-1,1])for(const t of[-1,1])
     CX('r_madeira',.09,.3,.09,x+sg*.32,.15,z+t*.28,MAD_ESC)};
   for(let r=0;r<4;r++)for(let j=0;j<8;j++){if(j===3||j===4)continue;
    poltrona(ix-4.9+j*1.4,-4.6+r*1.55)}
   // camarotes laterais com balaustrada e cadeiras
   for(const sg of[-1,1]){CX('r_madeira',2.6,.18,5.2,ix+sg*7.9,2.62,-1,MAD_ESC);
    CX('i_tecido',.08,.62,5.2,ix+sg*6.56,2.32,-1,[.55,.14,.24]);
    CX('r_madeira',.14,.75,5.2,ix+sg*6.68,3.05,-1,MAD_CLARA);
    for(let j=0;j<7;j++)CI('r_madeira',.045,.62,ix+sg*6.68,3.0,-3.3+j*.78,MAD_CLARA,6);
    CX('i_tecido',2.2,.5,.08,ix+sg*6.6,2.32,-1,[.55,.14,.24]);
    for(const zz of[-3.2,1.2]){CI('r_granito',.3,2.62,ix+sg*6.85,1.31,zz,[1,1,1],12);
     CI('r_metal',.38,.18,ix+sg*6.85,2.5,zz,OURO_T,12)}
    PECA('cadeira',ix+sg*8,2.72,-2.2,sg<0?Math.PI/2:-Math.PI/2);
    PECA('cadeira',ix+sg*8,2.72,.2,sg<0?Math.PI/2:-Math.PI/2);
    quadro(ix+sg*9.14,3.4,2.6,1.5,2,[.62,.4,.5],sg<0?Math.PI/2:-Math.PI/2)}
   balcao(ix-6.4,-5.9,3.6);PECA('livros',ix-7.2,1.14,-5.9,.4);
   PECA('lampiao',ix-5.6,1.14,-5.9,0,1.3);
   quadro(ix+7.6,2.9,-6.95,1.7,2.3,[.7,.3,.34],0);
   quadro(ix-7.6,2.9,-6.95,1.7,2.3,[.34,.4,.66],0);
  }
  else if(p.id==='mercado'){
   janelaInt(ix-6.6,7.0,Math.PI,[.2,.45,.42]);janelaInt(ix+6.6,7.0,Math.PI,[.2,.45,.42]);
   estante(ix,6.55,7.5,Math.PI,false);
   for(let pr=0;pr<4;pr++)for(let j=0;j<7;j++){const x=ix-3+j,yy=.36+pr*.78;
    if((pr+j)%3===0)PECA('lampiao',x,yy+.02,6.5,j,1.45);
    else frasco(x,yy+.02,6.5,[[.3,.8,.9],[.9,.5,.25],[.6,.4,.95],[.4,.9,.5]][(pr+j)%4],.15,.46)}
   for(let j=0;j<3;j++){const x=ix-5.6+j*5.6;balcao(x,2.6,4.4);
    PECA('cesto_frutas',x-1.4,1.14,2.6,j);PECA('caixote_pequeno',x,1.14,2.6,j*2);
    PECA('lampiao',x+1.4,1.14,2.6,j*3,1.2);
    for(let q=0;q<3;q++)frasco(x-1+q,1.14,2.05,[[.95,.6,.25],[.35,.85,.95],[.75,.45,.95]][q],.09,.28)}
   for(const sg of[-1,1]){estante(ix+sg*8.85,1.5,6,sg<0?Math.PI/2:-Math.PI/2,false);
    for(let pr=0;pr<3;pr++)for(let j=0;j<4;j++)
     PECA(j%2?'vaso':'lampiao',ix+sg*8.8,.4+pr*.78,-.6+j*1.4,j,1.05)}
   for(let j=0;j<4;j++){const x=ix-4.5+j*3;
    CI('r_metal',.03,.8,x,4.25,-2.6,FERRO,5);PECA('lampiao',x,3.62,-2.6,j,1.45)}
   PECA('barril',ix-7.8,.02,-5.6,.4);PECA('caixote',ix+7.8,.02,-5.6,.9);
   PECA('cesto_frutas',ix+6.4,.02,-5.8,1.2);
  }
  else if(p.id==='torre'){
   janelaInt(ix-6.6,7.0,Math.PI,[.42,.3,.68]);janelaInt(ix+6.6,7.0,Math.PI,[.42,.3,.68]);
   CI('r_pedra',2.1,.5,ix,.25,4.5,[.9,.86,1],22);
   CI('r_granito',1.7,.28,ix,.64,4.5,[1,1,1],22);
   CI('r_pedra',.55,1.5,ix,1.5,4.5,[.85,.8,.95],14);
   ES('luz',.52,ix,2.65,4.5,[.72,.55,1]);
   TO('r_metal',1.15,.045,ix,2.65,4.5,OURO_T,.7,0);
   TO('r_metal',1.3,.04,ix,2.65,4.5,OURO_T,-.5,.8);
   for(let j=0;j<6;j++){const a=j/6*Math.PI*2,x=ix+Math.sin(a)*2.6,z=4.5+Math.cos(a)*2.6;
    CI('r_metal',.05,1.15,x,.58,z,FERRO,6);ES('luz',.2,x,1.35,z,[.75,.55,1])}
   estante(ix-5.8,6.55,5,Math.PI);estante(ix+5.8,6.55,5,Math.PI);
   for(const sg of[-1,1])estante(ix+sg*8.85,.5,7,sg<0?Math.PI/2:-Math.PI/2);
   // escada caracol encostada na parede leste
   for(let d=0;d<11;d++){const a=d*.42;
    CX('r_madeira',1.5,.12,.62,ix+7.9-Math.sin(a)*.9,.35+d*.38,-4.6+Math.cos(a)*.9,MAD_CLARA,-a)}
   CI('r_metal',.07,4.4,ix+7.9,2.2,-4.6,FERRO,8);
   // telescópio de latão no tripé, apontado à janela
   CIH('r_metal',.17,2.1,ix-5.6,1.85,3.4,OURO_T,Math.PI/2,.72);
   for(let j=0;j<3;j++){const a=j/3*Math.PI*2;
    CX('r_madeira',.09,1.5,.09,ix-5.6+Math.sin(a)*.42,.72,3.4+Math.cos(a)*.42,MAD_ESC,0,Math.cos(a)*.42,Math.sin(a)*.42)}
   quadro(ix,3.3,-6.95,3.2,1.9,[.24,.3,.62],0);
   mesaTrabalho(ix-4.6,-3.4,3.6);PECA('livros',ix-5.4,.98,-3.4,.3);
   frasco(ix-3.8,.98,-3.6,[.6,.45,1]);PECA('lampiao',ix-4.4,.98,-3.9,0,1.25);
   PECA('cadeira',ix-4.6,.02,-4.8,0,1.7);
  }
  else if(p.id==='cha'){
   janelaInt(ix-6.6,7.0,Math.PI,[.45,.62,.42]);janelaInt(ix,7.0,Math.PI,[.45,.62,.42]);
   janelaInt(ix+6.6,7.0,Math.PI,[.45,.62,.42]);
   balcao(ix,5.7,10.5,[.58,.62,.46]);
   for(let j=0;j<5;j++){const x=ix-4+j*2;
    CI('r_granito',.36,.07,x,1.16,5.7,[1,1,1],16);
    ES('i_frasco',.3,x,1.34,5.7,[[.95,.72,.45],[.65,.85,.55],[.95,.6,.55]][j%3]);
    frasco(x+.7,1.14,5.45,[[.95,.7,.4],[.6,.85,.55],[.95,.55,.5]][j%3],.08,.26)}
   estante(ix-8.85,3.4,4.6,Math.PI/2,false);
   for(let pr=0;pr<3;pr++)for(let j=0;j<3;j++)
    frasco(ix-8.8,.4+pr*.78,2.2+j*1.2,[[.95,.75,.45],[.55,.8,.6],[.9,.6,.55]][(pr+j)%3],.12,.36);
   for(let j=0;j<4;j++){const x=ix-5.2+(j%2)*10.4,z=-2.6+Math.floor(j/2)*4.4;
    PECA('mesa_cafe',x,.02,z,j*.7,1.55);
    PECA('cadeira',x-1.35,.02,z,Math.PI/2,1.7);PECA('cadeira',x+1.35,.02,z,-Math.PI/2,1.7);
    PECA('vaso',x,1.18,z,j);
    frasco(x+.45,1.18,z+.3,[.95,.72,.45],.07,.22);frasco(x-.45,1.18,z-.3,[.6,.85,.55],.07,.22)}
   for(const sg of[-1,1]){PECA('vaso',ix+sg*8.2,.02,-6,sg,1.5);
    quadro(ix+sg*5.4,3,-6.95,1.8,1.4,[.6,.72,.5],0)}
  }
  else if(p.id==='oficina'){
   janelaInt(ix-6.6,7.0,Math.PI);janelaInt(ix+6.6,7.0,Math.PI);
   CX('r_concreto',13,.05,9,ix,.03,1.2,[.92,.92,.9]);
   for(let j=0;j<3;j++){const x=ix-5.4+j*5.4;mesaTrabalho(x,3.6,4.2);
    TO('r_metal',.48,.17,x-1.2,1.62,3.85,[.3,.3,.34],0,0);
    TO('r_metal',.48,.17,x+.15,1.62,3.85,[.34,.34,.38],0,0);
    PECA('caixote',x+1.4,.98,3.6,j);
    for(let q=0;q<3;q++)frasco(x-1.6+q*.55,.98,4.15,[[.9,.55,.25],[.4,.7,.9],[.85,.85,.85]][q],.09,.3)}
   // painel de ferramentas na parede do fundo
   CX('r_madeira',7.5,2.2,.12,ix,2.6,6.95,MAD_CLARA);
   for(let j=0;j<8;j++){const x=ix-3.2+j*.92;
    CX('r_metal',.09,.85,.07,x,2.75,6.86,FERRO);
    CI('r_metal',.13,.12,x,3.28,6.86,OURO_T,8);
    CX('r_madeira',.12,.5,.07,x,2.05,6.86,MAD_ESC)}
   estante(ix-8.85,2.6,5.4,Math.PI/2,false);
   for(let pr=0;pr<3;pr++)for(let j=0;j<3;j++)
    PECA('caixote_pequeno',ix-8.8,.38+pr*.78,1.2+j*1.4,pr+j);
   for(let j=0;j<3;j++)TO('r_metal',.62,.22,ix+7.9,.66+j*.46,-4.8,[.3,.3,.34]);
   PECA('bicicleta',ix+7.4,.02,1.2,.5);
   PECA('barril',ix-7.9,.02,-5.8,.3);PECA('barril',ix-6.7,.02,-6.1,.8);
   quadro(ix+5.6,3.1,-6.95,2.2,1.5,[.62,.5,.36],0);
   for(let j=0;j<3;j++){const x=ix-4+j*4;
    CI('r_metal',.03,.75,x,4.28,.6,FERRO,5);PECA('lampiao',x,3.68,.6,j,1.5)}
  }
  else if(p.id==='livros'){
   janelaInt(ix,7.0,Math.PI,[.5,.34,.46]);
   estante(ix-5.9,6.55,5.6,Math.PI);estante(ix+5.9,6.55,5.6,Math.PI);
   for(const sg of[-1,1]){estante(ix+sg*8.85,2.2,7.6,sg<0?Math.PI/2:-Math.PI/2);
    estante(ix+sg*8.85,-4.2,3.6,sg<0?Math.PI/2:-Math.PI/2)}
   mesaTrabalho(ix,-.8,5.2);
   PECA('livros',ix-1.6,.98,-.8,.4,2.1);PECA('livros',ix+.2,.98,-1.1,-.3,2.1);
   PECA('lampiao',ix+1.8,.98,-.7,0,1.35);
   PECA('cadeira',ix-1.4,.02,-2.2,0,1.7);PECA('cadeira',ix+1.4,.02,-2.2,0,1.7);
   PECA('cadeira',ix,.02,.7,Math.PI,1.7);
   // escada de biblioteca encostada na estante
   for(const sg of[-1,1])CX('r_madeira',.09,3.6,.09,ix-3.4+sg*.32,1.72,5.55,MAD_CLARA,0,0,.24);
   for(let d=0;d<7;d++)CX('r_madeira',.72,.06,.2,ix-3.4,.42+d*.48,5.86-d*.115,MAD_ESC);
   balcao(ix+5.8,-5.6,4.2);PECA('livros',ix+5,1.14,-5.6,.2);
   PECA('lampiao',ix+6.6,1.14,-5.6,0,1.25);
   for(let j=0;j<4;j++)PECA('livros',ix-7.6,.02+j*.34,-5.4,j*.5);
   quadro(ix-5.6,3.1,-6.95,1.8,2.2,[.55,.42,.62],0);
  }
  else{ // flores
   janelaInt(ix-6.6,7.0,Math.PI,[.72,.5,.28]);janelaInt(ix,7.0,Math.PI,[.72,.5,.28]);
   janelaInt(ix+6.6,7.0,Math.PI,[.72,.5,.28]);
   CX('r_azulejo',15,.045,10,ix,.025,1,[.95,1,.95]);
   balcao(ix,5.6,9.5,[.66,.56,.4]);
   for(let j=0;j<6;j++)PECA('vaso',ix-4+j*1.6,1.14,5.6,j,1.15);
   for(let j=0;j<3;j++){const x=ix-5.6+j*5.6;
    for(let d=0;d<3;d++){CX('r_madeira',3.8,.09,1.15,x,.45+d*.62,2.9-d*.42,MAD_CLARA);
     for(const sg of[-1,1])CX('r_madeira',.12,.45+d*.62,.12,x+sg*1.8,(.45+d*.62)/2,2.9-d*.42,MAD_ESC);
     for(let q=0;q<4;q++)PECA('vaso',x-1.35+q*.9,.52+d*.62,2.9-d*.42,q+j+d,1.05)}}
   for(const sg of[-1,1]){estante(ix+sg*8.85,2.4,5.6,sg<0?Math.PI/2:-Math.PI/2,false);
    for(let pr=0;pr<3;pr++)for(let j=0;j<3;j++)
     PECA('vaso',ix+sg*8.8,.38+pr*.78,1+j*1.4,j+pr,1.05);
    PECA('vaso',ix+sg*8,.02,-5.9,sg,1.6)}
   for(let j=0;j<5;j++){const x=ix-5.2+j*2.6;
    CI('r_metal',.025,.95,x,4.18,-1.8,FERRO,5);
    PECA('vaso',x,3.45,-1.8,j,1.1)}
   PECA('cesto_frutas',ix-6.8,.02,-5.7,.6);PECA('caixote',ix+6.8,.02,-5.7,.2);
   quadro(ix,3.2,-6.95,2.6,1.6,[.75,.55,.35],0);
  }
  interiores.set(p.id,juntaGrupos('interior_'+p.id))}
 // sala oculta com a mesma casca: forro de pedra, colunas e lustre preso
 {const ix=2050,cor=[1.35,1.25,1.7];
  cascaInterior(ix,cor,[.4,.3,.62]);
  janelaInt(ix-6.6,7.0,Math.PI,[.42,.3,.68]);janelaInt(ix+6.6,7.0,Math.PI,[.42,.3,.68]);
  for(const sg of[-1,1])for(const zz of[-3.6,2.6]){
   CI('r_pedra',.42,4.8,ix+sg*6.8,2.4,zz,[.92,.9,1],14);
   CI('r_granito',.55,.3,ix+sg*6.8,4.62,zz,[1,1,1],14);
   CI('r_granito',.55,.3,ix+sg*6.8,.15,zz,[1,1,1],14)}
  CI('r_granito',1.15,.55,ix,.28,4.6,[1,1,1],18);
  CI('r_pedra',.8,.75,ix,.92,4.6,[.9,.88,1],16);
  CX('luz',1.3,.08,.95,ix,1.36,4.6,[1,.9,.66]);
  TO('r_metal',1.5,.04,ix,2.7,4.6,OURO_T,.5,0);
  for(let j=0;j<6;j++){const a=j/6*Math.PI*2;
   ES('luz',.24,ix+Math.sin(a)*3.2,2.7,4.6+Math.cos(a)*3.2,[.75,.55,1]);
   CI('r_metal',.04,1.05,ix+Math.sin(a)*3.2,.53,4.6+Math.cos(a)*3.2,FERRO,6)}
  estante(ix-5.9,6.55,5.4,Math.PI);estante(ix+5.9,6.55,5.4,Math.PI);
  for(const sg of[-1,1])estante(ix+sg*8.85,.4,7,sg<0?Math.PI/2:-Math.PI/2);
  mesaTrabalho(ix,-2.8,4.4);PECA('livros',ix-1.2,.98,-2.8,.3);
  PECA('lampiao',ix+1.4,.98,-2.9,0,1.35);PECA('cadeira',ix,.02,-4.2,0,1.7)}
 const salaOculta=juntaGrupos('sala_oculta');
 // ---------- segredos: seis fragmentos, página perdida e sala oculta ----------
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
   if(!e)continue;e.m.p.set(p.ix+3.4,p.id==='teatro'?1.12:0,4.9);e.m.giro=Math.PI;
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
 // vida de todo dia: sem evento, o público vira morador passeando pela praça
 const ROTAS=[[20,138],[8,146],[6,158],[12,166],[20,164],[30,166],[38,156],[34,144],[26,139],[-24,140],[-29,152],[-24,164]];
 const vidaPraca=dt=>{const dia=Re.hora>=7&&Re.hora<19.5;
  multidao.forEach((q,i)=>{if(!dia||i>=8){q.e.visivel=false;return}
   if(q.alvo==null){q.alvo=(i*3)%ROTAS.length;q.espera=i*.7;
    q.x=ROTAS[q.alvo][0];q.z=ROTAS[q.alvo][1];q.e.m.p.set(q.x,0,q.z)}
   q.e.visivel=true;
   if(q.espera>0){q.espera-=dt;q.e.m.fazer(i%3?'Fala1':'Idle',.4);return}
   const[ax,az]=ROTAS[q.alvo],dx=ax-q.x,dz=az-q.z,d=Math.hypot(dx,dz);
   if(d<.4){q.alvo=(q.alvo+1+(i%3))%ROTAS.length;q.espera=2.5+((i*37)%5);return}
   const v=1.15*dt;q.x+=dx/d*v;q.z+=dz/d*v;q.ry=Math.atan2(dx,dz);
   q.e.m.p.set(q.x,0,q.z);q.e.m.giro=q.ry;q.e.m.fazer('Walk',.25,1.1)})};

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
  {c:[ix-5.5,2.4,-7.2],m:[4,2.4,.3]},{c:[ix+5.5,2.4,-7.2],m:[4,2.4,.3]},
  {c:[ix,4.95,0],m:[9.6,.35,7.6]});
  // mobília sólida: palco, balcões, estantes e mesas não se atravessam
  const mob={teatro:[[0,4.7,7.3,2.3],[-6.4,-5.9,1.8,.7]],
   mercado:[[0,6.5,3.8,.4],[-5.6,2.6,2.2,.7],[0,2.6,2.2,.7],[5.6,2.6,2.2,.7]],
   torre:[[0,4.5,2.2,2.2],[-5.8,6.5,2.6,.4],[5.8,6.5,2.6,.4],[-4.6,-3.4,1.8,.8]],
   cha:[[0,5.7,5.3,.7]],
   oficina:[[-5.4,3.6,2.1,.8],[0,3.6,2.1,.8],[5.4,3.6,2.1,.8]],
   livros:[[-5.9,6.5,2.8,.4],[5.9,6.5,2.8,.4],[0,-.8,2.6,.8],[5.8,-5.6,2.1,.7]],
   flores:[[0,5.6,4.8,.7],[-5.6,2.6,1.9,1],[0,2.6,1.9,1],[5.6,2.6,1.9,1]]}[p.id]||[];
  for(const[dx,z,mx,mz]of mob)colisores.push({c:[ix+dx,.55,z],m:[mx,.55,mz]});
  for(const sg of[-1,1])colisores.push({c:[ix+sg*8.85,1.6,1.2],m:[.45,1.6,3.6]})}
 colisores.push({c:[-39,.42,140],m:[5,.3,1.75]},{c:[-39,.42,164],m:[5,.3,1.75]},
  ...[-34.2,-43.8].flatMap(wx=>[[120,138],[142,162],[166,192]].map(([z0,z1])=>({c:[wx,.5,(z0+z1)/2],m:[.5,.9,(z1-z0)/2]}))),
  {c:[-42,-.55,156],m:[14,.55,40]},{c:[-39,1.1,190],m:[5,1.4,.7]},
  {c:[2050,-.55,0],m:[9.6,.55,7.6]},{c:[2050,2.4,7.2],m:[9.6,2.4,.3]},
  {c:[2040.6,2.4,0],m:[.3,2.4,7.6]},{c:[2059.4,2.4,0],m:[.3,2.4,7.6]},
  {c:[2044.5,2.4,-7.2],m:[4,2.4,.3]},{c:[2055.5,2.4,-7.2],m:[4,2.4,.3]},
  {c:[2050,4.95,0],m:[9.6,.35,7.6]},{c:[2050,.7,4.6],m:[1.3,.7,1.3]});
 F.caixasFixas(colisores,'praca_grande');
 // rampas das pontes (degrau não sobe neste controlador; rampa sim)
 F.convexos([140,164].flatMap(bz=>[[-29.8,-34.8],[-48.2,-43.2]].map(([xa,xb])=>
  [[xa,0,bz-1.75],[xa,0,bz+1.75],[xb,.72,bz-1.75],[xb,.72,bz+1.75],[xb,0,bz-1.75],[xb,0,bz+1.75]])));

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
  if(p.id==='flores')return{t:'Comprar um buquê, '+reais(A.val(9)),f:()=>{const preco=A.val(9);if(W.dinheiro<preco){I.dica('Faltam '+reais(preco-W.dinheiro)+' para o buquê',3);return}
   W.dinheiro-=preco;I.saldo(W.dinheiro);if(A.darSorte())I.dica('Buquê comprado. Flor desejou sorte: o próximo serviço paga 30% a mais',6);else I.dica('Buquê comprado. A praça ficou mais bonita',5);Ex.mudou?.()}};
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
  for(const[id,l]of Object.entries(luzesInterior))l.setEnabled(+id===p.ix);
  P.ir(new V(p.ix,.1,-5.2),0);C.giro=0;I.dica(p.nome+' — '+p.oficio,4);Ex.mudou?.()};
 const sair=()=>{const eraSala=Ex.dentroId==='sala_oculta';
  const p=PREDIOS.find(x=>x.id===Ex.dentroId);Ex.dentroFlag=false;Ex.dentroId=null;runas=null;
  for(const ms of interiores.values())for(const m of ms)m.setEnabled(false);
  for(const m of salaOculta)m.setEnabled(false);
  for(const l of Object.values(luzesInterior))l.setEnabled(false);
  if(eraSala){P.ir(new V(20,.1,145.5),Math.PI);C.giro=Math.PI;return}
  P.ir(new V(p.porta.x,.1,p.porta.z),p.ry+Math.PI);C.giro=p.ry+Math.PI};
 const entrarSala=()=>{Ex.dentroFlag=true;Ex.dentroId='sala_oculta';
  for(const m of bairro)m.setEnabled(false);tirarMultidao();
  for(const m of salaOculta)m.setEnabled(true);
  for(const[id,l]of Object.entries(luzesInterior))l.setEnabled(+id===2050);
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
  if(!passeio&&!P.voando&&p.x>-43.6&&p.x<-34.4&&p.z>119&&p.z<189&&p.y<.9)
   return{t:'Subir na margem do canal',f:()=>{const bx=p.x<-39?-46.6:-31.4;
    P.ir(new V(bx,.3,lim(p.z,126,186)),bx<-39?Math.PI/2:-Math.PI/2);
    C.giro=bx<-39?Math.PI/2:-Math.PI/2;I.dica('Você subiu na margem, molhado mas inteiro',4)}};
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
  if(!Ex.avisouEntrada&&p.z>96&&p.z<112&&Math.abs(p.x-20)<14){Ex.avisouEntrada=true;
   I.dica('Siga a avenida de pedra até o portão: é a entrada da Praça Grande (também está no mapa)',7)}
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

 Ex.marca=()=>{if(Ex.dentroFlag||k.dentroBase())return[];const p=eu();
  const l=[{nome:'Praça Grande',sempre:1,x:CENTRO.x,z:CENTRO.z,cor:'#ffc35e',r:8}];
  if(!Ex.avisouEntrada&&p.z>96&&p.z<112&&Math.abs(p.x-20)<14){Ex.avisouEntrada=true;
   I.dica('Siga a avenida de pedra até o portão: é a entrada da Praça Grande (também está no mapa)',7)}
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
  barco.setEnabled(pertoBairro);for(const m of barco.getChildMeshes())m.setEnabled(pertoBairro);
  for(const m of lantAcesas)m.setEnabled(pertoBairro);
  if(passeio){passeio.t+=dt;const u=passeio.t/26,zz=132+Math.sin(u*Math.PI)*52;
   barco.position.set(-39,.12+Math.sin(t*1.6)*.05,zz);barco.rotation.y=u<.5?0:Math.PI;barco.rotation.z=Math.sin(t*1.6)*.02;
   P.ir(new V(-39,1.05,zz),u<.5?0:Math.PI);C.giro=u<.5?0:Math.PI;
   if(u>=1){passeio=null;P.ir(new V(-31.5,.3,132),Math.PI/2);C.giro=Math.PI/2;
    if(Ex.feitos.barco!==Re.dia){Ex.feitos.barco=Re.dia;pagar(14,'Passeio de barco completo: R$ 14 de gorjeta do barqueiro')}
    else I.dica('Fim do passeio pelo canal',4)}}
  else barco.position.set(-39,.12+Math.sin(t*1.3)*.04,132);
  if(!passeio&&!P.voando&&p.x>-43.6&&p.x<-34.4&&p.z>119&&p.z<189&&p.y<.9){
   if(!Ex.avisouAgua){Ex.avisouAgua=true;I.dica('Você caiu no canal! Use o botão de ação para subir na margem',6)}}
  else Ex.avisouAgua=false;
  if(!Ex.avisouEntrada&&p.z>96&&p.z<112&&Math.abs(p.x-20)<14){Ex.avisouEntrada=true;
   I.dica('Siga a avenida de pedra até o portão: é a entrada da Praça Grande (também está no mapa)',7)}
  const ev=eventoDe();
  if(ev!==eventoAtual){eventoAtual=ev;show=null;
   if(ev){if(ev.id==='show')porMultidao(20,161,estreia()?10:7,{x:20,z:170});
    else if(ev.id==='piquenique')porMultidao(-31.5,140,7,{x:-31.5,z:140});
    else if(ev.id==='feira')porMultidao(CENTRO.x,CENTRO.z-13,feiraGrande()?14:9,{x:CENTRO.x,z:CENTRO.z-13});
    else porMultidao(CENTRO.x,CENTRO.z,14,{x:CENTRO.x,z:CENTRO.z});
    if(dist(p,CENTRO.x,CENTRO.z)<70&&avisoEvento!==ev.id+Re.dia){avisoEvento=ev.id+Re.dia;
     I.dica('Começou: '+ev.nome+' na Praça Grande',6);som.brilho([523,659,784,1047],.04)}}
   else tirarMultidao()}
  if(!ev&&pertoBairro)vidaPraca(dt);else if(!ev)tirarMultidao();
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
  bairro,interiores,criaturas,FRAGMENTOS,salaOculta,barco:()=>barco,passeio:()=>passeio,multidao:()=>multidao.filter(q=>q.e.visivel).length,vidaPraca:()=>multidao.filter(q=>q.e.visivel).length,donos:()=>donos,luzesInterior};
 return Ex}
