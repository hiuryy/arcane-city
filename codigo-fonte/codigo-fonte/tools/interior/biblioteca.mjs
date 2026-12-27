// Interior da Biblioteca do Arco: vestíbulo, salão com mezanino, abside do Livro das Chamas e sala de duelo.
// node tools/interior/biblioteca.mjs  -> game/assets_interior/{interior.glb,sombra.glb,interior.json,materiais_interior.json}
// Coordenadas locais: x para os lados, z para dentro (a porta fica em z=0). O jogo desloca tudo para longe da cidade.
import fs from 'fs';import {fileURLToPath} from 'url';
import {T,rnd,hex,com,est,bruto,Ref,chapa,hexa,caixa,regua,perfil,torno,tubo,parede,arcoPts,S,nos,fixarNo,nrm} from '../rua/lib.mjs';
import {DADOS,luz,GRA} from '../rua/pecas.mjs';import {convexos,colConvexo,colTorno} from '../rua/solidos.mjs';import {escreverGLB} from '../glb.mjs';
const OUT=fileURLToPath(new URL('../../game/assets_interior/',import.meta.url));
Object.assign(T,{i_livros:1,i_tomo:1,i_tecido:1,i_vitral:1,i_brilho:1,r_grade:1});
const r=rnd(77),F=new Ref([0,0,0],0);// u=x, v=y, w=z
const PEDRA=hex('d9c9a6'),CLARA=hex('efe3c6'),MAD=hex('6f4c34'),MAD2=hex('94704e'),OURO=hex('e8ad48'),FERRO=hex('3a3430'),AZUL=hex('2f58a8'),VINHO=hex('8c1f26'),B1=[1,1,1];
// ---------- escala do prédio: a planta foi desenhada menor; paredes, arcos e pisos crescem K, os móveis só mudam de lugar ----------
const K=[1.22,1.12,1.22],SOLTOS=[];// SOLTOS: trechos [lista, início, fim, passo, pivô]
const movel=(px,py,pz,f)=>{const a=new Map([...nos].map(([k,b])=>[k,b.pos.length])),s0=S.pos.length,c0=DADOS.colisores.length,v0=convexos.length,l0=DADOS.luzes.length;const limpa=()=>{for(const b of nos.values())b.h.clear();S.h.clear()};limpa();f();limpa();const pv=[px,py,pz];
 for(const[k,b]of nos)SOLTOS.push({pos:b.pos,a:a.get(k)||0,b:b.pos.length,pv});SOLTOS.push({pos:S.pos,a:s0,b:S.pos.length,pv});SOLTOS.push({cols:[c0,DADOS.colisores.length],cvx:[v0,convexos.length],lz:[l0,DADOS.luzes.length],pv})};
const escalar=()=>{const d=pv=>pv.map((v,i)=>v*(K[i]-1)),por=new Map();for(const m of SOLTOS)if(m.pos){(por.get(m.pos)||por.set(m.pos,[]).get(m.pos)).push(m)}
 const anda=(pos,nor)=>{const sol=new Int32Array(pos.length/3).fill(-1),ms=por.get(pos)||[];ms.forEach((m,i)=>sol.fill(i,m.a/3,m.b/3));for(let i=0;i<sol.length;i++){const o=i*3;if(sol[i]>=0){const t=d(ms[sol[i]].pv);for(let k=0;k<3;k++)pos[o+k]+=t[k]}else{for(let k=0;k<3;k++)pos[o+k]*=K[k];if(nor){const n=nrm([nor[o]/K[0],nor[o+1]/K[1],nor[o+2]/K[2]]);for(let k=0;k<3;k++)nor[o+k]=n[k]}}}};
 for(const b of nos.values())if(['vestibulo','salao','abside','duelo'].includes(b.no))anda(b.pos,b.nor);else if(b.no==='porta_duelo')for(let i=0;i<b.pos.length;i+=3){b.pos[i+1]*=K[1];b.pos[i+2]*=K[2]}anda(S.pos,null);
 const livre=(q,i)=>SOLTOS.find(m=>m[q]&&i>=m[q][0]&&i<m[q][1]),f3=x=>+x.toFixed(3);
 DADOS.colisores.forEach((c,i)=>{const m=livre('cols',i);if(m)c.c=c.c.map((v,k)=>f3(v+d(m.pv)[k]));else{c.c=c.c.map((v,k)=>f3(v*K[k]));c.m=c.m.map((v,k)=>f3(v*K[k]))}});
 convexos.forEach((c,i)=>{const m=livre('cvx',i);convexos[i]=c.map(p=>p.map((v,k)=>f3(m?v+d(m.pv)[k]:v*K[k])))});
 DADOS.luzes.forEach((l,i)=>{const m=livre('lz',i);l.p=l.p.map((v,k)=>f3(m?v+d(m.pv)[k]:v*K[k]));l.raio*=1.2;l.forca*=1.28})};
const kP=p=>p.map((v,k)=>+(v*K[k]).toFixed(3));
const L={sujo:0,var:.1},liso={sujo:0,var:0};
const col=(x0,x1,y0,y1,z0,z1,ry=0,c0)=>{const c=c0||[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];DADOS.colisores.push({t:'caixa',c:c.map(v=>+v.toFixed(3)),m:[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2].map(v=>+v.toFixed(3)),ry})};
// paredes viradas para dentro: (z0 olhando +z), (z1 olhando −z), (x0 olhando +x), (x1 olhando −x)
const Fz0=z=>new Ref([0,0,z],0),Fz1=z=>new Ref([0,0,z],180),Fx0=x=>new Ref([x,0,0],90),Fx1=x=>new Ref([x,0,0],-90);// u = x, −x, −z, z
const uv=(x0,y0,x1,y1,W=1024,H=1024,m=2)=>[(x0+m)/W,(y0+m)/H,(x1-m)/W,(y1-m)/H];
const placa=(F,mat,u0,u1,v0,v1,w,q,o={})=>com(o.cor||B1,liso,()=>chapa(F,mat,[u0,v0,w],[u1,v0,w],[u1,v1,w],[u0,v1,w],{uv:q,...o}));
const VID={claro:uv(0,0,512,1024),chama:uv(514,0,1022,1024)},TEC={est:uv(512,0,1024,1024)};
const brilho=(F,u,v,w,s,cor=[1,.72,.36])=>com(cor,liso,()=>torno(F.sub(u,v,w),'i_brilho',0,0,[[.001,-s*.9],[s*.42,-s*.35],[s*.3,s*.25],[.001,s*1.35]],5));
// ---------- colisores de arcos: gomos acima da curva ----------
const colArco=(F,a,topo,w0,w1,n=6)=>{const p=arcoPts(a,n);for(let i=0;i<n;i++){const[A,B]=[p[i],p[i+1]];if(topo-Math.min(A[1],B[1])<.05)continue;colConvexo(F,[w0,w1].flatMap(w=>[[A[0],A[1],w],[B[0],B[1],w],[A[0],topo+.01,w],[B[0],topo+.01,w]]))}};
// ---------- pisos ----------
const piso=(x0,x1,z0,z1,y=0,cs=[hex('e9dcc0'),hex('3c5560')],m=1)=>{const nx=Math.round((x1-x0)/m),nz=Math.round((z1-z0)/m),dx=(x1-x0)/nx,dz=(z1-z0)/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=cs[(i+j)&1].map(x=>x*r.e(.9,1.08));com(c,liso,()=>chapa(F,'r_granito',[x0+i*dx,y,z0+(j+1)*dz],[x0+(i+1)*dx,y,z0+(j+1)*dz],[x0+(i+1)*dx,y,z0+j*dz],[x0+i*dx,y,z0+j*dz],{off:[r.e(0,2),r.e(0,2)]}))}
 S.quad(F,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0])};
const forro=(x0,x1,z0,z1,y,vig=2.5,eixo='z')=>{com(MAD,L,()=>{const n=Math.round((x1-x0)/1.5),m=Math.round((z1-z0)/1.5);chapa(F,'r_madeira',[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],{nu:n,nv:m,n:[0,-1,0]});const k=eixo==='z'?Math.round((z1-z0)/vig):Math.round((x1-x0)/vig);for(let i=1;i<k;i++){if(eixo==='z'){const z=z0+(z1-z0)*i/k;regua(F,'r_madeira',x0,x1,y-.26,y,z-.12,z+.12,{om:'tlr',ch:.02})}else{const x=x0+(x1-x0)*i/k;regua(new Ref([x,0,0],90),'r_madeira',-z1,-z0,y-.26,y,-.12,.12,{om:'tlr',ch:.02})}}});S.quad(F,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1])};
// ---------- janela de vitral: vão com pano aceso ----------
const janela=(F,a,qual='claro',f=1)=>{const w=-a.prof+.03,tp=a.v1+a.arco,q=VID[qual],p=arcoPts({...a,nArc:10});
 com(B1,liso,()=>{const vs=[],fs=[],t=(u,v)=>qual==='chama'?[q[0]+(q[2]-q[0])*(u-a.u0)/(a.u1-a.u0),q[3]+(q[1]-q[3])*(v-a.v0)/(tp-a.v0)]:[(u-a.u0)/3.4+.01,(tp-v)/6.8+.01];const l=[[a.u0,a.v0],[a.u1,a.v0],...[...p].reverse()];vs.push({p:F.P((a.u0+a.u1)/2,a.v1,w),n:F.N(0,0,1),t:t((a.u0+a.u1)/2,a.v1)});for(const x of l)vs.push({p:F.P(x[0],x[1],w),n:F.N(0,0,1),t:t(...x)});for(let i=1;i<=l.length;i++)fs.push(0,i,i%l.length+1);bruto('i_vitral',vs,fs)});
 com(CLARA,L,()=>{const n=8;for(let i=0;i<n;i++){const m=(a.u0+a.u1)/2,h=(a.u1-a.u0)/2,g=(t,e)=>[m+Math.cos(t)*(h+e),a.v1+Math.sin(t)*(a.arco+e)],t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n);hexa(F,'r_granito',[0,1].map(x=>[0,1].map(y=>[0,1].map(z=>[...g(x?t1:t0,y?.2:0),z?.07:0]))),{om:'blr'})}
  for(const s of[0,1]){const u=s?a.u1:a.u0-.2;caixa(F,'r_granito',u,u+.2,a.v0,a.v1,0,.07,{om:'btd'})}caixa(F,'r_granito',a.u0-.3,a.u1+.3,a.v0-.16,a.v0,0,.16,{om:'b',ch:.02})});
 const c=F.P((a.u0+a.u1)/2,(a.v0+a.v1)/2,.5);luz(c,[1,.9,.7],f*.55,9)};
