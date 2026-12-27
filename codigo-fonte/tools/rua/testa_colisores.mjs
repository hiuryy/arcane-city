const RAIZ=new URL('../../',import.meta.url).pathname;
import fs from 'fs';const R=JSON.parse(fs.readFileSync(RAIZ+'game/assets_rua/rua.json'));
const C=R.colisores,g=.1,r=.35,st=.25,X0=-36,X1=66,Z0=-80,Z1=114,nx=Math.round((X1-X0)/g),nz=Math.round((Z1-Z0)/g);
// distância 2D ponto-caixa girada
const cs=C.map(b=>({...b,co:Math.cos(b.ry||0),si:Math.sin(b.ry||0),R:Math.hypot(b.m[0],b.m[2]),t:b.c[1]+b.m[1],b:b.c[1]-b.m[1]}));
const cel=new Map();cs.forEach((b,i)=>{for(let x=Math.floor((b.c[0]-b.R-.5));x<=b.c[0]+b.R+.5;x++)for(let z=Math.floor(b.c[2]-b.R-.5);z<=b.c[2]+b.R+.5;z++){const k=x+','+z;(cel.get(k)||cel.set(k,[]).get(k)).push(b)}});
const d=(b,x,z)=>{const dx=x-b.c[0],dz=z-b.c[2],lx=dx*b.co-dz*b.si,lz=dx*b.si+dz*b.co;return Math.hypot(Math.max(0,Math.abs(lx)-b.m[0]),Math.max(0,Math.abs(lz)-b.m[2]))};
const est=(x,z,h)=>{let H=-1e9;const L=cel.get(Math.floor(x)+','+Math.floor(z))||[];for(const b of L)if(b.t<=h+st&&d(b,x,z)<r)H=Math.max(H,b.t);if(H<-100)return null;for(const b of L)if(b.t>H+st&&b.b<H+1.8&&d(b,x,z)<r)return undefined;return H};
const A=new Float32Array(nx*nz).fill(NaN),q=[];const id=(x,z)=>Math.round((z-Z0)/g)*nx+Math.round((x-X0)/g);
const pai=new Int32Array(nx*nz);let i0=id(0,-45);A[i0]=0;q.push(i0);let buraco=new Set();
for(let k=0;k<q.length;k++){const i=q[k],ix=i%nx,iz=(i/nx)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=ix+a,Z=iz+b;if(X<0||Z<0||X>=nx||Z>=nz){let t=i,cam=[];while(t!==i0){cam.push(t);t=pai[t]}console.log('caminho',cam.filter((_,n)=>n%12===0).slice(0,60).map(t=>(X0+(t%nx)*g).toFixed(1)+','+(Z0+((t/nx)|0)*g).toFixed(1)+':'+A[t].toFixed(2)).join(' '))}if(X<0||Z<0||X>=nx||Z>=nz){console.log('ESCAPOU',X0+X*g,Z0+Z*g);process.exit()}const j=Z*nx+X;if(!isNaN(A[j]))continue;const h=est(X0+X*g,Z0+Z*g,A[i]);if(h===undefined)continue;if(h===null){buraco.add([(X0+X*g).toFixed(0),(Z0+Z*g).toFixed(0)].join());continue}A[j]=h;pai[j]=i;q.push(j)}}
let bx=[9e9,-9e9,9e9,-9e9],hm=-9e9,hl=9e9,trap=0;for(const i of q){const x=X0+(i%nx)*g,z=Z0+((i/nx)|0)*g;bx=[Math.min(bx[0],x),Math.max(bx[1],x),Math.min(bx[2],z),Math.max(bx[3],z)];hm=Math.max(hm,A[i]);hl=Math.min(hl,A[i])}
const tr=new Set();for(const i of q){for(const n of[1,-1,nx,-nx]){const j=i+n;if(!isNaN(A[j])&&A[i]<A[j]-st)tr.add((X0+(i%nx)*g).toFixed(1)+','+(Z0+((i/nx)|0)*g).toFixed(1)+':'+A[i].toFixed(2)+'>'+A[j].toFixed(2))}}
console.log(C.length,'colisores; andável',(q.length*g*g).toFixed(0),'m2',bx.map(v=>v.toFixed(1)),'alt',hl,hm,'buracos',[...buraco].slice(0,30),'degraus sem volta',tr.size,[...tr].filter((_,i)=>i%9==0).slice(0,22).join(" "));
// mapa
const {createCanvas}=await import('@napi-rs/canvas');
const s=.7,c=createCanvas(nz*s,nx*s),x=c.getContext('2d');x.fillStyle='#222';x.fillRect(0,0,c.width,c.height);for(const i of q){const X=i%nx,Z=(i/nx)|0,h=A[i];x.fillStyle=h<.05?'#667':h<.146?'#997':h<.2?'#5a5':'#c84';x.fillRect(Z*s,X*s,1,1)}
const P=(p,col,rr,t,ry)=>{x.fillStyle=col;const u=(p[2]-Z0)/g*s,v=(p[0]-X0)/g*s;x.beginPath();x.arc(u,v,rr/g*s,0,7);x.fill();if(ry!=null){x.strokeStyle='#fff';x.beginPath();x.moveTo(u,v);x.lineTo(u+Math.cos(ry)*9,v+Math.sin(ry)*9);x.stroke()}x.font='10px sans';x.fillText(t,u+4,v-4)};
for(const[k,col,rr]of[['postes','#ff0',.15],['arvores','#0f0',.6],['bancos','#0ff',.6],['mesas','#f0f',.5],['vagas','#f44',1]])R[k].forEach(o=>P(o.p||o,col,rr,k[0],o.ry));P(R.arco.p,'#fff',.4,'arco',R.arco.ry);
x.fillStyle='#f80';for(const h of R.hera)x.fillRect((h.p[2]-Z0)/g*s-2,(h.p[0]-X0)/g*s-2,4,4);
fs.writeFileSync(RAIZ+'shots/rua_mapa_colisores.png',c.toBuffer('image/png'));
const items=['postes','arvores','bancos','mesas','vagas'].flatMap(k=>R[k].map((o,i)=>({k:k+i,p:o.p||o})));for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){const D=Math.hypot(items[i].p[0]-items[j].p[0],items[i].p[2]-items[j].p[2]);if(D<2)console.log('perto',items[i].k,items[j].k,D.toFixed(2))}
console.log(JSON.stringify(R.limites),JSON.stringify(R.vagas),R.luzes.length,R.hera.length);
