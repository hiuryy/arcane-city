// Entrega 25: lojas antigas por dentro e segunda missão.
export default async({j,B,passos,foto})=>{const{Lj,M2,P,C,Re,W,O}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();await j.gente;passos(2);
 ok('seis donos de loja no padrão original',Object.keys(Lj.donos).length===6,Object.keys(Lj.donos).join(','));
 // entrar na Livraria
 P.ir(new B.Vector3(-6.8,.2,-52.2),0);passos(.5);
 const ctx=Lj.contexto();ok('contexto entrar na livraria',ctx&&/Livraria/.test(ctx.t),ctx?.t);
 ctx?.f();passos(1);ok('dentro da livraria',Lj.dentroFlag&&Lj.dentroId==='livraria');
 P.ir(new B.Vector3(2102.6,.2,1.2),0);C.giro=0;passos(1);
 await foto('livraria_dentro');
 const ctx2=Lj.contexto();ok('ação diária da livraria',ctx2&&/prateleira/.test(ctx2.t),(ctx2?.t||'null')+' pos '+P.corpo.position.toString());
 const d0=W.dinheiro;ctx2?.f();passos(.5);
 document.querySelector('#c-op button')?.click();passos(.5);
 document.querySelector('#c-op button')?.click();passos(.5);
 ok('ação pagou',W.dinheiro>d0,W.dinheiro-d0);
 Lj.testar.sair();passos(.5);ok('saiu da loja',!Lj.dentroFlag);
 // segunda missão
 Re.hora=21;P.ir(new B.Vector3(52,.2,168),0);passos(.5);
 const mctx=M2.contexto();ok('começar missão com Íris',mctx&&/Íris/.test(mctx.t),mctx?.t);
 mctx?.f();passos(.5);
 document.querySelector('#c-op button')?.click();passos(.5);
 document.querySelector('#c-op button')?.click();passos(.5);
 ok('missão etapa 1',M2.etapa===1,M2.etapa+' aberta '+O.aberta+' botao '+document.querySelector('#c-op button')?.textContent);
 for(const[x,z]of M2.testar.LANTERNAS){P.ir(new B.Vector3(x,.2,z),0);passos(.3);
  M2.contexto()?.f();passos(.2)}
 ok('cinco lanternas acesas',M2.etapa===2&&M2.acesas.length===5);
 P.ir(new B.Vector3(-31.5,.2,132),0);passos(.3);M2.contexto()?.f();passos(.3);
 ok('óleo pego',M2.etapa===3);
 P.ir(new B.Vector3(52,.2,168),0);passos(.3);
 Re.hora=8;j.K.largar?.();const d1=W.dinheiro;const mctx2=M2.contexto();mctx2?.f();passos(.5);
 for(let i=0;i<2;i++){console.log('clique',i,'etapa',M2.etapa,'botao',document.querySelector('#c-op button')?.textContent,'texto',document.querySelector('#c-texto')?.textContent,'aberta',O.aberta);
  document.querySelector('#c-op button')?.click();passos(.5)}
 ok('missão cumprida e pagou',M2.etapa===4&&W.dinheiro===d1+180,(W.dinheiro-d1)+' etapa '+M2.etapa+' botoes '+[...document.querySelectorAll('#c-op button')].map(b=>b.textContent).join(','));
 j.guardar();const salvo=JSON.parse(localStorage.getItem('arcane-city.progresso.a')||localStorage.getItem('arcane-city.progresso.b')||'{}');
 ok('save leva lojas e missão',!!salvo.dados?.lojas2&&salvo.dados?.missao2?.etapa===4);
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