// ---------- estantes (peças repetidas): origem no chão, costas em w=0 ----------
const LARG=1.25,LE=LARG*K[0],ALT=2.7;// LARG: passo na planta; LE: largura de verdade
function livro(F,u,l,v,h,w0,w1,k,cel,inc=0){const i=cel%14,j=cel/14|0,q=uv(i*64,j*256,(i+1)*64,(j+1)*256,1024,512,1),pag=[.93,.05,.98,.4],o=inc*h;com([k,k,k],{sujo:0,var:.12},()=>{
 chapa(F,'i_livros',[u,v,w1],[u+l,v,w1],[u+l+o,v+h,w1],[u+o,v+h,w1],{uv:q});chapa(F,'i_livros',[u+o,v+h,w1],[u+l+o,v+h,w1],[u+l+o,v+h,w0],[u+o,v+h,w0],{uv:pag});
 if(inc||r()<.3){const c=[(i*64+8)/1024,(j*256+30)/512,(i*64+20)/1024,(j*256+40)/512];chapa(F,'i_livros',[u,v,w0],[u,v,w1],[u+o,v+h,w1],[u+o,v+h,w0],{uv:c});chapa(F,'i_livros',[u+l,v,w1],[u+l,v,w0],[u+l+o,v+h,w0],[u+l+o,v+h,w1],{uv:c})}})}
function estante(nome,semente){fixarNo(nome);const q=rnd(semente),B=new Ref([0,0,0],0),a=LE/2,P=.36,vs=[.14,.68,1.2,1.68,2.12,2.52];com(MAD,L,()=>{for(const s of[-1,1])caixa(B,'r_madeira',s>0?a-.05:-a,s>0?a:-a+.05,0,ALT-.12,0,P,{om:'dtb'});caixa(B,'r_madeira',-a,a,0,.14,0,P-.03,{om:'lrdb'});for(const v of vs.slice(1))caixa(B,'r_madeira',-a+.05,a-.05,v-.035,v,0,P-.015,{om:'lrb'});
  caixa(B,'r_madeira',-a-.03,a+.03,ALT-.14,ALT,0,P+.05,{om:'b',ch:.015});chapa(B,'r_madeira',[-a,.1,.02],[a,.1,.02],[a,ALT-.1,.02],[-a,ALT-.1,.02],{k:.35})});com(OURO,liso,()=>caixa(B,'r_metal',-a,a,ALT-.17,ALT-.145,P,P+.03,{om:'b'}));
 for(let j=0;j<5;j++){const v=vs[j],esp=vs[j+1]-v-.035;let u=-a+.06;const fim=a-.06;while(u<fim-.04){const t=q();if(t<.05){u+=q.e(.05,.13);continue}if(t<.09&&u<fim-.34){let y=v;for(let i=0;i<q.i(3)+2;i++){const h=q.e(.035,.06),k=q.e(.6,.95),c=q.i(28),g=q.e(.9,1.05);const Q=new Ref(B.P(u+.14,y,.18),q.e(-14,14));com([k,k,k],liso,()=>{const i0=c%14,j0=c/14|0;caixa(Q,'i_livros',-.13*g,.13*g,0,h,-.09,.1,{om:'d'})});y+=h}u+=.31;continue}
   const l=q.e(.028,.07),h=esp*q.e(.68,.95),inc=t>.95?.16:0;if(u+l+inc*h>fim)break;livro(B,u,l+.001,v,h,.05,q.e(.27,.31),(.62+.38*(j/5*.4+.6))*q.e(.85,1.05),q.i(28),inc);u+=l+(inc?inc*h:0)}}
 fixarNo(null)}
// a pilha deitada usa o couro liso do atlas: ajusta as coordenadas depois
const N=[];// instâncias: [variante, x, y, z, giro em graus]
const por=(x,y,z,g)=>{N.push([N.length*7%3,...kP([x,y,z]),g]);const Q=new Ref([x,y,z],g);movel(x,y,z,()=>{S.caixa(Q,-LE/2,LE/2,0,ALT,-.05,.33);const c=Q.P(0,ALT/2,.18),lado=Math.abs(Math.sin(g*Math.PI/180))>.5;col(0,lado?.42:LE+.06,0,ALT,0,lado?LE+.06:.42,0,c)})};
estante('estante_0',11);estante('estante_1',23);estante('estante_2',37);

// ================= vestíbulo =================
fixarNo('vestibulo');
piso(-4,4,0,7,0,[hex('d8c8a4'),hex('7a2f28')]);forro(-4,4,0,7,4.6,1.75);
const porta0={u0:-1.3,u1:1.3,v0:0,v1:2.35,arco:.75,prof:.35,semPiso:1,mat:'r_granito',cor:CLARA};
com(PEDRA,L,()=>{parede(Fz0(0),'r_silhar',-4,4,0,4.6,[porta0]);parede(Fx0(-4),'r_silhar',-7,0,0,4.6);parede(Fx1(4),'r_silhar',0,7,0,4.6);
 const v={u0:-2,u1:2,v0:0,v1:2.3,arco:1.4,prof:.4,aberto:1,semPiso:1,mat:'r_granito',cor:CLARA};parede(Fz1(6.6),'r_silhar',-4,4,0,4.6,[v]);parede(Fz0(7.4),'r_silhar',-12,12,0,3.85,[v]);colArco(F,v,4.6,6.6,7.4)});
S.quad(F,[-2,0,7.4],[2,0,7.4],[2,0,6.6],[-2,0,6.6]);com(CLARA,liso,()=>chapa(F,'r_granito',[-2,.001,7.4],[2,.001,7.4],[2,.001,6.6],[-2,.001,6.6]));
// porta de saída, por dentro
{const Q=Fz0(-.3);com(MAD2,L,()=>{for(const s of[-1,1]){const a=s<0?-1.29:.01,b=s<0?-.01:1.29;caixa(Q,'r_madeira',a,b,0,3.09,0,.1,{om:'b'});for(const[c,d]of[[.25,1.2],[1.4,2.25]])caixa(Q,'r_madeira',a+.18,b-.18,c,d,.1,.15,{om:'b',ch:.03})}});com(OURO,liso,()=>{for(const s of[-1,1]){torno(Q.sub(s*.13,1.15,.16),'r_metal',0,0,[[.001,-.05],[.05,0],[.001,.05]],8);for(const v of[.12,1.3,2.35])caixa(Q,'r_metal',s<0?-1.28:.03,s<0?-.03:1.28,v,v+.05,.1,.115,{om:'b'})}})}
const paredeCol=(...a)=>col(...a);
paredeCol(-5,5,0,5,-1,0);paredeCol(-5,-4,0,5,0,7);paredeCol(4,5,0,5,0,7);paredeCol(-5,5,4.6,5.6,-1,6.6);
for(const s of[-1,1])paredeCol(s<0?-13:2,s<0?-2:13,0,4.2,6.6,7.4);
for(const s of[-1,1]){const Q=s<0?Fx0(-4):Fx1(4),u=s<0?-3.5:3.5;com(MAD,L,()=>{caixa(Q,'r_madeira',u-1.6,u+1.6,.42,.5,.05,.55,{ch:.015});for(const d of[-1.4,1.4])caixa(Q,'r_madeira',u+d-.06,u+d+.06,0,.42,.1,.5,{om:'d'})});col(0,.5,0,.5,0,3.2,0,[s*3.7,.25,3.5]);placa(Q,'i_tecido',u-.8,u+.8,1.3,4.1,.03,TEC.est,{nv:2});S.caixa(Q,u-1.6,u+1.6,.42,.5,.05,.55)}

// ================= salão =================
fixarNo('salao');
const Z0=7.4,Z1=37,EIX=[12,17,22,27,32],VC=[9.7,14.5,19.5,24.5,29.5,34.5],LG=4.1,AB=8.2,AF=4;
col(-36,14,-1,0,-1,45);com(PEDRA,L,()=>{for(const s of[-1,1])parede(Fz0(7.4),'r_silhar',s<0?-12:6.6,s<0?-6.6:12,3.85,4.2)});piso(-6.6,6.6,7.4,37,0);for(const s of[-1,1])piso(s<0?-12:6.6,s<0?-6.6:12,7.4,37,0,[hex('c9a878'),hex('8f6238')],.9);
// arcadas: térreo e mezanino, dos dois lados de cada parede
for(const s of[-1,1])for(const[v0,v1,at,tp,f]of[[0,2.2,1.5,4.2,'t'],[4.2,6,1.2,AB,'m']]){const vs=VC.map((z,i)=>({z,h:i?LG/2:(12-.45-7.85)/2})),mk=sg=>vs.map(({z,h})=>({u0:sg*z-h,u1:sg*z+h,v0,v1,arco:at,prof:.4,aberto:1,semPiso:1,mat:'r_granito',cor:CLARA,nArc:10}));
 const q=s<0?1:-1;// lado da nave
 com(PEDRA,L,()=>{parede(s<0?Fx0(-6.6):Fx1(6.6),'r_silhar',s<0?-Z1:Z0,s<0?-Z0:Z1,v0,tp,mk(s<0?-1:1));parede(s<0?Fx1(-7.4):Fx0(7.4),'r_silhar',s<0?Z0:-Z1,s<0?Z1:-Z0,v0,f==='t'?3.85:7.5,mk(s<0?1:-1))});
 const G=new Ref([s*7,0,0],-90);for(const a of mk(1))colArco(G,a,tp,-.4,.4)}
