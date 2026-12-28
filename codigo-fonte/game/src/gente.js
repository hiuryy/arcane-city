// Moradores: malhas com ossos lidas do gente.pac, gestos misturados, cabeça que acompanha, olhos que piscam e boca que fala.
import * as B from './bab.js';import {baixar,recurso} from './recursos.js';import {carregarMateriais,material} from './materiais.js';
const V=B.Vector3,VB=B.VertexBuffer,NQ=28;const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const soma=new Float32Array(4),aux=new Float32Array(4);
// c = a·b (quatérnios x,y,z,w)
const mult=(a,i,b,j,c,k)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];c[k]=aw*bx+ax*bw+ay*bz-az*by;c[k+1]=aw*by-ax*bz+ay*bw+az*bx;c[k+2]=aw*bz+ax*by-ay*bx+az*bw;c[k+3]=aw*bw-ax*bx-ay*by-az*bz};
export async function criarGente(scene,G,arquivo){await baixar([arquivo]);const J=JSON.parse(new TextDecoder().decode(await recurso('gente.json').abrir())),dados=await recurso('gente.bin').abrir();recurso('gente.bin').soltar();await carregarMateriais(scene,'materiais_gente.json');
 const eng=scene.getEngine(),NO=J.ossos.length,osso=Object.fromEntries(J.ossos.map((n,i)=>[n,i])),ESC=32767/J.escalaP,inteiros=new Int16Array(dados.buffer,dados.byteOffset,dados.byteLength>>1);
 const buf=new B.Buffer(eng,dados,false,0,false,false,true),mats={corpo:material('gente_corpo'),cabelo:material('gente_cabelo')};
 const montar=(nome,m,mat,sk,no)=>{const x=new B.Mesh(nome,scene),g=new B.Geometry(nome,scene,undefined,false),v=(k,o,n,pas,tipo,norm)=>g.setVerticesBuffer(new VB(eng,buf,k,false,false,pas,false,o,n,tipo,norm,true),m.n,false);
  g.applyToMesh(x);v(VB.PositionKind,m.pos,3,8,VB.SHORT,true);v(VB.NormalKind,m.nor,3,4,VB.BYTE,true);v(VB.UVKind,m.uv,2,4,VB.UNSIGNED_SHORT,true);v(VB.ColorKind,m.cor,4,8,VB.UNSIGNED_SHORT,true);v(VB.MatricesIndicesKind,m.oss,4,4,VB.UNSIGNED_BYTE,false);v(VB.MatricesWeightsKind,m.pes,4,4,VB.UNSIGNED_BYTE,true);x.setIndices(new Uint16Array(dados.buffer,dados.byteOffset+m.idx,m.i),m.n);
  x.numBoneInfluencers=4;x.skeleton=sk;x.material=mat;x.parent=no;x.isPickable=false;x.receiveShadows=true;x.hasVertexAlpha=false;x.sideOrientation=x.overrideMaterialSideOrientation=B.Material.CounterClockWiseSideOrientation;x.doNotSyncBoundingInfo=false;x.setBoundingInfo(new B.BoundingInfo(new V(-.75,-.05,-.75),new V(.75,1.95,.75)));return x};
 const N={todos:[],por:{},J};
 const ler=(g,quadro,q,p)=>{const n=g.n,f0=Math.floor(quadro),t=quadro-f0,a=f0%n,b=(f0+1)%n,qo=g.q>>1,po=g.p>>1;for(let i=0;i<NQ;i++){const u=qo+(i*n+a)*4,w=qo+(i*n+b)*4,k=i*4;for(let c=0;c<4;c++)q[k+c]=inteiros[u+c]+(inteiros[w+c]-inteiros[u+c])*t}for(let c=0;c<3;c++)p[c]=(inteiros[po+a*3+c]*(1-t)+inteiros[po+b*3+c]*t)/8192};
 const criarUm=(id,d,tint)=>{const no=new B.TransformNode('morador_'+id,scene),sk=new B.Skeleton('ossos_'+id,'ossos_'+id,scene);for(let i=0;i<NO;i++)new B.Bone(J.ossos[i],sk,J.pais[i]<0?null:sk.bones[J.pais[i]],B.Matrix.Identity());
  const mt=new Float32Array(16*(NO+1));for(let i=0;i<=NO;i++)mt[i*16]=mt[i*16+5]=mt[i*16+10]=mt[i*16+15]=1;sk.needInitialSkinMatrix=false;sk._computeTransformMatrices=alvo=>alvo.set(mt);sk.useTextureToStoreBoneMatrices=true;
  let mc=mats.corpo,mh=mats.cabelo;
  if(tint){mc=mats.corpo.clone(id+'_corpo_mat');mc.diffuseColor=new B.Color3(tint[0],tint[1],tint[2]);
   mh=mats.cabelo.clone(id+'_cabelo_mat');mh.diffuseColor=new B.Color3(tint[3]??1,tint[4]??1,tint[5]??1)}
  const niveis=d.niveis.map((n,l)=>[montar(`${id}_corpo${l}`,n.corpo,mc,sk,no),montar(`${id}_cabelo${l}`,n.cabelo,mh,sk,no)]);
  const j=Float32Array.from(d.j),k=j[osso.thigh_l*3+1]/J.coxa;const m={id,no,sk,niveis,nivel:-1,giro:0,p:no.position,gesto:'Idle',t:Math.random()*4,ritmo:1,antes:null,ta:0,mistura:1,tempo:.3,olhar:null,yaw:0,pit:0,falando:0,boca:0,pisca:0,prox:1+Math.random()*3,visivel:false,conta:Math.random()*4|0,altura:j[osso.head*3+1]};
  const qa=new Float32Array(NQ*4),qb=new Float32Array(NQ*4),pa=new Float32Array(3),pb=new Float32Array(3),wq=new Float32Array(NO*4),wp=new Float32Array(NO*3);
  // troca de gesto com passagem suave
  m.fazer=(g,seg=.35,ritmo=1)=>{m.ritmo=ritmo;if(g===m.gesto)return;m.antes=m.gesto;m.ta=m.t;m.gesto=g;m.t=g==='Aceno'?0:g==='Walk'?0:Math.random()*J.gestos[g].n/J.gestos[g].fps;m.mistura=0;m.tempo=seg};
  m.duracao=g=>J.gestos[g].n/J.gestos[g].fps;
  const passar=(g,t)=>{const n=g.n,f=t*g.fps;return f%n};
  m.posar=dt=>{const g=J.gestos[m.gesto];m.t+=dt*m.ritmo;ler(g,m.gesto==='Aceno'?Math.min(m.t*g.fps,g.n-1.01):passar(g,m.t),qa,pa);
   if(m.mistura<1){m.mistura=Math.min(1,m.mistura+dt/m.tempo);m.ta+=dt;const h=J.gestos[m.antes];ler(h,m.antes==='Aceno'?Math.min(m.ta*h.fps,h.n-1.01):passar(h,m.ta),qb,pb);const e=m.mistura*m.mistura*(3-2*m.mistura);for(let i=0;i<NQ*4;i+=4){const s=qa[i]*qb[i]+qa[i+1]*qb[i+1]+qa[i+2]*qb[i+2]+qa[i+3]*qb[i+3]<0?-1:1;for(let c=0;c<4;c++)qa[i+c]=qa[i+c]*e+qb[i+c]*s*(1-e)}for(let c=0;c<3;c++)pa[c]=pa[c]*e+pb[c]*(1-e)}
   // para onde a cabeça olha, no referencial do corpo
   let ya=0,pi=0;if(m.olhar&&m.gesto!=='Livro'){const dx=m.olhar.x-m.p.x,dz=m.olhar.z-m.p.z,dy=m.olhar.y-m.p.y-m.altura-.08;let a=Math.atan2(dx,dz)-m.giro;a=((a+3*Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(Math.abs(a)<1.9){ya=lim(a,-1.1,1.1);pi=lim(-Math.atan2(dy,Math.hypot(dx,dz)),-.8,.45)}}const s=1-Math.exp(-5*dt);m.yaw+=(ya-m.yaw)*s;m.pit+=(pi-m.pit)*s;
   m.prox-=dt;if(m.prox<0){m.prox=2+Math.random()*3.5;m.pisca=1}const pal=m.pisca>0?Math.sin(Math.PI*Math.min(1,m.pisca)):0;if(m.pisca>0)m.pisca-=dt/.17;
   m.falando=Math.max(0,m.falando-dt);const quer=m.falando>0?.05+.13*Math.abs(Math.sin(m.t*11.3)*Math.sin(m.t*4.7+1)):0;m.boca+=(quer-m.boca)*(1-Math.exp(-22*dt));
   for(let i=0;i<NO;i++){const o=i*4,pai=J.pais[i];if(i<NQ){const n=1/Math.hypot(qa[o],qa[o+1],qa[o+2],qa[o+3]);aux[0]=qa[o]*n;aux[1]=qa[o+1]*n;aux[2]=qa[o+2]*n;aux[3]=qa[o+3]*n}else{aux[0]=i===osso.queixo?Math.sin(m.boca/2):0;aux[1]=aux[2]=0;aux[3]=i===osso.queixo?Math.cos(m.boca/2):1}
    if(pai<0){wq.set(aux,o);for(let c=0;c<3;c++)wp[c]=pa[c]*k;continue}mult(wq,pai*4,aux,0,wq,o);const q=pai*4,r=pai*3,u=i*3;let x=j[u]-j[r],y=j[u+1]-j[r+1],z=j[u+2]-j[r+2];if(i===osso.palpebra){x+=d.pal[0]*pal;y+=d.pal[1]*pal;z+=d.pal[2]*pal}
    const qx=wq[q],qy=wq[q+1],qz=wq[q+2],qw=wq[q+3],tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);wp[u]=wp[r]+x+qw*tx+qy*tz-qz*ty;wp[u+1]=wp[r+1]+y+qw*ty+qz*tx-qx*tz;wp[u+2]=wp[r+2]+z+qw*tz+qx*ty-qy*tx;
    if(i===osso.neck_01||i===osso.head){const a=m.yaw*(i===osso.head?.55:.45)/2,b=m.pit*(i===osso.head?.6:.4)/2;soma[0]=Math.cos(a)*Math.sin(b);soma[1]=Math.sin(a)*Math.cos(b);soma[2]=-Math.sin(a)*Math.sin(b);soma[3]=Math.cos(a)*Math.cos(b);aux.set(wq.subarray(o,o+4));mult(soma,0,aux,0,wq,o)}}
   for(let i=0;i<NO;i++){const o=i*4,u=i*3,e=i*16,x=wq[o],y=wq[o+1],z=wq[o+2],w=wq[o+3];const a=1-2*(y*y+z*z),b=2*(x*y+z*w),c=2*(x*z-y*w),f=2*(x*y-z*w),g2=1-2*(x*x+z*z),h=2*(y*z+x*w),l=2*(x*z+y*w),n=2*(y*z-x*w),q=1-2*(x*x+y*y),jx=j[u],jy=j[u+1],jz=j[u+2];
    mt[e]=a*ESC;mt[e+1]=b*ESC;mt[e+2]=c*ESC;mt[e+4]=f*ESC;mt[e+5]=g2*ESC;mt[e+6]=h*ESC;mt[e+8]=l*ESC;mt[e+9]=n*ESC;mt[e+10]=q*ESC;mt[e+12]=wp[u]-(a*jx+f*jy+l*jz);mt[e+13]=wp[u+1]-(b*jx+g2*jy+n*jz);mt[e+14]=wp[u+2]-(c*jx+h*jy+q*jz)}
   m.wq=wq;m.wp=wp;sk._isDirty=true};
  // nível 0 completo, 1 leve, -1 escondido
  m.detalhe=l=>{if(l===m.nivel)return;m.nivel=l;m.visivel=l>=0;no.setEnabled(l>=0);niveis.forEach((ms,i)=>ms.forEach(x=>x.setEnabled(i===l)))};
  // osso no mundo: para prender livro, vassoura e luzes na mão
  m.osso=(n,q)=>{const i=osso[n]*3,s=Math.sin(m.giro),c=Math.cos(m.giro),x=wp[i],y=wp[i+1],z=wp[i+2];return q.copyFromFloats(m.p.x+c*x+s*z,m.p.y+y,m.p.z-s*x+c*z)};
  no.rotationQuaternion=null;m.assentar=()=>{no.rotation.y=m.giro};m.posar(.01);m.detalhe(1);m.detalhe(-1);return m};
 for(const[id,d]of Object.entries(J.gente)){const m=criarUm(id,d);N.todos.push(m);N.por[id]=m}
 // personagem novo no MESMO padrão dos moradores originais: mesma malha com
 // ossos, rosto, cabelo, roupa e gestos de um morador-base, com variação de cor.
 N.clonar=(base,id,tint)=>{const d=J.gente[base];if(!d)return null;return criarUm(id,d,tint)};
 // compila tudo antes de alguém aparecer, para o jogo não travar
 N.aquecer=async()=>{const m=N.todos[0],e=[];for(const ms of m.niveis)for(const x of ms)e.push(x.material.forceCompilationAsync(x).catch(()=>{}));await Promise.all(e)};
 N.dispor=()=>{const l=[];for(const m of N.todos)if(m.nivel>=0)l.push(...m.niveis[m.nivel]);return l};
 return N}
