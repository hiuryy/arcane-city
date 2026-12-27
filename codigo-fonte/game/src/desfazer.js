// Desfaz o filtro dos pacotes: números guardados como diferença para o anterior, byte alto e byte baixo separados. Par de tools/pacote/filtro.mjs.
// Entrada, já descomprimida: u32 com o tamanho da lista, lista JSON {n, r:[[início, quantos, componentes, tipo, passo]]}, bytes fora da lista e depois os trechos.
export const LARGURA={1:1,2:2,4:4,f:4};
export function desfazer(e){const dv=new DataView(e.buffer,e.byteOffset,e.byteLength),t=dv.getUint32(0,true),L=JSON.parse(new TextDecoder().decode(e.subarray(4,4+t))),s=new Uint8Array(L.n),v=new DataView(s.buffer);let q=4+t,o=0;
 for(const[i,n,c,k]of L.r){s.set(e.subarray(q,q+i-o),o);q+=i-o;o=i+n*c*LARGURA[k]}s.set(e.subarray(q,q+L.n-o),o);q+=L.n-o;
 for(const[i,n,c,k,p]of L.r){const w=LARGURA[k];for(let a=0;a<c;a++){let x=0;const passo=c*w;let d=i+a*w;
  if(w===1)for(let j=0;j<n;j++,d+=passo){const z=e[q+j];x=x+((z>>1)^-(z&1))&255;s[d]=x}
  else if(w===2)for(let j=0;j<n;j++,d+=passo){const z=e[q+j]|e[q+n+j]<<8;x=x+((z>>1)^-(z&1))&65535;v.setUint16(d,x,true)}
  else for(let j=0;j<n;j++,d+=passo){const z=e[q+j]|e[q+n+j]<<8|e[q+2*n+j]<<16|e[q+3*n+j]<<24;x=x+((z>>>1)^-(z&1))|0;if(k==='f')v.setFloat32(d,x/p,true);else v.setUint32(d,x,true)}
  q+=n*w}}return s}