const pil=[7.4,12,17,22,27,32,37];
for(const s of[-1,1]){for(const z of pil){const a=z===7.4?7.4:z-.45,b=z===37?37:z+.45;col(Math.min(s*6.6,s*7.4),Math.max(s*6.6,s*7.4),0,AB,z===7.4?7.4:a,z===7.4?7.85:b);
  // meia-coluna com base, capitel dourado e arandela
  const Q=new Ref([s*6.6,0,Math.min(36.6,Math.max(7.9,z))],s<0?90:-90),a0=-Math.PI/2,a1=Math.PI/2;com(CLARA,L,()=>{torno(Q,'r_granito',0,0,[[.46,0],[.46,.28],[.40,.36],[.34,.5],[.31,.56]],10,{a0,a1});for(const[y0,y1]of[[.56,3.7],[4.4,7.6]]){const n=3;torno(Q,'r_granito',0,0,Array.from({length:n+1},(_,i)=>[.31-.02*i/n,y0+(y1-y0)*i/n]),10,{a0,a1})}});
  com(OURO,liso,()=>{for(const y of[3.7,7.6])torno(Q,'r_metal',0,0,[[.29,y],[.34,y+.06],[.31,y+.12],[.36,y+.3],[.47,y+.46],[.47,y+.5],[.001,y+.5]],10,{a0,a1})});
  colTorno(Q,0,0,[[.3,0],[.3,AB]],8);const c=[[.33,0],[.33,AB]];for(let k=0;k<4;k++){const t0=a0+k*Math.PI/4,t1=t0+Math.PI/4;S.quad(Q,[Math.sin(t0)*.27,0,Math.cos(t0)*.27],[Math.sin(t1)*.27,0,Math.cos(t1)*.27],[Math.sin(t1)*.27,AB,Math.cos(t1)*.27],[Math.sin(t0)*.27,AB,Math.cos(t0)*.27])}
  if(z>8&&z<37){for(const y of[2.35]){com(FERRO,liso,()=>{tubo(Q,'r_metal',[[0,y-.25,.3],[0,y-.3,.5],[0,y-.12,.58]],.022,5);torno(Q.sub(0,y-.12,.58),'r_metal',0,0,[[.02,0],[.11,.05],[.12,.09]],8)});brilho(Q,0,y+.09,.58,.12);luz(Q.P(0,y+.12,.62),[1,.62,.3],1.1,8)}}}
 // laje do mezanino: face de baixo, tábuas em cima, faixa dourada na borda da nave
 const x0=s<0?-12:6.6,x1=s<0?-6.6:12;
 const lj=(a,b,c,d)=>{com(MAD2,L,()=>{chapa(F,'r_madeira',[a,4.2,d],[b,4.2,d],[b,4.2,c],[a,4.2,c],{nu:Math.max(1,Math.round((b-a)/1.5)),nv:Math.max(1,Math.round((d-c)/1.5)),n:[0,1,0],rot:1});chapa(F,'r_madeira',[a,3.85,c],[b,3.85,c],[b,3.85,d],[a,3.85,d],{nu:Math.max(1,Math.round((b-a)/1.5)),nv:Math.max(1,Math.round((d-c)/1.5)),n:[0,-1,0]})});S.quad(F,[a,4.2,d],[b,4.2,d],[b,4.2,c],[a,4.2,c]);S.quad(F,[a,3.85,c],[b,3.85,c],[b,3.85,d],[a,3.85,d]);col(a,b,3.85,4.2,c,d)};
 const e0=s<0?-12:10.2,e1=s<0?-10.2:12,i0=s<0?-10.2:6.6,i1=s<0?-6.6:10.2;lj(x0,x1,7.4,9.2);lj(i0,i1,9.2,15.2);lj(x0,x1,15.2,37);
 com(MAD,L,()=>{const Q=s<0?Fx1(-10.2):Fx0(10.2);const u0=s<0?9.2:-15.2,u1=s<0?15.2:-9.2;/* bordas do vão da escada */const R=s<0?Fx0(-10.2):Fx1(10.2);regua(s<0?Fx1(-10.2):Fx0(10.2),'r_madeira',u0,u1,3.85,4.2,-.02,.02,{om:'td'});regua(Fz1(15.2),'r_madeira',Math.min(-e0,-e1),Math.max(-e0,-e1),3.85,4.2,-.02,.02,{om:'td'});
  for(let z=10;z<37;z+=2.5)if(z>15.4||0)regua(F,'r_madeira',x0,x1,3.66,3.85,z-.09,z+.09,{om:'tlr',ch:.02})});
 const Q=s<0?Fx0(-6.6):Fx1(6.6),a=s<0?-37:7.4,b=s<0?-7.4:37;com(CLARA,L,()=>perfil(Q,'r_granito',[[0,3.84],[.05,3.9],[.05,4.02],[.12,4.1],[.12,4.2],[0,4.2]],a,b,{cl:0,cr:0}));com(OURO,liso,()=>regua(Q,'r_metal',a,b,3.94,3.98,.05,.065,{om:'blr',seg:5}));
 com(CLARA,L,()=>perfil(Q,'r_granito',[[0,AB-.32],[.08,AB-.24],[.08,AB-.14],[.26,AB-.02],[.26,AB+.06],[0,AB+.06]],a,b,{cl:0,cr:0}));com(OURO,liso,()=>regua(Q,'r_metal',a,b,AB-.2,AB-.16,.08,.1,{om:'blr',seg:5}));
 // parede de fora: térreo e mezanino com janelas
 const E=s<0?Fx0(-12):Fx1(12),g=s<0?-1:1,jan=VC.map(z=>({u0:g*z-.75,u1:g*z+.75,v0:5.05,v1:6.35,arco:.62,prof:.35,mat:'r_granito',cor:CLARA,nArc:10,aberto:s>0?1:0}));
 const arcoDuelo={u0:-23.3,u1:-20.7,v0:0,v1:2.2,arco:1,prof:1,aberto:1,semPiso:1,mat:'r_granito',cor:CLARA};
 com(hex('c8b48c'),L,()=>{parede(E,'r_reboco',s<0?-Z1:Z0,s<0?-Z0:Z1,0,3.85,s<0?[arcoDuelo]:[]);});com(hex('c8b48c'),L,()=>parede(E,'r_reboco',s<0?-Z1:Z0,s<0?-Z0:Z1,3.85,4.2));com(hex('b0604a'),L,()=>parede(E,'r_reboco',s<0?-Z1:Z0,s<0?-Z0:Z1,4.2,7.5,jan));for(const j of jan)janela(E,j,'claro',s>0?1.3:.9);
 forro(x0,x1,7.4,37,7.5,2.5);
 if(s<0){col(-13,-12,0,13,7.4,20.7);col(-13,-12,0,13,23.3,37);col(-13,-12,3.2,13,20.7,23.3);colArco(E,arcoDuelo,3.3,-1,0)}else col(12,13,0,13,7.4,37);col(x0,x1,7.5,8.2,7.4,37);
 // escada encostada na parede de fora, sobe em direção à entrada
 const n=21,dz=.3,h=4.2/n;for(let i=0;i<n;i++){const z=15.5-(i+1)*dz,y=(i+1)*h;com(MAD2,L,()=>{caixa(F,'r_madeira',e0+.02,e1-.06,y-.05,y,z,z+dz+.03,{om:'b'});chapa(F,'r_madeira',[e0+.02,y-h,z+dz],[e1-.06,y-h,z+dz],[e1-.06,y-.05,z+dz],[e0+.02,y-.05,z+dz],{k:.7})});}
 {const Q=s<0?Fx0(e1-.08):Fx1(e0+.08);const c=(z,y)=>[s<0?-z:z,y,0];com(MAD,L,()=>{for(const w of[0]){const A=[[15.62,0],[15.62,.12],[9.2,4.25],[9.2,3.55]];const vs=A.map(([z,y])=>({p:Q.P(...c(z,y)),n:Q.N(0,0,1),t:[z,-y]})),v2=A.map(([z,y])=>({p:Q.P(...c(z,y)),n:Q.N(0,0,-1),t:[z,-y]}));bruto('r_madeira',vs,[0,1,2,0,2,3]);bruto('r_madeira',v2,[0,1,2,0,2,3])}})}
 // a escada por baixo é fechada (armário), e por cima é uma rampa sólida para a física
 colConvexo(F,[[e0,0,15.56],[e1,0,15.56],[e0,0,9.2],[e1,0,9.2],[e0,4.2,9.2],[e1,4.2,9.2]]);{const x=s<0?e1-.05:e0+.05,H=s<0?Fx0(x):Fx1(x),c=z=>s<0?-z:z;const p=[[15.5,0],[9.2,0],[9.2,4.1]];com(MAD,L,()=>{const m=8;for(let i=0;i<m;i++){const a=15.5-6.3*i/m,b=15.5-6.3*(i+1)/m,ya=(15.5-a)/6.3*4.15,yb=(15.5-b)/6.3*4.15;chapa(H,'r_madeira',[c(a),0,0],[c(b),0,0],[c(b),yb,0],[c(a),ya,0],{n:[0,0,1],nv:2})}});S.quad(H,[c(15.5),0,0],[c(9.2),0,0],[c(9.2),4.1,0],[c(15.5),0,0]);S.quad(F,[e0,.0,15.5],[e1,0,15.5],[e1,4.1,9.25],[e0,4.1,9.25]);com(MAD,L,()=>chapa(Fz1(9.2),'r_madeira',[-e1,0,0],[-e0,0,0],[-e0,3.85,0],[-e1,3.85,0],{nu:1,nv:3}))}
 com(MAD,L,()=>{const x=s<0?e1-.1:e0+.1;tubo(F,'r_madeira',[[x,1,15.6],[x,5.2,9.3]],.045,6)});com(OURO,liso,()=>{const x=s<0?e1-.1:e0+.1;for(let i=0;i<8;i++){const z=15.55-i*.88,y=(15.5-z)/6.3*4.2;tubo(F,'r_metal',[[x,Math.max(0,y),z],[x,y+1,z]],.018,4)}});
 colConvexo(F,[[e1-(s<0?.16:0),0,15.6],[e1-(s<0?.1:0),0,15.6]].flatMap(()=>{const xa=s<0?e1-.14:e0+.06,xb=s<0?e1-.06:e0+.14;return[[xa,0,15.6],[xb,0,15.6],[xa,1,15.6],[xb,1,15.6],[xa,4.2,9.2],[xb,4.2,9.2],[xa,5.2,9.2],[xb,5.2,9.2]]}).slice(0,8));
 // guarda-corpos do mezanino
 const guarda=(R,u0,u1)=>{placa(R,'r_grade',u0,u1,4.24,5.12,0,GRA.ornada(Math.max(1,Math.round((u1-u0)/.9))),{cor:[1.5,1.1,.55],nu:Math.max(1,Math.round((u1-u0)/1.5))});com(MAD2,L,()=>regua(R,'r_madeira',u0,u1,5.1,5.2,-.06,.06,{ch:.02}));const c=R.P((u0+u1)/2,4.7,0),lado=Math.abs(R.U[0])<.5;col(0,lado?.12:u1-u0,0,1.05,0,lado?u1-u0:.12,0,c)};
 for(const z of VC){const h=z<12?(12-.45-7.85)/2:LG/2;guarda(new Ref([s*7,0,z],90),-h,h)}guarda(new Ref([s*10.2,0,12.2],90),-3,3);guarda(new Ref([s*11.1,0,15.2],0),-.9,.9)}
