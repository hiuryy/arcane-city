// Clima (Entrega 23): chuva leve e vento que vêm e vão ao longo do dia.
// Partículas com teto por nível gráfico, som de chuva, céu fechado e chão
// molhado (também em Média), moradores apertando o passo, feira cancelada
// com aviso e correnteza no canal.
import * as B from './bab.js';

const V=B.Vector3;
export function criarClima(scene,k){
 const {P,I,som,Re,Ge,Ex,G,dentro}=k;
 const Cl={chuva:false,vento:0,forcado:null,mudou:null,malhas:[]};
 let t=0,bloco=-1,avisouFeira=-1;
 // estado do tempo por bloco de 3 horas, determinístico pelo dia
 const estado=()=>{if(Cl.forcado!=null)return Cl.forcado;
  const b=Math.floor(Re.hora/3);let s=(Re.dia+1)*131+b*17+7;
  s=(s*1103515245+12345)%2147483648;const r=s/2147483648;
  return r<.28};
 const ventoDe=()=>{let s=(Re.dia+3)*57+Math.floor(Re.hora/2)*29;
  s=(s*1103515245+12345)%2147483648;return .3+(s/2147483648)*1.4};
 // gotas: um único desenho com instâncias finas, teto por nível gráfico
 const MAX=340;
 const gota=B.CreateBox('chuva',{width:.012,height:.42,depth:.012},scene);
 const mt=new B.PBRMaterial('chuva',scene);mt.metallic=0;mt.roughness=.1;
 mt.emissiveColor=new B.Color3(.55,.65,.8);mt.alpha=.55;mt.metadata={};
 gota.material=mt;gota.isPickable=false;gota.setEnabled(false);Cl.malhas.push(gota);
 const matrizes=new Float32Array(MAX*16);const gotas=[];
 for(let i=0;i<MAX;i++)gotas.push({x:(Math.random()-.5)*36,y:Math.random()*16,z:(Math.random()-.5)*36,
  v:9+Math.random()*5});
 const teto=()=>G.nivel==='alta'?MAX:G.nivel==='media'?190:G.nivel==='baixa'?90:0;
 const desenhar=()=>{const n=teto(),p=P.corpo.position;
  gota.setEnabled(Cl.chuva&&n>0&&!dentro());
  if(!gota.isEnabled())return;
  for(let i=0;i<n;i++){const g=gotas[i],o=i*16;
   matrizes[o]=1;matrizes[o+5]=1;matrizes[o+10]=1;matrizes[o+15]=1;
   matrizes[o+12]=p.x+g.x;matrizes[o+13]=g.y;matrizes[o+14]=p.z+g.z}
  gota.thinInstanceSetBuffer('matrix',matrizes.subarray(0,n*16),16,true);
  gota.thinInstanceCount=n};
 let ceuGuardado=null;
 const aplicarCeu=on=>{const c=G.clima;
  if(on&&!ceuGuardado){ceuGuardado={sol:c.forcaSol,exp:c.exposicao,ceu:c.ceu,
    nevoa:c.nevoa.clone()};c.forcaSol*=.45;c.exposicao*=.88;c.ceu*=.55;
    c.nevoa.set(.55,.62,.72);G.sol.intensity=c.forcaSol;
    if(G.pipeline)G.pipeline.imageProcessing.exposure=c.exposicao}
  else if(!on&&ceuGuardado){Object.assign(c,{forcaSol:ceuGuardado.sol,
    exposicao:ceuGuardado.exp,ceu:ceuGuardado.ceu});c.nevoa.copyFrom(ceuGuardado.nevoa);
    G.sol.intensity=c.forcaSol;
    if(G.pipeline)G.pipeline.imageProcessing.exposure=c.exposicao;ceuGuardado=null}};
 const aplicar=()=>{const on=estado();
  if(on===Cl.chuva&&bloco===Math.floor(Re.hora/3))return;
  bloco=Math.floor(Re.hora/3);
  if(on!==Cl.chuva){Cl.chuva=on;Ex.chuva=on;aplicarCeu(on);som.chuva?.(on);
   for(const r of Ge.todos||[]){r.pressaBase??=r.pressa;r.pressa=r.pressaBase*(on?1.4:1)}
   if(!dentro())I.dica(on?'Começou uma chuva leve. Os moradores apertaram o passo':
    'A chuva parou e o chão ficou molhado, brilhando',6)}
  Cl.vento=ventoDe()*(Cl.chuva?1.6:1)};
 Cl.passo=dt=>{t+=dt;aplicar();
  if(Cl.chuva&&!dentro()){for(const g of gotas){g.y-=g.v*dt;g.x+=Cl.vento*dt*2.2;
    if(g.y<0){g.y=15+Math.random()*3;g.x=(Math.random()-.5)*36;g.z=(Math.random()-.5)*36}
    if(g.x>19)g.x=-19}
   desenhar();
   // feira cancelada pela chuva, com aviso uma vez por dia
   if(Re.hora>=11.5&&Re.hora<14.5&&avisouFeira!==Re.dia&&
    Math.hypot(P.corpo.position.x-20,P.corpo.position.z-139)<40){
    avisouFeira=Re.dia;I.dica('A feira de hoje foi cancelada por causa da chuva',7)}
   // correnteza no canal
   const p=P.corpo.position;
   if(Math.abs(p.x+31.5)<5&&p.z>115&&p.y<2&&Math.random()<dt*.5)
    I.dica('O canal está com correnteza depois da chuva',4)}
  else gota.setEnabled(false);
  if(Cl.vento>1.5&&!dentro()&&Math.random()<dt*.25)som.folhas?.()};
 Cl.testar={estado,teto,desenhar};
 aplicar();return Cl}
