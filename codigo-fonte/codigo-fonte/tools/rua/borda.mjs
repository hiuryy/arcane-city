// Quarteirões da borda: casas inteiras, com os quatro lados, telhado e colisor. É o que se vê do alto em volta do bairro.
import {rnd,hex,com,est,chapa,caixa,regua,Ref,fixarNo,S} from './lib.mjs';import {telhado,colCaixa} from './pecas.mjs';import {costas} from './costas.mjs';
const COR=['e2c08e','d98f6a','e9d9b8','9fb6b0','c9a7a0','d8b45c','b7c3a0','a9b6cc','e6c7a6','c47a5a','dcd2c2','8fa9b8'];
export function casaBorda(F,L,h,D,s,o={}){const r=rnd(s),tij=o.tij??r()<.28,cor=hex(tij?r.de(['c98a6a','d6a07c','b9785c']):r.de(COR)),mat=tij?'r_tijolo':'r_reboco',ard=o.ard??r()<.38;const n=o.lados||[1,1,1,1];
 if(n[0])costas(F,L,0,h,mat,cor,s,{longe:1});if(n[1])costas(F.sub(L,0,-D,180),L,0,h,mat,cor,s+1,{longe:1});if(n[2])costas(F.sub(0,0,-D,-90),D,0,h,mat,cor,s+2,{longe:1,liso:r()<.4});if(n[3])costas(F.sub(L,0,0,90),D,0,h,mat,cor,s+3,{longe:1,liso:r()<.4});
 com(hex('d9cdb8'),{sujo:.2},()=>{regua(F,'r_granito',-.02,L+.02,h-.28,h,-.05,.16,{});regua(F.sub(L,0,-D,180),'r_granito',-.02,L+.02,h-.28,h,-.05,.16,{});if(n[0])regua(F,'r_pedra',0,L,0,.7,-.02,.06,{})});
 const B={F,L,r,cor,mat,corTrim:hex('d9cdb8')},H=o.ht||r.e(2.5,3.4);telhado(B,h,{altura:H,prof:D,mat:ard?'r_ardosia':'r_telha',beiral:.4,simples:1,cor:ard?[1,1,1]:r.de([[1,1,1],[1.05,.9,.82],[.95,.98,.9]]),chamines:[{u:L*r.e(.14,.3),h:1.7,potes:1},...(L>10?[{u:L*r.e(.7,.86),h:1.5,potes:1}]:[])],aguas:r()<.4?[{u:L*r.e(.42,.58),matT:ard?'r_ardosia':'r_telha',acesa:r()<.5}]:[]});
 colCaixa(F,0,L,0,h,-D,0)}
// uma fila contínua ao longo de u, a partir de um ponto, com a frente virada para +w
export function fila(x,z,g,L,s,o={}){const r=rnd(s),F=new Ref([x,0,z],g),n=Math.max(1,Math.round(L/r.e(9.5,11)));let ps=Array.from({length:n},()=>r.e(.8,1.2));const t=ps.reduce((a,b)=>a+b);ps=ps.map(p=>p/t*L);let u=0,i=0;for(const l of ps){const dw=o.reto?0:-r.e(0,.5);casaBorda(F.sub(u,0,dw),l,(o.h||11)+r.e(-1.8,2.6),o.D||9,s*31+i*7,{...o});u+=l;i++}}
