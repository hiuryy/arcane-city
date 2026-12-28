// Guarda-roupa do mago: as texturas do casaco e da roupa são neutras, e a cor de cada peça entra por vértice.
// Assim trocar de roupa não baixa nem guarda nenhuma imagem a mais.
import * as B from './bab.js';
// partes na ordem em que os vértices estão na malha
const CASACO=[['casaco',1390+666+667+1465],['forro',424+445],['casaco',100+100+234+66+62+66+62+261+146+24+34+24+34+52+62],['botao',155]];
const ROUPA=[['botas',553+185],['sola',254],['botas',554+185],['sola',254],['calca',680+681],['blusa',172],['cachecol',447+446+225+135+130],['metal',174]];
const lin=h=>[0,2,4].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}),sobre=(m,h)=>{const c=lin(h),g=c[0]*.3+c[1]*.59+c[2]*.11;return c.map((x,i)=>(g+(x-g)*.74)*.58/(m[i]??m[0]))}; // a luz da cidade é forte: a tinta entra mais escura e menos saturada que a amostra
const mC=[.2],mF=[.133],mE=[.24],mP=[.144],mB=[.087,.039,.02];
const FIXAS={botao:[1,1,1],sola:[1,1,1],metal:[1,1,1],blusa:[.28,.24,.205]};
// A primeira opção de cada peça é a que o mago já veste
export const PECAS=[
 {id:'casaco',nome:'Casaco',op:[{id:'petroleo',nome:'Azul-petróleo',cor:'2b4a4e',t:[.12,.189,.214]},{id:'vinho',nome:'Vinho',cor:'74182c',preco:120},{id:'floresta',nome:'Verde-floresta',cor:'2f6038',preco:120},{id:'mostarda',nome:'Mostarda',cor:'b9851f',preco:130},{id:'preto',nome:'Preto',cor:'232127',preco:140},{id:'roxo',nome:'Roxo noturno',cor:'4b3a70',preco:150},{id:'marfim',nome:'Marfim',cor:'b9ae95',preco:180}],m:mC},
 {id:'modelo',nome:'Corte do casaco',op:[{id:'longo',nome:'Longo',cor:null},{id:'curto',nome:'Curto',cor:null,preco:160}]},
 {id:'forro',nome:'Forro',op:[{id:'cobre',nome:'Cobre',cor:'a35d38',t:[.331,.16,.097]},{id:'azul',nome:'Azul',cor:'24589f',preco:45},{id:'esmeralda',nome:'Esmeralda',cor:'1d8560',preco:45},{id:'dourado',nome:'Dourado',cor:'c8932a',preco:60}],m:mF},
 {id:'cachecol',nome:'Cachecol',op:[{id:'dourado',nome:'Dourado',cor:'c9902a',t:[.907,.393,.06]},{id:'vermelho',nome:'Vermelho',cor:'ad1a20',preco:50},{id:'gelo',nome:'Azul-gelo',cor:'8abfdd',preco:50}],m:mE},
 {id:'calca',nome:'Calça',op:[{id:'grafite',nome:'Grafite',cor:'3b3a40',t:[.119,.115,.138]},{id:'areia',nome:'Areia',cor:'a08a64',preco:60},{id:'marrom',nome:'Marrom',cor:'5f3d28',preco:60},{id:'marinho',nome:'Azul-marinho',cor:'22325e',preco:60}],m:mP},
 {id:'botas',nome:'Botas',op:[{id:'cafe',nome:'Café',cor:'4a3024',t:[.43,.43,.47]},{id:'pretas',nome:'Pretas',cor:'1d1b1c',preco:80},{id:'caramelo',nome:'Caramelo',cor:'93582a',preco:90}],m:mB}];