// passadiço sobre a entrada
{com(MAD2,L,()=>{chapa(F,'r_madeira',[-6.6,4.2,9.2],[6.6,4.2,9.2],[6.6,4.2,7.4],[-6.6,4.2,7.4],{nu:9,n:[0,1,0]});chapa(F,'r_madeira',[-6.6,3.85,7.4],[6.6,3.85,7.4],[6.6,3.85,9.2],[-6.6,3.85,9.2],{nu:9,n:[0,-1,0]})});com(CLARA,L,()=>perfil(Fz0(9.2),'r_granito',[[0,3.85],[.05,3.9],[.05,4.02],[.12,4.1],[.12,4.2],[0,4.2]],-6.6,6.6,{cl:0,cr:0}));com(OURO,liso,()=>regua(Fz0(9.2),'r_metal',-6.6,6.6,3.94,3.98,.05,.065,{om:'blr',seg:5}));S.quad(F,[-6.6,4.2,9.2],[6.6,4.2,9.2],[6.6,4.2,7.4],[-6.6,4.2,7.4]);S.quad(F,[-6.6,3.85,7.4],[6.6,3.85,7.4],[6.6,3.85,9.2],[-6.6,3.85,9.2]);S.quad(F,[-6.6,3.85,9.2],[6.6,3.85,9.2],[6.6,4.2,9.2],[-6.6,4.2,9.2]);col(-6.6,6.6,3.85,4.2,7.4,9.2);
 for(const[a,b]of[[-6.6,-2.2],[-2.2,2.2],[2.2,6.6]]){const m=(a+b)/2;placa(new Ref([m,0,9.14],0),'r_grade',a-m,b-m,4.24,5.12,0,GRA.ornada(5),{cor:[1.5,1.1,.55],nu:3})}com(MAD2,L,()=>regua(Fz0(9.14),'r_madeira',-6.6,6.6,5.1,5.2,-.06,.06,{ch:.02}));col(-6.6,6.6,4.2,5.25,9.08,9.2);
 // cachorros de pedra que seguram o passadiço
 com(CLARA,L,()=>{for(const x of[-5.6,-3.1,3.1,5.6])hexa(F,'r_granito',[x-.14,x+.14].map(u=>[[3.1,7.4],[3.85,7.4]].map(([v],j)=>[7.35,j?8.9:7.6].map(w=>[u,v,w]))),{ch:.02,om:'t'})})}
// paredes de topo: entrada (acima do passadiço) e a do altar
const meia=(n=14)=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*(1-i/n);return[Math.cos(t)*6.6,AB+Math.sin(t)*AF]});
const luneta=(R,cor,furo)=>{com(cor,L,()=>{const p=meia();for(let i=0;i<p.length-1;i++)chapa(R,'r_reboco',[p[i][0],AB,0],[p[i+1][0],AB,0],[...p[i+1],0],[...p[i],0],{n:[0,0,1],nv:3})});const p=meia();for(let i=0;i<p.length-1;i++){const m=Math.abs(p[i][0]+p[i+1][0])/2;if(furo&&m<1.35){S.quad(R,[p[i][0],AB,0],[p[i+1][0],AB,0],[p[i+1][0],9.0,0],[p[i][0],9.0,0]);S.quad(R,[p[i][0],11.5,0],[p[i+1][0],11.5,0],[...p[i+1],0],[...p[i],0])}else S.quad(R,[p[i][0],AB,0],[p[i+1][0],AB,0],[...p[i+1],0],[...p[i],0])}};
com(PEDRA,L,()=>parede(Fz0(7.4),'r_silhar',-6.6,6.6,4.2,AB));luneta(Fz0(7.4),AZUL,0);col(-7,7,4.2,13,6.4,7.4);for(const x of[-4.6,4.6])placa(Fz0(7.4),'i_tecido',x-.95,x+.95,4.9,8,.05,TEC.est,{nv:3});
const arcoAlt={u0:-5,u1:5,v0:0,v1:5.6,arco:2.4,prof:.8,aberto:1,semPiso:1,mat:'r_granito',cor:CLARA,nArc:20};
com(PEDRA,L,()=>{parede(Fz1(37),'r_silhar',-6.6,6.6,0,AB,[arcoAlt]);for(const s of[-1,1])for(const[a,b]of[[0,3.85],[4.2,7.5]])parede(Fz1(37),'r_reboco',s<0?-12:6.6,s<0?-6.6:12,a,b);for(const s of[-1,1])parede(Fz0(7.4),'r_reboco',s<0?-12:6.6,s<0?-6.6:12,4.2,7.5)});
luneta(Fz1(37),AZUL,1);col(-13,-5,0,13,37,37.8);col(5,13,0,13,37,37.8);col(-5,5,8,13,37,37.8);colArco(F,arcoAlt,8.05,37,37.8,12);for(const s of[-1,1])col(s<0?-13:7,s<0?-7:13,4.2,13,6.4,7.4);
// anel de pedra e dourado do arco grande, rosácea acima
{const Q=Fz1(37),n=16;for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),g=(t,e)=>[Math.cos(t)*(5+e),5.6+Math.sin(t)*(2.4+e)];com(i%2?CLARA:hex('d8b98a'),L,()=>hexa(Q,'r_granito',[0,1].map(x=>[0,1].map(y=>[0,1].map(z=>[...g(x?t1:t0,y?.5:0),z?.12:0]))),{om:'b'}))}
 for(const s of[-1,1])com(CLARA,L,()=>{for(let k=0;k<4;k++)caixa(Q,'r_granito',s<0?-5.5:5,s<0?-5:5.5,k*1.4,(k+1)*1.4,0,.12,{om:'btd'})});
 const cy=10.25,R=1.25,vs=[{p:Q.P(0,cy,.06),n:Q.N(0,0,1),t:[.75,.52]}],fs=[];for(let i=0;i<=20;i++){const a=i/20*6.2832;vs.push({p:Q.P(Math.sin(a)*R,cy+Math.cos(a)*R,.06),n:Q.N(0,0,1),t:[.75+Math.sin(a)*.235,.52-Math.cos(a)*.33]});if(i)fs.push(0,i,i+1)}com(B1,liso,()=>bruto('i_vitral',vs,fs));com(OURO,L,()=>{const p=Array.from({length:21},(_,i)=>[Math.sin(i/20*6.2832)*(R+.06),cy+Math.cos(i/20*6.2832)*(R+.06),.08]);tubo(Q,'r_metal',p,.11,6)});luz([0,10.2,36],[1,.9,.7],1.2,10)}
// abóbada azul com estrelas, nervuras de pedra
{const Q=new Ref([0,0,0],90),p=meia(14).map(([x,y])=>[x,y]);com(AZUL,{sujo:0,var:.07},()=>perfil(Q,'r_reboco',p,-37,-7.4,{cl:0,cr:0,suave:1,seg:1.25}));for(let i=0;i<p.length-1;i++)S.quad(Q,[-37,p[i][1],p[i][0]],[-7.4,p[i][1],p[i][0]],[-7.4,p[i+1][1],p[i+1][0]],[-37,p[i+1][1],p[i+1][0]]);
 for(let i=0;i<p.length-1;i++){const[A,B]=[p[i],p[i+1]],k=1.12;colConvexo(Q,[-37.5,-7].flatMap(u=>[[u,A[1],A[0]],[u,B[1],B[0]],[u,(A[1]-AB)*k+AB+.3,A[0]*k],[u,(B[1]-AB)*k+AB+.3,B[0]*k]]))}
 for(const z of[7.4,12,17,22,27,32,37]){const n=14,za=Math.max(7.4,z-.24),zb=Math.min(37,z+.24);for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),g=(t,e)=>[Math.cos(t)*(6.6-e),AB+Math.sin(t)*(AF-e)];com(CLARA,L,()=>hexa(F,'r_granito',[0,1].map(x=>[0,1].map(y=>[0,1].map(q=>[...g(x?t1:t0,y?-.02:.3),q?zb:za]))),{om:'lrt'}))}}
 const e=rnd(9);com(hex('ffd98a'),liso,()=>{for(let k=0;k<230;k++){const t=e.e(.12,.88)*Math.PI,z=e.e(7.8,36.6),c=[Math.cos(t)*6.52,AB+Math.sin(t)*(AF-.06),z],nn=nrm([-Math.cos(t)/6.6,-Math.sin(t)/AF,0]),tx=[nn[1],-nn[0],0],s=e.e(.05,.13);if([12,17,22,27,32].some(q=>Math.abs(q-z)<.35))continue;const m=(a,b)=>[c[0]+tx[0]*a+nn[0]*.01,c[1]+tx[1]*a+nn[1]*.01,c[2]+b],P=[[0,0]];for(let i=0;i<8;i++){const a=i*Math.PI/4,R=i%2?s*.28:s;P.push([Math.sin(a)*R,Math.cos(a)*R])}const vs=P.map(q=>({p:m(...q),n:nn,t:[.5,.5]})),fs=[];for(let i=1;i<9;i++)fs.push(0,i,i%8+1);bruto('i_brilho',vs,fs)}})}
