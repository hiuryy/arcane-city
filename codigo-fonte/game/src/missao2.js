// Segunda missão (Entrega 25): "A Noite das Lanternas Apagadas".
// Íris, da Torre do Festival, pede ajuda à noite: acender as cinco lanternas
// da Praça Grande, buscar óleo no píer do canal e voltar para o festival
// acender de uma vez. Prêmio em dinheiro e reputação.
import * as B from './bab.js';
import {reais} from './trabalhos.js';

const V=B.Vector3;
const LANTERNAS=[[8,140],[32,140],[8,164],[32,164],[20,176]];
export function criarMissao2(scene,k){
 const {P,W,I,som,Re,Cq,O,Ex,dentro}=k;
 const M2={etapa:0,acesas:[],mudou:null,malhas:[]};
 const mt=new B.PBRMaterial('missao2',scene);mt.emissiveColor=new B.Color3(1,.72,.35);
 mt.metadata={};
 const chamas=LANTERNAS.map(([x,z],i)=>{
  const m=B.CreateSphere('lanterna_missao_'+i,{diameter:.55,segments:10},scene);
  m.material=mt;m.isPickable=false;m.position.set(x,3.4,z);m.setEnabled(false);
  M2.malhas.push(m);return m});
 const objetivo=()=>M2.etapa===1?`Acenda as lanternas da Praça Grande (${M2.acesas.length} de 5)`:
  M2.etapa===2?'Busque o óleo das lanternas no píer do canal':
  M2.etapa===3?'Volte à Torre do Festival e fale com Íris':null;
 M2.contexto=()=>{if(dentro())return null;const p=P.corpo.position;
  // começar: Íris na porta da torre, à noite
  if(M2.etapa===0&&Re.noite()&&Math.hypot(p.x-52,p.z-168)<3.4)
   return{t:'Falar com Íris sobre as lanternas apagadas',f:()=>{
    O.cena({quem:'Íris do Festival',oficio:'Torre do Festival',paginas:[
     'Ainda bem que você veio! O vento apagou as cinco lanternas da praça e o festival de amanhã depende delas.',
     'Acenda as cinco, busque o óleo reserva no píer do canal e volta aqui. Eu cuido do resto.'],
     fim:()=>{M2.etapa=1;M2.acesas=[];I.dica(objetivo(),7);M2.mudou?.()}})}};
  if(M2.etapa===1)for(let i=0;i<LANTERNAS.length;i++){
   if(M2.acesas.includes(i))continue;const[x,z]=LANTERNAS[i];
   if(Math.hypot(p.x-x,p.z-z)<2.6&&p.y<4)
    return{t:'Acender a lanterna da praça',f:()=>{
     M2.acesas.push(i);chamas[i].setEnabled(true);
     som.brilho([784,1046],.04);
     I.dica(M2.acesas.length>=5?'Todas acesas! Agora o óleo reserva, no píer do canal':
      `Lanterna acesa (${M2.acesas.length} de 5)`,6);
     if(M2.acesas.length>=5)M2.etapa=2;M2.mudou?.()}}}
  if(M2.etapa===2&&Math.hypot(p.x+31.5,p.z-132)<3)
   return{t:'Pegar o óleo reserva das lanternas',f:()=>{
    M2.etapa=3;I.dica('Óleo na mochila. Volte à Torre do Festival e fale com Íris',7);
    som.brilho([659,880],.04);M2.mudou?.()}};
  if(M2.etapa===3&&Math.hypot(p.x-52,p.z-168)<3.4)
   return{t:'Entregar o óleo para Íris',f:()=>{
    O.cena({quem:'Íris do Festival',oficio:'Torre do Festival',paginas:[
     'Você conseguiu! Olha a praça… cada lanterna acesa é um desejo guardado.',
     'O festival de amanhã vai brilhar por sua causa. Toma, você merece.'],
     fim:()=>{M2.etapa=4;W.dinheiro+=180;I.saldo(W.dinheiro,180);
      Cq.registrar(12,'salvou as lanternas do festival',p,{forcado:true});
      I.dica('Missão cumprida: A Noite das Lanternas Apagadas (+'+reais(180)+')',8);
      som.brilho([523,659,784,1046],.055);M2.mudou?.()}})}};
  return null};
 M2.secao=()=>{const s=document.createElement('section');
  const h=document.createElement('h3');h.textContent='Missão: A Noite das Lanternas Apagadas';
  s.append(h);const sm=document.createElement('small');
  sm.textContent=M2.etapa===0?'À noite, fale com Íris na porta da Torre do Festival.':
   M2.etapa>=4?'Cumprida. A praça brilha por sua causa.':objetivo()+'.';
  s.append(sm);return s};
 M2.passo=()=>{chamas.forEach((m,i)=>m.setEnabled(
  (M2.etapa>=1&&M2.acesas.includes(i))||M2.etapa>=4))};
 M2.dados=()=>({etapa:M2.etapa,acesas:M2.acesas});
 M2.restaurar=d=>{if(!d)return;M2.etapa=d.etapa||0;M2.acesas=d.acesas||[]};
 M2.testar={LANTERNAS,objetivo};
 return M2}
