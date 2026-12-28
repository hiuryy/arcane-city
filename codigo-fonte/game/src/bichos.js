// Bichos feitos em código: cada um é um punhado de cápsulas fundidas numa pele só, com cor por parte e ossos que dobram a pele.
import * as B from './bab.js';
const mix=(a,b,t)=>a+(b-a)*t;
// transforma uma lista de cápsulas {a,b,ra,rb,c (cor), o (osso), k (fusão)} em malha: campo de distância, depois "surface nets"
export function esculpir(ps,{e=.012,k=.02,pinta=null,plano=null}={}){
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of ps)for(const[q,r]of[[p.a,p.ra],[p.b,p.rb]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]-r-e*2.5);hi[i]=Math.max(hi[i],q[i]+r+e*2.5)}
 const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/e)+1),[X,Y,Z]=N,D=new Float32Array(ps.length);
 for(const p of ps){p.d=[p.b[0]-p.a[0],p.b[1]-p.a[1],p.b[2]-p.a[2]];p.l=p.d[0]**2+p.d[1]**2+p.d[2]**2||1e-9}
 const campo=(x,y,z,guarda)=>{let r=1e9;for(let i=0;i<ps.length;i++){const p=ps[i],ax=x-p.a[0],ay=y-p.a[1],az=z-p.a[2],t=Math.max(0,Math.min(1,(ax*p.d[0]+ay*p.d[1]+az*p.d[2])/p.l));let dx=ax-p.d[0]*t,dy=ay-p.d[1]*t,dz=az-p.d[2]*t;if(p.s){dx/=p.s[0];dy/=p.s[1];dz/=p.s[2]}const d=(Math.sqrt(dx*dx+dy*dy+dz*dz)-mix(p.ra,p.rb,t))*(p.s?Math.min(...p.s):1);if(guarda)D[i]=d;const q=p.k??k,h=Math.max(q-Math.abs(r-d),0)/q;r=Math.min(r,d)-h*h*q*.25}return r};
 const F=new Float32Array(X*Y*Z);for(let i=0,z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)F[i++]=campo(lo[0]+x*e,lo[1]+y*e,lo[2]+z*e);
 const at=new Int32Array(X*Y*Z).fill(-1),pos=[],nor=[],idx=[],cor=[],oss=[],pes=[];const ar=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const i=x+X*(y+Y*z),v=[0,1,2,3,4,5,6,7].map(c=>F[i+(c&1)+(c>>1&1)*X+(c>>2&1)*X*Y]);let s=0;for(const w of v)if(w<0)s++;if(!s||s===8)continue;let px=0,py=0,pz=0,n=0;for(const[a,b]of ar){if(v[a]<0===v[b]<0)continue;const t=v[a]/(v[a]-v[b]);px+=mix(a&1,b&1,t);py+=mix(a>>1&1,b>>1&1,t);pz+=mix(a>>2&1,b>>2&1,t);n++}
  px=lo[0]+(x+px/n)*e;py=lo[1]+(y+py/n)*e;pz=lo[2]+(z+pz/n)*e;const h=e*.35;let g;for(let r=0;r<2;r++){g=[campo(px+h,py,pz)-campo(px-h,py,pz),campo(px,py+h,pz)-campo(px,py-h,pz),campo(px,py,pz+h)-campo(px,py,pz-h)];const l=Math.hypot(...g)||1;g=g.map(q=>q/l);const d=Math.max(-e*.6,Math.min(e*.6,campo(px,py,pz)));px-=g[0]*d;py-=g[1]*d;pz-=g[2]*d}
  campo(px,py,pz,true);let sc=0,c=[0,0,0];const po=new Map();let m=1e9;for(const d of D)m=Math.min(m,d);for(let q=0;q<ps.length;q++){const w=Math.exp(-(D[q]-m)/(e*.35)),u=Math.exp(-(D[q]-m)/(ps[q].dobra||k*.55));sc+=w;for(let j=0;j<3;j++)c[j]+=ps[q].c[j]*w;po.set(ps[q].o||0,(po.get(ps[q].o||0)||0)+u)}c=c.map(q=>q/sc);if(pinta)c=pinta(px,py,pz,c,g)||c;
  const l=[...po].sort((a,b)=>b[1]-a[1]).slice(0,3),t=l.reduce((a,b)=>a+b[1],0);while(l.length<3)l.push([0,0]);at[i]=pos.length/3;pos.push(px,py,pz);nor.push(...g);cor.push(...c,1);oss.push(...l.map(q=>q[0]));pes.push(...l.map(q=>q[1]/t))}
 const quad=(a,b,c,d,v)=>{if(a<0||b<0||c<0||d<0)return;v?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const i=x+X*(y+Y*z),f=F[i]<0;if(f!==F[i+1]<0)quad(at[i-X-X*Y],at[i-X*Y],at[i],at[i-X],f);if(f!==F[i+X]<0)quad(at[i-1-X*Y],at[i-1],at[i],at[i-X*Y],f);if(f!==F[i+X*Y]<0)quad(at[i-1-X],at[i-X],at[i],at[i-1],f)}
 return{pos,nor,idx,cor,oss,pes}}
