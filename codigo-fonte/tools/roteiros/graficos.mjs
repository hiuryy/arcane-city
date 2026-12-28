// Entrega 17: qualidade de imagem (Nítida/Equilibrada/Desempenho/Desligada).
// Confere presets, ajustes antigos, tamanho interno, FXAA, anisotropia, sombra de contato,
// resolução dinâmica e tira fotos dos quatro presets nas mesmas vistas para comparar.
export default async({j,B,passos,foto,espera})=>{const{G,scene,engine,C,P,Re}=j;let mal=0;const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 const $=q=>document.querySelector(q),V=B.Vector3;
 // ajustes antigos abrem: sem campo novo vira Nítida; desligado antigo continua desligado
 const{lerAjustes}=await import('../../game/src/interface.js');
 const guarda=localStorage.getItem('arcane-city.ajustes');
 localStorage.setItem('arcane-city.ajustes','{}');ok('ajuste vazio vira Nítida',lerAjustes().imagem==='nitida');
 localStorage.setItem('arcane-city.ajustes',JSON.stringify({nitida:false}));ok('desligado antigo continua desligado',lerAjustes().imagem==='desligada'&&lerAjustes().nitida===false);
 localStorage.setItem('arcane-city.ajustes',JSON.stringify({imagem:'desempenho',nitida:true}));ok('preset guardado volta',lerAjustes().imagem==='desempenho');
 if(guarda)localStorage.setItem('arcane-city.ajustes',guarda);
 await j.entrar();await j.gente;passos(1);
 globalThis.devicePixelRatio=window.devicePixelRatio=2.42;G.fixa=true;G.escala=G.cfg.escala;
 const botoes=[...$('#imagens').children];ok('quatro presets em Ajustes',botoes.length===4,botoes.map(b=>b.textContent).join('/'));
 ok('começa em Nítida',G.imagemNome==='nitida'&&!!G.nitidez&&botoes[0].classList.contains('sim'));
 const tamanhos={};
 for(const k of['nitida','equilibrada','desempenho','desligada']){botoes.find(b=>b.dataset.k===k).click();for(let i=0;i<12;i++){j.render();await espera(5)}
  tamanhos[k]=[G.larg,G.alt,+G.razao.toFixed(3)];
  console.log('preset',k,'interno',G.larg+'x'+G.alt,'razão',G.razao.toFixed(3),'fxaa',G.pipeline.fxaaEnabled,'contato',!!G.nitidez?.comContato,'realce',G.nitidez?.forca??'-');
  ok('preset '+k+' guardado',JSON.parse(localStorage.getItem('arcane-city.ajustes')).imagem===k)}
 ok('Nítida desenha maior que Equilibrada',tamanhos.nitida[0]>tamanhos.equilibrada[0],JSON.stringify(tamanhos));
 ok('Equilibrada desenha maior que Desempenho',tamanhos.equilibrada[0]>tamanhos.desempenho[0]);
 botoes[0].click();for(let i=0;i<12;i++){j.render();await espera(5)}
 ok('FXAA desligado com ampliação (Média)',G.pipeline.fxaaEnabled===false);
 const tex=scene.textures.find(t=>t.anisotropicFilteringLevel>=4);
 ok('anisotropia 16 em Nítida',tex&&tex.anisotropicFilteringLevel===Math.min(16,engine.getCaps().maxAnisotropy),tex?.anisotropicFilteringLevel);
 botoes[3].click();for(let i=0;i<12;i++){j.render();await espera(5)}
 ok('Desligada tira o passo e volta o FXAA do nível',!G.nitidez&&G.pipeline.fxaaEnabled===G.cfg.fxaa);
 ok('nitidar(true) volta ao último preset',(()=>{G.nitidar(true);return G.imagemNome==='nitida'&&!!G.nitidez})());
 // resolução dinâmica: tombo de FPS encolhe a cena rápido, sem passar do mínimo
 G.fixa=false;G.ignorar=0;G.escala=G.cfg.escala;G.aplicarEscala();const e0=G.escala;
 for(let k=0;k<30;k++)G.medir(1/38);
 ok('tombo encolhe a cena em 30 quadros',G.escala<e0-.08&&G.escala>=G.cfg.minimo,`${e0}->${G.escala.toFixed(2)}`);
 for(let k=0;k<900;k++)G.medir(1/20);
 ok('nunca passa do mínimo do nível',G.escala>=G.cfg.minimo-1e-9,G.escala.toFixed(2));
 G.fixa=true;G.escala=G.cfg.escala;G.aplicarEscala();
 // fotos: mesmos lugares, quatro presets
 const ir=(x,y,z,ry,a=.12)=>{P.ir(new V(x,y,z),ry);C.giro=ry;C.altura=a;passos(1.2);C.giro=ry;C.altura=a;passos(.2)};
 const vistas=[['rua',()=>{Re.hora=10;ir(20.5,1,-9,Math.PI)}],
  ['praca_grande',()=>{Re.hora=10.1;ir(20,.2,126,0)}],
  ['noite',()=>{Re.hora=20.5;ir(20,.2,130,0)}],
  ['cafe',async()=>{Re.hora=10;P.ir({x:-7.3,y:.2,z:-41.5},-Math.PI/2);passos(.4);await j.Ca.contexto()?.f?.();await j.Ca.entrar?.();await espera(400);P.ir(new V(1500,.1,1.5),0);C.giro=0;C.altura=.14;passos(.6)}]];
 for(const[nome,prepara]of vistas){await prepara();
  for(const k of['nitida','equilibrada','desempenho','desligada']){G.imagem(k);for(let i=0;i<25;i++){j.render();await espera(5)}await foto(`${nome}_${k}`)}}
 G.imagem('nitida');Re.hora=10;
 console.log(mal?'ERROS '+mal:'TUDO CERTO')}
