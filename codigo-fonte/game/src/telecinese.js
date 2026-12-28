// Telecinese: escolher, erguer, mover e arremessar; e o enigma das pedras rúnicas.
import {MOD} from './itens.js';import * as B from './bab.js';import {FIXO} from './fisica.js';import {mirarOsso} from './personagem.js';const V=B.Vector3,Q=B.Quaternion;const suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const CORES={1:new B.Color3(.18,.62,1),2:new B.Color3(.2,1,.55),3:new B.Color3(.62,.34,1)};
export function criarTelecinese(scene,mundo,F,P,C,X,som,avisar){
 const T={alvo:null,preso:null,nivel:1,encaixadas:0,completo:false,braco:0};T.dadosEnigma=()=>({encaixadas:T.encaixadas,completo:T.completo});const capas=new Map(),magicos=new Map();let dist=3.2,procura=0,tempo=0,brilho=0,ocupado=null;const alcance=()=>(T.nivel>1?17:11)+MOD.alcance;
 // cópia luminosa da peça apontada: troca a instância comum por uma com material mágico
 const mag=m=>{if(!magicos.has(m)){const c=m.clone(m.name+'_magico');c.metadata={...m.metadata,magico:true,molhado:false};magicos.set(m,c)}return magicos.get(m)};
 const capa=nome=>{if(!capas.has(nome)){const no=new B.TransformNode('capa_'+nome,scene);const ms=mundo.fontes.get(nome).map(f=>{const c=f.clone('capa_'+nome);c.isVisible=true;c.material=mag(f.material);c.parent=no;c.receiveShadows=true;return c});no.setEnabled(false);capas.set(nome,{no,ms})}return capas.get(nome)};
 T.preparar=()=>{for(const s of mundo.soltos)capa(s.nome);return[...capas.values()].flatMap(c=>c.ms)};
 const vestir=o=>{const c=capa(o.nome);c.no.parent=o.no;c.no.setEnabled(true);for(const p of o.no.partes)p.isVisible=false};const despir=o=>{const c=capa(o.nome);c.no.setEnabled(false);for(const p of o.no.partes)p.isVisible=true};
 const aura=(v,cor)=>{for(const m of magicos.values()){const p=m.pluginManager.getPlugin('Atmosfera');p.aura=v;p.corAura.copyFrom(cor||X.cor)}};
 const centro=o=>o.no.position;const visivel=(a,b)=>{const h=F.raio(a,b,FIXO);return!h||h.d>V.Distance(a,b)-.35};
 function procurar(){const olho=C.cam.position,peito=P.corpo.position.add(new V(0,1.35,0));let m=null,nota=-1;for(const o of mundo.soltos){if(o.fixa)continue;const c=centro(o),d=V.Distance(c,peito);if(d>alcance()+(o===T.alvo?.8:0))continue;const v=c.subtract(olho),L=v.length(),k=V.Dot(v,C.frente)/L;const folga=Math.min(.12,o.raio/L*.6);if(k+folga<.945)continue;let n=k+folga-d*.0045+(o===T.alvo?.012:0)+(o.runa?.01:0);if(n>nota&&visivel(olho,c)){nota=n;m=o}}
  // árvore de fruta e outras coisas presas ao chão, que a magia só balança
  T.preso_ao_chao=null;if(!m)for(const o of T.extras?.()||[]){const c=o.centro,d=V.Distance(c,peito);if(d>alcance()+3)continue;const v=c.subtract(olho),L=v.length();if(V.Dot(v,C.frente)/L+Math.min(.12,o.raio/L*.6)<.945)continue;if(!T.preso_ao_chao||d<V.Distance(T.preso_ao_chao.centro,peito))T.preso_ao_chao=o}
  if(m!==T.alvo){if(T.alvo)despir(T.alvo);T.alvo=m;if(m)vestir(m)}}
 T.puxar=()=>{const o=T.preso_ao_chao;if(!o||T.preso||ocupado)return false;T.recuo=.45;o.puxar();return true};
 T.pegar=()=>{if(T.preso||!T.alvo||ocupado)return false;const o=T.preso=T.alvo;T.alvo=null;o.preso=true;tempo=0;T.sobe=0;o.inicioY=centro(o).y;dist=B.Scalar.Clamp(V.Distance(centro(o),P.corpo.position.add(new V(0,1.35,0))),2.6,4.2);const b=o.corpo;b.setGravityFactor(0);b.setLinearDamping(1.2);b.setAngularDamping(2.2);b.setAngularVelocity(new V((Math.random()-.5)*2,1.2,(Math.random()-.5)*2));b.setLinearVelocity(new V(0,1.4,0));som.zumbido(true);som.brilho([440,659,880],.035);X.explodir(centro(o),26,cor(o));avisar('ergueu',o);return true};
 const cor=o=>CORES[o?.runa]||X.cor;T.corRuna=r=>CORES[r];
 const livrar=()=>{const o=T.preso;if(!o)return null;T.preso=null;o.preso=false;const b=o.corpo;b.setGravityFactor(1);b.setLinearDamping(.12);b.setAngularDamping(.35);despir(o);som.zumbido(false);return o};
 T.soltar=()=>{const o=livrar();if(o){const v=o.corpo.getLinearVelocity();o.corpo.setLinearVelocity(v.scale(.35));avisar('soltou',o)}return!!o};
 T.arremessar=()=>{const o=T.preso;if(!o)return false;const c=centro(o).clone(),olho=C.cam.position,fim=olho.add(C.frente.scale(45)),h=F.raio(olho.add(C.frente.scale(3.5)),fim,FIXO);const mira=h?h.p.clone():fim;livrar();const d=mira.subtract(c),L=d.length();d.normalize();const f=(T.nivel>1?21:15.5)*MOD.arremesso;const v=d.scale(f);v.y+=Math.min(4.2,L/f*4.2);o.corpo.setLinearVelocity(v);o.corpo.setAngularVelocity(new V((Math.random()-.5)*9,(Math.random()-.5)*6,(Math.random()-.5)*9));o.voando=2.5;T.recuo=1;som.tocar('arremesso',.35,.9);som.brilho([330,494],.03);X.explodir(c,48,cor(o),.8);C.tremer(.6);avisar('arremessou',o);return true};
 T.aproximar=s=>{dist=B.Scalar.Clamp(dist+s,2.3,T.nivel>1?10:7)};T.distancia=()=>dist;
 // impactos
 for(const o of mundo.soltos)o.corpo.setCollisionCallbackEnabled(true);let calmo=0;F.plugin.onCollisionObservable.add(e=>{if(e.type!=='COLLISION_STARTED'||scene.tempoJogo<1.5)return;const o=e.collider?.dono||e.collidedAgainst?.dono;if(!o)return;const v=o.corpo.getLinearVelocity().length()+Math.min(6,(e.impulse||0)/Math.max(1,o.o.massa));const d=V.Distance(centro(o),P.corpo.position);if(v>2.2&&calmo<=0&&d<30){calmo=.07;som.tocar('impacto',Math.min(.5,v*.035)*Math.max(.15,1-d/30),1.25-Math.min(.45,o.o.massa/80)+Math.random()*.12);if(e.point&&v>4.5)X.poeirar(e.point,Math.min(20,v*1.6))}if(o.voando>0&&v>5){o.voando=0;if(e.point)X.explodir(e.point,24,cor(o),.6);C.tremer(.35*Math.max(0,1-d/18))}});
 // enigma
 for(const p of mundo.pedestais){p.farol=X.farol(CORES[p.runa],4.5);p.farol.position.copyFrom(p.encaixe);p.farol.position.y+=p.farol.meia-.02}
 for(const o of mundo.soltos)if(o.runa){o.farol=X.farol(CORES[o.runa],9)}
 T.restaurarEnigma=d=>{if(!d)return;const n=Math.min(3,d.encaixadas|0);let feitas=0;
  for(const p of mundo.pedestais){if(feitas>=n)break;const o=mundo.soltos.find(x=>x.runa===p.runa&&!x.fixa);if(!o)continue;
   o.fixa=true;p.pedra=o;o.corpo?.dispose();o.no.position.copyFrom(p.encaixe).addInPlaceFromFloats(0,o.o.apoio,0);
   firmar(o.no,o.o.caixa,{p:p.encaixe.add(new V(0,o.o.apoio,0)),q:Q.RotationYawPitchRoll(mundo.dados.pedestais[0].ry,0,0)});
   p.farol?.forca(.18);feitas++}
  T.encaixadas=feitas;if(d.completo||feitas>=3){T.completo=true;T.nivel=2;
   for(const b of mundo.arco){b.corpo?.dispose();b.corpo=null;if(b.montada){b.no.position.copyFrom(b.montada.p);b.no.rotationQuaternion.copyFrom(b.montada.q);b.pronto=true;firmar(b.no,b.caixa,b.montada)}}}}
 const veu=X.veu();{const g=Q.RotationYawPitchRoll(mundo.dados.arco.ry,0,0);veu.rotationQuaternion=g;veu.position=V.FromArray(mundo.dados.arco.p).add(new V(0,1.95,0))}let montagem=null,passagem=0;
 function encaixar(o,p){livrar();o.fixa=true;p.pedra=o;o.corpo.dispose();ocupado={o,p,t:0,de:centro(o).clone(),q:(o.no.rotationQuaternion||Q.Identity()).clone(),fim:p.encaixe.add(new V(0,o.o.apoio,0)),qf:Q.RotationYawPitchRoll(mundo.dados.pedestais[0].ry,0,0)}}
 // depois que a peça chega ao lugar, vira parte sólida do cenário
 const firmar=(no,meio,l)=>{const s=new B.PhysicsShapeBox(V.Zero(),Q.Identity(),new V(...meio.map(x=>x*2)),scene);s.filterMembershipMask=FIXO;const n=new B.TransformNode('firme',scene);n.position.copyFrom(l.p);n.rotationQuaternion=l.q.clone();const b=new B.PhysicsBody(n,B.PhysicsMotionType.STATIC,false,scene);b.shape=s};
 function montar(dt){const m=montagem;m.t+=dt;let fim=true;m.ordem.forEach((b,i)=>{const t0=.5+i*.34,k=B.Scalar.Clamp((m.t-t0)/1.25,0,1);if(k<1)fim=false;if(k<=0)return;const e=k*k*(3-2*k),p=V.Lerp(b.ruina.p,b.montada.p,e);p.y+=Math.sin(k*Math.PI)*1.1;b.no.position.copyFrom(p);Q.SlerpToRef(b.ruina.q,b.montada.q,e,b.no.rotationQuaternion);if(k>=1&&!b.pronto){b.pronto=true;firmar(b.no,b.caixa,b.montada);som.tocar('impacto',.3,.7+i*.03);som.brilho([293.7*Math.pow(1.0595,[0,2,3,5,7,8,10,12,14,15,17,19,20,22,24][i])],.05);X.explodir(b.montada.p,22,X.cor,.6);C.tremer(.25)}});
  if(fim&&!m.fim){m.fim=true;T.completo=true;T.nivel=2;veu.setEnabled(true);som.tocar('conquista',.4);som.brilho([293.7,440,587,880,1174],.06);X.explodir(veu.position,200,X.cor,1.6);avisar('arco')}
  if(m.fim){m.luz=Math.min(1,(m.luz||0)+dt*.6);veu.material.setColor4('cor',new B.Color4(.22,.62,1.25,m.luz*.8))}}
 T.restaurar=()=>{};
 T.passo=dt=>{tempo+=dt;calmo-=dt;if((procura-=dt)<=0&&!T.preso&&!ocupado){procura=.1;procurar()}
  for(const o of mundo.soltos){if(o.voando>0)o.voando-=dt;const p=o.no.position;if(!o.fixa&&(p.y<-3||(o.interior?!mundo.dentro&&V.DistanceSquared(p,o.inicio.p)>.01||mundo.dentro&&(p.x<mundo.dentro.area[0]-1||p.x>mundo.dentro.area[2]+1||p.z<mundo.dentro.area[1]-1||p.z>mundo.dentro.area[3]+1):p.x<-31||p.x>60||p.z<-72||p.z>114))){if(o===T.preso)livrar();o.corpo.disablePreStep=false;p.copyFrom(o.inicio.p);o.no.rotationQuaternion.copyFrom(o.inicio.q);o.corpo.setLinearVelocity(V.Zero());o.corpo.setAngularVelocity(V.Zero());setTimeout(()=>{if(!o.fixa)o.corpo.disablePreStep=true},120)}
   if(o.farol){o.farol.position.set(p.x,p.y+o.farol.meia-.1,p.z);const d=V.Distance(p,C.cam.position);o.farol.forca(o.fixa?0:o===T.preso?.12:Math.min(.75,Math.max(0,(d-2.5)*.12)))}}
  const o=T.preso;brilho=suave(brilho,o?1:T.alvo?.5:0,9,dt);aura(brilho,cor(o||T.alvo));
  if(o){const base=P.corpo.position.add(new V(0,1.42,0)),alvo=base.add(C.frente.scale(dist)).add(C.direita.scale(.18));alvo.y=Math.max(alvo.y,.12+o.raio*.8);alvo.y+=Math.sin(tempo*2.1)*.045;
   let perto=null;if(o.runa&&!montagem)for(const p of mundo.pedestais)if(!p.pedra){const d=Math.hypot(alvo.x-p.encaixe.x,alvo.z-p.encaixe.z);if(d<1.5)perto=p}
   if(perto&&perto.runa===o.runa){alvo.copyFrom(perto.encaixe);alvo.y+=o.o.apoio+.28;const c=centro(o);if(Math.hypot(c.x-alvo.x,c.z-alvo.z)<.3&&Math.abs(c.y-alvo.y)<.45&&tempo>.4){encaixar(o,perto);return}}else if(perto&&!perto.avisou){perto.avisou=true;avisar('outro',perto);setTimeout(()=>perto.avisou=false,5000)}
   const c=centro(o);
   // não deixa o destino entrar na parede e contorna obstáculos por cima, como quem levanta algo sobre um carro
   if(!perto){const r=alvo.subtract(base),R=r.length(),h=F.raio(base,alvo.add(r.scale(o.raio/R)),FIXO);if(h)alvo.copyFrom(base).addInPlace(r.scale(Math.max(.9,h.d-o.raio)/R));alvo.y=Math.max(alvo.y,.12+o.raio*.8)}
   const plano=Math.hypot(alvo.x-c.x,alvo.z-c.z),rapido=o.corpo.getLinearVelocity().length();T.sobe=B.Scalar.Clamp((T.sobe||0)+(plano>.7&&rapido<1.6&&tempo>.3?dt*3.2:plano<.6?-dt*4:-dt*.35),0,1.25);if(plano>.5)alvo.y=Math.max(alvo.y,(tempo<.35?c.y+.5:alvo.y)+T.sobe);
   if(tempo<.28){alvo.x=c.x;alvo.z=c.z;alvo.y=Math.max(alvo.y,o.inicioY+.6)}
   const d=alvo.subtract(c),L=d.length();const v=d.scale(8.5),m=v.length(),lim=T.nivel>1?17:13;if(m>lim)v.scaleInPlace(lim/m);const at=o.corpo.getLinearVelocity();o.corpo.setLinearVelocity(V.Lerp(at,v,1-Math.exp(-16*dt)));T.tensao=L;som.zumbido(true,L);
   T.longe=(L>3.2?(T.longe||0)+dt:0);if(T.longe>2.4){T.longe=0;T.soltar();avisar('escapou')}X.faiscar(c,o.raio*1.05,46)}else T.preso_ao_chao&&!T.alvo?X.faiscar(T.preso_ao_chao.centro,T.preso_ao_chao.raio,16):X.faiscar(centro(T.alvo||{no:P.corpo}),T.alvo?T.alvo.raio:.3,T.alvo?9:0);
  if(ocupado){const u=ocupado;u.t=Math.min(1,u.t+dt*2.4);const e=u.t*u.t*(3-2*u.t);u.o.no.position.copyFrom(V.Lerp(u.de,u.fim,e));Q.SlerpToRef(u.q,u.qf,e,u.o.no.rotationQuaternion);if(u.t>=1){ocupado=null;firmar(u.o.no,u.o.o.caixa,{p:u.fim,q:u.qf});if(!u.p.mata)T.encaixadas++;u.p.farol.forca(.18);som.tocar('confirma',.4);som.brilho([440,554,659,880],.05);X.explodir(u.fim,110,CORES[u.o.runa]);C.tremer(.3);avisar('encaixou',u.p);if(u.p.mata)u.p.aoEncaixar();else if(T.encaixadas===3){for(const b of mundo.arco){b.corpo?.dispose();b.corpo=null}montagem={t:0,ordem:['00','04','01','05','02','06','03','07','08','14','09','13','10','12','11'].map(n=>mundo.arco.find(b=>b.nome==='arco_'+n))}}}}
  if(montagem)montar(dt);
  // atravessar o arco pronto leva de volta ao começo da rua
  if(T.completo){passagem-=dt;const p=P.corpo.position,a=mundo.dados.arco.p;if(passagem<=0&&Math.abs(p.x-a[0])<.5&&Math.abs(p.z-a[2])<1.25){passagem=3;avisar('atravessar')}}
  T.olhar=o?Math.atan2(C.frente.x,C.frente.z):null;T.recuo=Math.max(0,(T.recuo||0)-dt*2.8)};
 // braço direito acompanha o objeto; roda depois da animação
 const os=n=>P.ossos.get(n);const mao=new V();T.pose=dt=>{const o=T.preso||ocupado?.o,fogo=T.fogo?.()||0,quer=o?1:T.recuo>0||fogo>.25?.95:0;T.braco=suave(T.braco,quer,o?9:6,dt);if(T.braco>.004){const omb=os('upperarm_r');omb.computeWorldMatrix(true);const a=omb.getAbsolutePosition();const d=(o?centro(o).subtract(a):C.frente.clone()).normalize();T.dirBraco=T.dirBraco?V.Lerp(T.dirBraco,d,1-Math.exp(-14*dt)).normalize():d;const s=T.dirBraco,lado=C.direita;
   const cot=s.add(new V(0,-.42+.2*T.recuo,0)).add(lado.scale(.22)).normalize(),ant=s.add(new V(0,.16,0)).normalize();const w=T.braco;mirarOsso(omb,os('lowerarm_r'),cot,w);mirarOsso(os('lowerarm_r'),os('hand_r'),ant,w);mirarOsso(os('hand_r'),os('middle_01_r'),s.add(new V(0,.55,0)).normalize(),w*.85);for(const f of['index','middle','ring','pinky'])mirarOsso(os(f+'_01_r'),os(f+'_02_r'),s.add(new V(0,.2,0)).add(lado.scale({index:-.16,middle:-.04,ring:.1,pinky:.24}[f])).normalize(),w*.7)}
  const h=os('hand_r');h.computeWorldMatrix(true);os('middle_01_r').computeWorldMatrix(true);mao.copyFrom(os('middle_01_r').getAbsolutePosition());T.mao=mao;X.fio(mao,o?centro(o):mao,C.cam.position,o?Math.min(1,T.braco*1.2):0)};
 return T}
