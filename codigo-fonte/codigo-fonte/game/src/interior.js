// Biblioteca do Arco por dentro: um ambiente à parte, longe da cidade no espaço do jogo, com luz, som e colisão próprios.
import * as B from './bab.js';import {recurso} from './recursos.js';import {carregarMateriais,vestir} from './materiais.js';import {FIXO} from './fisica.js';
const V=B.Vector3,Q=B.Quaternion;export const X0=1000;const lugar=p=>new V(p[0]+X0,p[1],p[2]);
export async function criarInterior(scene,G,F,M){
 const N={dentro:false,malhas:[],moveis:[]};const abrir=async n=>{const b=await recurso(n).abrir();recurso(n).soltar();return b};
 const modelo=async n=>{const b=await abrir(n),c=await B.LoadAssetContainerAsync(b,scene,{pluginExtension:'.glb'});c.bytes=b;return c};
 const d=N.dados=await recurso('interior.json').json();await carregarMateriais(scene,'materiais_interior.json');
 const raiz=N.raiz=new B.TransformNode('interior',scene);raiz.position.x=X0;
 const c=await modelo('interior.glb'),luz=await abrir('interior_luz.bin'),est=await abrir('interior_estantes.bin');const n=new DataView(c.bytes.buffer,c.bytes.byteOffset).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(c.bytes.subarray(20,20+n)));vestir(c.meshes);c.addAllToScene();
 for(const m of c.meshes)if(!m.parent)m.parent=raiz;const por=new Map(c.meshes.map(m=>[m.name,m])),de=nome=>c.meshes.filter(m=>m.getTotalVertices()&&(m.name===nome||m.name.startsWith(nome+'_primitive')));
 // partes fixas: luz por vértice, na mesma ordem em que foi calculada
 let o=0;for(const no of j.nodes)if(no.mesh!=null&&/^(vestibulo|salao|abside|duelo)$/.test(no.name)){const ps=j.meshes[no.mesh].primitives;ps.forEach((p,i)=>{const q=j.accessors[p.attributes.POSITION].count,m=por.get(ps.length>1?no.name+'_primitive'+i:no.name);if(!m||m.getTotalVertices()!==q)throw Error('Luz da biblioteca fora de ordem em '+no.name);
   m.setVerticesBuffer(new B.VertexBuffer(scene.getEngine(),luz.slice(o,o+q*4),'luz',false,false,4,false,0,4,B.VertexBuffer.UNSIGNED_BYTE,true));o+=q*4;m.metadata={estatico:true};m.isPickable=false;m.receiveShadows=true;m.computeWorldMatrix(true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;N.malhas.push(m)})}
 // estantes: três modelos repetidos, em quatro grupos para desenhar só o que a câmera vê
 {const g=new Map();d.estantes.forEach((e,i)=>{const k=e[0]+'|'+(e[1]>0?1:0)+(e[3]>22?1:0);(g.get(k)||g.set(k,[]).get(k)).push(i)});
  for(const[k,is]of g){const mt=new Float32Array(is.length*16),lz=new Float32Array(is.length*4);is.forEach((i,a)=>{const e=d.estantes[i];B.Matrix.Compose(V.One(),Q.RotationYawPitchRoll(e[4]*Math.PI/180,0,0),new V(e[1],e[2],e[3])).copyToArray(mt,a*16);for(let b=0;b<4;b++)lz[a*4+b]=est[i*4+b]/255});
   for(const f of de('estante_'+k[0])){const m=f.clone(f.name+k);m.makeGeometryUnique();m.setParent(null);m.position.setAll(0);m.rotationQuaternion=Q.Identity();m.scaling.setAll(1);m.parent=raiz;m.thinInstanceSetBuffer('matrix',mt,16,true);m.thinInstanceSetBuffer('luz',lz,4,true);m.metadata={estatico:true};m.isPickable=false;m.receiveShadows=true;m.computeWorldMatrix(true);m.thinInstanceRefreshBoundingInfo(true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;N.malhas.push(m)}}
  for(let i=0;i<3;i++)for(const f of de('estante_'+i))f.dispose()}
 // peças que se mexem
 const solta=(nome,copia)=>{const no=new B.TransformNode('i_'+nome,scene);no.parent=raiz;no.rotationQuaternion=Q.Identity();no.partes=de(nome).map(f=>{const m=copia?f.clone(f.name+'_c'):f;m.setParent(null);m.position.setAll(0);m.rotationQuaternion=Q.Identity();m.scaling.setAll(1);m.parent=no;m.metadata={};m.isPickable=false;m.receiveShadows=true;return m});N.moveis.push(...no.partes);return no};
 const tomo=N.tomo=solta('tomo');tomo.position.set(d.tomo[0],d.tomo[1],d.tomo[2]);Q.RotationYawPitchRollToRef(Math.PI,-.42,0,tomo.rotationQuaternion);
 N.paginas=d.paginas.map((p,i)=>{const no=solta('pagina',true);no.position.set(...p);return{no,p:lugar(p),pega:false,i}});for(const f of de('pagina'))f.dispose();
 const porta=N.porta=solta('porta_duelo');porta.position.set(...d.portaDuelo);porta.rotationQuaternion=Q.Identity();
 // Sentinela de Treino: peças soltas, cada uma com a origem na junta; e a espada do mago
 {const g=await modelo('sentinela.glb');vestir(g.meshes);g.addAllToScene();N.pecas={};const s=N.sentinela=new B.TransformNode('sentinela',scene);s.rotationQuaternion=Q.Identity();s.parent=raiz;const nomes=[...new Set(g.meshes.filter(m=>m.getTotalVertices()).map(m=>m.name.replace(/_primitive\d+$/,'')))];
  for(const nome of nomes){const no=new B.TransformNode('s_'+nome,scene);no.rotationQuaternion=Q.Identity();no.parent=nome==='espada_m'?null:s;no.partes=g.meshes.filter(m=>m.getTotalVertices()&&m.name.replace(/_primitive\d+$/,'')===nome);for(const m of no.partes){m.setParent(null);m.position.setAll(0);m.rotationQuaternion=Q.Identity();m.scaling.setAll(1);m.parent=no;m.metadata={};m.isPickable=false;m.receiveShadows=true}N.pecas[nome]=no}
  N.moveis.push(...nomes.flatMap(n=>N.pecas[n].partes))}
 // colisão
 const cx=(l,dx=X0)=>l.map(k=>({...k,c:[k.c[0]+dx,k.c[1],k.c[2]]}));F.caixasFixas(cx(d.colisores),'interior');F.convexos(d.convexos.map(p=>p.map(q=>[q[0]+X0,q[1],q[2]])));
 let trava=F.caixasFixas(cx([{t:'caixa',c:[d.portaDuelo[0],2.1,d.portaDuelo[2]],m:[.42,2.1,1.85],ry:0}]),'porta_duelo');N.duelosAberto=false;let abre=0;N.abrirDuelo=ja=>{if(N.duelosAberto)return;N.duelosAberto=true;trava.shape?.dispose?.();trava.dispose();trava=null;if(ja)abre=1};
 // sombra: quase só paredes e forro, para o sol entrar pelas janelas de verdade
 const s=await modelo('interior_sombra.glb');s.addAllToScene();for(const m of s.meshes)if(!m.parent)m.parent=raiz;const ms=new B.StandardMaterial('sombra_int',scene);ms.backFaceCulling=false;N.sombras=s.meshes.filter(m=>m.getTotalVertices());for(const m of N.sombras){m.material=ms;m.isVisible=true;m.layerMask=0;m.isPickable=false;m.metadata={semSombra:true};m.receiveShadows=false;m.computeWorldMatrix(true);m.freezeWorldMatrix()}
 const sd=d.sonda;N.sonda=G.criarSonda(await abrir('interior_sonda.bin'),sd[4],sd[5],[sd[0]+X0,sd[1],sd[2]+X0,sd[3]]);
 const a=d.area;M.dados.limites.area.push(N.area=[a[0]+X0,a[1],a[2]+X0,a[3]]);N.saida=d.saida;N.entrada=lugar(d.entrada);N.centroDuelo=lugar(d.duelo.centro);N.piras=d.piras.map(p=>({p:lugar(p),acesa:false,f:0}));N.posTomo=lugar(d.tomo);
 // luz própria: lampiões mandam, o céu só entra pelas janelas
 const rua={},dentro={forcaSol:7.5,ceu:3.2,nevoa:new B.Color3(.34,.25,.2),nevoaSol:new B.Color3(.6,.44,.3),densidade:.0012,queda:.02,exposicao:1.3,lampada:new B.Color3(1,.6,.28)};for(const k in dentro)rua[k]=G.clima[k];let envRua=null;N.clima=dentro;
 const fundo=new B.Color4(.012,.009,.008,1),fundoRua=scene.clearColor.clone();const aplicar=on=>{scene.clearColor.copyFrom(on?fundo:fundoRua);Object.assign(G.clima,on?dentro:rua);G.sol.intensity=G.clima.forcaSol;if(G.pipeline)G.pipeline.imageProcessing.exposure=G.clima.exposicao;G.usarSonda(on?N.sonda:null);if(on){envRua=scene.environmentTexture;if(N.env)scene.environmentTexture=N.env}else if(envRua)scene.environmentTexture=envRua;G.domo.setEnabled(!on);raiz.setEnabled(on);for(const m of N.sombras)m.setEnabled(on)};
 N.ligar=on=>{if(on===N.dentro)return;N.dentro=on;aplicar(on);M.dentro=on?N:null;M.fixosSombraAgora=on?N.sombras:null;M.atualizar(M.olho||N.entrada,1,true)};
 N.capturar=async()=>{N.ligar(true);const antes=envRua,p=G.sondaRef;const t=await G.capturarAmbiente(new V(X0,5,29),N.malhas);N.env=t;G.sondaRef=p;N.ligar(false);scene.environmentTexture=antes};
 let t=0;N.passo=dt=>{if(!N.dentro)return;t+=dt;for(const g of N.paginas)if(!g.pega){g.no.position.y=d.paginas[g.i][1]+Math.sin(t*1.6+g.i)*.07;Q.RotationYawPitchRollToRef(t*.9+g.i,.25,0,g.no.rotationQuaternion)}if(N.duelosAberto&&abre<1){abre=Math.min(1,abre+dt*.55)}porta.position.y=d.portaDuelo[1]+3.98*(abre*abre*(3-2*abre))};
 raiz.setEnabled(false);for(const m of N.sombras)m.setEnabled(false);return N}
