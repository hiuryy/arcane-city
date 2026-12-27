// Mundo: rua, sombras, objetos fixos, carros e objetos soltos, montados a partir de mundo.json.
import * as B from './bab.js';import {recurso,existe} from './recursos.js';import {carregarMateriais,material,vestir} from './materiais.js';import {pintarSonda} from './graficos.js';
const V=B.Vector3,Q=B.Quaternion;const giro=ry=>Q.RotationYawPitchRoll(ry||0,0,0);
// objetos cuja sombra conta; os menores usam só a mancha de contato
const SOMBRA=new Set(['poste','arvore_a','arvore_b','banco','mesa_cafe','guarda_sol','bicicleta','floreira','caixa_correio','lixeira','pedestal','cadeira','caixote','barril','placa_cavalete','caldeirao']);
const SOLIDO={banco:[.95,.42,.32],mesa_cafe:0,lixeira:0,hidrante:0,frade:0,caixa_correio:0,floreira:0,pedestal:0,bicicleta:[.2,.5,.8]};
// até que distância cada peça aparece (m); o resto some na névoa
const ALCANCE={arvore_a:200,arvore_b:200,poste:90,hera_a:80,hera_b:80,guarda_sol:60,arbusto:60,pedestal:60,bicicleta:45,banco:45,folhas_chao:22,frade:40,lixeira:42,hidrante:30,grade_arvore:32};
const SOMBRA_ATE={arvore_a:75,arvore_b:75,poste:24};
export async function criarMundo(scene,G,F,aoAvancar=()=>{}){
 const dados=await recurso('mundo.json').json(),pecas=(await recurso('objetos.json').json()).pecas;const M={dados,pecas,scene,G,soltos:[],pedestais:[],arco:[],carros:[],molhados:[],corte:[]};
 await Promise.all([carregarMateriais(scene,'materiais_rua.json'),carregarMateriais(scene,'materiais_objetos.json'),carregarMateriais(scene,'materiais_carro.json')]);aoAvancar(.35);
 const abrir=async n=>{const b=await recurso(n).abrir();recurso(n).soltar();return b};const modelo=async n=>{const b=await abrir(n);const c=await B.LoadAssetContainerAsync(b,scene,{pluginExtension:'.glb'});c.bytes=b;return c};
 // rua com a luz pré-calculada
 {const c=await modelo('rua.glb'),luz=await abrir('luz.bin');const n=new DataView(c.bytes.buffer,c.bytes.byteOffset).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(c.bytes.subarray(20,20+n)));
  vestir(c.meshes);c.addAllToScene();const por=new Map(c.meshes.map(m=>[m.name,m]));let o=0;
  for(const no of j.nodes)if(no.mesh!=null){const ps=j.meshes[no.mesh].primitives;ps.forEach((p,i)=>{const q=j.accessors[p.attributes.POSITION].count,m=por.get(ps.length>1?no.name+'_primitive'+i:no.name);if(!m||m.getTotalVertices()!==q)throw Error('Luz da rua fora de ordem em '+no.name+' '+i);
   m.setVerticesBuffer(new B.VertexBuffer(scene.getEngine(),luz.slice(o,o+q*4),'luz',false,false,4,false,0,4,B.VertexBuffer.UNSIGNED_BYTE,true));o+=q*4;
   m.metadata={estatico:true};m.isPickable=false;m.receiveShadows=!no.name.startsWith('fundo');m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;if(m.material?.metadata?.molhado)M.molhados.push(m)})}
  M.rua=c.meshes.filter(m=>m.getTotalVertices());const s=await modelo('sombra.glb');s.addAllToScene();for(const m of s.meshes)if(m.getTotalVertices()){m.isVisible=true;m.layerMask=0;m.isPickable=false;m.metadata={semSombra:true};m.freezeWorldMatrix();F.telhados?.(m);G.projetar(m);m.receiveShadows=false}
  pintarSonda(scene,await abrir('sonda.bin'),248,372,[-32,-72,60,104])}aoAvancar(.6);
 // peças: malha-fonte invisível e instâncias leves
 const oc=await modelo('objetos.glb');vestir(oc.meshes);oc.addAllToScene();const fontes=new Map();
 for(const nome of Object.keys(pecas)){const ms=oc.meshes.filter(m=>m.getTotalVertices()&&(m.name===nome||m.name.startsWith(nome+'_primitive')));for(const m of ms){m.setParent(null);m.position.setAll(0);m.rotationQuaternion=Q.Identity();m.scaling.setAll(1);m.isVisible=false;m.isPickable=false;m.receiveShadows=true}fontes.set(nome,ms)}
 // versões leves: mesmos vértices, menos triângulos, para o que está longe
 const leve=new Map();{const b=await abrir('leve.bin'),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),dd=b.slice(4+n);let o=0;for(const[nome,q]of cab){leve.set(nome,new Uint32Array(dd.buffer,o,q));o+=q*4}}
 const aliviar=m=>{const ix=leve.get(m.name);if(!ix)return null;const x=new B.Mesh(m.name+'_leve',scene);for(const k of m.getVerticesDataKinds())x.setVerticesBuffer(m.getVertexBuffer(k),false);x.setIndices(m.getTotalVertices()<65536?Uint16Array.from(ix):ix,m.getTotalVertices());x.material=m.material;x.metadata={...m.metadata};x.isPickable=false;x.receiveShadows=m.receiveShadows;x.sideOrientation=m.sideOrientation;x.overrideMaterialSideOrientation=m.overrideMaterialSideOrientation;return x};
 for(const ms of fontes.values())for(const m of ms){const x=aliviar(m);if(x){x.isVisible=false;m.addLODLevel(14,x)}}
 for(const m of M.rua){const x=aliviar(m);if(!x)continue;x.parent=m.parent;x.position.copyFrom(m.position);x.rotationQuaternion=m.rotationQuaternion?.clone()||null;x.scaling.copyFrom(m.scaling);x.computeWorldMatrix(true);x.freezeWorldMatrix();x.setBoundingInfo?.(m.getBoundingInfo());x.doNotSyncBoundingInfo=true;x.layerMask=0;m.leve=x;if(M.molhados.includes(m))M.molhados.push(x)}
 M.fontes=fontes;const base=(ms,nome,sombra)=>{const no=new B.TransformNode(nome,scene);no.rotationQuaternion=Q.Identity();no.partes=ms.map(f=>{const i=f.createInstance(nome);i.parent=no;i.isPickable=false;i.position.setAll(0);i.rotationQuaternion=null;i.rotation.setAll(0);return i});return no};
 M.criar=(nome,p,ry=0,e=1)=>{const no=base(fontes.get(nome),nome,SOMBRA.has(nome));no.position.copyFromFloats(...p);no.rotationQuaternion=ry instanceof Q?ry.clone():giro(ry);if(Array.isArray(e))no.scaling.fromArray?.(e)??no.scaling.copyFromFloats(...e);else no.scaling.setAll(e);return no};
 const congelar=no=>{M.corte.push({no,partes:no.partes,p:no.position,ver:ALCANCE[no.name]||38,vis:true});no.computeWorldMatrix(true);for(const i of no.partes){i.computeWorldMatrix(true);i.freezeWorldMatrix();i.doNotSyncBoundingInfo=true}no.freezeWorldMatrix()};
 const caixas=dados.colisores.slice();const caixa=(o,p,ry,m,cy)=>caixas.push({c:[p[0]+Math.sin(ry)*o.centro[2]+Math.cos(ry)*o.centro[0],p[1]+(cy??o.centro[1]),p[2]+Math.cos(ry)*o.centro[2]-Math.sin(ry)*o.centro[0]],m,ry});
 for(const f of dados.fixos){const no=M.criar(f.o,f.p,f.ry,f.esc||f.e||1);congelar(no);const o=pecas[f.o];if(f.pedestal){const cor=[[.1,.62,1],[.12,.95,.55],[.55,.28,1]][f.pedestal-1],i=no.partes.findIndex(x=>x.sourceMesh.material.name==='pedestal_runa'),v=no.partes[i],m=v.sourceMesh.clone('runa_ped');m.material=v.sourceMesh.material.clone('pedestal_runa_'+f.pedestal);m.material.metadata={};m.material.emissiveColor=B.Color3.FromArray(cor);m.isVisible=true;m.parent=no;m.freezeWorldMatrix();v.dispose();no.partes[i]=m}
  if(f.pedestal)M.pedestais.push({runa:f.pedestal,no,p:V.FromArray(f.p),encaixe:V.FromArray(f.p).add(V.FromArray(o.encaixe)),pedra:null});
  if(f.o==='poste')caixas.push({c:[f.p[0],f.p[1]+2,f.p[2]],m:[.14,2,.14],r:.15});else if(f.o.startsWith('arvore'))caixas.push({c:[f.p[0],f.p[1]+1.5,f.p[2]],m:[.2,1.5,.2],r:.2});else if(f.o==='guarda_sol')caixas.push({c:[f.p[0],f.p[1]+1,f.p[2]],m:[.1,1,.1],r:.12});
  else if(f.o in SOLIDO){const k=SOLIDO[f.o]||o.caixa;caixa(o,f.p,f.ry,k,k[1])}}
 // arco em ruínas: blocos parados até o enigma remontar
 {const a=dados.arco,g=giro(a.ry),raiz=V.FromArray(a.p);for(const nome of Object.keys(pecas).filter(k=>k.startsWith('arco_'))){const o=pecas[nome],lugar=x=>({p:raiz.add(V.FromArray(x.pos).applyRotationQuaternion(g)),q:g.multiply(Q.FromArray(x.quat))});const r=lugar(o.ruina),no=M.criar(nome,[r.p.x,r.p.y,r.p.z],r.q);
   const ob={nome,no,ruina:r,montada:lugar(o.montada),caixa:o.caixa};M.arco.push(ob);ob.corpo=F&&(()=>{const s=new B.PhysicsShapeBox(V.FromArray(o.centro),Q.Identity(),new V(...o.caixa.map(x=>x*2)),scene);s.filterMembershipMask=1;const b=new B.PhysicsBody(no,B.PhysicsMotionType.ANIMATED,false,scene);b.shape=s;b.disablePreStep=false;return b})()}}
 aoAvancar(.8);
 // carros: versão leve sempre, versão completa só no que estiver perto
 {const leve=await modelo('carro_leve.glb'),som=await modelo('carro_sombra.glb'),cheio=await modelo('carro.glb');for(const c of[leve,som,cheio]){vestir(c.meshes);c.addAllToScene();for(const m of c.meshes)m.computeWorldMatrix(true)}
  const juntar=c=>{const g=new Map();for(const m of c.meshes)if(m.getTotalVertices()){const k=m.material;(g.get(k)||g.set(k,[]).get(k)).push(m)}return[...g].map(([k,ms])=>{const x=B.Mesh.MergeMeshes(ms,true,true,undefined,false,false);x.material=k;x.setParent(null);x.isPickable=false;x.receiveShadows=true;return x})};
  const L=juntar(leve),C=juntar(cheio),S=juntar(som);for(const m of[...L,...S])m.isVisible=false;const pintura=material('carro_pintura');pintura.metadata.molhado=false;
  M.carroCheio=new B.TransformNode('carro_cheio',scene);M.carroCheio.rotationQuaternion=Q.Identity();for(const m of C)m.parent=M.carroCheio;M.carroCheio.setEnabled(false);const pc=C.find(m=>m.material===pintura);
  dados.carros.forEach((k,i)=>{const mat=pintura.clone('pintura_'+i);mat.metadata={...pintura.metadata};mat.albedoColor=B.Color3.FromArray(k.tinta);const no=new B.TransformNode('carro'+i,scene);no.position.copyFromFloats(...k.p);no.rotationQuaternion=giro(k.ry);
   const partes=L.map(f=>{let x;if(f.material===pintura){x=f.clone('pint'+i);x.material=mat;x.isVisible=true}else x=f.createInstance('leve'+i);x.parent=no;x.isPickable=false;return x});for(const f of S){const x=f.clone('somb'+i);x.isVisible=true;x.layerMask=0;x.parent=no;x.metadata={semSombra:true};G.projetar(x);x.receiveShadows=false}
   M.carros.push({no,partes,mat,p:no.position});for(const b of[[0,.6,.055,.9,.4,2.12],[0,1.2,-.45,.7,.3,1.0]]){const s=Math.sin(k.ry),c=Math.cos(k.ry);caixas.push({c:[k.p[0]+b[0]*c+b[2]*s,k.p[1]+b[1],k.p[2]-b[0]*s+b[2]*c],m:b.slice(3),ry:k.ry})}});
  let atual=-1;M.trocarCarro=pos=>{let i=-1,d=13;M.carros.forEach((c,k)=>{const x=V.Distance(c.p,pos);if(x<d+(k===atual?2:0)){d=x;i=k}});if(i===atual)return;if(atual>=0)M.carros[atual].partes.forEach(x=>x.setEnabled(true));atual=i;M.carroCheio.setEnabled(i>=0);if(i>=0){const c=M.carros[i];c.partes.forEach(x=>x.setEnabled(false));M.carroCheio.position.copyFrom(c.no.position);M.carroCheio.rotationQuaternion.copyFrom(c.no.rotationQuaternion);pc.material=c.mat}}}
 F?.caixasFixas(caixas);M.caixas=caixas;
 // objetos que a telecinese ergue
 for(const l of dados.leves){const o=pecas[l.o],no=M.criar(l.o,l.p,l.ry);const ob={nome:l.o,no,o,runa:l.runa||0,inicio:{p:V.FromArray(l.p),q:giro(l.ry)},raio:Math.hypot(...o.caixa)};if(F){ob.corpo=F.solto(no,l.o,o);ob.corpo.dono=ob}M.soltos.push(ob);M.corte.push({no,partes:no.partes,p:no.position,ver:36,vis:true,solto:ob})}
 // zonas da cidade: de dentro de uma rua as fachadas tapam o resto; do alto vê-se tudo, com detalhe só por perto
 const zonas=new Map();for(const m of M.rua){const k=m.name.replace(/_primitive\d+$/,'');if(!zonas.has(k))zonas.set(k,{ms:[],a:new V(1e9,1e9,1e9),b:new V(-1e9,-1e9,-1e9),vis:true,longe:false});const z=zonas.get(k),c=m.getBoundingInfo().boundingBox;z.ms.push(m);z.a.minimizeInPlace(c.minimumWorld);z.b.maximizeInPlace(c.maximumWorld)}M.zonas=zonas;
 const longe=(z,p)=>Math.hypot(Math.max(z.a.x-p.x,0,p.x-z.b.x),Math.max(z.a.y-p.y,0,p.y-z.b.y),Math.max(z.a.z-p.z,0,p.z-z.b.z));
 // quais partes da cidade têm linha de visão livre de cada célula (calculado antes, em tools/luz/visao.mjs)
 const vz=dados.visao,bits=vz&&new Uint16Array(Uint8Array.from(atob(vz.dados),c=>c.charCodeAt(0)).buffer),bit=new Map(vz?.zonas.map((n,i)=>[n,1<<i]));
 const mascara=p=>{if(!vz||p.y>vz.alturas[2])return 0xffff;const l=p.y<vz.alturas[0]?0:p.y<vz.alturas[1]?1:2,cel=(q,o,n)=>Math.max(0,Math.min(n-1,Math.floor((q-o)/vz.passo)));let m=0;for(let j=cel(p.z-1.5,vz.z0,vz.h);j<=cel(p.z+1.5,vz.z0,vz.h);j++)for(let i=cel(p.x-1.5,vz.x0,vz.w);i<=cel(p.x+1.5,vz.x0,vz.w);i++)m|=bits[(l*vz.h+j)*vz.w+i];return m||0xffff};
 M.mostrarZonas=olho=>{const perto=(G.cfg.distancia<300?26:40),ve=mascara(olho);for(const[k,z]of zonas){const d=k.endsWith('_d'),b=d?k.slice(0,-2):k,e=longe(z,olho);const v=(!bit.has(k)||!!(ve&bit.get(k)))&&(!d||e<(z.vis?perto+4:perto)),l=e>(z.longe?30:34);if(v===z.vis&&l===z.longe)continue;z.vis=v;z.longe=l;for(const m of z.ms){const x=m.leve;m.setEnabled(v&&(!l||!x));if(x){x.setEnabled(v);x.layerMask=l?0x0FFFFFFF:0}}}};
 // recorte por distância: menos desenho e menos sombra, sem mudar o que se nota
 let espera=0,esperaZ=0;M.fixosSombra=[...G.projetores].filter(m=>m.layerMask===0);M.atualizar=(olho,dt,forcar)=>{if((esperaZ-=dt)<=0||forcar){esperaZ=.09;M.mostrarZonas(olho)}if((espera-=dt)>0&&!forcar)return;espera=.35;M.trocarCarro(olho);const k=G.cfg.distancia<300?.75:1,ls=[...M.fixosSombra,...(M.vivos||[])];
  for(const c of M.corte){const d=V.Distance(c.p,olho),v=d<c.ver*k||!!c.solto?.preso;if(v!==c.vis){c.vis=v;for(const x of c.partes)x.setEnabled(v)}if(v&&SOMBRA.has(c.no.name)&&d<(SOMBRA_ATE[c.no.name]||16))for(const x of c.partes)ls.push(x)}
  for(const b of M.arco)if(V.Distance(b.no.position,olho)<30)ls.push(...b.no.partes);G.listaSombras(ls)};
 aoAvancar(1);return M}
