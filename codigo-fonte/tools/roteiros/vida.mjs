// Entrega 20: decorar a casa, melhorar a loja, patrocinar o festival,
// sugestões/diário, números de dano e save.
export default async({j,B,passos,foto})=>{const{Vd,W,P,C,Re}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();passos(2);
 ok('três sugestões',Vd.testar.sugestoes().length===3,Vd.testar.sugestoes().join(' | '));
 W.dinheiro=3000;
 const secao=Vd.secao(()=>{});document.body.append(secao);
 const botoes=[...secao.querySelectorAll('button')];
 ok('botões de compra na maleta',botoes.length>=8,botoes.length);
 botoes[0].click();passos(.3);
 ok('sofá comprado',!!Vd.moveis.sofa&&W.dinheiro===2550,W.dinheiro);
 const secao2=Vd.secao(()=>{});document.body.append(secao2);
 const b2=[...secao2.querySelectorAll('button')];
 b2[b2.length-2].click();passos(.3);
 ok('floricultura reformada',Vd.lojaMelhorada);
 const secao3=Vd.secao(()=>{});document.body.append(secao3);
 const b3=[...secao3.querySelectorAll('button')];
 b3[b3.length-1].click();passos(.3);
 ok('festival patrocinado',Vd.patrocinio>0);
 // número de dano aparece
 Vd.testar.numero(new B.Vector3(20,2,140),24,true);passos(.2);
 const dano=document.querySelector('#danos .dano');
 ok('número de dano no HUD',!!dano&&dano.textContent==='24',dano?.textContent);
 j.guardar();const salvo=JSON.parse(localStorage.getItem('arcane-city.progresso.a')||localStorage.getItem('arcane-city.progresso.b')||'{}');
 ok('save leva vida',!!salvo.dados?.vida?.moveis?.sofa);
 P.ir(new B.Vector3(20,.2,128),0);C.giro=0;passos(1);await foto('festival_patrocinado');
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
