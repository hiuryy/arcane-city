// O que acontece na Biblioteca do Arco: entrar e sair pela porta, juntar as páginas, aprender as chamas, acender as piras.
import * as B from './bab.js';import {X0} from './interior.js';const V=B.Vector3,Q=B.Quaternion;
export function criarBiblioteca(scene,N,k){const{P,C,T,D,X,M,R,I,som,F,H}=k;const L={visitou:false,paginas:[false,false,false],lendo:0,mudou:null};const porta=new V(0,0,98.6);
 const faltam=()=>L.paginas.filter(p=>!p).length,brasa=new B.Color3(1,.52,.16);let ocupado=false,aviso=-99,t=0;
 L.objetivo=()=>{if(!N.dentro)return false;const n=faltam();
  if(!H.aprendida)n?I.objetivo('O Livro das Chamas',n<3?`Páginas perdidas: ${3-n} de 3`:'Ache as três páginas perdidas pela biblioteca'):I.objetivo('O Livro das Chamas','Volte ao livro gigante, no fundo do salão');
  else{const a=N.piras.filter(p=>!p.acesa).length;a?I.objetivo('As três piras',`Acenda com as chamas: ${3-a} de 3`):I.objetivo('A sala de duelo',k.duelo?.vitorias?'Desafie a Sentinela de novo quando quiser':'A porta se abriu, à direita do salão')}return true};
 // uma transição curta, com clarão, esconde a troca de ambiente
 const trocar=(on,f)=>{if(ocupado)return;ocupado=true;if(T.preso)T.soltar();I.clarao();som.tocar('confirma',.3,.7);setTimeout(()=>{N.ligar(on);X.dentro=on;I.interior(on);f();C.passo(.016,P,false);M.atualizar(C.cam.position,1,true);if(!on)R.atualizar(C.cam.position);ocupado=false},170)};
 L.entrar=()=>trocar(true,()=>{P.ir(N.entrada,0);C.giro=0;C.altura=.08;L.objetivo();if(!L.visitou){L.visitou=true;I.dica('Biblioteca do Arco. Dizem que um livro enorme dorme no fundo do salão',6)}L.mudou?.()});
 L.sair=(p,g)=>{k.duelo?.encerrar?.();trocar(false,()=>{P.ir(p||porta,g??Math.PI);C.giro=g??Math.PI;C.altura=.1;k.aoSair()})};
 L.sairJa=()=>{if(!N.dentro)return;k.duelo?.encerrar?.();N.ligar(false);X.dentro=false;I.interior(false);k.aoSair()};
 const pegar=i=>{L.paginas[i]=true;const g=N.paginas[i];g.pega=true;g.no.setEnabled(false);X.explodir(g.p,90,brasa,1.1);const n=3-faltam();som.brilho([523,659,784,1047].map(f=>f*(1+n*.12)),.055);navigator.vibrate?.(24);I.dica(n<3?`Página perdida: ${n} de 3`:'As três páginas! O livro gigante já pode ser lido',6);L.objetivo();L.mudou?.()};
 const ler=()=>{if(L.lendo||H.aprendida)return;L.lendo=.01;if(T.preso)T.soltar();P.voar(false);som.brilho([196,294,392,587],.07);I.dica('As páginas voltam ao lugar...',3)};
 L.contexto=()=>{if(ocupado||D.atual||L.lendo||T.preso||P.voando)return null;const p=P.corpo.position;
  if(!N.dentro)return Math.hypot(p.x-0,(p.z-99.2)*.8)<2.6&&Math.abs(p.y-porta.y)<1.6?{t:'Entrar na biblioteca',f:()=>L.entrar()}:null;
  if(p.z<N.saida&&Math.abs(p.x-X0)<2)return{t:'Sair para a rua',f:()=>L.sair()};
  if(!H.aprendida&&V.Distance(p,N.posTomo)<5.6&&p.z>41){if(!faltam())return{t:'Ler o Livro das Chamas',f:ler};if(t-aviso>12){aviso=t;I.dica(`Faltam ${faltam()===1?'uma página':faltam()+' páginas'} neste livro. Procure pelo salão, no mezanino e no alto`,5)}}
  return k.duelo?.contexto?.(p)||null};
 const q0=N.tomo.rotationQuaternion.clone(),y0=N.tomo.position.y;const folhas=N.paginas.map(g=>g.no);
 L.passo=dt=>{t+=dt;if(!N.dentro)return;const p=P.corpo.position,peito=p.add(new V(0,1,0));N.passo(dt);for(let i=0;i<3;i++)if(!L.paginas[i]&&V.DistanceSquared(peito,N.paginas[i].no.getAbsolutePosition())<2.4)pegar(i);
  // o livro respira; durante a leitura as páginas giram em volta dele e entram
  const s=L.lendo?Math.min(1,L.lendo/2.6):0;N.tomo.position.y=y0+Math.sin(t*1.1)*.05+s*.35*Math.sin(s*Math.PI);Q.RotationYawPitchRoll(Math.sin(t*.5)*.03,0,0).multiplyToRef(q0,N.tomo.rotationQuaternion);
  if(L.lendo){L.lendo+=dt;const c=N.tomo.position;folhas.forEach((n,i)=>{n.setEnabled(s<.97);const a=t*(3+s*7)+i*2.09,r=1.9*(1-s*s);n.position.set(c.x+Math.cos(a)*r,c.y+Math.sin(a*1.3)*.5*(1-s),c.z-.9+Math.sin(a)*r*.6)});X.faiscar(N.posTomo,1.2,60*s);C.tremer(.12*s);
   if(L.lendo>2.7){L.lendo=0;for(const n of folhas)n.setEnabled(false);X.faiscar(N.posTomo,1,0);X.explodir(N.posTomo.add(new V(0,.2,-.6)),260,brasa,2.2);I.clarao();som.brilho([392,523,659,784,1047,1318],.06);navigator.vibrate?.([30,50,60]);H.aprender();L.objetivo();L.mudou?.()}}
  for(const g of N.piras)if(g.acesa)g.f=Math.min(1,g.f+dt*1.5)};
 L.acender=i=>{const g=N.piras[i];if(g.acesa)return;g.acesa=true;H.fogueira(g.p,i);X.explodir(g.p.add(new V(0,.4,0)),110,brasa,1.1);som.brilho([262,392,523,784],.055);const n=N.piras.filter(x=>x.acesa).length;if(n===3){N.abrirDuelo();C.tremer(.35);I.dica('As três piras acesas! A porta da sala de duelo se abriu',7)}else I.dica(`Pira acesa: ${n} de 3`,4);L.objetivo();L.mudou?.()};
 L.dados=()=>({visitou:L.visitou,paginas:[...L.paginas],chamas:!!H.aprendida,piras:N.piras.map(p=>p.acesa),duelo:k.duelo?.dados()});
 L.restaurar=d=>{if(!d)return;L.visitou=!!d.visitou;(d.paginas||[]).forEach((v,i)=>{if(v&&i<3){L.paginas[i]=true;N.paginas[i].pega=true;N.paginas[i].no.setEnabled(false)}});if(d.chamas)H.aprender(true);k.duelo?.restaurar(d.duelo);(d.piras||[]).forEach((v,i)=>{if(v&&N.piras[i]){N.piras[i].acesa=true;N.piras[i].f=1;H.fogueira(N.piras[i].p,i)}});if(N.piras.every(p=>p.acesa))N.abrirDuelo(true)};
 return L}