// ================= abside =================
fixarNo('abside');
{const C=37.8,R=5,ap=R*Math.cos(Math.PI/10),hl=R*Math.sin(Math.PI/10);
 com(CLARA,liso,()=>{chapa(F,'r_granito',[-5,.001,37.8],[5,.001,37.8],[5,.001,37],[-5,.001,37],{nu:8});});S.quad(F,[-5,0,37.8],[5,0,37.8],[5,0,37],[-5,0,37]);
 const vs=[{p:[0,0,C],n:[0,1,0],t:[0,0]}],fs=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i*Math.PI/5;vs.push({p:[Math.sin(a)*R,0,C+Math.cos(a)*R],n:[0,1,0],t:[Math.sin(a)*2.5,Math.cos(a)*2.5]});if(i){fs.push(0,i,i+1);S.quad(F,[0,0,C],vs[i].p,vs[i+1].p,[0,0,C])}}com(hex('8a2a24'),L,()=>bruto('r_granito',vs,fs));
 for(let k=0;k<5;k++){const f=-72+36*k,a=f*Math.PI/180,Q=new Ref([Math.sin(a)*ap,0,C+Math.cos(a)*ap],f+180),j={u0:-.85,u1:.85,v0:2.1,v1:4.3,arco:.85,prof:.35,mat:'r_granito',cor:CLARA,nArc:10,aberto:1};com(PEDRA,L,()=>parede(Q,'r_silhar',-hl,hl,0,5.6,[j]));janela(Q,j,'chama',1.5);com(MAD,L,()=>{regua(Q,'r_madeira',-hl+.1,hl-.1,0,1.5,0,.08,{om:'bd',seg:1.4})});com(OURO,liso,()=>regua(Q,'r_metal',-hl+.1,hl-.1,1.5,1.55,0,.12,{om:'b',seg:3}));
  const c=Q.P(0,4,-.5);colConvexo(Q,[-hl-.4,hl+.4].flatMap(u=>[0,9].flatMap(v=>[0,-1].map(w=>[u,v,w]))))}
 const n=7,pr=[];for(let i=n;i>=0;i--){const t=i/n*Math.PI/2;pr.push([Math.max(.001,Math.cos(t)*R),5.6+Math.sin(t)*2.4])}
 com(hex('c9962f'),L,()=>torno(F,'r_reboco',0,C,pr,10,{a0:-Math.PI/2,a1:Math.PI/2}));for(let i=0;i<n;i++)for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI/5,b=a+Math.PI/5,q=(p,t)=>[Math.sin(t)*p[0],p[1],C+Math.cos(t)*p[0]];S.quad(F,q(pr[i+1],b),q(pr[i+1],a),q(pr[i],a),q(pr[i],b))}
 col(-5,5,7.6,9,37.8,43.5);for(let i=0;i<n;i++){const A=pr[i],B=pr[i+1];if(B[1]>7.7)continue}
 for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI/5,b=a+Math.PI/5;for(let i=2;i<n;i++){const A=pr[i],B=pr[i+1],q=(p,t,e)=>[Math.sin(t)*p[0]*e,5.6+(p[1]-5.6)*e+(e>1?.3:0),C+Math.cos(t)*p[0]*e];colConvexo(F,[A,B].flatMap(p=>[a,b].flatMap(t=>[1,1.15].map(e=>q(p,t,e)))))}}
 com(CLARA,L,()=>{for(let k=0;k<6;k++){const a=(-90+36*k)*Math.PI/180;tubo(F,'r_granito',Array.from({length:8},(_,i)=>{const t=i/7*Math.PI/2;return[Math.sin(a)*Math.cos(t)*4.94,5.6+Math.sin(t)*2.36,C+Math.cos(a)*Math.cos(t)*4.94]}),.1,6);if(k&&k<5)tubo(F,'r_granito',[[Math.sin(a)*4.93,0,C+Math.cos(a)*4.93],[Math.sin(a)*4.93,2.8,C+Math.cos(a)*4.93],[Math.sin(a)*4.93,5.6,C+Math.cos(a)*4.93]],.13,6)}});
 // estrado de três degraus e o pedestal do livro
 const D=39.2;[[3.1,.0,.16],[2.75,.16,.32],[2.4,.32,.48]].forEach(([q,a,b],i)=>{com(i%2?hex('8a2a24'):CLARA,L,()=>torno(F,'r_granito',0,D,[[q,a],[q,b-.03],[q-.03,b],[.001,b]],20,{duro:1}));com(OURO,liso,()=>torno(F,'r_metal',0,D,[[q+.005,b-.07],[q+.012,b-.05],[q+.005,b-.035]],20));colTorno(F,0,D,[[q,a],[q,b]],16);const m=10;for(let k=0;k<m;k++){const t0=k/m*6.2832,t1=(k+1)/m*6.2832,p=(t,y,R=q-.05)=>[Math.sin(t)*R,y,D+Math.cos(t)*R];S.quad(F,p(t0,a),p(t1,a),p(t1,b-.02),p(t0,b-.02));S.quad(F,[0,b-.02,D],p(t0,b-.02),p(t1,b-.02),[0,b-.02,D])}});
 com(CLARA,L,()=>torno(F,'r_granito',0,D,[[.62,.48],[.62,.58],[.5,.66],[.3,.8],[.24,1.0],[.3,1.2],[.46,1.32],[.46,1.4],[.001,1.4]],12));com(OURO,liso,()=>{torno(F,'r_metal',0,D,[[.25,.97],[.29,1.0],[.25,1.03]],12);torno(F,'r_metal',0,D,[[.47,1.31],[.5,1.36],[.47,1.41]],12)});colTorno(F,0,D,[[.5,.48],[.5,1.4]],10);S.caixa(F,-.4,.4,.48,1.4,D-.4,D+.4);
 // candelabros altos dos dois lados
 for(const s of[-1,1]){const x=s*3.5,z=38.6;com(OURO,liso,()=>{torno(F,'r_metal',x,z,[[.26,0],[.24,.06],[.05,.12],[.035,.7],[.06,.8],[.035,.9],[.035,1.7],[.2,1.8],[.2,1.84],[.001,1.84]],10);for(const d of[-1,1])tubo(F,'r_metal',[[x,1.5,z],[x+d*.25,1.45,z],[x+d*.34,1.62,z]],.02,5)});for(const[d,y]of[[0,1.84],[-.34,1.62],[.34,1.62]]){com(hex('f2e6c8'),liso,()=>torno(F,'r_granito',x+d,z,[[.045,y],[.045,y+.22],[.001,y+.22]],6));brilho(F,x+d,y+.32,z,.09)}luz([x,2.3,z],[1,.62,.3],1.6,9);colTorno(F,x,z,[[.2,0],[.2,2.1]],8)}}
// passadeira vermelha: da porta ao estrado
fixarNo('salao');{const w=1.25,n=30,a=.9,b=36.3;for(let i=0;i<n;i++){const z0=a+(b-a)*i/n,z1=a+(b-a)*(i+1)/n,v0=(z0/5)%1,v1=v0+(z1-z0)/5;com(B1,liso,()=>chapa(F,'i_tecido',[-w,.018,z1],[w,.018,z1],[w,.018,z0],[-w,.018,z0],{uv:[.001,v0,.499,v1],nu:2}))}}
// lustres e a pira suspensa
const lustre=(x,z,y,R,n,topo=12.2)=>{com(OURO,liso,()=>{const p=(q,h)=>Array.from({length:17},(_,i)=>[x+Math.sin(i/16*6.2832)*q,h,z+Math.cos(i/16*6.2832)*q]);tubo(F,'r_metal',p(R,y),.055,6);tubo(F,'r_metal',p(R*.55,y+.55),.04,6);tubo(F,'r_metal',[[x,y+.55,z],[x,topo,z]],.03,5);torno(F,'r_metal',x,z,[[.001,y+.25],[.12,y+.4],[.16,y+.55],[.05,y+.8],[.001,y+1]],10);for(let i=0;i<4;i++){const a=i*Math.PI/4;tubo(F,'r_metal',[[x-Math.sin(a)*R,y,z-Math.cos(a)*R],[x-Math.sin(a)*R*.55,y+.55,z-Math.cos(a)*R*.55],[x,y+1,z],[x+Math.sin(a)*R*.55,y+.55,z+Math.cos(a)*R*.55],[x+Math.sin(a)*R,y,z+Math.cos(a)*R]],.022,4)}
  for(let i=0;i<n;i++){const a=i/n*6.2832,q=[x+Math.sin(a)*R,z+Math.cos(a)*R];torno(F,'r_metal',...q,[[.02,y+.05],[.08,y+.1],[.09,y+.13]],7)}});for(let i=0;i<n;i++){const a=i/n*6.2832,q=[x+Math.sin(a)*R,z+Math.cos(a)*R];com(hex('f2e6c8'),liso,()=>torno(F,'r_granito',...q,[[.035,y+.12],[.035,y+.3]],6));brilho(F,q[0],y+.4,q[1],.09)}
 luz([x,y+.2,z],[1,.62,.3],5.2,17);colTorno(F,x,z,[[R+.08,y-.06],[R*.6,y+.6]],10)};
for(const z of[14.5,29.5])movel(0,12.2,z,()=>lustre(0,z,7.2,1.7,12));
const tigela=(x,y,z,k=1)=>{com(FERRO,liso,()=>torno(F,'r_metal',x,z,[[.001,y],[.2*k,y+.03],[.42*k,y+.18],[.5*k,y+.36],[.46*k,y+.36],[.36*k,y+.24],[.001,y+.2]],12));com(OURO,liso,()=>torno(F,'r_metal',x,z,[[.49*k,y+.32],[.53*k,y+.35],[.49*k,y+.38]],12));com(hex('2a1a12'),liso,()=>torno(F,'r_granito',x,z,[[.38*k,y+.25],[.2*k,y+.32],[.001,y+.34]],8))};
const pes=(x,y,z,h)=>com(FERRO,liso,()=>{for(let i=0;i<3;i++){const a=i*2.094+.5;tubo(F,'r_metal',[[x+Math.sin(a)*.42,y,z+Math.cos(a)*.42],[x+Math.sin(a)*.16,y+h*.55,z+Math.cos(a)*.16],[x+Math.sin(a)*.34,y+h+.1,z+Math.cos(a)*.34]],.03,5)}});
const PIRAS=[[5.1,.95,33.2],[0,5.35,8.15],[0,6.3,22]];
movel(5.1,0,33.2,()=>{tigela(...PIRAS[0]);pes(5.1,0,33.2,.95);colTorno(F,5.1,33.2,[[.45,0],[.5,1.3]],8)});
movel(0,4.2,8.15,()=>{com(CLARA,L,()=>torno(F,'r_granito',0,8.15,[[.42,4.2],[.42,4.3],[.28,4.4],[.24,5.2],[.36,5.3],[.36,5.36],[.001,5.36]],10));tigela(...PIRAS[1]);colTorno(F,0,8.15,[[.45,4.2],[.5,5.7]],8);});
movel(0,11.9,22,()=>{tigela(...PIRAS[2],1.25);com(FERRO,liso,()=>{for(let i=0;i<3;i++){const a=i*2.094;tubo(F,'r_metal',[[Math.sin(a)*.6,6.65,22+Math.cos(a)*.6],[0,8.2,22]],.018,4)}tubo(F,'r_metal',[[0,8.2,22],[0,11.9,22]],.03,5)});colTorno(F,0,22,[[.4,6.3],[.65,6.7]],8);});
// braseiros do vestíbulo, sempre acesos
fixarNo('vestibulo');for(const x of[-3.1,3.1])movel(x,0,5.4,()=>{tigela(x,.95,5.4,.8);pes(x,0,5.4,.95);for(let i=0;i<5;i++)brilho(F,x+Math.sin(i*2.1)*.13,1.36+(i%3)*.07,5.4+Math.cos(i*2.1)*.13,.18+(i%2)*.08,[1,.5,.16]);luz([x*.9,1.95,5.2],[1,.62,.3],3.4,11);colTorno(F,x,5.4,[[.42,0],[.42,1.35]],8)});fixarNo('salao');
// ---------- estantes ----------
for(let k=0;k<17;k++){const z=16.1+k*LARG;if(z>36.6)break;por(12,0,z,-90);if(z<20||z>24)por(-12,0,z,90)}
for(const z of[17,27,32])for(const s of[-1,1]){if(s<0&&z===17)continue;const x=s*(12-.42-LARG/2);por(x,0,z,0);por(x,0,z,180);movel(x,0,z,()=>com(MAD,L,()=>caixa(F,'r_madeira',x-LE/2,x+LE/2,0,ALT,z-.02,z+.02,{om:'fbd'})))}
for(const s of[-1,1])for(let k=0;k<3;k++)por(s*(2.95+k*LARG),0,7.4,0);
for(const s of[-1,1])VC.forEach((z,i)=>{for(const d of[-1,1]){const q=z+d*1.62;if(i===0&&d<0)continue;if(i<2&&!(i===1&&d>0))continue;por(s*12,4.2,q,s<0?90:-90)}});
for(const s of[-1,1])for(const x of[8.3,9.6,10.9])por(s*x,4.2,37,180);
// ---------- mesas de leitura, cadeiras, luminárias verdes, globos ----------
const livroAberto=(Q,k=1)=>{com(VINHO,liso,()=>caixa(Q,'r_reboco',-.24*k,.24*k,0,.02,-.17*k,.17*k,{om:'d'}));for(const s of[-1,1])com(B1,liso,()=>{const x=[0,.05,.13,.23].map(v=>v*k),y=[.03,.06,.055,.03];for(let i=0;i<3;i++){const a=[s*x[i],y[i],.16*k],b=[s*x[i+1],y[i+1],.16*k],q=[a,b].map(p=>[p[0],p[1],-.16*k]);const u0=(s>0?.5:0)+.01,f=t=>s>0?.505+t*.49:.495-t*.49;const uA=f(x[i]/(.23*k)),uB=f(x[i+1]/(.23*k));s>0?chapa(Q,'i_tomo',a,b,q[1],q[0],{uv:[uA,.01,uB,.49]}):chapa(Q,'i_tomo',b,a,q[0],q[1],{uv:[uB,.01,uA,.49]})}})};
const cadeira=(x,z,g)=>{const Q=new Ref([x,0,z],g);com(MAD2,L,()=>{for(const a of[-.2,.2])for(const b of[-.2,.2])caixa(Q,'r_madeira',a-.025,a+.025,0,b<0?1.02:.45,b-.025,b+.025,{om:'d'});caixa(Q,'r_madeira',-.2,.2,.7,.98,-.215,-.185);});com(VINHO,L,()=>caixa(Q,'r_reboco',-.23,.23,.44,.51,-.23,.23,{ch:.02}));colTorno(Q,0,0,[[.26,0],[.26,1]],6)};
const mesa=(x,z,g,l=2.2)=>{const Q=new Ref([x,0,z],g);com(MAD,L,()=>{caixa(Q,'r_madeira',-l/2,l/2,.72,.79,-.5,.5,{ch:.015});for(const s of[-1,1]){caixa(Q,'r_madeira',s*(l/2-.3)-.05,s*(l/2-.3)+.05,.06,.72,-.3,.3,{om:'td'});caixa(Q,'r_madeira',s*(l/2-.3)-.07,s*(l/2-.3)+.07,0,.08,-.42,.42,{om:'d'})}});com(hex('2c5a3c'),liso,()=>chapa(Q,'r_reboco',[-l/2+.12,.792,.38],[l/2-.12,.792,.38],[l/2-.12,.792,-.38],[-l/2+.12,.792,-.38]));
 S.caixa(Q,-l/2,l/2,.7,.79,-.5,.5);{const lado=Math.abs(Q.U[0])<.5;col(0,lado?1:l,0,.79,0,lado?l:1,0,Q.P(0,.395,0))}
 com(OURO,liso,()=>{torno(Q,'r_metal',0,0,[[.1,.79],[.09,.82],[.02,.84],[.02,1.12]],8)});com([.25,1,.45],liso,()=>{perfil(Q.sub(0,0,0),'i_brilho',[[-.1,1.12],[-.06,1.2],[.06,1.2],[.1,1.12]],-.2,.2,{seg:1})});luz(Q.P(0,1.25,0),[1,.8,.5],.8,5);
 livroAberto(Q.sub(-l*.27,.795,.12,r.e(-20,20)));livroAberto(Q.sub(l*.27,.795,-.12,180+r.e(-20,20)));let y=.795;for(let i=0;i<3;i++){const k=r.e(.8,1),h=r.e(.035,.055);com([VINHO,AZUL,hex('2c5a3c')][i].map(c=>c*k),liso,()=>caixa(Q.sub(l*.38,y,.2,r.e(-25,25)),'r_reboco',-.1,.1,0,h,-.14,.14,{om:'d',ch:.006}));y+=h}};