// junta uma bolinha (olho, nariz, bico) presa a um osso
export function bolinha(m,p,r,c,o,s=[1,1,1],n=6){const b=m.pos.length/3;for(let i=0;i<=n;i++)for(let j=0;j<n*2;j++){const a=Math.PI*i/n,g=Math.PI*j/n,x=Math.sin(a)*Math.cos(g),y=Math.cos(a),z=Math.sin(a)*Math.sin(g);m.pos.push(p[0]+x*r*s[0],p[1]+y*r*s[1],p[2]+z*r*s[2]);const l=Math.hypot(x/s[0],y/s[1],z/s[2]);m.nor.push(x/s[0]/l,y/s[1]/l,z/s[2]/l);m.cor.push(...c,1);m.oss.push(o,0,0);m.pes.push(1,0,0)}
 for(let i=0;i<n;i++)for(let j=0;j<n*2;j++){const u=b+i*n*2+j,v=b+i*n*2+(j+1)%(n*2);m.idx.push(u,v,u+n*2,v,v+n*2,u+n*2)}}
export function malha(scene,nome,m,mt,movel){const d=new B.VertexData();d.positions=m.pos;d.normals=m.nor;d.indices=m.idx;d.colors=m.cor;d.uvs=new Float32Array(m.pos.length/3*2);const o=new B.Mesh(nome,scene);d.applyToMesh(o,movel);o.material=mt;o.hasVertexAlpha=false;o.isPickable=false;o.receiveShadows=true;return o}
// esqueleto simples: cada osso tem pai, eixo e giro (x: cabeceia, y: vira, z: tomba); a pele é dobrada aqui mesmo, no processador
export function articular(o,m,ossos){const n=ossos.length,R=ossos.map(()=>new Float32Array(3)),W=ossos.map(()=>new Float32Array(12)),P0=Float32Array.from(m.pos),N0=Float32Array.from(m.nor),P=P0.slice(),N=N0.slice(),O=Uint8Array.from(m.oss),K=Float32Array.from(m.pes),raiz=[0,0,0];
 const posar=()=>{for(let i=0;i<n;i++){const[pai,p]=ossos[i],[rx,ry,rz]=R[i],a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
   // R = Ry * Rx * Rz
   const r=[c*e+d*b*f,-c*f+d*b*e,d*a,a*f,a*e,-b,-d*e+c*b*f,d*f+c*b*e,c*a];const w=W[i];const t=[0,1,2].map(j=>p[j]-(r[j*3]*p[0]+r[j*3+1]*p[1]+r[j*3+2]*p[2])+(pai<0?raiz[j]:0));
   if(pai<0){for(let j=0;j<3;j++){for(let q=0;q<3;q++)w[j*4+q]=r[j*3+q];w[j*4+3]=t[j]}}else{const u=W[pai];for(let j=0;j<3;j++){for(let q=0;q<3;q++)w[j*4+q]=u[j*4]*r[q]+u[j*4+1]*r[3+q]+u[j*4+2]*r[6+q];w[j*4+3]=u[j*4]*t[0]+u[j*4+1]*t[1]+u[j*4+2]*t[2]+u[j*4+3]}}}
  for(let i=0;i<P0.length;i+=3){let x=0,y=0,z=0,a=0,b=0,c=0;const px=P0[i],py=P0[i+1],pz=P0[i+2],nx=N0[i],ny=N0[i+1],nz=N0[i+2];for(let j=0;j<3;j++){const k=K[i+j];if(!k)continue;const w=W[O[i+j]];x+=k*(w[0]*px+w[1]*py+w[2]*pz+w[3]);y+=k*(w[4]*px+w[5]*py+w[6]*pz+w[7]);z+=k*(w[8]*px+w[9]*py+w[10]*pz+w[11]);a+=k*(w[0]*nx+w[1]*ny+w[2]*nz);b+=k*(w[4]*nx+w[5]*ny+w[6]*nz);c+=k*(w[8]*nx+w[9]*ny+w[10]*nz)}P[i]=x;P[i+1]=y;P[i+2]=z;N[i]=a;N[i+1]=b;N[i+2]=c}
  o.updateVerticesData('position',P);o.updateVerticesData('normal',N)};
 return{o,R,raiz,posar}}
