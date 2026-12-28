// A tela do celular: tamanho do desenho, barras do Android e ritmo dos quadros.
// Refazer o tamanho do desenho recria todos os alvos de imagem (sombra, brilho, reflexo) e trava por um instante. Por isso a barra que aparece e some não mexe nele:
// o desenho fica do tamanho que estava, centrado, e só é refeito se a tela ficar mesmo diferente. Enquanto o celular atende ao gesto do sistema, o jogo desenha menos.
export function criarTela({tela,G,passo,desenhar,pausado,esconder,calar,perdeu,w=window,d=document,agora=()=>performance.now()}){
 const T={congelado:false,refeitas:0,calmaAte:0};let L=w.innerWidth,A=w.innerHeight,espera=null,ant=agora(),q=0,semContexto=false;
 const solto=()=>{tela.style.cssText=''},preso=()=>{tela.style.cssText=`inset:auto;left:50%;top:50%;width:${L}px;height:${A}px;transform:translate(-50%,-50%)`};
 const calma=T.calma=s=>{T.calmaAte=Math.max(T.calmaAte,agora()+s*1000);G.ignorar=Math.max(G.ignorar||0,s+1)};
 const refazer=()=>{espera=null;L=w.innerWidth;A=w.innerHeight;solto();G.aplicarEscala();G.ignorar=1.5;T.refeitas++};
 w.addEventListener('resize',()=>{const x=w.innerWidth,y=w.innerHeight;if(espera!=null){w.clearTimeout(espera);espera=null}if(Math.abs(x-L)<2&&Math.abs(y-A)<2){solto();return}
  preso();calma(1.5);if(/INPUT|TEXTAREA/.test(d.activeElement?.tagName||''))return;/* teclado aberto: a tela volta sozinha */espera=w.setTimeout(refazer,Math.abs(x/L-1)<.2&&Math.abs(y/A-1)<.2?4500:150)});
 // o Android cancela o toque quando ele vira gesto do sistema (barra, início, voltar)
 w.addEventListener('pointercancel',()=>calma(2.5),true);
 const soltar=()=>{if(!T.congelado)return;T.congelado=false;ant=agora();G.ignorar=1.5;if(!pausado())calar(false)};
 w.addEventListener('blur',()=>{if(d.hasFocus()||T.congelado)return;T.congelado=true;if(!pausado())calar(true)});w.addEventListener('focus',soltar);w.addEventListener('pointerdown',soltar,true);
 d.addEventListener('visibilitychange',()=>{if(d.hidden){esconder();return}if(semContexto){w.location.reload();return}ant=agora();calma(1);w.navigator.wakeLock?.request('screen').catch(()=>{})});
 tela.addEventListener('webglcontextlost',e=>{e.preventDefault();semContexto=true;if(!d.hidden)perdeu()});
 T.quadro=()=>{const n=agora();if(d.hidden||semContexto){ant=n;return false}if(T.congelado){if(!d.hasFocus()){ant=n;return false}soltar()}
  if(++q%(pausado()?4:n<T.calmaAte?2:1))return false;const dt=Math.min(.05,(n-ant)/1000);ant=n;passo(dt);desenhar();return true};return T}
