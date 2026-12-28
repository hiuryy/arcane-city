// Memória do bairro: o que o mago fez, quem viu e quem já comentou. Quem viu diz que viu; os outros só ficam sabendo no dia seguinte.
import {PESSOAS} from './falas.js';
const um=l=>l[Math.random()*l.length|0];
// {q} = quando, {Q} = quando com maiúscula, {n} = quem contou
const COMO={
 telhado:{vi:['Vi você no telhado {q}. Não dá medo?','{Q} tinha alguém andando em cima dos telhados. Era você, não era?','Eu vi, viu? Você, lá no telhado, {q}.'],soube:['{n} me contou que viu você no telhado {q}.','É verdade que você anda pelos telhados? {n} jura que sim.']},
 voo:{vi:['Vi você passar voando {q}. Fiquei com o pescoço doendo!','{Q} você passou por cima da rua. Voando! Eu vi.','Como é voar? Eu vi você {q}.'],soube:['{n} disse que você voa. Eu disse que era exagero.','Contaram que {q} passou gente voando por aqui.']},
 magia:{vi:['O que você fez {q}... foi magia, não foi? Não conto para ninguém.','Eu vi o que você fez {q}. Ainda estou pensando naquilo.'],soube:['{n} fala baixinho que você faz magia. É verdade?','Dizem por aí que {q} coisas flutuaram na rua.']},
 fogo:{vi:['Vi fogo sair da sua mão {q}. Da sua mão!','Cuidado com aquelas chamas de {q}. A rua é antiga.'],soube:['{n} jura que viu você soltar fogo pela mão.']},
 raio:{vi:['Caiu um raio {q}, com o céu limpo. E você estava bem ali...','Aquele raio de {q} foi você. Eu estava olhando.'],soube:['{n} disse que caiu um raio na rua {q}. Com este céu azul?']},
 batida:{vi:['Vi a pancada do carro {q}. Você está bem?','Aquele carro bateu feio {q}. Vá mais devagar!'],soube:['{n} me contou da batida de carro {q}. Que susto!']},
 estouro:{vi:['Meu coração ainda não voltou do estouro de {q}.'],soube:['Ouvi falar de um estouro {q}. Sabe de alguma coisa?']}};
export function criarFeitos(R){const Fe={lista:{}};const ultimo={};let agora=0;Fe.passo=dt=>{agora+=dt};
 Fe.anotar=(tipo,quem=[])=>{if(!COMO[tipo]||!quem.length)return;const o=Fe.lista[tipo],novo=!o||agora-(ultimo[tipo]??-99)>45||o.d!==R.dia;ultimo[tipo]=agora;if(novo)Fe.lista[tipo]={d:R.dia,h:+R.hora.toFixed(2),v:[...quem],c:[]};else for(const q of quem)if(!o.v.includes(q))o.v.push(q)};
 // uma frase que este morador ainda não disse, ou nada
 Fe.comentario=id=>{const l=Object.entries(Fe.lista).filter(([,o])=>!o.c.includes(id)&&(o.v.includes(id)?R.dia>o.d||R.hora-o.h>.35:R.dia>o.d&&R.dia-o.d<6));if(!l.length)return null;const[tipo,o]=um(l),viu=o.v.includes(id),q=R.quando(o.d,o.h);o.c.push(id);const n=PESSOAS[o.v.find(x=>x!==id)]?.nome||'Alguém';
  const f=um(COMO[tipo][viu?'vi':'soube']).replace('{q}',q).replace('{Q}',q[0].toUpperCase()+q.slice(1)).replace('{n}',n);return f[0].toUpperCase()+f.slice(1)};
 Fe.dados=()=>Fe.lista;Fe.restaurar=d=>{Fe.lista={};if(d&&typeof d==='object')for(const k in COMO){const o=d[k];if(o&&Number.isInteger(o.d)&&Array.isArray(o.v)&&Array.isArray(o.c))Fe.lista[k]={d:o.d,h:+o.h||8,v:o.v.filter(x=>PESSOAS[x]),c:o.c.filter(x=>PESSOAS[x])}}};Fe.zerar=()=>{Fe.lista={}};return Fe}
