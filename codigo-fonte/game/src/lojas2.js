// Lojas antigas por dentro (Entrega 25): Livraria, Musgo & Flor, Violas,
// Bússola, Chapelaria e Faísca ganham interior com dono no padrão original
// dos moradores (clone de gente.js) e uma ação por dia em cada uma.
import * as B from './bab.js';
import {LUGARES} from './lugares.js';
import {reais} from './trabalhos.js';
import {material} from './materiais.js';

const V=B.Vector3;
const LOJAS=[
 {id:'livraria',dono:'Lívia',base:'livia',ix:2100,cor:[.62,.5,.4],acao:'Arrumar a prateleira de poesia',paga:16,
  fala:'A poesia fica na prateleira de cima, onde o sol da tarde bate. Me ajuda a arrumar?'},
 {id:'musgo',dono:'Nara',base:'nara',ix:2140,cor:[.5,.62,.45],acao:'Regar as mudas do fundo',paga:14,
  fala:'As mudas do fundo adoram visita. Rega comigo que eu te pago o capricho.'},
 {id:'violas',dono:'Íris',base:'iris',ix:2180,cor:[.58,.44,.52],acao:'Afinar a viola da vitrine',paga:18,
  fala:'Escuta esse lá… desafinado, né? Afina comigo que a loja inteira agradece.'},
 {id:'bussola',dono:'Tomé',base:'tome',ix:2220,cor:[.55,.48,.38],acao:'Catalogar a peça nova',paga:17,
  fala:'Chegou uma bússola que aponta para onde a pessoa quer ir, não para o norte. Cataloga comigo?'},
 {id:'chapelaria',dono:'Cirilo',base:'cirilo',ix:2260,cor:[.5,.42,.55],acao:'Provar o chapéu novo da estação',paga:15,
  fala:'Esse chapéu foi feito para cabeça de mago. Prova aí, sem compromisso.'},
 {id:'faisca',dono:'Beto',base:'beto',ix:2300,cor:[.6,.55,.42],acao:'Testar o lampião restaurado',paga:19,
  fala:'Restaurei esse lampião ontem. Testa comigo: se acender de primeira, é seu o mérito.'}];