export const peca=id=>PECAS.find(p=>p.id===id),opcao=(p,o)=>peca(p)?.op.find(x=>x.id===o);
for(const p of PECAS)for(const o of p.op)if(o.cor&&!o.t)o.t=sobre(p.m,o.cor);
export const PADRAO=Object.fromEntries(PECAS.map(p=>[p.id,p.op[0].id]));
const CORTE=.93,CURTO=.5; // o casaco curto encolhe a saia a partir do quadril
const cores=(partes,n,est)=>{const c=new Float32Array(n*4);let i=0;for(const[p,q]of partes){const t=FIXAS[p]||opcao(p,est[p]).t;for(let k=0;k<q;k++,i++){c[i*4]=t[0];c[i*4+1]=t[1];c[i*4+2]=t[2];c[i*4+3]=1}}if(i!==n)throw Error('roupa com '+n+' vértices, esperava '+i);return c};
const encurta=pos=>{const p=Float32Array.from(pos);for(let i=1;i<p.length;i+=3)if(p[i]<CORTE)p[i]=CORTE-(CORTE-p[i])*CURTO;return p};
export function criarRoupas(P){
 const acha=n=>P.malhas.find(m=>m.name.includes(n)),cas=acha('Coat'),rou=acha('Outfit'),molde=Float32Array.from(cas.getVerticesData('position')),moldeN=Float32Array.from(cas.getVerticesData('normal'));let longo=molde,curto=encurta(longo);
 const R={estado:{...PADRAO},casaco:cas};let vestido=null;
 const alt=rou.getVerticesData('position'),iCal=(553+185+254)*2+1,nCal=1361; // a parte da calça que vivia escondida é escura na textura; com o casaco curto ela clareia
 const pinta=(m,partes,e)=>{const c=cores(partes,m.getTotalVertices(),e);if(m===rou&&e.modelo==='curto')for(let i=iCal;i<iCal+nCal;i++){const k=1+.5*B.Scalar.SmoothStep(0,1,B.Scalar.Clamp((alt[i*3+1]-.44)/.16,0,1));c[i*4]*=k;c[i*4+1]*=k;c[i*4+2]*=k}if(m.isVerticesDataPresent('color'))m.updateVerticesData('color',c);else{m.setVerticesData('color',c,true,4);m.hasVertexAlpha=false}};
 const solta=()=>{if(!cas.getVertexBuffer('position').isUpdatable())cas.setVerticesData('position',longo.slice(),true)};
 // o corpo mudou de medida: o casaco vem junto, no corte que estiver em uso
 R.forma=p=>{longo=p;curto=encurta(p);solta();cas.updateVerticesData('position',R.estado.modelo==='curto'?curto:longo)};
 R.vestir=e=>{const n={...PADRAO};for(const k in n)if(opcao(k,e?.[k]))n[k]=e[k];const a=vestido;R.estado=n;if(!a||a.casaco!==n.casaco||a.forro!==n.forro)pinta(cas,CASACO,n);if(!a||['cachecol','calca','botas','modelo'].some(k=>a[k]!==n[k]))pinta(rou,ROUPA,n);
  rou.material.ambientTextureStrength=n.modelo==='curto'?.3:1;
  if(a?.modelo!==n.modelo&&(a||n.modelo==='curto')){solta();cas.updateVerticesData('position',n.modelo==='curto'?curto:longo)}vestido=n};
 // manequim: cópia parada do casaco, fora do esqueleto
 R.manequim=(scene,est,pai)=>{const e={...PADRAO,...est},v=new B.VertexData();v.positions=e.modelo==='curto'?encurta(molde):molde;v.normals=moldeN;v.uvs=cas.getVerticesData('uv');v.tangents=cas.getVerticesData('tangent');v.indices=cas.getIndices();v.colors=cores(CASACO,cas.getTotalVertices(),e);const m=new B.Mesh('manequim',scene);v.applyToMesh(m);m.hasVertexAlpha=false;m.sideOrientation=cas.sideOrientation;m.material=cas.material;m.parent=pai;return m};
 R.vestir(PADRAO);return R}