export function pele(scene,nome='bicho',rug=.78){const m=new B.PBRMaterial(nome,scene);m.metallic=0;m.roughness=rug;m.metadata={};return m}
// ---------- gato ----------
const LAR=[.62,.27,.075],ESC=[.3,.1,.025],CRE=[.85,.7,.5];
export function criarGato(scene){const l=[],p=(a,b,ra,rb,c,o,x={})=>l.push({a,b,ra,rb,c,o,...x});
 p([0,.205,.1],[0,.196,-.02],.06,.053,LAR,1);p([0,.196,-.02],[0,.207,-.125],.053,.058,LAR,0);p([0,.18,.125],[0,.2,.14],.04,.034,CRE,1);
 p([0,.235,.13],[0,.275,.18],.042,.036,LAR,2);p([0,.3,.2],[0,.292,.225],.046,.038,LAR,3,{k:.012});for(const s of[-1,1]){p([s*.017,.279,.232],[s*.012,.278,.25],.021,.014,CRE,3,{k:.012});p([s*.026,.325,.2],[s*.037,.372,.194],.019,.0045,LAR,3,{k:.008})}p([0,.272,.24],[0,.27,.25],.012,.011,CRE,3,{k:.01});
 for(const[s,u]of[[-1,6],[1,8]]){p([s*.036,.19,.105],[s*.037,.11,.108],.03,.019,LAR,u);p([s*.037,.105,.108],[s*.037,.03,.112],.018,.0145,LAR,u+1);p([s*.037,.016,.115],[s*.037,.015,.137],.0165,.0155,CRE,u+1,{k:.01})}
 for(const[s,u]of[[-1,10],[1,13]]){p([s*.034,.2,-.12],[s*.044,.135,-.1],.046,.03,LAR,u);p([s*.044,.13,-.1],[s*.043,.08,-.15],.024,.015,LAR,u+1);p([s*.043,.076,-.152],[s*.043,.026,-.14],.0145,.0135,LAR,u+2);p([s*.043,.015,-.135],[s*.043,.014,-.108],.016,.015,CRE,u+2,{k:.01})}
 p([0,.226,-.165],[0,.245,-.235],.019,.0165,LAR,4);p([0,.245,-.235],[0,.285,-.3],.0165,.0155,LAR,5);p([0,.285,-.3],[0,.35,-.34],.0155,.0125,ESC,5+0,{});l[l.length-1].o=16;
 const m=esculpir(l,{e:.0105,k:.028,pinta:(x,y,z,c,n)=>{const claro=c[0]>.74;if(!claro){const barriga=n[1]<-.55&&y>.12&&y<.2?1:0;if(barriga)return CRE;let f=0;if(z<.13&&z>-.17&&y>.15)f=Math.sin(z*95+Math.abs(x)*26+Math.sin(y*60)*.7);else if(z<=-.17)f=Math.sin((z-y)*70);else if(y>.31&&z<.225)f=Math.sin(Math.abs(x)*230+1.2)*.9;else if(y<.15&&y>.04)f=Math.sin(y*150)*.9;const t=Math.max(0,Math.min(1,(f-.25)*2.2));return c.map((q,i)=>mix(q,ESC[i],t*.8))}return c}});
 for(const s of[-1,1]){bolinha(m,[s*.0195,.301,.2535],.0105,[.42,.62,.08],3,[1,1,.75]);bolinha(m,[s*.0205,.301,.2603],.0062,[.006,.006,.006],3,[.55,1.25,.5],4);bolinha(m,[s*.0232,.3052,.2622],.0016,[1,1,1],3,[1,1,1],3)}bolinha(m,[0,.2885,.2655],.0052,[.6,.2,.17],3,[1.25,.8,.8],4);
 const o=malha(scene,'gato',m,pele(scene,'pelo',.82),true);const J=[[-1,[0,.205,-.02]],[0,[0,.205,0]],[1,[0,.23,.125]],[2,[0,.283,.185]],[0,[0,.222,-.165]],[4,[0,.245,-.235]],[1,[-.036,.19,.105]],[6,[-.037,.108,.108]],[1,[.036,.19,.105]],[8,[.037,.108,.108]],[0,[-.036,.19,-.12]],[10,[-.044,.133,-.1]],[11,[-.043,.078,-.151]],[0,[.036,.19,-.12]],[13,[.044,.133,-.1]],[14,[.043,.078,-.151]],[5,[0,.285,-.3]]];
 const g=articular(o,m,J),R=g.R;let fase=0,sentado=0,t=0;g.tri=m.idx.length/3;
 // v: velocidade (m/s); senta: 0 a 1; olhar: giro da cabeça
 g.passo=(dt,v,senta,vira=0,cab=0,afago=0)=>{t+=dt;sentado+=((senta?1:0)-sentado)*(1-Math.exp(-7*dt));const s=sentado,corre=Math.min(1,Math.max(0,(v-1.6)/1.6)),f=Math.min(1,v/.7)*(1-s);fase+=dt*(v>.05?(4.4+v*2.6):0);const S=(q,a)=>Math.sin(fase+q)*a*f;
  // trote: pernas em diagonal; corrida: dianteiras e traseiras aos pares, com a coluna dobrando
  const a=mix(.5,.85,corre),d=q=>mix(q,q===0?0:q===Math.PI&&0,0);const fl=mix(0,.25,corre),fr=mix(Math.PI,-.25,corre),hl=mix(Math.PI,Math.PI*.95,corre),hr=mix(0,Math.PI*1.1,corre);
  const co=corre*f*Math.sin(fase)*.22;R[0][0]=s*-.72-co*.5;R[1][0]=s*-.28+co;R[1][1]=S(0,.05);R[0][2]=S(0,.03);
  for(const[u,q]of[[6,fl],[8,fr]]){R[u][0]=S(q,a)*-1+s*1.0-co;R[u+1][0]=Math.max(0,Math.sin(fase+q+1.9))*a*1.1*f}
  for(const[u,q]of[[10,hl],[13,hr]]){R[u][0]=S(q,a*.8)*-1+s*-.62;R[u+1][0]=-Math.max(0,Math.sin(fase+q+1.7))*a*.9*f+s*1.62;R[u+2][0]=Math.max(0,Math.sin(fase+q+1.7))*a*.7*f-s*.72+s*.42}
  g.raiz[1]=-s*.062+Math.abs(Math.sin(fase))*.008*f+corre*f*Math.max(0,Math.sin(fase+.8))*.045;g.raiz[2]=0;
  R[2][0]=s*.5+Math.sin(t*1.7)*.012-co*.4;R[3][0]=s*.5+cab-f*.06+afago*Math.sin(t*3.2)*.09;R[3][1]=vira*.65;R[2][1]=vira*.35;R[3][2]=afago*.22*Math.sin(t*1.3);
  const w=Math.sin(t*1.9),w2=Math.sin(t*1.9-.9);R[4][0]=s*.95+corre*.35-afago*.5;R[4][1]=w*.22*(1-corre)+s*.6;R[5][0]=s*-.12+corre*.3;R[5][1]=w2*.3*(1-corre)+s*.75;R[16][0]=s*-.75+corre*.5;R[16][1]=Math.sin(t*1.9-1.7)*.4+s*.6;g.posar()};
 return g}
