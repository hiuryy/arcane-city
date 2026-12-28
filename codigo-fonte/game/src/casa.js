// A casa do mago, na Rua do Arco: espelho para mudar cabelo e barba, guarda-roupa com as roupas que já são dele, cama para dormir até amanhã, chá no fogão, a estante dos troféus e a carta na escrivaninha.
import * as B from './bab.js';import {PECAS} from './roupas.js';
const V=B.Vector3,Q=B.Quaternion,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export const PORTA_CASA={p:[8,-52],n:[-1,0]};
// cada troféu aparece na prateleira quando o feito é de verdade
export const TROFEUS=[['livro','O livro das Chamas','aprenda as Chamas na biblioteca'],['duelo','As espadas cruzadas','vença um duelo na biblioteca'],['centelhas','A centelha engaiolada','junte todas as centelhas do bairro'],['guardiao','O cristal do Guardião','vença o Guardião da floresta'],['relogio','A engrenagem de ouro','complete o Grande Relógio na relojoaria'],['taca','A taça do bairro','vença os três desafios da cidade']];
export function criarCasa(scene,S,k){const{P,C,T,X,G,M,R,I,E,som,W,D,A,Re}=k,U={S,visitou:false,mudou:null,carta:null,tem:()=>({})},d=S.dados,X0=S.x,{el,bot,pintar}=A.ui,L=PORTA_CASA,porta=[L.p[0]+L.n[0]*.4,L.p[1]+L.n[1]*.4];let ocupado=false,aberta=false,t=0,serve=0,re=0,veste=null,aba='casaco';
 // ---------- peças soltas ----------
 const fogo=S.solta('fogo');fogo.position.set(...d.fogo);Q.RotationYawPitchRollToRef(-Math.PI/2,0,0,fogo.rotationQuaternion);const chaleira=S.solta('chaleira'),poe=new V(...d.chaleira);chaleira.position.copyFrom(poe);const carta=U.papel=S.solta('carta');carta.position.set(...d.carta);Q.RotationYawPitchRollToRef(.12,0,0,carta.rotationQuaternion);
 const trof=TROFEUS.map(([id],i)=>{const n=S.solta('t_'+id);n.position.set(d.trofeus.x[i],d.trofeus.y,d.trofeus.z);Q.RotationYawPitchRollToRef(Math.PI,0,0,n.rotationQuaternion);n.setEnabled(false);return n});
 const arrumar=()=>{const q=U.tem();let n=0;TROFEUS.forEach(([id],i)=>{const v=!!q[id];trof[i].setEnabled(v);n+=v});return n};U.arrumar=arrumar;
 // ---------- espelho: a cena vista do outro lado, desenhada só com o mago por perto ----------
 const e=d.espelho,esp=B.CreatePlane('espelho_casa',{width:e.l*2,height:e.y1-e.y0,sideOrientation:B.Mesh.DOUBLESIDE},scene);esp.parent=S.raiz;esp.position.set(e.x,(e.y0+e.y1)/2,e.z);esp.isPickable=false;esp.metadata={semSombra:true};const me=new B.ShaderMaterial('espelho_casa',scene,'espelho',{attributes:['position','uv'],uniforms:['worldViewProjection'],samplers:['cena']});me.backFaceCulling=false;esp.material=me;let alvo=null,razao=0,ligado=false;
 const espelhar=on=>{const r={baixa:.35,media:.5,alta:.7,ultra:.9}[G.nivel]||.5;if(on&&(!alvo||razao!==r)){alvo?.dispose();razao=r;alvo=new B.MirrorTexture('espelho_casa',{ratio:r},scene,false,B.Engine.TEXTURETYPE_HALF_FLOAT,B.Texture.BILINEAR_SAMPLINGMODE,true);alvo.mirrorPlane=new B.Plane(0,0,1,-e.z);alvo.wrapU=alvo.wrapV=0;alvo.ignoreCameraViewport=true;me.setTexture('cena',alvo)}
  ligado=on;const l=(scene.customRenderTargets||[]).filter(t=>t&&t.name!=='espelho_casa');if(on){alvo.renderList=[...S.malhas,...S.raiz.getChildMeshes().filter(m=>m!==esp&&m.isEnabled()&&!S.sombras.includes(m)&&!S.malhas.includes(m)),...(M.vivos||[])];l.push(alvo)}scene.customRenderTargets=l};
 const capturar=S.capturar;S.capturar=async()=>{espelhar(true);await capturar();espelhar(false)};const ligar=S.ligar;S.ligar=on=>{ligar(on);espelhar(on)};
 // ---------- entrar e sair ----------
 const trocar=(on,f)=>{if(ocupado)return;ocupado=true;if(T.preso)T.soltar();I.clarao();som.tocar('confirma',.3,.7);som.brilho([1568,2093],.03);setTimeout(()=>{S.ligar(on);X.dentro=on;I.interior(on);f();C.passo(.016,P,false);M.atualizar(C.cam.position,1,true);if(!on)R.atualizar(C.cam.position);ocupado=false},170)};
 U.entrar=()=>trocar(true,()=>{arrumar();P.ir(S.entrada,0);C.giro=0;C.altura=.08;const n=!U.visitou;U.visitou=true;k.aoSair();if(n){I.dica('Esta casa é sua! O espelho, o guarda-roupa e a cama ficam no quarto, depois do arco',8);U.mudou?.()}});
 const volta=()=>{const g=Math.atan2(L.n[0],L.n[1]);P.ir({x:L.p[0]+L.n[0]*1.3,y:.2,z:L.p[1]},g);C.giro=g;C.altura=.12;k.aoSair()};U.sair=()=>trocar(false,volta);
 U.sairJa=()=>{A.fechar();if(!S.dentro)return;S.ligar(false);X.dentro=false;I.interior(false);k.aoSair()};
 U.objetivo=()=>{if(!S.dentro)return false;I.objetivo('Sua casa',U.carta?'Há uma carta na escrivaninha':'Descanse, mude o visual ou siga para a rua');return true};
 // ---------- o que dá para fazer ----------
 const ate=(p,q,r)=>Math.hypot(p.x-X0-q[0],p.z-q[2])<r;
 U.arrumarVisual=()=>{if(!S.dentro||ocupado)return;P.voar(false,true);P.ir({x:X0+e.mago[0],y:.02,z:e.mago[2]},Math.PI);P.noChao=true;k.editor({abas:['cabelo','barba','sobrancelha','marcas'],titulo:'Espelho'})};
 U.dormir=()=>{if(!S.dentro||ocupado)return;if(W.ativo){I.dica('Termine o serviço antes de dormir',4);return}
  const dormir=h=>k.descansar(()=>{A.servir('sono');U.mudou?.();
   I.dica(h>=19?'Você acordou à noite. As mariposas de poste estão acordadas':h===7?'Bom dia! Um novo dia no bairro':'Você descansou até às '+h+'h',6)},h);
  if(k.O?.cena&&!k.O.aberta)k.O.cena({quem:'Sua cama',oficio:'dormir até quando?',
   paginas:['A cama está macia e a casa, quieta. Até quando você quer dormir?'],
   opcoes:[['Até amanhã cedo, às 7h',7],['Até às 10h',10],['Até o fim da tarde, às 16h',16],['Até a noite, às 20h',20]],
   fim:h=>dormir(h||7)});else dormir(7)};
 U.cha=()=>{if(serve>0||!S.dentro)return;serve=4.6;som.vapor?.()};
 U.trofeus=()=>{const q=U.tem(),n=arrumar(),f=TROFEUS.filter(([id])=>!q[id]);I.dica(f.length?`${n} de ${TROFEUS.length} troféus. Próximo: ${f[0][2]}`:'Todos os troféus são seus. O bairro inteiro sabe seu nome',7)};
 U.contexto=()=>{if(A.aberta||ocupado||D.atual)return null;const p=P.corpo.position;if(!S.dentro)return!k.dentro()&&!P.voando&&p.y<1.6&&Math.hypot(p.x-porta[0],p.z-porta[1])<1.5?{t:'Entrar em casa',f:U.entrar}:null;
  if(p.z<S.saida+.75&&Math.abs(p.x-X0)<1.4&&p.y<1)return{t:'Sair para a rua',f:U.sair};if(ate(p,e.mago,1.25))return{t:'Mudar cabelo e barba',f:U.arrumarVisual};if(ate(p,d.roupeiro,1.15))return{t:'Trocar de roupa',f:U.abrir};if(ate(p,d.cama.p,1.2))return{t:'Dormir…',f:U.dormir};if(ate(p,d.fogao,1.05)&&serve<=0)return{t:'Fazer um chá',f:U.cha};if(ate(p,d.mesa,1.35)&&U.carta)return{t:'Ler a carta',f:()=>U.carta?.()};if(p.z>3.6&&p.z<5.4&&p.x-X0>1.3)return{t:'Ver os troféus',f:U.trofeus};return null};
 // ---------- guarda-roupa: só o que já é do mago ----------
 const minhas=p=>p.op.filter(o=>!o.preco||A.roupas.has(p.id+'.'+o.id));
 U.abrir=()=>{if(!S.dentro||A.aberta)return;if(T.preso)T.soltar();P.voar(false,true);A.aberta='roupeiro';aberta=true;E.ativo=false;E.limpar();I.usar('');I.dica('');I.comprando(true);som.tocar('confirma',.3,1);const r=d.roupeiro;P.ir({x:X0+r[0],y:.02,z:r[2]},Math.PI/2);C.vitrine={olho:new V(X0+r[0]+3.35,1.62,r[2]-1.35),alvo:new V(X0+r[0],1.2,r[2]-1.35)};veste={...A.veste};montar()};
 const montar=()=>{const l=[],g=el('div','amostras'),pc=PECAS.find(p=>p.id===aba);for(const o of minhas(pc)){const b=bot('amostra'+(veste[aba]===o.id?' sim':''),null,()=>{veste={...veste,[aba]:o.id};A.veste={...veste};P.roupas.vestir(veste);A.mudou?.();som.tocar('toque',.25,1.3);montar()}),c=el('i');if(o.cor)c.style.background=o.cor;else c.className='corte '+o.id;b.append(c,el('b','',o.nome));g.append(b)}l.push(g);const falta=pc.op.length-minhas(pc).length;
  pintar('Guarda-roupa',l,[el('small','',falta?`Mais ${falta} ${falta>1?'opções':'opção'} à venda na alfaiataria da Rua do Arco.`:'Você já tem todas as opções desta peça.')]);const n=document.querySelector('#l-abas');n.replaceChildren(...PECAS.map(p=>{const b=bot(p.id===aba?'sim':'',p.nome,()=>{aba=p.id;som.tocar('toque',.2,1.4);montar()});return b}))};
 const antes=A.aoFechar;A.aoFechar=()=>{antes?.();if(aberta){aberta=false;veste=null;P.roupas.vestir(A.veste);C.giro=-Math.PI/2;C.altura=.12}};
 // ---------- a cada quadro ----------
 const q=new V();U.passo=dt=>{if(!S.dentro)return;t+=dt;const f=1+.13*Math.sin(t*9)+.08*Math.sin(t*23.7),g=1+.1*Math.sin(t*7.3+1);fogo.scaling.set(g,f,g);G.clima.lampada.g=.64+.012*Math.sin(t*8.1);
  const p=P.corpo.position,perto=C.cam.position.z>4.2||p.z>5||re<0;if((re-=dt)<=0){re=.5;if(perto||ligado)espelhar(perto)}
  if(serve>0){const a=4.6-(serve-=dt);const s=sm(a/.6)*(1-sm((a-3.4)/.7)),v=sm((a-1)/.4)*(1-sm((a-2.7)/.4));chaleira.position.set(poe.x+.5*s,poe.y+.38*s+.02*Math.sin(t*3)*s,poe.z+.08*s);Q.RotationYawPitchRollToRef(0,0,-.7*v,chaleira.rotationQuaternion);if(a>1.2&&a<2.8&&Math.random()<dt*9)X.vapor?.(q.set(X0+poe.x+.72,poe.y+.3,poe.z+.08).clone());if(a>3&&!U.serviu){U.serviu=true;A.servir('cha_casa');som.brilho([392,523,659],.05);X.explodir(new V(p.x,p.y+.35,p.z),26,new B.Color3(1,.68,.3),.5);I.dica('Chá quente! Vida cheia, e mais 15 de vida nas lutas por 10 minutos',5)}if(serve<=0){U.serviu=false;chaleira.position.copyFrom(poe);chaleira.rotationQuaternion.set(0,0,0,1);k.aoSair()}}
  carta.setEnabled(!!U.carta||!U.semCarta);if(U.carta){carta.position.y=d.carta[1]+.05+.02*Math.sin(t*2.2)}else carta.position.y=d.carta[1]};
 U.explodiu=()=>{};U.marca=()=>k.dentro()?[]:[{x:porta[0],z:porta[1],cor:'#8fe0ff',r:7}];U.dados=()=>({visitou:U.visitou});U.restaurar=x=>{U.visitou=!!x?.visitou};U.aberta=()=>aberta;S.dormir();return U}
