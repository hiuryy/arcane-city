// Carrega arquivos com progresso real. Os endereços levam a versão, para o celular nunca misturar entregas.
import * as B from './bab.js';import {desfazer} from './desfazer.js';
const cache=new Map();let base='',versao='';const prog={feito:0,total:0};
export const configurar=(b,v='')=>{base=b;versao=v?'?v='+v:''};
export async function baixar(lista,aoAvancar=()=>{}){prog.total=lista.reduce((s,a)=>s+a.bytes,0);prog.feito=0;
 await Promise.all(lista.map(async({nome,v})=>{const r=await fetch(base+nome+(v?'?v='+v:versao));if(!r.ok)throw Error(r.status===404?'Falta o arquivo '+nome+' no GitHub.':'Não consegui baixar '+nome+' ('+r.status+').');const ls=r.body?.getReader?.();let buf;
  if(ls){const p=[];let n=0;for(;;){const{done,value}=await ls.read();if(done)break;p.push(value);n+=value.length;prog.feito+=value.length;aoAvancar(Math.min(1,prog.feito/prog.total))}buf=new Uint8Array(n);let o=0;for(const x of p){buf.set(x,o);o+=x.length}}else{buf=new Uint8Array(await r.arrayBuffer());prog.feito+=buf.length;aoAvancar(Math.min(1,prog.feito/prog.total))}
  if(nome.endsWith('.pac')){const n=new DataView(buf.buffer,buf.byteOffset).getUint32(0,true),c=JSON.parse(new TextDecoder().decode(buf.subarray(4,4+n)));let o=4+n;for(const[k,t]of c){cache.set(k,buf.subarray(o,o+t));o+=t}}else cache.set(nome,buf)}))}
export function recurso(nome){const d=cache.get(nome);if(!d)throw Error('Arquivo não carregado: '+nome);
 return{bytes:d,json:async()=>JSON.parse(new TextDecoder().decode(d)),blob:tipo=>new Blob([d],{type:tipo}),soltar:()=>cache.delete(nome),
  async abrir(){const f=d[0]===65&&d[1]===67&&d[2]===70&&d[3]===49;if(!f&&(d[0]!==31||d[1]!==139))return d.slice();const s=new Blob([f?d.subarray(4):d]).stream().pipeThrough(new DecompressionStream('gzip'));const r=new Uint8Array(await new Response(s).arrayBuffer());return f?desfazer(r):r},
  textura(scene,{srgb=true,mip=true}={}){return new Promise((ok,ruim)=>{const t=new B.Texture('data:'+nome,scene,{noMipmap:!mip,invertY:false,buffer:d,mimeType:'image/webp',onLoad:()=>ok(t),onError:(m)=>ruim(Error(nome+': '+m))});t.gammaSpace=srgb;t.anisotropicFilteringLevel=texCfg.aniso})},
  async modelo(scene){return B.LoadAssetContainerAsync(d.slice(),scene,{pluginExtension:'.glb'})}}}
export const existe=n=>cache.has(n);
// nível de anisotropia das texturas novas; quem manda é o preset de imagem (graficos.js)
export const texCfg={aniso:8};
