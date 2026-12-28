// Entrega 13: noite jogável, criaturas nos postes e luta com o combate existente.
export default async({j,B,passos,foto})=>{await j.entrar();passos(.5);
 const{P,C,Ex,Re,K,W,H}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const V=B.Vector3,ir=(x,y,z,ry=0)=>{P.ir(new V(x,y,z),ry);C.giro=ry;passos(.6)};
 ok('criaturas nos postes',Ex.criaturas.length>=11,Ex.criaturas.length);
 // relógio: dia, noite, meia-noite e manhã sem pular a noite
 Re.dia=0;Re.hora=18.9;passos(7);ok('anoiteceu sem pular',Re.noite()&&Re.hora>19&&Re.hora<19.3,Re.texto());
 ok('fator noite alto',Ex.fatorNoite()>.4,Ex.fatorNoite());
 Re.hora=23.95;passos(4);ok('meia-noite vira o dia',Re.dia===1&&Re.hora<.2,Re.texto());
 Re.hora=6.95;let amanheceu=false;const diaAntes=Re.dia;passos(4);
 ok('amanhece jogando',!Re.noite()&&Re.hora>=7,Re.texto());
 // save com hora da noite abre
 const d=Re.dados();Re.restaurar({dia:3,hora:22.5});ok('save da noite abre',Re.dia===3&&Re.hora===22.5);
 Re.restaurar({dia:0,hora:8.4});ok('save antigo do dia abre',Re.hora===8.4);
 // noite na Praça Grande: criatura acorda, luta engaja, ferir mata e paga
 Re.hora=20.5;H.aprender(true);W.dinheiro=Math.max(W.dinheiro,100);
 const poste=Ex.testar.postesPraca[0];
 ir(poste.x+6,.2,poste.z,Math.atan2(poste.x-(poste.x+6),0));passos(2);
 const e=Ex.criaturas.find(c=>c.poste.x===poste.x&&c.poste.z===poste.z);
 ok('criatura acordou',e.acordado,e.estado);
 C.vitrine={olho:new V(poste.x+10,4,poste.z+10),alvo:new V(poste.x,3,poste.z)};passos(.3);j.render();await foto('criatura_poste');C.vitrine=null;
 ok('luta engajou',K.ativo&&K.noite,K.fase);
 const antes=W.dinheiro;e.ferir(999,{forte:true});passos(.5);
 ok('criatura vencida e paga',!e.vivo()&&W.dinheiro>antes,antes+'->'+W.dinheiro);
 ok('vencidas guardadas',Ex.dados().criaturasVencidas>=1);
 // criatura dos postes antigos da missão também existe
 ok('postes antigos com criatura',Ex.criaturas.some(c=>Math.abs(c.poste.x+4)<.1&&Math.abs(c.poste.z+2)<.1));
 // noite na rua antiga: foto e peso
 ir(0,.2,20,0);passos(1);await foto('rua_noite');
 const g=j.engine._gl,c=g.__calls;
 for(const[n,o,a]of[['praca_noite',[20,1.7,128],[20,3,170]],['rua_noite',[0,1.7,-14],[0,2,60]],['praca_velha_noite',[-8,1.7,70],[4,4,100]]]){
  P.ir(new V(...o),Math.atan2(a[0]-o[0],a[2]-o[2]));C.vitrine={olho:new V(...o),alvo:new V(...a)};passos(.4);
  let dr=0,tr=0;for(let i=0;i<6;i++){c.draw=c.tris=0;j.render();dr+=c.draw/6;tr+=c.tris/6e3}
  console.log('peso',n,Math.round(dr),'chamadas',Math.round(tr),'mil triangulos');await foto('peso_'+n)}
 C.vitrine=null;
 // dia volta com as cores aprovadas
 Re.hora=10;passos(1);ok('dia sem fator noite',Ex.fatorNoite()===0);
 console.log(mal?mal+' FALHAS':'TUDO CERTO')};