const canto=(x,z,l,cs)=>movel(x,0,z,()=>{mesa(x,z,90,l);for(const[dx,dz,g]of cs)cadeira(x+dx,z+dz,g)}),D4=[[-.85,-.55,90],[-.85,.55,90],[.85,-.55,-90],[.85,.55,-90]];
canto(9.3,24.5,2.8,D4);canto(9.3,34.4,2.4,[[-.85,-.2,90],[.85,.3,-90]]);canto(-9.3,29.5,2.8,D4);canto(-9.3,18.4,2.4,[[.85,.2,-90],[-.85,-.4,90]]);
const globo=(x,z,cor)=>{com(MAD,L,()=>torno(F,'r_madeira',x,z,[[.34,0],[.3,.07],[.07,.14],[.05,.5],[.09,.58],[.001,.6]],10));com(OURO,liso,()=>{for(const g of[0,60,120]){const Q=new Ref([x,1.12,z],g);tubo(Q,'r_metal',Array.from({length:19},(_,i)=>[Math.sin(i/18*6.2832)*.55,Math.cos(i/18*6.2832)*.55,Math.sin(i/18*6.2832)*(g?.1:0)]),.018,4)}tubo(F,'r_metal',[[x,.58,z],[x,1.66,z]],.015,4)});com(cor,L,()=>torno(F,'r_reboco',x,z,Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return[Math.max(.001,Math.sin(t)*.36),1.12-Math.cos(t)*.36]}),14));colTorno(F,x,z,[[.5,0],[.5,1.7]],8);S.caixa(F,x-.3,x+.3,.8,1.45,z-.3,z+.3)};
for(const[x,c]of[[-4.4,'3d79b8'],[4.4,'b85a34']])movel(x,0,11.6,()=>globo(x,11.6,hex(c)));
// escadinha de correr encostada nas estantes
for(const[x,z,s]of[[11.35,29.3,1],[-11.35,34.4,-1]])movel(x+s*.65,0,z,()=>com(MAD2,L,()=>{for(const d of[-.22,.22])tubo(F,'r_madeira',[[x-s*.55,0,z+d],[x+s*.12,2.75,z+d]],.028,5);for(let i=1;i<9;i++){const t=i/9;tubo(F,'r_madeira',[[x-s*.55+s*.67*t,2.75*t,z-.22],[x-s*.55+s*.67*t,2.75*t,z+.22]],.018,4)}}));
// páginas perdidas: onde flutuam
const PAGINAS=[[-9.3,1.55,18.4],[9.6,5.4,35.6],[0,8.95,36.3]];

