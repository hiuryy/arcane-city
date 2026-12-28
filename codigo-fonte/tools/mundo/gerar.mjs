// Monta game/assets/mundo.json: onde fica cada objeto da rua (dados, não código do jogo).
const RAIZ=new URL('../../',import.meta.url).pathname;
import fs from 'fs';const G=RAIZ+'game/';const rua=JSON.parse(fs.readFileSync(G+'assets_rua/rua.json'));const ob=JSON.parse(fs.readFileSync(G+'assets_objetos/objetos.json')).pecas;
let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const f=x=>+x.toFixed(4);const V=[];const fixo=(o,x,y,z,ry=0,e=1,extra)=>V.push({o,p:[f(x),f(y),f(z)],ry:f(ry),...(e!==1?{e:f(e)}:{}),...extra});
const C=.14;rua.postes.push({p:[-18.6,0,12.2],ry:0},{p:[-18.6,0,23.8],ry:Math.PI});for(const p of rua.postes)fixo('poste',...p.p,p.ry);
rua.arvores.forEach((a,i)=>{fixo(i%2?'arvore_b':'arvore_a',a.p[0],a.p[1]-.05,a.p[2],R()*6.28,.92+R()*.16);fixo('grade_arvore',a.p[0],a.p[1]-.01,a.p[2],0)});
for(const b of rua.bancos)fixo('banco',...b.p,b.ry);
rua.mesas.forEach((m,i)=>{fixo('mesa_cafe',...m.p,m.ry);if(i<2)fixo('guarda_sol',m.p[0]+.62,m.p[1],m.p[2]+.75,R()*3)});
rua.hera.forEach((h,i)=>{const n=Math.max(1,Math.round(h.alt/2.35)),k=h.alt/n/2.45,ry=Math.atan2(h.normal[0],h.normal[2]);for(let j=0;j<n;j++)fixo((i+j)%2?'hera_b':'hera_a',h.p[0]+h.normal[0]*.02,h.p[1]+j*h.alt/n,h.p[2]+h.normal[2]*.02,ry,1,{esc:[f(h.larg/2.25*(1-.12*j)*((j%2)?-1:1)),f(k),1]})});
for(const[x,z]of[[4.35,-39],[-4.35,-15.5],[4.35,2.5],[-4.35,28.5],[4.35,34],[-4.4,54]])fixo('lixeira',x,C,z,0);
for(const[x,z]of[[4.2,-25.5],[-4.2,42]])fixo('hidrante',x,C,z,x>0?-1.57:1.57);
for(const[x,z]of[[-4.3,-29.6],[-4.3,-28.2],[-4.3,-26.8],[4.3,28.6],[4.3,30],[4.3,31.4]])fixo('frade',x,C,z,0);
fixo('bicicleta',-7.45,C,-25.2,1.5708);fixo('bicicleta',7.5,C,12.6,-1.5708);fixo('bicicleta',-4.45,C,38.6,-1.52);
for(const[x,z,ry]of[[7.62,-29,-1.57],[7.62,27.5,-1.57],[-7.62,-6,1.57],[-7.62,44,1.57],[7.62,40,-1.57],[-7.62,30.2,1.57]])fixo('floreira',x,C,z,ry);
fixo('caixa_correio',7.5,C,-8.5,-1.57);fixo('caixa_correio',-7.5,C,50.5,1.57);
for(const[x,y,z]of[[-23.2,0,12.6],[-23.3,0,23.6],[-10.2,0,25.4],[-19.7,0,10.7],[18.2,.4,-45.6],[18.3,.4,-42.6],[18.2,.4,-39],[29,.4,-46.8],[30.4,.4,-46.8]])fixo('arbusto',x,y,z,R()*6,.9+R()*.5);
for(let i=0;i<34;i++){const a=rua.arvores[i%8].p,ang=R()*6.28,d=.8+R()*3.4;let x=a[0]+Math.cos(ang)*d,z=a[2]+Math.sin(ang)*d;let y=Math.abs(x)<3.5?0:C;if(Math.abs(Math.abs(x)-3.6)<.55)continue;if(x<-8)y=0;if(i%8<6&&Math.abs(x)>7.4)continue;fixo('folhas_chao',x,y,z,R()*6.28,.8+R()*.6)}
// Rua do Poente e Praça do Relógio
for(const[x,z]of[[44.7,-14],[35.3,4],[44.7,34],[35.3,60]])fixo('lixeira',x,C,z,0);fixo('lixeira',-14.8,0,80,0);fixo('lixeira',23,0,95.6,0);fixo('hidrante',44.5,C,12,1.57);fixo('hidrante',35.5,C,-25,-1.57);
for(const[x,z,ry]of[[32.4,6.5,1.57],[47.6,-20.5,-1.57],[47.6,16,-1.57],[32.4,52,1.57],[47.6,46,-1.57],[47.6,88,-1.57],[-19.6,90,1.57]])fixo('floreira',x,C,z,ry);fixo('floreira',-9,C,68.4,0);fixo('floreira',28,C,68.4,0);
fixo('bicicleta',47.5,C,-10.5,-1.5708);fixo('bicicleta',32.5,C,31,1.5708);fixo('bicicleta',24.6,C,68.5,0);fixo('caixa_correio',32.5,C,-2.6,1.57);fixo('caixa_correio',47.5,C,58,-1.57);
for(const x of[37.4,42.5])fixo('frade',x,0,68.6,0);
for(const[x,z]of[[-15.6,95.4],[34.6,95.6],[-15.9,72.4],[30.8,94.8]])fixo('arbusto',x,0,z,R()*6,1+R()*.5);
{const N=rua.arvores.slice(8);for(let i=0;i<46;i++){const a=N[i%N.length].p,g=R()*6.28,d=.8+R()*3;const x=a[0]+Math.cos(g)*d,z=a[2]+Math.sin(g)*d;if(z<69&&(Math.abs(x-36.35)<.6||Math.abs(x-43.65)<.6||x<32.6||x>47.4))continue;fixo('folhas_chao',x,z<69&&(x<36||x>44)?C:0,z,R()*6.28,.8+R()*.6)}}
// Travessa dos Fundos e Quintal do Poço
for(const[x,z,ry]of[[17.4,7.4,1.57],[22.6,14.6,-1.57],[17.4,47.6,1.57]])fixo('floreira',x,C,z,ry);fixo('bicicleta',22.55,C,30.6,-1.5708);fixo('lixeira',17.5,C,-1,0);fixo('lixeira',22.5,C,57.4,0);fixo('banco',27.6,C,-34.7,Math.PI);fixo('banco',21.6,C,-47.2,0);
for(const[x,z]of[[22.4,8],[17.5,28.9],[22.4,46.2],[31.2,-35],[19.4,-33]])fixo('arbusto',x,C-.03,z,R()*6,.55+R()*.35);for(let i=0;i<20;i++)fixo('folhas_chao',i<8?17.8+R()*4.4:19.8+R()*10.5,C,i<8?5+R()*50:-46+R()*10.5,R()*6.28,.7+R()*.6);
// enigma do largo
const pd=[[-16.4,14.6],[-14.9,18],[-16.4,21.4]];pd.forEach(([x,z],i)=>fixo('pedestal',x,0,z,Math.PI/2,1,{pedestal:i+1}));
// objetos que a telecinese ergue; y é o chão onde apoiam
const L=[];const leve=(o,x,y,z,ry=0,extra)=>L.push({o,p:[f(x),f(y+ob[o].apoio),f(z)],ry:f(ry),...extra});
leve('caixote',5.35,C,-37.6,.15);leve('caixote',5.95,C,-37.35,-.2);leve('caixote',5.62,C+.42,-37.5,.5);leve('caixote_pequeno',5.3,C,-36.85,.9);leve('caixote_pequeno',5.95,C+.42,-37.0,.1);leve('barril',6.7,C,-37.0,.4);
for(const m of rua.mesas.slice(0,3)){leve('cadeira',m.p[0]+.05,C,m.p[2]-.78,0);leve('cadeira',m.p[0]-.05,C,m.p[2]+.8,Math.PI)}
leve('livros',rua.mesas[0].p[0],C+.795,rua.mesas[0].p[2]+.05,.7);leve('lampiao',rua.mesas[1].p[0]-.1,C+.795,rua.mesas[1].p[2],.3);leve('vaso',rua.mesas[2].p[0],C+.795,rua.mesas[2].p[2],0);
leve('placa_cavalete',-5.0,C,-40.4,.9);leve('placa_cavalete',5.2,C,-46.6,-1.2);
leve('cesto_frutas',6.9,C,-47.6,1.1);leve('cesto_frutas',6.95,C,-48.3,.4);leve('caixote_pequeno',6.9,C,-49.1,.2);
leve('vaso',7.35,C,-22.6,0);leve('vaso',-7.4,C,-1.2,1);leve('vaso',-7.4,C,.2,2);leve('vaso',7.4,C,33.6,.5);
leve('livros',7.3,C,4.6,.4);leve('livros',7.25,C,5.2,1.2);
leve('caixote',9.9,C,-19.4,.3);leve('caixote',10.6,C,-19.45,-.1);leve('caixote',10.2,C+.42,-19.4,.2);leve('barril',12.2,C,-19.4,0);leve('barril',12.9,C,-19.35,1);leve('caixote_pequeno',14.3,C,-16.6,.6);leve('lampiao',17.8,C,-16.6,0);
leve('caldeirao',-19.3,0,11.6,0);leve('caldeirao',-10.4,0,24.6,1);leve('barril',-22.9,0,20.6,0);leve('vaso',-9.4,0,10.8,.3);leve('caixote',-21.8,0,25.2,.4);
leve('caixote',-5.4,C,52.4,.5);leve('caixote',-6.0,C,52.6,.1);leve('caixote_pequeno',-5.7,C+.42,52.5,.8);leve('barril',6.6,C,56.2,0);
leve('caixote',46.9,C,-1.6,.3);leve('caixote',46.95,C+.42,-1.55,.7);leve('barril',47.2,C,-.6,0);leve('caixote_pequeno',46.8,C,.2,1);
leve('cesto_frutas',33.0,C,22.6,.4);leve('vaso',32.6,C,38,1);leve('placa_cavalete',34.6,C,10,.8);leve('placa_cavalete',45.2,C,-15,-.9);
leve('barril',24.2,C,-19.4,.2);leve('caixote',25.4,C,-19.3,.4);leve('caldeirao',-14.6,0,93.4,0);leve('caixote',33.6,0,73.4,.3);leve('caixote_pequeno',34.2,0,74,.9);leve('livros',4.4,.64,97.7,.4);leve('livros',-4.4,.64,97.6,1.4);
leve('barril',17.6,C,16.4,0);leve('barril',18.3,C,16.2,1);leve('caixote',22.4,C,24.6,.2);leve('caixote',22.35,C+.42,24.55,.6);leve('caixote_pequeno',21.9,C,25.3,.4);leve('cesto_frutas',17.6,C,42.8,.7);leve('vaso',22.6,C,40.2,.3);leve('vaso',17.5,C,1.4,1);leve('caixote',18.7,C,64.5,.3);leve('barril',29.6,C,-35,.5);leve('caixote',31.3,C,-40.2,.1);leve('caixote_pequeno',31.2,C,-39.5,.7);leve('vaso',24.1,C,-47.3,.4);
// pedras rúnicas: escadaria, beco e portão
leve('pedra_runica_1',19.2,C,-19.3,-1.57,{runa:1});leve('pedra_runica_2',-1.6,0,57.6,Math.PI,{runa:2});leve('pedra_runica_3',-5.6,0+.0,-56.9,.5,{runa:3});
const cores=[[.16,.014,.010],[.012,.05,.062],[.42,.41,.39],[.03,.032,.036]];
// centelhas arcanas do voo: a altura sai do telhado que estiver embaixo
const sm=(()=>{const b=fs.readFileSync(G+'assets_rua/sombra.glb'),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),o=28+n,[pa,,,ix]=j.accessors.map(a=>({o:o+(j.bufferViews[a.bufferView].byteOffset||0),n:a.count}));const P=new Float32Array(b.buffer.slice(b.byteOffset+pa.o,b.byteOffset+pa.o+pa.n*12)),I=(ix.componentType===5125?new Uint32Array(b.buffer.slice(b.byteOffset+ix.o,b.byteOffset+ix.o+ix.n*4)):new Uint16Array(b.buffer.slice(b.byteOffset+ix.o,b.byteOffset+ix.o+ix.n*2)));return{P,I}})();
const topo=(x,z)=>{let m=0;for(let i=0;i<sm.I.length;i+=3){const[a,b,c]=[0,1,2].map(k=>sm.I[i+k]*3),P=sm.P,d=(P[b+2]-P[c+2])*(P[a]-P[c])+(P[c]-P[b])*(P[a+2]-P[c+2]);if(Math.abs(d)<1e-9)continue;const u=((P[b+2]-P[c+2])*(x-P[c])+(P[c]-P[b])*(z-P[c+2]))/d,v=((P[c+2]-P[a+2])*(x-P[c])+(P[a]-P[c])*(z-P[c+2]))/d;if(u<0||v<0||u+v>1)continue;m=Math.max(m,u*P[a+1]+v*P[b+1]+(1-u-v)*P[c+1])}return m};
const centelhas=[[25.4,-37.4,2.4],[-13,-24],[20,-18,7.5],[-16,18,11],[20,30.5,2.4],[52.5,-15],[40,20,14],[0,63.2,33],[-24.5,84],[0,84,9],[0,108.6],[52.5,84]].map(([x,z,y])=>{const t=topo(x,z);return{p:[x,f(y||t+1.5),z],t:f(t)}});console.log('centelhas',centelhas.map(c=>c.p.join()+' teto '+c.t).join(' | '));
const M={fixos:V,leves:L,carros:rua.vagas.map((v,i)=>({p:v.p,ry:v.ry,tinta:cores[i]})),pedestais:pd.map(([x,z],i)=>({p:[x,0,z],ry:Math.PI/2,runa:i+1})),arco:{p:rua.arco.p,ry:rua.arco.ry},colisores:rua.colisores,convexos:rua.convexos,luzes:[...rua.luzes,...rua.postes.map(p=>({p:[p.p[0],f(p.p[1]+3.61),p.p[2]],cor:[1,.6,.28],forca:1.5,raio:8.5,poste:1}))],limites:{...rua.limites,area:[[-9.5,-68.5,9.5,-60],[-17,-60,17,68],[-20,-6,-17,10],[-25.2,9,-17,27.2],[17,-48,32,68],[32,-34,48,68],[32,-43,48,-34],[48,-34,57,100],[-20,59,-17,68],[-29,68,57,100],[-20,100,48,109],[-13,100,13,117]]},centelhas:centelhas.map(c=>c.p),telhados:rua.telhados,visao:JSON.parse(fs.readFileSync(G+'assets_rua/visao.json')),...(()=>{try{const o=JSON.parse(fs.readFileSync(G+'assets_rua/visao_objetos.json'));if(o.quantos===V.length)return{visaoObj:o.visaoObj,visaoMalha:o.visaoMalha}}catch{}console.log('visao_objetos.json falta ou é de outra cidade: rode tools/luz/visao_objetos.mjs e gere de novo');return{}})(),nascimento:{p:[.4,.05,-45],ry:0}};
fs.writeFileSync(G+'assets/mundo.json',JSON.stringify(M));console.log('fixos',V.length,'leves',L.length,'luzes',M.luzes.length);