export function criarLojas2(scene,k){
 const {P,C,W,I,som,Re,Ge,O,M,F,dentro}=k;
 const Lj={dentroFlag:false,dentroId:null,feitos:{},mudou:null,malhas:[],donos:{}};
 const mt=new B.PBRMaterial('lojas2',scene);mt.metallic=0;mt.roughness=.9;mt.metadata={};
 const mtLuz=new B.PBRMaterial('lojas2-luz',scene);mtLuz.emissiveColor=new B.Color3(1,.8,.5);
 mtLuz.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);
  for(let i=0;i<n;i++)a.set([c[0]*.55,c[1]*.55,c[2]*.55,1],i*4);m.setVerticesData('color',a);return m};
 // mesmo padrão da cidade antiga: textura PBR por tipo de superfície
 const TILE={r_madeira:1,r_reboco:4,r_pedra:3.2,r_janela:1.4};
 const uvEsc=(m,w,h,t)=>{const uv=m.getVerticesData('uv');if(uv){for(let i=0;i<uv.length;i+=2){uv[i]*=w/t;uv[i+1]*=h/t}m.setVerticesData('uv',uv)}return m};
 const interiores=new Map();
 for(const loja of LOJAS){const l=[],ll=[],grupos={},ix=loja.ix;
  const caixa=(w,h,d,x,y,z,c,lista=l)=>{const m=B.CreateBox('lj',{width:w,height:h,depth:d},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();
   const mat=lista===ll?'luz':(h>3?'r_reboco':w>3&&h<.3?'r_madeira':'r_madeira');
   uvEsc(m,Math.max(w,d),Math.max(h,.4),TILE[mat]||2);
   (grupos[mat]=grupos[mat]||[]).push(pinta(m,mat==='r_reboco'?c.map(v=>v*1.7):c))};
  const cil=(r,h,x,y,z,c,lista=l)=>{const m=B.CreateCylinder('lj',{height:h,diameter:r*2,tessellation:12},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();(grupos[lista===ll?'luz':'r_madeira']=grupos[lista===ll?'luz':'r_madeira']||[]).push(pinta(m,c))};
  const esq=(d,x,y,z,c,lista=l)=>{const m=B.CreateSphere('lj',{diameter:d,segments:10},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();
   (grupos[lista===ll?'luz':'r_madeira']=grupos[lista===ll?'luz':'r_madeira']||[]).push(pinta(m,c))};
  caixa(15,.12,12,ix,-.06,0,[.55,.44,.33]);caixa(15,4.4,.35,ix,2.2,5.8,loja.cor);
  caixa(.35,4.4,12,ix-7.4,2.2,0,loja.cor.map(v=>v*.85));
  caixa(.35,4.4,12,ix+7.4,2.2,0,loja.cor.map(v=>v*.85));
  caixa(6,4.4,.35,ix-4.5,2.2,-5.8,loja.cor.map(v=>v*.9));
  caixa(6,4.4,.35,ix+4.5,2.2,-5.8,loja.cor.map(v=>v*.9));
  caixa(3,1.6,.35,ix,3.6,-5.8,loja.cor.map(v=>v*.9));
  for(let j=0;j<3;j++)caixa(1.6,2,.1,ix-4.4+j*4.4,2.7,5.6,[1,.83,.54],ll);
  for(let j=0;j<4;j++)esq(.34,ix-4.5+j*3,3.9,0,[1,.78,.42],ll);
  // mobília por loja
  if(loja.id==='livraria'||loja.id==='bussola'){
   for(let j=0;j<4;j++){caixa(3,3.2,.6,ix-5.2+j*3.5,1.6,5.2,[.42,.3,.19]);
    for(let q=0;q<6;q++)caixa(.32,1.05,.38,ix-6.3+j*3.5+q*.42,1.1,4.85,
     [[.62,.26,.2],[.26,.42,.62],[.32,.56,.36],[.76,.6,.3],[.52,.32,.62],[.72,.46,.26]][q])}
   caixa(4.4,.95,1.4,ix,.48,1.6,[.48,.35,.22])}
  else if(loja.id==='musgo'){
   for(let j=0;j<3;j++){caixa(4.2,.9,1.4,ix-4.6+j*4.6,.45,3.4,[.45,.34,.22]);
    for(let q=0;q<4;q++){cil(.3,.5,ix-6+j*4.6+q*.95,1.15,3.4,[.62,.34,.22]);
     esq(.72,ix-6+j*4.6+q*.95,1.75,3.4,[.26,.55,.3])}}
   caixa(6,1,1.2,ix,.5,-2.6,[.45,.34,.22])}
  else if(loja.id==='violas'){
   for(let j=0;j<5;j++){const x=ix-5.6+j*2.8;
    esq(.95,x,1.7,5.2,[.62,.38,.2]);cil(.09,1.1,x,2.7,5.2,[.4,.26,.16]);
    caixa(.5,.08,.3,x,1.15,5.2,[.3,.2,.14])}
   caixa(5,.95,1.3,ix,.48,1.4,[.48,.35,.22])}
  else if(loja.id==='chapelaria'){
   for(let j=0;j<4;j++){const x=ix-5.2+j*3.5;cil(.06,1.9,x,.95,4.6,[.35,.28,.2]);
    for(let q=0;q<3;q++){cil(.42,.16,x,.7+q*.55,4.6,
     [[.3,.3,.55],[.62,.3,.26],[.35,.55,.4]][q]);cil(.26,.3,x,.85+q*.55,4.6,
     [[.3,.3,.55],[.62,.3,.26],[.35,.55,.4]][q])}}
   caixa(4.6,.95,1.4,ix,.48,1.2,[.48,.35,.22])}
  else{for(let j=0;j<3;j++){caixa(3.8,.95,1.5,ix-4.8+j*4.8,.48,3.6,[.44,.42,.4]);
    esq(.5,ix-4.8+j*4.8,1.35,3.6,[1,.8,.45],ll);cil(.2,.5,ix-5.8+j*4.8,1.2,3.6,[.3,.3,.34])}
   caixa(7,2,.4,ix,1.4,5.5,[.5,.46,.4])}
  const ms=[];
  for(const[nome,lista]of Object.entries(grupos)){if(!lista.length)continue;
   const m=B.Mesh.MergeMeshes(lista,true,true);m.name='loja2_'+loja.id+'_'+nome;
   m.material=nome==='luz'?mtLuz:material(nome)||mt;
   m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);ms.push(m)}
  interiores.set(loja.id,ms);Lj.malhas.push(...ms)}
 for(const loja of LOJAS)M.dados.limites.area.push([loja.ix-7,-5.6,loja.ix+7,5.6]);
 F.caixasFixas(LOJAS.flatMap(loja=>{const ix=loja.ix;return[
  {c:[ix,-.55,0],m:[7.6,.55,6.2]},{c:[ix,2.2,5.8],m:[7.6,2.2,.3]},
  {c:[ix-7.4,2.2,0],m:[.3,2.2,6.2]},{c:[ix+7.4,2.2,0],m:[.3,2.2,6.2]},
  {c:[ix-4.5,2.2,-5.8],m:[3,2.2,.3]},{c:[ix+4.5,2.2,-5.8],m:[3,2.2,.3]}]}),'lojas_antigas');
 const montarDonos=()=>{if(Lj.donos.livraria||!Ge.clonar)return;
  for(const loja of LOJAS){const e=Ge.clonar(loja.base,'loja_'+loja.id,
    loja.cor.map(v=>.6+.4*v).concat([.88,.84,.8]));
   if(!e)continue;e.m.p.set(loja.ix+2.6,0,3.4);e.m.giro=Math.PI;
   e.m.fazer('Maos',.4);Lj.donos[loja.id]=e}};
 {const a=Ge.eventos.pronto;Ge.eventos.pronto=()=>{a?.();montarDonos()}}
 if(Ge.pronto)montarDonos();
 const entrar=loja=>{Lj.dentroFlag=true;Lj.dentroId=loja.id;
  for(const[id,ms]of interiores)for(const m of ms)m.setEnabled(id===loja.id);
  P.ir(new V(loja.ix,.1,-4.4),0);C.giro=0;
  I.dica(LUGARES[loja.id].nome+' — '+loja.dono+' atende aqui',4);Lj.mudou?.()};
 const sair=()=>{const loja=LOJAS.find(x=>x.id===Lj.dentroId);
  Lj.dentroFlag=false;Lj.dentroId=null;
  for(const ms of interiores.values())for(const m of ms)m.setEnabled(false);
  if(loja){const l=LUGARES[loja.id];
   P.ir(new V(l.p[0]+l.n[0]*1.6,.2,l.p[1]+l.n[1]*1.6),Math.atan2(l.n[0],l.n[1]));
   C.giro=Math.atan2(l.n[0],l.n[1])}Lj.mudou?.()};
 Lj.contexto=()=>{const p=P.corpo.position;
  if(Lj.dentroFlag){const loja=LOJAS.find(x=>x.id===Lj.dentroId);
   if(Math.abs(p.x-loja.ix)<1.6&&p.z<-4.2)return{t:'Sair para a rua',f:sair};
   if(Math.hypot(p.x-(loja.ix+2.6),p.z-3.4)<3){
    if(Lj.feitos[loja.id]===Re.dia)return{t:loja.dono+' já agradeceu hoje',
     f:()=>I.dica('Volte amanhã: '+LUGARES[loja.id].nome+' tem novidade todo dia',4)};
    return{t:loja.acao+' com '+loja.dono,f:()=>{
     O.cena({quem:loja.dono,oficio:LUGARES[loja.id].nome,paginas:[loja.fala,
      'Pronto! Obrigado pela ajuda — toma aqui pelo capricho.'],
      fim:()=>{Lj.feitos[loja.id]=Re.dia;W.dinheiro+=loja.paga;
       I.saldo(W.dinheiro,loja.paga);som.brilho([659,880],.04);
       I.dica(loja.acao+': você ganhou '+reais(loja.paga),5);Lj.mudou?.()}})}}}
   return null}
  if(dentro()||P.voando||p.y>3)return null;
  for(const loja of LOJAS){const l=LUGARES[loja.id];
   const x=l.p[0]+l.n[0]*1.2,z=l.p[1]+l.n[1]*1.2;
   if(Math.hypot(p.x-x,p.z-z)<1.7)
    return{t:'Entrar em '+l.nome,f:()=>entrar(loja)}}
  return null};
 Lj.passo=()=>{for(const loja of LOJAS)if(Lj.donos[loja.id])
  Lj.donos[loja.id].visivel=Lj.dentroFlag&&Lj.dentroId===loja.id};
 Lj.dados=()=>({feitos:Lj.feitos});
 Lj.restaurar=d=>{if(d)Lj.feitos=d.feitos||{}};
 Lj.testar={LOJAS,entrar,sair,interiores};
 return Lj}