// ================= sala de duelo: arena redonda com colunas, cúpula de estrelas e arquibancada =================
fixarNo('duelo');
{const x0=-34,x1=-14,z0=13,z1=33,H=7.4,mx=(x0+x1)/2,mz=(z0+z1)/2,TAU=Math.PI*2;piso(x0,x1,z0,z1,0,[hex('e6d6b4'),hex('8d6f52')],1.25);com(CLARA,liso,()=>chapa(F,'r_granito',[-14,.001,23.3],[-12,.001,23.3],[-12,.001,20.7],[-14,.001,20.7],{nu:2,nv:2}));S.quad(F,[-14,0,23.3],[-12,0,23.3],[-12,0,20.7],[-14,0,20.7]);
 const ent={u0:20.7,u1:23.3,v0:0,v1:2.2,arco:1,prof:1,aberto:1,semPiso:1,mat:'r_granito',cor:CLARA},P=hex('dcc6a0'),RC=8,N32=32;
 // forro com o olho redondo da cúpula
 {const borda=a=>{const x=Math.sin(a),z=Math.cos(a),k=10/Math.max(Math.abs(x),Math.abs(z));return[mx+x*k,mz+z*k]},ro=a=>[mx+Math.sin(a)*RC,mz+Math.cos(a)*RC];com(hex('b98d5c'),L,()=>{for(let i=0;i<N32;i++){const a=i/N32*TAU,b=(i+1)/N32*TAU,A=ro(a),B=ro(b),C=borda(b),D=borda(a);chapa(F,'r_madeira',[A[0],H,A[1]],[B[0],H,B[1]],[C[0],H,C[1]],[D[0],H,D[1]],{n:[0,-1,0],nu:1,nv:2});S.quad(F,[A[0],H,A[1]],[B[0],H,B[1]],[C[0],H,C[1]],[D[0],H,D[1]]);colConvexo(F,[A,B,C,D].flatMap(q=>[[q[0],H,q[1]],[q[0],H+1,q[1]]]))}})}
 // cúpula azul com nervuras e estrelas douradas
 {const n=8,AL=4.4,pr=[];for(let i=n;i>=0;i--){const t=i/n*Math.PI/2;pr.push([Math.max(.001,Math.cos(t)*RC),H+.55+Math.sin(t)*AL])}com(hex('3565c4'),{sujo:0,var:.05},()=>torno(F,'r_reboco',mx,mz,pr,N32));
  com(CLARA,L,()=>torno(F,'r_granito',mx,mz,[[RC+.02,H+.6],[RC-.14,H+.52],[RC-.14,H+.36],[RC-.26,H+.2],[RC-.26,H-.12],[RC+.1,H-.12],[RC+.1,H]],N32));com(OURO,liso,()=>{for(const[q,y]of[[RC-.15,H+.44],[RC-.28,H+.04]])torno(F,'r_metal',mx,mz,[[q+.01,y+.05],[q-.03,y],[q+.01,y-.05]],N32)});
  const pt=(a,t,e=0)=>[mx+Math.sin(a)*Math.cos(t)*(RC-e),H+.55+Math.sin(t)*(AL-e),mz+Math.cos(a)*Math.cos(t)*(RC-e)];
  com(OURO,liso,()=>{for(let k=0;k<8;k++){const a=(k+.5)/8*TAU;tubo(F,'r_metal',Array.from({length:9},(_,i)=>pt(a,i/8*1.42,.04)),.09,5)}torno(F,'r_metal',mx,mz,[[1.25,H+.55+AL-.06],[1.2,H+.55+AL-.2],[.95,H+.55+AL-.22],[.001,H+.55+AL-.3]],20)});
  const e=rnd(41);com(hex('ffd98a'),liso,()=>{for(let k=0;k<150;k++){const a=e()*TAU,t=e.e(.08,1.25),c=pt(a,t,.07),s=e.e(.05,.15);if(Math.abs(((a/TAU*8)%1)-.5)<.06)continue;const nn=nrm([mx-c[0],(H+.55-c[1])*(RC/AL)**2,mz-c[2]]),tx=nrm([nn[2],0,-nn[0]]),ty=[nn[1]*tx[2],nn[2]*tx[0]-nn[0]*tx[2],-nn[1]*tx[0]],P=[[0,0]];for(let i=0;i<8;i++){const b=i*Math.PI/4,R=i%2?s*.28:s;P.push([Math.sin(b)*R,Math.cos(b)*R])}const vs=P.map(q=>({p:c.map((v,i)=>v+tx[i]*q[0]+ty[i]*q[1]),n:nn,t:[.5,.5]})),fs=[];for(let i=1;i<9;i++)fs.push(0,i,i%8+1);bruto('i_brilho',vs,fs)}});
  const q=(p,a,k=1,s=0)=>[mx+Math.sin(a)*p[0]*k,p[1]+s,mz+Math.cos(a)*p[0]*k];for(let i=0;i<n;i++)for(let k=0;k<16;k++){const a=k/16*TAU,b=(k+1)/16*TAU;S.quad(F,q(pr[i+1],b),q(pr[i+1],a),q(pr[i],a),q(pr[i],b));colConvexo(F,[pr[i],pr[i+1]].flatMap(p=>[a,b].flatMap(t=>[q(p,t),q(p,t,1.12,.5)])))}}
 const js=[-31,-26.3,-21.7,-17].map(x=>({u0:-x-1,u1:-x+1,v0:2.9,v1:4.9,arco:1,prof:.4,mat:'r_granito',cor:CLARA,nArc:10,aberto:1}));
 com(P,L,()=>{parede(Fx1(x1),'r_silhar',z0,z1,0,H,[ent]);parede(Fx0(x0),'r_silhar',-z1,-z0,0,H);parede(Fz0(z0),'r_silhar',x0,x1,0,H);parede(Fz1(z1),'r_silhar',-x1,-x0,0,H,js)});js.forEach((j,i)=>janela(Fz1(z1),j,i%2?'claro':'chama',1.8));
 col(x0-1,x0,0,9,z0-1,z1+1);col(x0,-13,0,9,z0-1,z0);col(x0,-13,0,9,z1,z1+1);col(x1,-13,0,9,z0,20.7);col(x1,-13,0,9,23.3,z1);col(x1,-13,3.2,9,20.7,23.3);colArco(new Ref([-14,0,0],-90),ent,3.3,-1,0);
 // lambri, friso dourado e cornija
 for(const[Q,a,b]of[[Fx0(x0),-z1,-z0],[Fz0(z0),x0,x1],[Fz1(z1),-x1,-x0],[Fx1(x1),z0,20.5],[Fx1(x1),23.5,z1]]){com(MAD,L,()=>{regua(Q,'r_madeira',a,b,0,1.35,0,.07,{om:'bdlr'});const n=Math.round((b-a)/1.6);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;caixa(Q,'r_madeira',u-.07,u+.07,0,1.4,.07,.11,{om:'bd'})}});com(OURO,liso,()=>regua(Q,'r_metal',a,b,1.35,1.41,0,.13,{om:'b',seg:3}))}
 for(const[Q,a,b]of[[Fx0(x0),-z1,-z0],[Fz0(z0),x0,x1],[Fz1(z1),-x1,-x0],[Fx1(x1),z0,z1]]){com(CLARA,L,()=>perfil(Q,'r_granito',[[0,H-.7],[.08,H-.6],[.08,H-.45],[.3,H-.2],[.3,H],[0,H]],a,b,{cl:0,cr:0}));com(OURO,liso,()=>regua(Q,'r_metal',a,b,H-.56,H-.5,.08,.1,{om:'blr',seg:4}))}
 // oito colunas de mármore, com base e capitel dourados, seguram o anel da cúpula
 for(let k=0;k<8;k++){const a=(k+.5)/8*TAU,x=mx+Math.sin(a)*(RC+.12),z=mz+Math.cos(a)*(RC+.12);com(CLARA,L,()=>{torno(F,'r_granito',x,z,[[.62,0],[.62,.22],[.5,.3],[.52,.42],[.4,.52],[.38,.6]],14);torno(F,'r_granito',x,z,[[.38,.6],[.385,2.4],[.36,4.4],[.32,6.3]],14)});com(OURO,liso,()=>{torno(F,'r_metal',x,z,[[.4,.56],[.43,.6],[.4,.64]],14);torno(F,'r_metal',x,z,[[.32,6.24],[.37,6.3],[.34,6.36],[.4,6.6],[.54,6.84],[.54,6.9],[.4,6.9]],14)});com(CLARA,L,()=>caixa(F,'r_granito',x-.58,x+.58,6.9,H-.1,z-.58,z+.58,{ch:.03}));
  colTorno(F,x,z,[[.6,0],[.6,.4]],10);colTorno(F,x,z,[[.42,.4],[.42,H]],10);for(let i=0;i<6;i++){const t0=i/6*TAU,t1=(i+1)/6*TAU;S.quad(F,[x+Math.sin(t0)*.34,0,z+Math.cos(t0)*.34],[x+Math.sin(t1)*.34,0,z+Math.cos(t1)*.34],[x+Math.sin(t1)*.34,H,z+Math.cos(t1)*.34],[x+Math.sin(t0)*.34,H,z+Math.cos(t0)*.34])}
  // tocha virada para a arena
  const R=new Ref([x,0,z],a*180/Math.PI+180);com(OURO,liso,()=>{tubo(R,'r_metal',[[0,2.2,.36],[0,2.15,.56],[0,2.4,.62]],.028,5);torno(R.sub(0,2.4,.62),'r_metal',0,0,[[.02,0],[.12,.06],[.15,.16]],8)});for(let i=0;i<3;i++)brilho(R,Math.sin(i*2.1)*.05,2.66+(i%2)*.06,.62+Math.cos(i*2.1)*.05,.17,[1,.55,.2]);luz(R.P(0,2.8,.75),[1,.62,.3],1.5,8)}
 // arquibancada de três degraus, com almofadas vermelhas, de frente para a entrada
 {const Q=Fx0(x0),a=-28.6,b=-17.4;for(let k=0;k<3;k++){const w1=2.35-k*.72,v=.42*(k+1);com(CLARA,L,()=>caixa(Q,'r_granito',a,b,k*.42,v,.1,w1,{om:'bd',ch:.02}));com(OURO,liso,()=>regua(Q,'r_metal',a,b,v-.1,v-.06,w1,w1+.012,{om:'blr',seg:3}));com(VINHO,L,()=>{for(let i=0;i<5;i++){const u=a+.35+i*2.16;caixa(Q,'r_reboco',u,u+1.86,v,v+.09,w1-.55,w1-.06,{om:'d',ch:.03})}});const c=Q.P((a+b)/2,v/2,w1/2);col(0,w1,0,v,0,b-a,0,c);S.caixa(Q,a,b,0,v,.1,w1)}}
 // estandartes
 for(const z of[14.9,18.5,23,27.5,31.1])placa(Fx0(x0),'i_tecido',-z-1,-z+1,2,6.2,.06,TEC.est,{nv:4,nu:2});for(const x of[-32,-24,-16])placa(Fz0(z0),'i_tecido',x-1,x+1,2,6.2,.06,TEC.est,{nv:4,nu:2});for(const z of[16.2,29.8])placa(Fx1(x1),'i_tecido',z-1,z+1,2,6.2,.06,TEC.est,{nv:4,nu:2});
 for(const[Q,us]of[[Fx0(x0),[-14.9,-18.5,-23,-27.5,-31.1]],[Fz0(z0),[-32,-24,-16]],[Fx1(x1),[16.2,29.8]]])com(OURO,liso,()=>{for(const u of us)tubo(Q,'r_metal',[[u-1.15,6.24,.09],[u+1.15,6.24,.09]],.04,6)});
 // painéis de espadas e escudos na parede de z0
 for(const x of[-28,-20]){const Q=Fz0(z0);com(MAD2,L,()=>caixa(Q,'r_madeira',x-1.3,x+1.3,2.1,3.7,.02,.08,{om:'b',ch:.02}));for(let i=0;i<5;i++){const u=x-1+i*.5;if(i===2)continue;com([.9,.93,1],liso,()=>caixa(Q,'r_metal',u-.03,u+.03,2.55,3.55,.1,.115,{om:'b'}));com(OURO,liso,()=>{caixa(Q,'r_metal',u-.13,u+.13,2.5,2.55,.09,.13);caixa(Q,'r_metal',u-.02,u+.02,2.28,2.5,.095,.125)})}
  const R=.42,c=[x,2.9,.09],vs=[{p:Q.P(c[0],c[1],c[2]+.14),n:Q.N(0,0,1),t:[0,0]}],fs=[];for(let i=0;i<=16;i++){const a=i/16*6.2832;vs.push({p:Q.P(c[0]+Math.sin(a)*R,c[1]+Math.cos(a)*R,c[2]),n:Q.N(Math.sin(a)*.5,Math.cos(a)*.5,.7),t:[Math.sin(a)*.4,Math.cos(a)*.4]});if(i)fs.push(0,i,i+1)}com(x<-24?VINHO:AZUL,L,()=>bruto('r_reboco',vs,fs));com(OURO,liso,()=>{tubo(Q,'r_metal',Array.from({length:17},(_,i)=>[c[0]+Math.sin(i/16*6.2832)*R,c[1]+Math.cos(i/16*6.2832)*R,c[2]+.02]),.035,5)})}
 // braseiros dos cantos, sempre acesos
 for(const[x,z]of[[-32.4,14.6],[-15.6,14.6],[-32.4,31.4],[-15.6,31.4]])movel(x,0,z,()=>{tigela(x,.95,z);pes(x,0,z,.95);for(let i=0;i<5;i++)brilho(F,x+Math.sin(i*2.1)*.16,1.45+(i%3)*.07,z+Math.cos(i*2.1)*.16,.2+(i%2)*.08,[1,.5,.16]);luz([x,1.9,z],[1,.62,.3],3,12);colTorno(F,x,z,[[.45,0],[.5,1.4]],8)});
 // lustre dourado, preso no alto da cúpula
 movel(mx,H+.55+4.1,mz,()=>lustre(mx,mz,6.5,2.1,16,H+.55+4.1));
 // medalhão da arena, em medida de verdade: estrela de oito pontas, runas e anéis dourados
 movel(mx,0,mz,()=>{const cima=(m,vs,fs)=>{const g=[];for(let i=0;i<fs.length;i+=3){const[a,b,c]=[0,1,2].map(k=>vs[fs[i+k]].p),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);g.push(fs[i],...(y>0?[fs[i+1],fs[i+2]]:[fs[i+2],fs[i+1]]))}bruto(m,vs,g)},Y=.014,seg=48,sn=(a,q,y=Y)=>[mx+Math.sin(a)*q,y,mz+Math.cos(a)*q];
  const anel=(r0,r1,cor,mat='r_granito',m=1,y=Y)=>com(cor,mat==='r_metal'?liso:{sujo:0,var:.05},()=>{for(let k=0;k<seg;k++){const a=k/seg*TAU,b=(k+1)/seg*TAU;for(let j=0;j<m;j++){const p=r0+(r1-r0)*j/m,q=r0+(r1-r0)*(j+1)/m;cima(mat,[[a,p],[b,p],[b,q],[a,q]].map(([t,R])=>{const P=sn(t,R,y);return{p:P,n:[0,1,0],t:[P[0]/2,P[2]/2]}}),[0,1,2,0,2,3])}}});
  anel(.001,4.5,hex('274f9e'),'r_granito',4);anel(4.62,6.55,hex('f0e2c0'),'r_granito',2);anel(6.67,7.45,hex('9c2430'));for(const[a,b]of[[4.5,4.62],[6.55,6.67],[7.45,7.6]])anel(a,b,hex('f0b445'),'r_metal');
  // estrela: cada ponta com uma face clara e outra dourada
  for(let k=0;k<8;k++){const g=k%2,a=k/8*TAU,R=g?3:4.35,ri=1.35,l=a-TAU/16,d=a+TAU/16,y=Y+(g?.006:.01);for(const[t,cor]of[[l,g?'d9c08c':'fff0cc'],[d,g?'9c2430':'e2a236']])com(hex(cor),liso,()=>{const m=4;for(let i=0;i<m;i++){const f=(p,q,s)=>p.map((v,j)=>v+(q[j]-v)*s),T=sn(a,R,y),I=sn(t,ri,y),C=sn(a,0,y),A0=f(C,T,i/m),A1=f(C,T,(i+1)/m);cima('r_granito',[A0,A1,I].map(p=>({p,n:[0,1,0],t:[p[0]/2,p[2]/2]})),t===l?[0,2,1]:[0,1,2])}})}
  anel(.001,.62,hex('f0b445'),'r_metal',1,Y+.014);anel(.62,.7,hex('274f9e'),'r_granito',1,Y+.014);
  // dezesseis runas no anel claro
  const GL=[[[0,-1],[0,1],[.55,.4],[0,0]],[[-.5,-1],[0,1],[.5,-1],[-.25,0],[.25,0]],[[-.45,1],[-.45,-1],[.45,.3],[.45,-1]],[[0,-1],[0,1],[-.55,.35],[0,.7],[.55,.35]],[[-.5,.9],[.5,.9],[-.5,-.9],[.5,-.9]],[[0,1],[.55,0],[0,-1],[-.55,0],[0,1]],[[-.4,-1],[-.4,1],[.4,.4],[-.4,-.1],[.45,-1]],[[-.5,.2],[0,1],[.5,.2],[0,-.2],[0,-1]]];
  com(hex('a8651c'),liso,()=>{for(let k=0;k<16;k++){const a=(k+.5)/16*TAU,g=GL[k%8],m=([u,v])=>{const R=5.58+v*.55,t=a+u*.55/5.58;return sn(t,R,Y+.008)};for(let i=0;i<g.length-1;i++){const p=m(g[i]),q=m(g[i+1]),dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),nx=-dz/l*.055,nz=dx/l*.055;cima('r_granito',[[p[0]+nx,p[1],p[2]+nz],[q[0]+nx,q[1],q[2]+nz],[q[0]-nx,q[1],q[2]-nz],[p[0]-nx,p[1],p[2]-nz]].map(P=>({p:P,n:[0,1,0],t:[P[0]/2,P[2]/2]})),[0,1,2,0,2,3])}}})})}
