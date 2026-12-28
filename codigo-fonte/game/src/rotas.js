// Caminhos dos moradores: procura a rota numa grade de meio metro, um pedaço por quadro, e corta as curvas desnecessárias.
import {PASSEIO as Q} from './passeio.js';
const W=Q.w,H=Q.h,N=W*H,TIPO={'.':0,a:1,b:2,c:3},classe=new Uint8Array(N),peso=new Float32Array(N);
{let i=0;for(const t of Q.dados.split(' ')){const n=parseInt(t.slice(1),36);classe.fill(TIPO[t[0]],i,i+n);i+=n}
 for(let i=0;i<N;i++)if(classe[i]){const x=i%W;let b=0;for(const o of[-1,1,-W,W])if(!classe[i+o]||x===0||x===W-1)b++;peso[i]=(classe[i]===2?4:1)+(b?.8:0)}}
const col=x=>Math.floor((x-Q.x0)/Q.e),lin=z=>Math.floor((z-Q.z0)/Q.e),cx=i=>Q.x0+(i%W+.5)*Q.e,cz=i=>Q.z0+(Math.floor(i/W)+.5)*Q.e;
export const celula=(x,z)=>{const a=col(x),b=lin(z);return a<0||b<0||a>=W||b>=H?-1:b*W+a};
// 0 fechado, 1 calçada, 2 pista, 3 praça e becos
export const chao=(x,z)=>{const i=celula(x,z);return i<0?0:classe[i]};
export const altura=c=>c===1?.14:.01;
// o que apareceu na rua depois do mapa pronto: pedra, lamparinas, barracas da feira
export const FIXOS=[];
export function criarRotas(M){const g=new Float32Array(N),de=new Int32Array(N),visto=new Uint16Array(N),fechado=new Uint16Array(N),tapado=new Uint8Array(N);let vez=0;const fila=[];let atual=null;
 const R={};const livre=i=>i>=0&&classe[i]&&!tapado[i];
 // carros parados e quem está no caminho entram como obstáculos só durante a busca
 const tapar=extra=>{tapado.fill(0);const disco=(x,z,r)=>{const n=Math.ceil(r/Q.e);const a=col(x),b=lin(z);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const u=a+i,v=b+j;if(u<0||v<0||u>=W||v>=H)continue;const q=v*W+u;if(Math.hypot(cx(q)-x,cz(q)-z)<r)tapado[q]=1}};
  for(const c of M.carros){const s=Math.sin(c.giro),o=Math.cos(c.giro);for(const l of[-1.5,-.5,.5,1.5])disco(c.p.x+s*l,c.p.z+o*l,1.3)}for(const e of FIXOS)if(!e.fora)disco(e.x,e.z,e.r);for(const e of extra||[])disco(e.x,e.z,e.r)};
 R.perto=(x,z,max=9)=>{let m=-1,d=1e9;const a=col(x),b=lin(z);for(let j=-max;j<=max;j++)for(let i=-max;i<=max;i++){const u=a+i,v=b+j;if(u<0||v<0||u>=W||v>=H)continue;const q=v*W+u;if(!classe[q])continue;const e=Math.hypot(cx(q)-x,cz(q)-z);if(e<d){d=e;m=q}}return m<0?null:{i:m,x:cx(m),z:cz(m),d}};
 const heapPoe=(H,f,i)=>{let k=H.length;H.push([f,i]);while(k){const p=(k-1)>>1;if(H[p][0]<=f)break;H[k]=H[p];k=p}H[k]=[f,i]},heapTira=H=>{const t=H[0],u=H.pop();if(H.length){let k=0;for(;;){let c=2*k+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=u[0])break;H[k]=H[c];k=c}H[k]=u}return t};
 // custo em linha reta; infinito se cruza parede
 const reta=(a,b)=>{const x0=cx(a),z0=cz(a),dx=cx(b)-x0,dz=cz(b)-z0,L=Math.hypot(dx,dz),n=Math.ceil(L/.2)||1;let s=0;for(let k=0;k<=n;k++){const q=celula(x0+dx*k/n,z0+dz*k/n);if(!livre(q))return 1e9;s+=peso[q]}return s/(n+1)*L};
 const fim=()=>{const p=atual;atual=null;return p};
 const concluir=i=>{const p=fim();const c=[];for(let k=i;k!==-1;k=de[k])c.push(k);c.reverse();const s=[];let k=0;while(k<c.length-1){let j=Math.min(c.length-1,k+60);while(j>k+1&&reta(c[k],c[j])>(g[c[j]]-g[c[k]])+.35)j-=j-k>12?3:1;k=j;s.push({x:cx(c[k]),z:cz(c[k])})}if(s.length&&chao(p.x1,p.z1))s[s.length-1]={x:p.x1,z:p.z1};p.ok(s)};
 R.pedir=(x0,z0,x1,z1,ok,extra)=>{const p={x0,z0,x1,z1,ok,extra};extra?.length?fila.unshift(p):fila.push(p);return p}/* quem está barrado passa na frente */;R.desistir=p=>{const i=fila.indexOf(p);if(i>=0)fila.splice(i,1);if(atual===p)atual=null};
 let heap=[];
 R.passo=(n=420)=>{if(!atual){atual=fila.shift();if(!atual)return;tapar(atual.extra);const a=R.perto(atual.x0,atual.z0),b=R.perto(atual.x1,atual.z1);if(!a||!b){fim().ok(null);return}tapado[a.i]=tapado[b.i]=0;atual.a=a.i;atual.b=b.i;if(++vez>65000){vez=1;visto.fill(0);fechado.fill(0)}heap=[];g[a.i]=0;de[a.i]=-1;visto[a.i]=vez;heapPoe(heap,0,a.i)}
  const bx=atual.b%W,bz=Math.floor(atual.b/W);while(n-->0){if(!heap.length){fim().ok(null);return}const[,i]=heapTira(heap);if(fechado[i]===vez)continue;fechado[i]=vez;if(i===atual.b){concluir(i);return}
   const x=i%W,z=Math.floor(i/W);for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){if(!j&&!k)continue;const u=x+k,v=z+j;if(u<0||v<0||u>=W||v>=H)continue;const q=v*W+u;if(!livre(q)||fechado[q]===vez)continue;if(j&&k&&(!livre(z*W+u)||!livre(v*W+x)))continue;
    const c=g[i]+(j&&k?1.41421:1)*Q.e*(peso[q]+peso[i])/2;if(visto[q]!==vez||c<g[q]){visto[q]=vez;g[q]=c;de[q]=i;const ax=Math.abs(u-bx),az=Math.abs(v-bz);heapPoe(heap,c+Q.e*(Math.max(ax,az)+.41421*Math.min(ax,az)),q)}}}};
 R.fila=()=>fila.length+(atual?1:0);R.olhar=()=>atual&&{x0:atual.x0,z0:atual.z0,x1:atual.x1,z1:atual.z1,heap:heap.length};return R}
