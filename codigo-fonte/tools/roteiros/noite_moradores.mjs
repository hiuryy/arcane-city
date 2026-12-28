// Entrega 14: moradores em casa à noite, saudações por hora e dormir com escolha.
export default async({j,B,passos,foto,espera})=>{await j.entrar();await j.gente;passos(1);
 const{P,C,Ex,Re,Ge,O,Pr,Cs}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const V=B.Vector3,ir=(x,y,z,ry=0)=>{P.ir(new V(x,y,z),ry);C.giro=ry;passos(.6)};
 ok('14 moradores',Ge.todos.length===14,Ge.todos.length);
 // noite: todos recolhidos em casa
 Re.hora=20;passos(2);console.log('debug noite',Re.texto(),Ge.recolhidos(),Ge.todos.map(r=>r.estado).join(','));for(let i=0;i<40&&Ge.todos.some(r=>r.estado==='anda'||r.estado==='porta');i++)passos(1);console.log('debug depois',Re.texto(),Ge.recolhidos(),Ge.todos.map(r=>r.estado).join(','));
 const fora=Ge.todos.filter(r=>r.estado!=='dentro'&&r.estado!=='porta'&&r.estado!=='prosa');
 ok('moradores recolhidos',Ge.recolhidos()&&fora.length===0,fora.map(r=>r.id+':'+r.estado).join(','));
 ok('ninguem para conversar na rua',!Ge.perto());
 ir(0,.2,20,0);await foto('rua_sem_moradores');
 // saudação por hora (a fala de quem conhece o mago)
 for(const[h,esperado]of[[9,'Bom dia'],[15,'Boa tarde'],[21,'Boa noite'],[3,'Boa noite']]){
  Re.hora=h;ok('saudacao '+h+'h',O.saudar()===esperado,O.saudar())}
 // manhã: moradores voltam à rotina
 Re.hora=8;passos(2);ok('moradores acordaram',!Ge.recolhidos());
 // dormir com escolha: relógio direto
 Re.dia=2;Re.hora=22;Re.dormirAte(7);ok('dormir ate 7h vira o dia',Re.dia===3&&Re.hora===7,Re.texto());
 Re.hora=14;Re.dormirAte(16);ok('cochilo ate 16h no mesmo dia',Re.dia===3&&Re.hora===16,Re.texto());
 Re.hora=14;Re.dormirAte(20);ok('dormir ate a noite',Re.dia===3&&Re.hora===20&&Re.noite(),Re.texto());
 // descansar da praça com hora escolhida (rapido, sem veu)
 Pr.rapido=true;Re.hora=21;let fim=false;Pr.descansar(()=>{fim=true},7);passos(.5);await espera(300);
 ok('descansar ate 7h',fim&&Math.abs(Re.hora-7)<.1&&!Re.noite(),Re.texto()+' fim='+fim);
 // cama de casa: cena de escolha abre e dorme ate a noite
 Re.hora=15;Cs.entrar();await espera(1200);passos(1);
 ok('entrou em casa',!!Cs.S.dentro);
 Cs.dormir();passos(.5);await espera(300);
 const botoes=[...document.querySelectorAll('#c-op button')];
 ok('escolha de dormir aparece',botoes.length>=4,botoes.map(b=>b.textContent).join(' | '));
 botoes.find(b=>b.textContent.includes('Continuar'))?.click();await espera(300);passos(.5);
 const opcoes=[...document.querySelectorAll('#c-op button')];
 const noite=opcoes.find(b=>b.textContent.includes('20h'));
 ok('opcao noite',!!noite,opcoes.map(b=>b.textContent).join(' | '));
 noite?.click();await espera(1500);passos(1);
 ok('acordou a noite em casa',Math.abs(Re.hora-20)<.1&&Re.noite(),Re.texto());
 await foto('casa_noite');
 console.log(mal?mal+' FALHAS':'TUDO CERTO')};
