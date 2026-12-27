// node tools/luz/gerar.mjs  -> game/assets_rua/luz.bin e sonda.bin
const RAIZ=new URL('../../',import.meta.url).pathname;
import fs from 'fs';import {execFileSync} from 'child_process';const G=RAIZ+'game/';
export function lerGLB(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),o=28+n;const ac=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],c={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];const s=o+(v.byteOffset||0)+(a.byteOffset||0);return new T(b.buffer.slice(b.byteOffset+s,b.byteOffset+s+a.count*c*T.BYTES_PER_ELEMENT))};return{j,ac}}
const rot=(p,ry,t)=>{const c=Math.cos(ry),s=Math.sin(ry);return[p[0]*c+p[2]*s+t[0],p[1]+t[1],-p[0]*s+p[2]*c+t[2]]};
const tri=[];const add=(f,ry=0,t=[0,0,0])=>{const{j,ac}=lerGLB(f);for(const nd of j.nodes)if(nd.mesh!=null){const tr=nd.translation||[0,0,0];for(const p of j.meshes[nd.mesh].primitives){const P=ac(p.attributes.POSITION),I=ac(p.indices);for(const i of I)tri.push(...rot([P[i*3]+tr[0],P[i*3+1]+tr[1],P[i*3+2]+tr[2]],ry,t))}}};
const M=JSON.parse(fs.readFileSync(G+'assets/mundo.json'));const ob=JSON.parse(fs.readFileSync(G+'assets_objetos/objetos.json')).pecas;
add(G+'assets_rua/sombra.glb');for(const c of M.carros)add(G+'assets_carro/carro_sombra.glb',c.ry,c.p);
const caixa=(c,m,ry,t)=>{const v=[];for(const y of[-1,1])for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(rot([c[0]+x*m[0],c[1]+y*m[1],c[2]+z*m[2]],ry,t));for(const[a,b,d,e]of[[4,7,6,5],[0,1,2,3],[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4]])for(const k of[a,b,d,a,d,e])tri.push(...v[k])};
for(const f of M.fixos)if(['banco','mesa_cafe','floreira','caixa_correio','lixeira','pedestal'].includes(f.o)){const o=ob[f.o];caixa(o.centro,f.o==='banco'?[o.caixa[0],o.caixa[1]*.5,o.caixa[2]]:o.caixa,f.ry,f.p)}
const el=[];for(const f of M.fixos)if(f.o.startsWith('arvore')){const e=f.e||1;el.push(f.p[0],f.p[1]+(f.o==='arvore_a'?5.3:5)*e,f.p[2],2.6*e,2.7*e,.32)}
const lu=M.luzes.flatMap(l=>[...l.p,l.forca,l.raio]);
const{j,ac}=lerGLB(G+'assets_rua/rua.glb');const vs=[];for(const nd of j.nodes)if(nd.mesh!=null){const tr=nd.translation||[0,0,0];for(const p of j.meshes[nd.mesh].primitives){const P=ac(p.attributes.POSITION),N=ac(p.attributes.NORMAL);for(let i=0;i<P.length;i+=3)vs.push(P[i]+tr[0],P[i+1]+tr[1],P[i+2]+tr[2],N[i],N[i+1],N[i+2])}}
const w=fs.openSync('/tmp/luz.in','w');fs.writeSync(w,new Int32Array([tri.length/9,el.length/6,lu.length/5,vs.length/6,0]));for(const a of[tri,el,lu,vs])fs.writeSync(w,Buffer.from(Float32Array.from(a).buffer));fs.closeSync(w);
execFileSync('g++',['-O3','-march=native','-ffast-math',G+'../tools/luz/luz.cpp','-o','/tmp/luz','-lpthread'],{stdio:'inherit'});console.log(execFileSync('/tmp/luz',['/tmp/luz.in',G+'assets_rua/luz.bin',G+'assets_rua/sonda.bin',process.argv[2]||'160']).toString());