// porta de ferro e madeira que sobe: nó próprio, na origem
fixarNo('porta_duelo');{const Q=new Ref([0,0,0],90);com(MAD,L,()=>{for(let i=0;i<6;i++){const u=-1.3+i*2.6/6;caixa(Q,'r_madeira',u+.006,u+2.6/6-.006,0,3.25,-.07,.07,{ch:.012})}});com(FERRO,liso,()=>{for(const v of[.35,1.5,2.65])for(const s of[-1,1])caixa(Q,'r_metal',-1.3,1.3,v,v+.16,s>0?.07:-.1,s>0?.1:-.07,{om:s>0?'b':'f'})});
 com([1,.5,.16],liso,()=>{for(const s of[-1,1]){const R=new Ref(Q.P(0,2.05,s*.075),90+(s<0?180:0));for(let i=0;i<3;i++){const u=(i-1)*.55;const vs=[{p:R.P(u,0,.012),n:R.N(0,0,1),t:[.5,.5]}],fs=[];for(let k=0;k<=12;k++){const a=k/12*6.2832,q=.15*(1+.35*Math.max(0,Math.cos(a))**3);vs.push({p:R.P(u+Math.sin(a)*q*.8,Math.cos(a)*q*1.25,.012),n:R.N(0,0,1),t:[.5,.5]});if(k)fs.push(0,k,k+1)}com([.22,.1,.05],liso,()=>bruto('i_brilho',vs,fs))}}})}
// o Livro das Chamas aberto: nó próprio; lombada na origem, páginas para +z, topo para +y
fixarNo('tomo');{const Q=new Ref([0,0,0],0),W=1.15,H=.78,m=9;for(const s of[-1,1]){const X=[],Y=[];for(let i=0;i<=m;i++){const t=i/m;X.push(s*t*W);Y.push(.045+.17*Math.sin(Math.PI*Math.min(1,t*1.05))**.8*(1-t*.55)+.02*(1-t))}
  const vs=[],fs=[];for(let i=0;i<=m;i++){const a=Math.max(0,i-1),b=Math.min(m,i+1),n=nrm([-(Y[b]-Y[a])*Math.sign(s)*1,0,Math.abs(X[b]-X[a])]);for(const j of[0,1]){const u=s>0?.503+.494*i/m:.497-.494*i/m;vs.push({p:[X[i],j?H:-H,Y[i]],n:[n[0],0,n[2]],t:[u,j?.003:.497],c:[1,1,1,1]})}if(i){const k=(i-1)*2;fs.push(k,k+2,k+3,k,k+3,k+1)}}bruto('i_tomo',vs,fs);
  // bloco das folhas (três lados) e a capa por baixo
  for(let i=0;i<m;i++)for(const j of[-1,1])com(hex('d8c496'),{sujo:0,var:.2},()=>chapa(Q,'i_livros',[X[i],j*H,-.03],[X[i+1],j*H,-.03],[X[i+1],j*H,Y[i+1]],[X[i],j*H,Y[i]],{uv:[.89,.02,.99,.1],n:[0,j,0]}));com(B1,liso,()=>chapa(Q,'i_livros',[s*W,-H,-.03],[s*W,H,-.03],[s*W,H,Y[m]],[s*W,-H,Y[m]],{uv:[.89,.02,.99,.45],n:[s,0,0],nu:2}));
  com(B1,liso,()=>{const a=s>0?0:-W-.07,b=s>0?W+.07:0;chapa(Q,'i_tomo',[b,-H-.06,-.075],[a,-H-.06,-.075],[a,H+.06,-.075],[b,H+.06,-.075],{uv:[.002,.502,.498,.998],n:[0,0,-1]});});com(hex('e8ad48'),liso,()=>{for(const j of[-1,1])caixa(Q,'r_metal',s>0?W-.12:-W-.09,s>0?W+.09:-W+.12,j>0?H-.13:-H-.08,j>0?H+.08:-H+.13,-.09,.0,{ch:.02})});com(VINHO,L,()=>caixa(Q,'r_reboco',s>0?0:-W-.07,s>0?W+.07:0,-H-.06,H+.06,-.07,-.03,{om:'b'}))}
 com(OURO,liso,()=>{for(const y of[-.55,-.18,.18,.55])caixa(Q,'r_metal',-.09,.09,y-.03,y+.03,-.12,-.02,{ch:.01})})}
fixarNo('pagina');{const vs=[],fs=[];for(let i=0;i<=6;i++)for(const j of[0,1]){const x=(i/6-.5)*.42,z=Math.sin(i/6*Math.PI*1.4)*.03;vs.push({p:[x,(j-.5)*.56,z],n:[0,0,1],t:[.505+.49*i/6,j?.005:.495],c:[1,1,1,1]});if(i&&j){const k=(i-1)*2;fs.push(k,k+2,k+3,k,k+3,k+1)}}bruto('i_tomo',vs,fs)}
fixarNo(null);
// ================= saída =================
escalar();
const lista=[...new Set([...nos.values()].map(b=>b.no))].sort();const g=escreverGLB(OUT+'interior.glb',lista.map(n=>({nome:n,malhas:[...nos.values()].filter(b=>b.no===n).map(b=>({material:b.material,pos:b.pos,nor:b.nor,uv:b.uv,cor:b.cor,idx:b.idx}))})));
const sn=S.pos.length/3,sg=escreverGLB(OUT+'sombra.glb',[{nome:'sombra',malhas:[{material:'sombra',pos:S.pos,nor:new Float32Array(sn*3),uv:new Float32Array(sn*2),idx:S.idx}]}]);
const t=n=>({cor:n+'_cor.webp',normal:n+'_nor.webp',orm:n+'_orm.webp'});
fs.writeFileSync(OUT+'materiais_interior.json',JSON.stringify({i_livros:t('livros'),i_tomo:{...t('tomo'),emissivoMapa:'tomo_emi.webp',emissivo:[1,.62,.3],emissivoForca:2.2,duplaFace:true},i_tecido:{cor:'tecido_cor.webp',normal:'tecido_nor.webp',rugosidade:.92,metal:0,duplaFace:true},i_vitral:{cor:'vitral_cor.webp',rugosidade:.35,metal:0,emissivo:[1,.94,.82],emissivoForca:2.6,emissivoMapa:'vitral_cor.webp'},i_brilho:{rugosidade:1,metal:0,emissivo:[1,.7,.36],emissivoForca:4},i_azul:{rugosidade:1,metal:0,emissivo:[1,1,1],emissivoForca:4.5},i_frasco:{rugosidade:.12,metal:0,emissivo:[1,1,1],emissivoForca:1.6,tinge:true}}));
fs.writeFileSync(OUT+'interior.json',JSON.stringify({colisores:DADOS.colisores,convexos,luzes:DADOS.luzes.map(l=>({p:l.p,forca:l.forca,raio:l.raio})),estantes:N,piras:PIRAS.map((p,i)=>[p[0]*K[0],p[1]+.36+[0,4.2,11.9][i]*(K[1]-1),p[2]*K[2]].map(v=>+v.toFixed(3))),paginas:PAGINAS.map(kP),tomo:kP([0,2.35,39.2]),portaDuelo:kP([-13,0,22]),duelo:{centro:kP([-24,0,23]),meio:9.4*K[0]},entrada:[0,.02,2],saida:2.4*K[2],area:[-35*K[0],-.6,13.5*K[0],44*K[2]].map(v=>+v.toFixed(2)),escala:K}));
const gzl=(await import('zlib')).gzipSync;const kb=f=>gzl(fs.readFileSync(OUT+f),{level:9}).length;console.log('interior',g,'gz',kb('interior.glb'),'sombra',sg.tris,'colisores',DADOS.colisores.length,'convexos',convexos.length,'estantes',N.length,'luzes',DADOS.luzes.length);const m={};for(const b of nos.values())m[b.no]=(m[b.no]||0)+b.idx.length/3;console.log(m)
