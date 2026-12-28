// Duelo de treino na Biblioteca do Arco: espada, defesa, esquiva e chamas contra a Sentinela, uma armadura encantada.
import {MOD} from './itens.js';import * as B from './bab.js';import {X0} from './interior.js';import {criarBraco,criarRastro,posarMago,firmarPernas,orientar,GOLPES} from './esgrima.js';import {recurso} from './recursos.js';
const V=B.Vector3,Q=B.Quaternion,suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),lim=B.Scalar.Clamp,volta=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
const RAIO=7.3,BRASA=new B.Color3(1,.5,.16),AZUL=new B.Color3(.4,.75,1),OURO=new B.Color3(1,.82,.4);
export function criarDuelo(scene,N,k){const{P,C,H,I,X,W,som,G}=k;const U={ombro:1,ativo:false,fase:'fora',vitorias:0,vida:100,max:100,mudou:null};const pc=N.pecas,centro=N.centroDuelo,posto=centro.add(new V(-4.2,0,0));
 // ---- a Sentinela
 const S=U.S={p:posto.clone(),giro:Math.PI/2,v:new V(),vida:100,max:100,estado:'descanso',t:0,braco:criarBraco('descanso'),esc:new V(.3,-.4,.12),guarda:0,passo:0,anda:0,brilho:.35,dir:1,pensa:1,fila:[],frente:0,empurra:new V(),cair:0,tremor:0};
 const nivel=()=>Math.min(5,U.vitorias),ritmo=()=>1+.07*nivel();const sorte=(a,b)=>a+Math.random()*(b-a);
 const mudar=(e,t=0)=>{S.estado=e;S.t=t};
 const peito=()=>S.p.add(new V(0,1.35,0)),peitoMago=()=>P.corpo.position.add(new V(0,1.15,0));
 const para=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),dist=()=>Math.hypot(P.corpo.position.x-S.p.x,P.corpo.position.z-S.p.z);
 const mundo=(p,g,x,y,z)=>{const s=Math.sin(g),c=Math.cos(g);return new V(p.x+x*c+z*s,p.y+y,p.z-x*s+z*c)};
 const soltas=new Map();for(const[n,no]of Object.entries(pc))if(n!=='espada_m')soltas.set(n,{no,p:new V(),q:Q.Identity(),v:new V(),w:new V()});
 const por=(n,p,q)=>{const o=soltas.get(n);o.p.copyFrom(p);o.q.copyFrom(q)};
 const girar=(v,q)=>{const r=new V();v.rotateByQuaternionToRef(q,r);return r};
 // dois segmentos: devolve o cotovelo (ou joelho)
 const dobra=(a,b,l1,l2,polo)=>{const v=b.subtract(a);const L=v.length(),d=Math.min(L,(l1+l2)*.998);v.scaleInPlace(1/(L||1));const ca=lim((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),h=polo.subtract(v.scale(V.Dot(polo,v))).normalize();return[a.add(v.scale(l1*ca)).add(h.scale(l1*Math.sqrt(1-ca*ca))),a.add(v.scale(d))]};
 const FR=new V(0,0,1);let tempo=0;
 function montar(dt){const A=S.braco,boia=Math.sin(tempo*1.7)*.012,tr=S.tremor>0?(Math.random()-.5)*S.tremor*.05:0,ab=S.agacha=suave(S.agacha||0,S.estado==='tonta'?.2:S.estado==='descanso'?0:.07,8,dt);
  const cs=Math.cos(S.giro),sn=Math.sin(S.giro),lx=S.v.x*cs-S.v.z*sn,lz=S.v.x*sn+S.v.z*cs,rap=Math.hypot(lx,lz);S.anda=suave(S.anda,Math.min(1,rap/1.6),9,dt);S.passo+=rap*dt*2.7;
  const qQ=Q.RotationYawPitchRoll(A.giro*.35,A.inc*.25,-lx*.03),quad=new V(tr,1.05-ab+boia-.03*S.anda*Math.abs(Math.sin(S.passo)),-.02+A.inc*-.08);por('quadril',quad,qQ);
  const qT=Q.RotationYawPitchRoll(A.giro,A.inc+lz*.03,-lx*.035),tr0=quad.add(girar(new V(0,.13+boia*.4,0),qQ));por('tronco',tr0,qT);
  const olha=Q.RotationYawPitchRoll(A.giro*.25,A.inc*.35+(S.estado==='tonta'?.35:0),S.estado==='tonta'?Math.sin(tempo*5)*.12:0);por('elmo',tr0.add(girar(new V(0,.645+boia*.5,0),qT)),olha);
  const c=tr0.add(girar(new V(0,.47,0),qT));
  // braço da espada (direito) e do escudo (esquerdo)
  const om=tr0.add(girar(new V(-.262,.47,0),qT)),m=c.add(A.h),[co,mm]=dobra(om,m,.33,.31,new V(-.7,-.75,-.35));por('braco_d',om,orientar(om.subtract(co),FR));por('antebraco_d',co,orientar(co.subtract(mm),FR));
  {const z=V.Cross(A.d,new V(1,0,0));por('espada_s',mm,orientar(A.d,z.lengthSquared()>.02?z:FR))}
  const g=S.guarda,e0=S.estado==='descanso'?new V(.02,-.47,.25):S.estado==='tonta'?new V(.36,-.5,.1):S.magia>0?new V(.24,.08,.5):new V(.27-.17*g,-.16+.14*g,.28+.12*g);V.LerpToRef(S.esc,e0,1-Math.exp(-13*dt),S.esc);
  const oe=tr0.add(girar(new V(.262,.47,0),qT)),[ce,me]=dobra(oe,c.add(S.esc),.33,.31,new V(.75,-.7,-.25));por('braco_e',oe,orientar(oe.subtract(ce),FR));por('antebraco_e',ce,orientar(ce.subtract(me),FR));
  {const fr=S.estado==='descanso'?new V(1,.05,.2):new V(.62-.62*g,.06,.55+.45*g);por('escudo',me.add(fr.normalizeToNew().scale(.07)),orientar(new V(0,1,0).subtract(fr.normalizeToNew().scale(fr.normalizeToNew().y)),fr))}
  // pernas: passos pela distância andada
  for(const[n,s]of[['e',1],['d',-1]]){const f=S.passo+(s>0?0:Math.PI),am=.3*S.anda,sx=rap>.05?lx/rap:0,sz=rap>.05?lz/rap:0,off=Math.sin(f)*am,alto=Math.max(0,Math.cos(f))*.13*S.anda;
   const q=quad.add(girar(new V(s*.115,-.07,0),qQ)),pe=new V(s*(.15+.05*(ab>.04?1:0))+sx*off,.075+alto,sz*off+(s>0?.13:-.12)*(S.estado==='descanso'?.2:1)),[jo,cal]=dobra(q,new V(pe.x,pe.y+.445-.445+.0,pe.z),.47,.45,new V(s*.15,.1,1));
   por('coxa_'+n,q,orientar(q.subtract(jo),FR));por('canela_'+n,jo,orientar(jo.subtract(cal),FR))}}
 // peças no chão depois da derrota, e a volta delas para o lugar
 const caidas=new Map();
 const desabar=dir=>{caidas.clear();for(const[n,o]of soltas){const l=o.p;caidas.set(n,{p:l.clone(),q:o.q.clone(),v:new V((Math.random()-.5)*2.6+dir.x*1.6,1.2+Math.random()*2.4,(Math.random()-.5)*2.6+dir.z*1.6),w:new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).scale(9)})}};
 function pecasNoChao(dt,volta_){for(const[n,c]of caidas){const o=soltas.get(n);if(!volta_){c.v.y-=11*dt;c.p.addInPlace(c.v.scale(dt));const alt=n==='tronco'?.2:n==='escudo'?.07:n==='elmo'?.12:.07;if(c.p.y<alt){c.p.y=alt;if(Math.abs(c.v.y)>1.2)som.espada('metal');c.v.y=Math.abs(c.v.y)>.7?-c.v.y*.32:0;c.v.x*=.6;c.v.z*=.6;c.w.scaleInPlace(.45)}const a=c.w.length();if(a>.05)c.q=Q.RotationAxis(c.w.scale(1/a),a*dt).multiply(c.q);o.p.copyFrom(c.p);o.q.copyFrom(c.q)}else{V.LerpToRef(c.p,o.p,volta_,o.p);Q.SlerpToRef(c.q,o.q,volta_,o.q);o.p.y+=Math.sin(volta_*Math.PI)*.35}}}
 const aplicar=()=>{N.sentinela.position.set(S.p.x-X0,S.p.y,S.p.z);Q.RotationYawPitchRollToRef(S.giro,0,0,N.sentinela.rotationQuaternion);for(const o of soltas.values()){o.no.position.copyFrom(o.p);o.no.rotationQuaternion.copyFrom(o.q)}};
 // ---- a espada do mago, os rastros e o círculo no chão
 const esp=pc.espada_m,A=U.braco=criarBraco('guarda');esp.setEnabled(false);let peso=0,combo=0,comboT=9,fila=false,defende=false,defT=9,defW=0,esq=0,intocavel=0,alvoGiro=0,dor=0,parada=0;
 const rM=criarRastro(scene,'mago',new B.Color4(.35,.7,1.3,1.1)),rS=criarRastro(scene,'sentinela',new B.Color4(1.3,.5,.12,1.1));
 const SH=B.Effect.ShadersStore;SH.circuloVertexShader='precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 u;void main(){u=uv;gl_Position=worldViewProjection*vec4(position,1.);}';SH.circuloFragmentShader='precision highp float;varying vec2 u;uniform sampler2D mapa;uniform vec4 cor;void main(){vec3 c=texture2D(mapa,u).rgb;float r=length(u*2.-1.);float aro=smoothstep(.012,.0,abs(r-.965))*cor.a;gl_FragColor=vec4(cor.rgb*(c*(.25+.75*cor.a)+aro*.8),1.);}';
 const cir=B.CreateGround('circulo_duelo',{width:RAIO*2.06,height:RAIO*2.06},scene),mc=new B.ShaderMaterial('circulo',scene,'circulo',{attributes:['position','uv'],uniforms:['worldViewProjection','cor'],samplers:['mapa'],needAlphaBlending:true});mc.disableDepthWrite=true;mc.alphaMode=B.Constants.ALPHA_ONEONE;mc.backFaceCulling=false;mc.zOffset=-2;cir.material=mc;cir.isPickable=false;cir.parent=N.raiz;cir.position.set(centro.x-X0,.02,centro.z);let luz=.0;mc.setColor4('cor',new B.Color4(1,.6,.25,.2));
 recurso('circulo_cor.webp').textura(scene,{srgb:false}).then(t=>mc.setTexture('mapa',t));
 const sombras=[X.mancha()];for(const m of sombras){m.scaling.set(1.25,1,1.25);m.parent=N.raiz}
 U.malhas=[rM.malha,rS.malha,...esp.partes];U.preparar=on=>{esp.setEnabled(on);rM.malha.setEnabled(on);rS.malha.setEnabled(on)};
 // ---- regras
 const placar=()=>I.duelo(U.ativo?{vida:U.vida/U.max,inimigo:S.vida/S.max,nivel:nivel()+1}:null);
 const ferirS=(d,o={})=>{if(!U.ativo||S.vida<=0||U.fase!=='luta')return;if(S.estado==='tonta')d*=1.4;S.vida=Math.max(0,S.vida-d);S.tremor=1;placar();if(S.vida<=0){vencer();return}
  const preparando=S.braco.g&&S.braco.t<S.braco.g.ativo[0]-.06;S.apanhou=(tempo-(S.ultima||-9)<1.6?S.apanhou:0)+1;S.ultima=tempo;if(S.estado==='tonta'||S.firme>0)return;if(S.apanhou>=(nivel()>2?3:4)){S.apanhou=0;S.firme=1.6;S.braco.parar();S.magia=0;S.fila=[Math.random()<.5?'s2':'s3'];mudar('avanca',1.6);X.explodir(peito(),46,BRASA,1.3);return}if(o.forte&&(!S.braco.g||preparando)){S.braco.parar();mudar('sente',.5);S.fila=[]}else if(!S.braco.g&&S.magia<=0)mudar('sente',.22)};
 const atordoar=(t=1.7)=>{S.braco.parar();S.magia=0;S.fila=[];S.guarda=0;mudar('tonta',t);X.explodir(peito().add(new V(0,.4,0)),70,OURO,1.2)};
 const ferirM=(d,de,forte)=>{if(U.fase!=='luta'||intocavel>0||U.vida<=0)return'passou';const dir=P.corpo.position.subtract(de);dir.y=0;dir.normalize();
  if(defende&&A.nome==null){if(defT<.26){som.espada('aparar');X.explodir(meio(.5),110,OURO,1.7);C.tremer(.3);parada=.09;navigator.vibrate?.([15,20,40]);return'aparou'}som.espada('metal');X.explodir(meio(.5),50,OURO,1.2);C.tremer(.35);P.empurrar(dir.x*3.4,dir.z*3.4,.16);U.vida=Math.max(1,U.vida-d*.22);navigator.vibrate?.(20);placar();return'defendeu'}
  U.vida=Math.max(0,U.vida-d);dor=1;A.parar();fila=false;combo=0;som.espada('dano');C.tremer(forte?.8:.55);I.ferido(d/22);X.explodir(peitoMago(),50,BRASA,1.2);P.empurrar(dir.x*(forte?6.5:4.4),dir.z*(forte?6.5:4.4),.2);navigator.vibrate?.(forte?[60,30,40]:45);intocavel=.45;placar();if(U.vida<=0)perder();return'feriu'};
 const meio=f=>{const a=peitoMago(),b=peito();return V.Lerp(a,b,f)};
 // ---- ordens do jogador
 U.golpe=()=>{if(U.fase!=='luta'||dor>.55||esq>.45)return;defende=false;I.defesa(false);if(A.g){if(A.t>A.g.ativo[0]-.04)fila=true;return}if(comboT>.55)combo=0;const n=['m1','m2','m3'][combo];combo=(combo+1)%3;comboT=0;A.iniciar(n);const g=GOLPES[n],a=para(P.corpo.position,S.p),d=dist(),v=lim((d-1.35)/.16,0,g.avanco*1.5);setTimeout(()=>{},0);A.investida={t:g.ativo[0]-.07,v,a};U.sopro=g.ativo[0]-.03};
 U.defender=on=>{if(U.fase!=='luta')on=false;if(on&&!defende)defT=0;defende=on;if(on&&A.g&&A.t<A.g.ativo[0])A.parar();fila=on?false:fila;I.defesa(on)};
 U.esquivar=(x=0,z=0)=>{if(U.fase!=='luta'||esq>0||dor>.7)return;A.parar();fila=false;let a=Math.hypot(x,z)>.2?Math.atan2(x,z):P.giro+Math.PI;esq=.72;intocavel=.34;P.empurrar(Math.sin(a)*9.4,Math.cos(a)*9.4,.27);som.tocar('arremesso',.3,1.5);X.explodir(P.corpo.position.add(new V(0,.7,0)),46,AZUL,.9);U.fuga={t:.27}};
 U.chamas=()=>{if(U.fase!=='luta'||A.g||dor>.5)return false;U.defender(false);return H.lancar()};
 // ---- começo e fim
 U.curar=n=>{if(U.fase!=='luta'||U.vida<=0)return false;U.vida=Math.min(U.max,U.vida+n);placar();X.explodir(P.corpo.position.add(new V(0,1,0)),60,new B.Color4(1,.45,.5,1),1);return true};
 U.comecar=()=>{if(U.ativo)return;U.ativo=true;U.fase='saudar';U.tFase=0;U.vida=U.max=100+MOD.vida;S.max=150+30*nivel();S.vida=S.max;S.p.copyFrom(posto);S.braco.parar();S.fila=[];S.magia=0;S.pensa=1.1;S.guarda=0;mudar('saudar',1.5);P.voar(false);P.ir(centro.add(new V(3.1,.02,0)),-Math.PI/2);C.giro=-Math.PI/2+.3*U.ombro;C.altura=.15;esp.setEnabled(true);peso=0;combo=0;esq=dor=intocavel=0;defende=fila=false;A.parar();H.canhota=true;H.fixo=peito;H.recarga=2.6;H.espera=.6;som.brilho([294,440,587],.05);X.explodir(P.corpo.position.add(new V(0,1.1,0)),90,AZUL,1.1);I.modoDuelo(true);placar();I.dica(U.vitorias?`Sentinela, nível ${nivel()+1}. Que vença o melhor`:'Golpe ataca. Defender no instante certo apara e deixa a Sentinela tonta. Esquiva sai da frente',U.vitorias?3:7)};
 const soltarTudo=()=>{U.ativo=false;U.fase='fora';esp.setEnabled(false);peso=0;H.canhota=false;H.fixo=null;H.recarga=0;H.apagar();I.modoDuelo(false);placar();A.parar();rM.passo(1,V.Zero(),V.Zero(),false);rS.passo(1,V.Zero(),V.Zero(),false)};
 const vencer=()=>{U.fase='vitoria';U.tFase=0;S.braco.parar();S.magia=0;const d=S.p.subtract(P.corpo.position);d.y=0;d.normalize();const s=Math.sin(S.giro),c=Math.cos(S.giro);desabar(new V(d.x*c-d.z*s,0,d.x*s+d.z*c));mudar('caida',4.6);X.explodir(peito(),220,BRASA,2.3);C.tremer(.6);parada=.12;som.espada('aparar');U.vitorias++;const v=30+8*Math.min(5,U.vitorias-1);W.dinheiro+=v;U.premio=v;navigator.vibrate?.([30,50,80]);U.defender(false)};
 const perder=()=>{U.fase='derrota';U.tFase=0;S.braco.parar();mudar('saudar',2.6);U.defender(false);som.brilho([392,311,233],.05)};
 U.encerrar=()=>{if(!U.ativo)return;soltarTudo();if(S.estado!=='caida'){S.p.copyFrom(posto);S.giro=Math.PI/2;mudar('descanso')}k.L?.objetivo()};
 U.contexto=p=>{if(U.ativo||!N.duelosAberto||S.estado==='caida')return null;return Math.hypot(p.x-centro.x,p.z-centro.z)<RAIO-.4&&Math.abs(p.y-centro.y)<1.2?{t:U.vitorias?`Duelar de novo (nível ${nivel()+1})`:'Começar o duelo',f:U.comecar}:null};
 // barreira do círculo e o corpo da Sentinela
 P.barreira=(p,vx,vz)=>{if(!N.dentro)return[vx,vz];const segura=(cx,cz,r,fora)=>{const x=p.x-cx,z=p.z-cz,d=Math.hypot(x,z)||1e-3,n=(vx*x+vz*z)/d;if(fora?d>r&&n>-.6:d<r&&n<(r-d)*5){const q=(fora?Math.min(n,-(d-r)*5):Math.max(n,(r-d)*5))-n;vx+=x/d*q;vz+=z/d*q}};if(U.ativo)segura(centro.x,centro.z,RAIO-.35,true);if(S.estado!=='caida'&&Math.abs(p.y-1-S.p.y)<1.6)segura(S.p.x,S.p.z,.78,false);return[vx,vz]};
 U.entrada=ent=>{if(!U.ativo)return;const a=para(P.corpo.position,S.p);ent.correr=false;ent.segurar=false;if(ent.saltar&&U.fase==='luta')U.esquivar(ent.x,ent.z);ent.saltar=false;const f=U.fase!=='luta'?0:A.g?.25:defende?.42:dor>.4?.3:1;ent.x*=f;ent.z*=f;ent.olhar=U.fase==='vitoria'?null:a;ent.carga=!U.fuga};
 // alvos das bolas de fogo
 H.alvos.push({dono:'sentinela',vivo:()=>U.ativo&&U.fase==='luta'&&S.vida>0,centro:peito,raio:.5,meia:1.05,atingir:q=>{const f=S.guarda>.55;if(f){som.espada('metal');X.explodir(q,60,OURO,1.2)}ferirS(f?4:15,{forte:!f})}},
  {dono:'mago',vivo:()=>U.ativo&&U.fase==='luta'&&U.vida>0&&intocavel<=0,centro:peitoMago,raio:.42,meia:1,rebate:(q,b)=>{if(!(defende&&defT<.36))return false;som.espada('aparar');X.explodir(q,90,OURO,1.6);parada=.07;H.rebater(b,peito(),'mago');return true},atingir:(q,b)=>ferirM(15,q.subtract(b.v.normalizeToNew()),true)});
 // ---- decisões da Sentinela
 function decidir(dt){const d=dist(),alvo=para(S.p,P.corpo.position),r=ritmo(),br=S.braco,quer=new V();S.t-=dt;S.guarda=suave(S.guarda,S.estado==='bloqueio'?1:.12,16,dt);let vira=5.2;S.firme=Math.max(0,(S.firme||0)-dt);
  const fr=new V(Math.sin(alvo),0,Math.cos(alvo)),la=new V(fr.z,0,-fr.x);
  if(S.estado==='guarda'){S.pensa-=dt*r;const ideal=2.75;quer.addInPlace(la.scale(S.dir*.95)).addInPlace(fr.scale(lim((d-ideal)*1.6,-1.6,2)));if(Math.random()<dt*.35)S.dir*=-1;
   // reage ao golpe do mago erguendo o escudo
   if(A.g&&A.t<A.g.ativo[0]&&!S.reagiu){S.reagiu=true;if(d<2.7&&Math.random()<.4+.07*nivel()){mudar('bloqueio',.55)}}if(!A.g)S.reagiu=false;
   if(S.pensa<=0){if(d>3.5&&Math.random()<.55){mudar('lanca',1.15/r);S.magia=1.15/r}else{const n=1+(Math.random()<.3+.09*nivel()?1:0);S.fila=n>1?['s1','s2']:[['s1','s2','s3'][Math.random()*3|0]];if(nivel()>=3&&n>1&&Math.random()<.5)S.fila.push('s3');mudar('avanca',2.2)}}}
  else if(S.estado==='avanca'){quer.copyFrom(fr.scale(2.9*r));if(d<2.05){const n=S.fila.shift();br.iniciar(n,r);mudar('ataque',9);S.alvo=alvo;S.soou=false}else if(S.t<=0){S.pensa=.4;mudar('guarda')}}
  else if(S.estado==='ataque'){const g=br.g;if(!g){if(S.fila.length&&d<3.1){br.iniciar(S.fila.shift(),r*1.12);S.soou=false}else{S.pensa=sorte(.9,1.7);mudar('guarda')}}
   else{const a0=g.ativo[0];if(br.t<a0-.12)S.alvo=alvo;vira=br.t<a0-.12?6:0;if(br.t>a0-.16&&br.t<g.ativo[1]-.02){const f=new V(Math.sin(S.alvo),0,Math.cos(S.alvo));quer.copyFrom(f.scale(d>1.3?g.avanco:0))}else if(br.t<a0-.16&&d>1.75)quer.copyFrom(fr.scale(1.5));if(!S.soou&&br.t>a0-.04){S.soou=true;som.espada('corte',g.forte?.7:.85)}
    if(br.naJanela()&&!br.acertou&&d<2.2){const dif=Math.abs(volta(alvo-S.alvo));if(dif<.8){const r_=ferirM(g.dano*(1+.07*nivel()),S.p,g.forte);if(r_!=='passou'){br.acertou=true;if(r_==='aparou'){atordoar(g.forte?2.2:1.7)}else parada=Math.max(parada,.05)}}}}}
  else if(S.estado==='bloqueio'){quer.copyFrom(fr.scale(-.4));if(S.t<=0&&!A.g){S.pensa=Math.min(S.pensa,.35);mudar('guarda')}}
  else if(S.estado==='lanca'){S.magia=S.t;const m=mundo(S.p,S.giro,.24,1.62,.62);X.faiscar(m,.16,90);if(S.t<=0){S.magia=0;X.faiscar(m,.1,0);if(H.disparar(m,peitoMago().add(P.vel.scale(.12)),'sentinela',11.5+nivel()*.8))som.tocar('arremesso',.4,.62);S.pensa=sorte(.7,1.4);mudar('guarda')}}
  else if(S.estado==='sente'){quer.copyFrom(fr.scale(-1.5));if(S.t<=0){S.pensa=Math.min(S.pensa,.35);mudar(Math.random()<.3+.05*nivel()?'bloqueio':'guarda',.5)}}
  else if(S.estado==='tonta'){vira=0;if(Math.random()<dt*9)X.explodir(peito().add(new V(0,.55,0)),8,OURO,.4);if(S.t<=0){S.pensa=.5;mudar('guarda')}}
  // andar, girar e ficar dentro do círculo
  S.v.x=suave(S.v.x,quer.x,S.estado==='ataque'?14:7,dt);S.v.z=suave(S.v.z,quer.z,S.estado==='ataque'?14:7,dt);S.p.addInPlace(S.v.scale(dt));const x=S.p.x-centro.x,z=S.p.z-centro.z,q=Math.hypot(x,z);if(q>RAIO-1.1){S.p.x=centro.x+x/q*(RAIO-1.1);S.p.z=centro.z+z/q*(RAIO-1.1);S.dir*=-1}
  const d2=dist();if(d2<.8&&d2>.01){const f=(.8-d2);S.p.x-=fr.x*f;S.p.z-=fr.z*f}S.giro+=lim(volta(alvo-S.giro),-vira*dt,vira*dt)}
 // ---- a cada quadro
 U.passo=dt=>{if(!N.dentro)return;if(!N.duelosAberto&&!U.ativo&&Math.random()>.0){}tempo+=dt;if(parada>0){parada-=dt;U.tq=dt*.06}else U.tq=dt;const td=U.tq;const longe=Math.abs(P.corpo.position.x-centro.x)>16;N.sentinela.setEnabled(!longe);if(longe&&!U.ativo)return;
  comboT+=td;defT+=td;esq=Math.max(0,esq-td);intocavel=Math.max(0,intocavel-td);dor=Math.max(0,dor-td*2.1);S.tremor=Math.max(0,S.tremor-dt*4);
  if(U.ativo){U.tFase+=dt;
   if(U.fase==='saudar'&&U.tFase>1.5){U.fase='luta';mudar('guarda')}
   if(U.fase==='luta'){decidir(td*MOD.rival);
    if(A.g){comboT=0;const iv=A.investida;if(iv&&A.t>=iv.t){A.investida=null;const d=lim((dist()-1.25)/.16,0,iv.v);if(d>.2)P.empurrar(Math.sin(iv.a)*d,Math.cos(iv.a)*d,.16)}if(U.sopro!=null&&A.t>=U.sopro){U.sopro=null;som.espada('corte',A.g.forte?.85:1.15)}
     if(A.naJanela()&&!A.acertou&&dist()<2.15&&Math.abs(volta(para(P.corpo.position,S.p)-P.giro))<1){A.acertou=true;const f=S.estado==='bloqueio'&&S.guarda>.45,q=meio(.72);if(f&&!A.g.forte){som.espada('metal');X.explodir(q,46,OURO,1.2);C.tremer(.18);P.empurrar(-Math.sin(P.giro)*2.2,-Math.cos(P.giro)*2.2,.12);ferirS(1.5);if(S.estado==='sente')mudar('bloqueio',.4)}else if(f){som.espada('metal');atordoar(1.2);ferirS(A.g.dano*.5)}else{som.espada('metal');som.tocar('impacto',.35,1.3);X.explodir(q,60,BRASA,1.4);C.tremer(A.g.forte?.4:.22);parada=A.g.forte?.09:.05;navigator.vibrate?.(16);ferirS(A.g.dano*.72*sorte(.9,1.1),{forte:A.g.forte})}}}
    if(fila&&(!A.g||A.t>A.g.ativo[1]+.03)){fila=false;A.parar();comboT=0;U.golpe()}}
   else if(U.fase==='vitoria'){S.t-=dt;if(U.tFase>1&&U.premio){I.saldo(W.dinheiro,U.premio);som.brilho([523,659,784,1047,1319],.06);I.dica(`Você venceu a Sentinela! +R$ ${U.premio}${U.vitorias<6?'. Na próxima ela volta mais forte':''}`,6);U.premio=0;U.mudou?.()}if(U.tFase>2.6){soltarTudo();k.L?.objetivo()}}
   else if(U.fase==='derrota'){if(U.tFase>.9&&!U.apagou){U.apagou=true;I.clarao()}if(U.tFase>1.15){U.apagou=false;soltarTudo();P.ir(centro.add(new V(RAIO+.9,.02,0)),-Math.PI/2);C.giro=-Math.PI/2;S.p.copyFrom(posto);S.giro=Math.PI/2;mudar('descanso');S.vida=S.max;I.dica('A Sentinela venceu esta. Repare quando a lâmina dela acende: é a hora de defender ou esquivar',7);k.L?.objetivo()}}
   // câmera acompanha o duelo quando ninguém mexe nela
   if(C.quieta>.45&&U.fase!=='vitoria'){C.giro+=volta(para(P.corpo.position,S.p)+.3*U.ombro-C.giro)*(1-Math.exp(-3.4*dt));C.altura=suave(C.altura,.17,1.6,dt)}
   I.recarga(H.espera/2.6)}
  if(S.estado==='caida'){if(!U.ativo)S.t-=dt;if(S.t<=0){S.p.copyFrom(posto);S.giro=Math.PI/2;mudar('descanso')}}
  if(S.estado==='saudar'||S.estado==='descanso'||S.estado==='caida'){S.v.setAll(0);S.guarda=0;if(S.estado==='saudar')S.giro+=volta(para(S.p,P.corpo.position)-S.giro)*(1-Math.exp(-5*dt))}
  S.braco.passo(td*MOD.rival,S.estado==='tonta'?'tonto':S.estado==='descanso'||S.estado==='caida'?'descanso':S.estado==='saudar'?'saudar':S.magia>0?'lancar':'guarda',10);
  montar(td||dt);if(S.estado==='caida'){const v=lim((1.5-S.t)/1.4,0,1);if(!v){S.p2=null;pecasNoChao(dt,0)}else{if(!S.p2){S.p2=true;X.explodir(S.p.add(new V(0,.5,0)),90,BRASA,.8);som.brilho([196,262,330],.03)}pecasNoChao(dt,v*v*(3-2*v))}}aplicar();
  sombras[0].position.set(S.p.x-X0,.022,S.p.z);sombras[0].setEnabled(S.estado!=='caida');
  luz=suave(luz,U.ativo?1:U.contexto(P.corpo.position)?.45:.18,3,dt);mc.setColor4('cor',new B.Color4(1.1*luz+.1,.62*luz+.05,.26*luz+.02,luz));
  // lâminas acesas no preparo do golpe, para dar tempo de reagir
  const g=S.braco.g,pr=g?lim((S.braco.t-.08)/(g.ativo[0]-.2),0,1)*(S.braco.t<g.ativo[1]?1:0):0;S.brilho=suave(S.brilho,pr,12,dt);N.sentinela.computeWorldMatrix(true);
  const w=soltas.get('espada_s'),ps=l=>{const v=w.p.add(girar(new V(0,l,0),w.q));return mundo(S.p,S.giro,v.x,v.y,v.z)};if(pr>.25&&g&&S.braco.t<g.ativo[0]-.05){X.faiscar(ps(.65),.22,120*pr)}else if(S.magia<=0&&U.ativo)X.faiscar(ps(.65),.2,0);
  rS.passo(td,ps(.35),ps(1.02),!!g&&S.braco.t>g.ativo[0]-.07&&S.braco.t<g.ativo[1]+.03&&U.ativo)};
 // depois da animação: põe o mago em guarda
 U.pose=dt=>{if(!U.ativo||!N.dentro)return;const td=parada>0?dt*.06:dt;peso=suave(peso,1,7,dt);defW=suave(defW,defende&&!A.g?1:0,18,dt);A.passo(td,U.fase==='saudar'?'saudar':U.fase==='vitoria'?'lado':U.fase==='derrota'||dor>.5?'tonto':defende?'defesa':'guarda',defende?24:12);const al=H.fila?.mira||C.cam.position.add(C.frente.scale(20));U.base=suave(U.base||0,P.noChao&&P.rapidez<.5&&!P.empurrado()?1:0,9,dt);firmarPernas(P,U.base*peso,A.g?.05:.03);posarMago(P,A,esp,peso,H.braco,al,defW);if(U.fuga&&(U.fuga.t-=dt)<=0)U.fuga=null;
  const y=l=>{const v=new V(0,l,0),r=new V();v.rotateByQuaternionToRef(esp.rotationQuaternion,r);return esp.position.add(r)};rM.passo(td,y(.3),y(.92),!!A.g&&A.t>A.g.ativo[0]-.06&&A.t<A.g.ativo[1]+.03)};
 U.dados=()=>({vitorias:U.vitorias});U.restaurar=d=>{if(d)U.vitorias=Math.max(0,Math.min(999,d.vitorias|0))};
 U.testar={S,A,estado:()=>({defende,defT,esq,intocavel,dor,combo})};montar(.016);aplicar();return U}
