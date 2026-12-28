// Um botão só para as magias: ele usa a escolhida, e o botão ao lado abre a bandeja para trocar.
const $=q=>document.querySelector(q),NOME={tele:'Telecinese',chamas:'Chamas',raio:'Raio',passo:'Passo Curto'};
export function criarMagias({E,I,T,H,Y,Te,D,luta,ajustes,salvar}){const Mg={ativa:'tele',aberta:false};const hud=$('#hud');
 const sabe=m=>m==='tele'?!luta():m==='chamas'?H.aprendida:m==='raio'?Y.aprendido:Te.aprendido;Mg.lista=()=>['tele','chamas','raio','passo'].filter(sabe);
 const pintar=()=>{for(const m in NOME)hud.classList.toggle('m-'+m,m===Mg.ativa);const n=Mg.lista().length;hud.classList.toggle('troca',n>1);hud.classList.toggle('semmagia',!n);I.feitico(NOME[Mg.ativa])};
 Mg.abrir=v=>{Mg.aberta=!!v&&Mg.lista().length>1;hud.classList.toggle('bandeja',Mg.aberta);Mg.t=5};
 Mg.escolher=(m,guardar=true)=>{if(!sabe(m))return false;Mg.ativa=m;if(guardar&&!luta()){ajustes.magia=m;salvar()}Mg.abrir(false);pintar();return true};
 Mg.usar=()=>{if(D.atual)return false;Mg.abrir(false);if(T.preso){T.arremessar();return true}if(Mg.ativa==='chamas')return luta()?luta().chamas():H.lancar();if(Mg.ativa==='raio')return Y.lancar();if(Mg.ativa==='passo')return Mg.saltar();if(T.pegar()||T.puxar())return true;I.dica('Aponte o centro da tela para um objeto solto, a poucos passos',3);return false};
 // a alavanca diz o lado da esquiva, visto da câmera
 Mg.saltar=()=>{const s=Math.sin(Te.giro()),c=Math.cos(Te.giro());return Te.lancar(s*E.y-c*E.x,c*E.y+s*E.x)};
 // a cada quadro: fecha a bandeja esquecida e acompanha a entrada e a saída do duelo
 let chave='';Mg.passo=dt=>{if(Mg.aberta&&((Mg.t-=dt)<=0||T.preso||D.atual))Mg.abrir(false);const k=Mg.lista().join();if(k===chave)return;chave=k;const l=Mg.lista();if(!l.includes(Mg.ativa)||!luta()&&ajustes.magia!==Mg.ativa&&l.includes(ajustes.magia))Mg.ativa=l.includes(ajustes.magia)?ajustes.magia:l[0]||'tele';pintar()};
 E.botao($('#b-magia'),v=>{if(v&&Mg.usar())navigator.vibrate?.(13)});E.botao($('#b-trocar'),v=>{if(v)Mg.abrir(!Mg.aberta)});for(const m in NOME)E.botao($('#f-'+m),v=>{if(v)Mg.escolher(m)});
 pintar();return Mg}
