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
 const TILE={r_madeira:1,r_reboco:4,r_pedra:3.2,r_janela:1.4,i_tecido:1.1,i_vitral:1.6,i_livros:1,i_frasco:.5,r_metal:1,r_granito:2,r_azulejo:1.2};
 const uvEsc=(m,w,h,t)=>{const uv=m.getVerticesData('uv');if(uv){for(let i=0;i<uv.length;i+=2){uv[i]*=w/t;uv[i+1]*=h/t}m.setVerticesData('uv',uv)}return m};
 const interiores=new Map(),luzes={};
 const PECA=(grupos,nome,x,y,z,ry=0,e=1)=>{const fontes=M.fontes?.get(nome);if(!fontes)return;
  const esc=Array.isArray(e)?e:[e,e,e];
  const mat=B.Matrix.Compose(new V(esc[0],esc[1],esc[2]),B.Quaternion.RotationYawPitchRoll(ry,0,0),new V(x,y,z));
  for(const f of fontes){const vd=B.VertexData.ExtractFromMesh(f,true,true);vd.transform(mat);
   const m=new B.Mesh('peca',scene);vd.applyToMesh(m);
   if(!m.getVerticesData('color'))pinta(m,[1,1,1]);
   (grupos[f.material.name]=grupos[f.material.name]||[]).push(m)}};
 for(const loja of LOJAS){const l=[],ll=[],grupos={},ix=loja.ix;
  const caixa=(w,h,d,x,y,z,c,lista=l)=>{const m=B.CreateBox('lj',{width:w,height:h,depth:d},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();
   const mat=lista===ll?'luz':typeof lista==='string'?lista:(h>3?'r_reboco':'r_madeira');
   uvEsc(m,Math.max(w,d),Math.max(h,.4),TILE[mat]||2);
   (grupos[mat]=grupos[mat]||[]).push(pinta(m,mat==='r_reboco'?c.map(v=>v*1.7):c))};
  const cil=(r,h,x,y,z,c,lista=l)=>{const m=B.CreateCylinder('lj',{height:h,diameter:r*2,tessellation:12},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();(grupos[lista===ll?'luz':typeof lista==='string'?lista:'r_madeira']=grupos[lista===ll?'luz':typeof lista==='string'?lista:'r_madeira']||[]).push(pinta(m,c))};
  const esq=(d,x,y,z,c,lista=l)=>{const m=B.CreateSphere('lj',{diameter:d,segments:10},scene);
   m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();
   (grupos[lista===ll?'luz':'r_madeira']=grupos[lista===ll?'luz':'r_madeira']||[]).push(pinta(m,c))};
  // casca no padrão da Alfaiataria: forro, vigas, lambril, janelas, lustre preso
  const MAD=[.62,.46,.32],MAD2=[.74,.6,.44],OURO=[1.5,1.12,.5];
  caixa(15,.12,12,ix,-.06,0,[.82,.64,.46]);
  for(let j=0;j<12;j++)caixa(15,.025,.92,ix,.012,-5.1+j*.93,j%2?[.92,.72,.52]:[.78,.6,.42]);
  caixa(8.6,.035,7.6,ix,.02,-.5,loja.cor.map(v=>v*.42),'i_tecido');
  caixa(7.9,.045,6.9,ix,.03,-.5,loja.cor.map(v=>v*.55),'i_tecido');
  caixa(7,.055,6,ix,.04,-.5,loja.cor.map(v=>v*.68),'i_tecido');
  const parede=(w,x,z,ry)=>{const c=Math.cos(ry),sn=Math.sin(ry);
   const cx=(ww,h,d,dx,y,dz,cor,mat)=>{const m=B.CreateBox('lj',{width:ww,height:h,depth:d},scene);
    m.rotation.y=ry;m.position.set(x+c*dx+sn*dz,y,z-sn*dx+c*dz);
    m.bakeCurrentTransformIntoVertices();uvEsc(m,Math.max(ww,d),Math.max(h,.4),TILE[mat]||2);
    (grupos[mat]=grupos[mat]||[]).push(pinta(m,mat==='r_reboco'?cor.map(v=>v*1.55):cor))};
   cx(w,4.4,.35,0,2.2,0,loja.cor.map(v=>v*1.4),'r_reboco');
   cx(w,1.18,.1,0,.59,.16,MAD,'r_madeira');
   const n=Math.max(2,Math.round(w/1.7));
   for(let j=0;j<=n;j++)cx(.12,1.18,.13,-w/2+j*w/n,.59,.17,MAD2,'r_madeira');
   cx(w,.11,.16,0,1.23,.18,MAD2,'r_madeira');cx(w,.045,.17,0,1.31,.18,OURO,'r_metal');
   cx(w,.2,.14,0,.1,.17,MAD,'r_madeira');
   cx(w,.32,.22,0,4.2,.14,loja.cor.map(v=>Math.min(1,v*1.3)),'r_reboco');
   cx(w,.05,.23,0,4.0,.14,OURO,'r_metal')};
  parede(15,ix,5.8,Math.PI);parede(12,ix-7.4,0,Math.PI/2);parede(12,ix+7.4,0,-Math.PI/2);
  parede(6,ix-4.5,-5.8,0);parede(6,ix+4.5,-5.8,0);
  caixa(3,1.6,.35,ix,3.6,-5.8,loja.cor.map(v=>v*.9),'r_reboco');
  caixa(3.3,.16,.2,ix,2.76,-5.65,MAD,'r_madeira');
  for(const sg of[-1,1])caixa(.18,2.8,.2,ix+sg*1.55,1.4,-5.65,MAD,'r_madeira');
  caixa(15,.24,12,ix,4.52,0,[1.12,.98,.8],'r_reboco');
  for(let j=0;j<4;j++)caixa(15,.3,.34,ix,4.26,-4.5+j*3,MAD,'r_madeira');
  for(let j=0;j<3;j++)caixa(.3,.22,12,ix-4.5+j*4.5,4.32,0,MAD,'r_madeira');
  cil(.95,.1,ix,4.36,0,[1,1,1]);
  cil(.035,.85,ix,3.95,0,[.5,.5,.55]);
  {const aro=B.CreateTorus('lj',{diameter:1.15,thickness:.05,tessellation:24},scene);
   aro.rotation.x=Math.PI/2;aro.position.set(ix,3.5,0);aro.bakeCurrentTransformIntoVertices();
   (grupos.r_metal=grupos.r_metal||[]).push(pinta(aro,OURO))}
  for(let j=0;j<6;j++){const a=j/6*Math.PI*2;
   cil(.025,.2,ix+Math.sin(a)*.58,3.62,Math.cos(a)*.58,[.5,.5,.55]);
   esq(.22,ix+Math.sin(a)*.58,3.8,Math.cos(a)*.58,[1,.8,.5],ll)}
  esq(.3,ix,3.46,0,[1,.8,.5],ll);
  for(const sg of[-1,1])for(const zz of[-3,2.8]){
   caixa(.09,.34,.09,ix+sg*7.12,2.7,zz,OURO,'r_metal');
   PECA(grupos,'lampiao',ix+sg*6.85,2.82,zz,sg<0?Math.PI/2:-Math.PI/2,1.15)}
  for(let j=0;j<3;j++){const x=ix-4.4+j*4.4;
   caixa(1.6,2.05,.07,x,2.75,5.58,[1,1,1],'i_vitral');
   for(const sg of[-1,1])caixa(.16,2.3,.15,x+sg*.88,2.75,5.56,MAD,'r_madeira');
   caixa(1.95,.2,.17,x,3.92,5.56,MAD,'r_madeira');
   caixa(2.05,.13,.32,x,1.66,5.5,MAD2,'r_madeira');
   caixa(.07,2.05,.09,x,2.75,5.54,MAD,'r_madeira');
   for(const y of[2.28,3.22])caixa(1.6,.07,.09,x,y,5.54,MAD,'r_madeira');
   for(const sg of[-1,1])for(let q=0;q<3;q++)
    cil(.1,2.35,x+sg*(.92+q*.12),2.85,5.38+(q%2)*.06,loja.cor.map(v=>v*.8),'i_tecido')}
  {const luz=new B.PointLight('luz-loja-'+loja.id,new V(ix,3.3,0),scene);
   luz.diffuse=new B.Color3(1,.78,.52);luz.intensity=12;luz.range=15;
   luz.setEnabled(false);luzes[loja.id]=luz}
  // balcão com tampo de granito e painéis, igual ao das lojas da praça
  const balcao=(x,z,w)=>{caixa(w,1.02,1.15,x,.51,z,[.66,.5,.36],'r_madeira');
   caixa(w+.25,.09,1.35,x,1.07,z,[1,1,1],'r_granito');
   caixa(w+.1,.14,1.25,x,.07,z,MAD,'r_madeira');
   const n=Math.max(2,Math.round(w/1.6));
   for(let j=0;j<n;j++){const dx=-w/2+(j+.5)*w/n;
    caixa(w/n-.34,.66,.06,x+dx,.52,z-.6,MAD,'r_madeira');
    caixa(w/n-.52,.5,.07,x+dx,.52,z-.61,loja.cor.map(v=>v*.8),'i_tecido')}};
  // mobília por loja
  if(loja.id==='livraria'||loja.id==='bussola'){
   for(let j=0;j<4;j++){caixa(3,3.2,.6,ix-5.2+j*3.5,1.6,5.2,[.42,.3,.19]);
    for(let q=0;q<3;q++)caixa(2.6,.72,.42,ix-5.2+j*3.5,.75+q*.95,4.82,[1,1,1],'i_livros')}
   balcao(ix,1.6,4.4);PECA(grupos,'livros',ix-1.2,1.14,1.6,.4,1.8);PECA(grupos,'lampiao',ix+1.4,1.14,1.6,0,1.25);PECA(grupos,'cadeira',ix-2.8,.02,.6,Math.PI/2,1.7);
   if(loja.id==='bussola'){cil(.07,1.05,ix+4.6,.53,-1.6,[.4,.3,.2]);
    esq(.85,ix+4.6,1.5,-1.6,[.45,.62,.78]);
    const aro=B.CreateTorus('lj',{diameter:.95,thickness:.045,tessellation:24},scene);
    aro.rotation.x=.6;aro.position.set(ix+4.6,1.5,-1.6);aro.bakeCurrentTransformIntoVertices();
    (grupos.r_metal=grupos.r_metal||[]).push(pinta(aro,[1.5,1.12,.5]));
    PECA(grupos,'caixote',ix-4.8,.02,-2.2,.4);PECA(grupos,'barril',ix-6,.02,-2.6,.8)}}
  else if(loja.id==='musgo'){
   for(let j=0;j<3;j++){caixa(4.2,.9,1.4,ix-4.6+j*4.6,.45,3.4,[.45,.34,.22]);
    for(let q=0;q<4;q++)PECA(grupos,'vaso',ix-6+j*4.6+q*.95,.92,3.4,q+j,1.25)}
   balcao(ix,-2.6,6);PECA(grupos,'vaso',ix-2,1.14,-2.6,0,1.1);PECA(grupos,'vaso',ix+2,1.14,-2.6,1,1.1)}
  else if(loja.id==='violas'){
   caixa(13,.14,.7,ix,1.02,5.25,[.5,.36,.24],'r_madeira');
   for(let j=0;j<5;j++){const x=ix-5.6+j*2.8;
    esq(.78,x,1.52,5.15,[.72,.44,.24]);esq(.58,x,2.02,5.15,[.78,.5,.28]);
    cil(.07,1.05,x,2.72,5.15,[.42,.28,.17]);
    caixa(.2,.34,.1,x,3.32,5.15,[.35,.22,.13],'r_madeira');
    cil(.2,.05,x,1.62,5.02,[.25,.16,.1]);
    caixa(.62,.07,.42,x,1.12,5.2,[.35,.24,.15],'r_madeira')}
   balcao(ix,1.4,5);PECA(grupos,'lampiao',ix+1.8,1.14,1.4,0,1.25);PECA(grupos,'cadeira',ix-3,.02,.4,Math.PI/2,1.7)}
  else if(loja.id==='chapelaria'){
   for(let j=0;j<4;j++){const x=ix-5.2+j*3.5;cil(.055,2.1,x,1.05,4.6,[.4,.3,.2]);
    cil(.34,.07,x,.04,4.6,[.45,.34,.22]);
    for(let q=0;q<3;q++){const cor=[[.36,.36,.66],[.74,.36,.3],[.42,.66,.48]][q];
     cil(.46,.045,x,.72+q*.62,4.6,cor,'i_tecido');
     cil(.27,.34,x,.9+q*.62,4.6,cor,'i_tecido');
     cil(.285,.07,x,.78+q*.62,4.6,[.85,.68,.35],'i_tecido')}}
   balcao(ix,1.2,4.6);PECA(grupos,'lampiao',ix+1.6,1.14,1.2,0,1.25)}
  else{for(let j=0;j<3;j++){const x=ix-4.8+j*4.8;
    caixa(3.8,.1,1.5,x,.95,3.6,[.74,.6,.44],'r_madeira');
    for(const sg of[-1,1])for(const t of[-1,1])
     caixa(.14,.92,.14,x+sg*1.7,.46,3.6+t*.6,[.5,.38,.26],'r_madeira');
    caixa(3.4,.07,1.2,x,.22,3.6,[.62,.48,.34],'r_madeira');
    PECA(grupos,'lampiao',x-.9,1.02,3.6,j,1.5);
    PECA(grupos,'caixote_pequeno',x+.7,1.02,3.5,j*2);
    cil(.16,.42,x+1.45,1.22,3.8,[.55,.58,.62],'r_metal')}
   for(let j=0;j<3;j++){const x=ix-4.4+j*4.4;
    caixa(3.6,.12,.65,x,1.55,5.35,[.6,.46,.32],'r_madeira');
    caixa(3.6,.12,.65,x,2.5,5.35,[.6,.46,.32],'r_madeira');
    caixa(.14,2.5,.14,x-1.7,1.25,5.55,[.5,.36,.24],'r_madeira');caixa(.14,2.5,.14,x+1.7,1.25,5.55,[.5,.36,.24],'r_madeira');
    for(let q=0;q<3;q++){PECA(grupos,'lampiao',x-1.2+q*1.2,1.63,5.35,q+j,1.9);
     PECA(grupos,'lampiao',x-1.2+q*1.2,2.58,5.35,q+j+1,1.9)}}
   balcao(ix,-2.4,5);PECA(grupos,'lampiao',ix+1.8,1.14,-2.4,0,1.3)}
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
  {c:[ix-4.5,2.2,-5.8],m:[3,2.2,.3]},{c:[ix+4.5,2.2,-5.8],m:[3,2.2,.3]},{c:[ix,4.55,0],m:[7.6,.35,6.2]}]}),'lojas_antigas');
 const montarDonos=()=>{if(Lj.donos.livraria||!Ge.clonar)return;
  for(const loja of LOJAS){const e=Ge.clonar(loja.base,'loja_'+loja.id,
    loja.cor.map(v=>.6+.4*v).concat([.88,.84,.8]));
   if(!e)continue;e.m.p.set(loja.ix+2.6,0,3.4);e.m.giro=Math.PI;
   e.m.fazer('Maos',.4);Lj.donos[loja.id]=e}};
 {const a=Ge.eventos.pronto;Ge.eventos.pronto=()=>{a?.();montarDonos()}}
 if(Ge.pronto)montarDonos();
 const entrar=loja=>{Lj.dentroFlag=true;Lj.dentroId=loja.id;
  for(const[id,ms]of interiores)for(const m of ms)m.setEnabled(id===loja.id);
  for(const[id,l]of Object.entries(luzes))l.setEnabled(id===loja.id);
  P.ir(new V(loja.ix,.1,-4.4),0);C.giro=0;
  I.dica(LUGARES[loja.id].nome+' — '+loja.dono+' atende aqui',4);Lj.mudou?.()};
 const sair=()=>{const loja=LOJAS.find(x=>x.id===Lj.dentroId);
  Lj.dentroFlag=false;Lj.dentroId=null;
  for(const ms of interiores.values())for(const m of ms)m.setEnabled(false);
  for(const l of Object.values(luzes))l.setEnabled(false);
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