// ---------- pombo: um corpo parado, um voando e uma asa; o bando é desenhado em lotes ----------
const POMBO={CI:[.19,.21,.255],CL:[.33,.355,.4],PR:[.075,.085,.11],VE:[.05,.21,.15],RX:[.24,.08,.22],BI:[.14,.12,.12],PE:[.62,.15,.12],OL:[.75,.2,.04]};export const CORVO={CI:[.018,.02,.028],CL:[.03,.034,.05],PR:[.012,.013,.018],VE:[.02,.026,.05],RX:[.022,.02,.034],BI:[.03,.028,.026],PE:[.03,.028,.026],OL:[.01,.01,.01],bico:2.3};
export function criarPombos(scene,n,{CI,CL,PR,VE,RX,BI,PE,OL,bico=1}=POMBO){const corpo=(voa)=>{const l=[],p=(a,b,ra,rb,c,x={})=>l.push({a,b,ra,rb,c,o:0,...x});p([0,.128,.045],[0,.118,-.055],.052,.044,CI);p([0,.165,.075],[0,.205,.09],.033,.024,VE);p([0,.15,.066],[0,.152,.07],.04,.04,RX,{k:.02});p([0,.228,.1],[0,.229,.104],.0235,.021,PR,{k:.012});p([0,.112,-.09],[0,.1,-.2],.028,.02,CL,{s:[1,.42,1]});
  if(!voa){for(const s of[-1,1])p([s*.036,.137,.03],[s*.022,.115,-.135],.034,.012,CL,{s:[.55,1,1],k:.008})}
  const m=esculpir(l,{e:.0125,k:.024,pinta:(x,y,z,c)=>{if(!voa&&Math.abs(x)>.03&&(z<-.045&&z>-.062||z<-.082&&z>-.1))return PR;if(z<-.172)return PR;return null}});
  bolinha(m,[0,.224,.122+.007*bico],.0075,BI,0,[.6+.25*(bico-1),.6+.35*(bico-1),1.7*bico],4);if(bico===1)bolinha(m,[0,.23,.1215],.0055,[.8,.78,.74],0,[1,.7,1],3);for(const s of[-1,1])bolinha(m,[s*.0205,.232,.108],.0048,OL,0,[.6,1,1],3);
  if(!voa)for(const s of[-1,1]){bolinha(m,[s*.02,.045,.002],.0045,PE,0,[1,10,1],4);bolinha(m,[s*.02,.006,.014],.005,PE,0,[1.9,.8,4.2],4)}return m};
 const mt=pele(scene,'pena',.7),asaM=pele(scene,'asa',.75);asaM.backFaceCulling=false;asaM.twoSidedLighting=true;
 const parado=malha(scene,'pombo',corpo(false),mt),voando=malha(scene,'pombo_voo',corpo(true),mt);
 // asa direita, raiz no ombro, ponta para +x, frente em +z
 const f=[[0,.045,-.075],[.07,.06,-.085],[.14,.052,-.1],[.2,.02,-.1],[.26,-.03,-.095],[.3,-.075,-.09]],a={pos:[],nor:[],idx:[],cor:[]};f.forEach(([x,z0,z1],i)=>{for(let j=0;j<4;j++){const t=j/3;a.pos.push(x,.012*Math.sin(Math.PI*t)-x*.03,mix(z0,z1,t));a.nor.push(0,1,0);const c=t>.6&&x<.2?(j===3?PR:CL):x>.24?PR:CL;a.cor.push(...c,1)}if(i)for(let j=0;j<3;j++){const u=(i-1)*4+j;a.idx.push(u,u+4,u+1,u+1,u+4,u+5)}});const asa=malha(scene,'pombo_asa',a,asaM);
 const lotes=[[parado,n],[voando,n],[asa,n*2]].map(([m,q])=>{const b=new Float32Array(q*16);m.thinInstanceSetBuffer('matrix',b,16,false);m.alwaysSelectAsActiveMesh=true;m.thinInstanceCount=0;m.setEnabled(false);return{m,b,n:0}});
 const Q=new B.Quaternion(),Q2=new B.Quaternion(),M=new B.Matrix(),M2=new B.Matrix(),V=new B.Vector3(),um=new B.Vector3(1,1,1),es=new B.Vector3(-1,1,1),o=new B.Vector3(.03,.142,.03),o2=new B.Vector3(-.03,.142,.03);
 const poe=(l,m)=>{m.copyToArray(l.b,l.n++*16)};
 // l: aves {p, g (rumo), c (cabeceio), r (inclinação), v (0 no chão, 1 no ar), a (ângulo da asa)}
 return{lotes:lotes.map(l=>l.m),desenhar:(l,e=1.25)=>{for(const q of lotes)q.n=0;um.setAll(e);for(const p of l){B.Quaternion.RotationYawPitchRollToRef(p.g,p.c,p.r||0,Q);B.Matrix.ComposeToRef(um,Q,p.p,M);if(!p.v){poe(lotes[0],M);continue}poe(lotes[1],M);for(const s of[1,-1]){B.Quaternion.RotationYawPitchRollToRef(0,0,s*p.a,Q2);V.set(s,1,1);B.Matrix.ComposeToRef(V,Q2,s>0?o:o2,M2);M2.multiplyToRef(M,M2);poe(lotes[2],M2)}}for(const q of lotes){q.m.setEnabled(q.n>0);if(q.n){q.m.thinInstanceCount=q.n;q.m.thinInstanceBufferUpdated('matrix')}}}}}
