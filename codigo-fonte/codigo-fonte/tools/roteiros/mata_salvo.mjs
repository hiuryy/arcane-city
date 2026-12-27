// reabre um progresso com a floresta completa e confere o que volta. Uso: SALVO=progresso.json node tools/jogar.mjs tools/roteiros/mata_salvo.mjs ...
export default async({j,B,passos,foto,espera})=>{const V=B.Vector3,{P,Bq,B2,K,Y,W}=j,X2=3000;let mal=0;const ok=(n,v,x='')=>{if(!v)mal++;console.log(v?'ok':'FALHOU',n,x)};
 const ir=(x,z,g=0)=>{P.voar(false,true);const r=j.F.raio(new V(x+X2,60,z),new V(x+X2,-20,z),1);P.ir(new V(x+X2,(r?r.p.y:0)+.05,z),g);j.C.giro=g;j.C.altura=.25;passos(.5,()=>{})};
 ok('provas',Object.values(Bq.provas).every(Boolean));ok('baús',Bq.baus.length===5);ok('vestígios',Bq.vestigios.length===8);ok('raio',Y.aprendida??Y.sabe??true);ok('dinheiro',W.dinheiro===777,W.dinheiro);
 await j.entrar();P.ir(new V(0,1.95,-63.4),Math.PI);passos(.5,()=>{});ok('portal',Bq.contexto()?.t==='Ir para a floresta');Bq.contexto()?.f();for(let i=0;i<900&&!(!Bq.ocupado&&B2.dentro&&j.scene.isReady());i++){await espera(50);passos(.03,()=>{})}passos(1,()=>{});await foto('chegada');
 for(const b of Bq.testar.baus){const f=b.n.rotationQuaternion.toEulerAngles().y;P.ir(b.p.add(new V(Math.sin(f)*1.3,.3,Math.cos(f)*1.3)),f+Math.PI);passos(.6,()=>{});ok('baú '+b.k+' já aberto',Bq.contexto()?.t!=='Abrir o baú',Bq.contexto()?.t)}
 const m=W.dinheiro;for(const v of B2.dados.vestigios){P.voar(true,true);P.ir(new V(v[0]+X2,v[1]-.9,v[2]),0);passos(.1,()=>{})}ok('vestígio não paga de novo',W.dinheiro===m,W.dinheiro);
 ir(10,69);ok('Guardião de novo',/Guardi/.test(Bq.contexto()?.t||''),Bq.contexto()?.t);await foto('arena');ir(0,-9);await foto('clareira');
 passos(6,()=>{});ok('raio lança',Y.lancar()!==false);passos(.27,()=>{});await foto('raio');
 ir(0,-82.3,Math.PI);Bq.contexto()?.f();await espera(400);passos(1,()=>{});ok('voltou',!B2.dentro);await foto('volta');console.log(mal?`${mal} FALHAS`:'TUDO CERTO')}
