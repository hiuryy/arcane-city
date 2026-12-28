// Passo Curto: o mago some e reaparece onde a mira aponta, até no telhado. Na luta, é uma esquiva para o lado da alavanca.
import * as B from './bab.js';import {FIXO} from './fisica.js';import {MOD} from './itens.js';
const V=B.Vector3,ROXO=new B.Color3(.62,.34,1),lim=B.Scalar.Clamp;
export function criarTeleporte(scene,k){const{P,C,H,I,X,F,T,som}=k;const Te={aprendido:false,espera:0,mira:null,usos:0,eventos:{},malhas:[]};let conta=0,brilho=0;
 const anel=B.CreateTorus('passo_anel',{diameter:1.15,thickness:.045,tessellation:40},scene),dentro=B.CreateDisc('passo_disco',{radius:.5,tessellation:32},scene);dentro.rotation.x=Math.PI/2;dentro.bakeCurrentTransformIntoVertices();
 for(const[m,a]of[[anel,1],[dentro,.22]]){const mt=new B.StandardMaterial(m.name,scene);mt.disableLighting=true;mt.emissiveColor=new B.Color3(.78,.55,1);mt.alpha=a;mt.alphaMode=B.Constants.ALPHA_ADD;mt.backFaceCulling=false;m.material=mt;m.isPickable=false;m.setEnabled(false);Te.malhas.push(m)}dentro.parent=anel;
 const clarao=H.disco('passo_clarao',1);clarao.material.setColor4('cor',new B.Color4(1,1,0,1));Te.malhas.push(clarao);
 Te.recarga=()=>Math.max(2.2,5.5*MOD.recarga);Te.alcance=()=>20+MOD.alcance;
 /* o resultado da física é reaproveitado a cada raio: por isso a cópia */const raio=(a,b)=>{const h=F.raio(a,b,FIXO);return h&&{p:h.p.clone(),n:h.n.clone(),d:h.d}},em=(p,x,y,z)=>new V(p.x+x,p.y+y,p.z+z);
 // cabe um mago aqui? pés em p, com folga para os ombros e a cabeça
 /* raio que nasce dentro de um bloco não bate nele: na volta, de fora para dentro, ele aparece */const preso=c=>{for(const[x,z]of[[3,0],[-3,0],[0,3],[0,-3]]){const f=em(c,x,0,z),v=raio(f,c);if(!v)continue;const i=raio(c,f),q=i?V.Distance(i.p,c):9;if(V.Distance(v.p,c)<q-.06)return true}return false};
 const cabe=Te.cabe=p=>{if(!P.dentro(p.x,p.z))return false;const c=em(p,0,1.05,0);if(preso(c))return false;if(raio(em(p,0,.35,0),em(p,0,2.05,0)))return false;for(let i=0;i<8;i++){const s=Math.sin(i*Math.PI/4)*.42,o=Math.cos(i*Math.PI/4)*.42;for(const y of[-.35,0,.65])if(raio(em(c,0,y,0),em(c,s,y,o)))return false}return true};
 // o chão debaixo de um ponto livre no ar
 const descer=(q,ate=60)=>{const h=raio(q,em(q,0,-ate,0));return h&&h.n.y>.55?h.p:null};
 // procura em volta de um ponto o lugar mais próximo em que o mago cabe
 const ajeitar=(p,fx,fz)=>{if(!p)return null;for(const r of[0,.35,.7,1.05])for(let i=0;i<(r?8:1);i++){const a=i*Math.PI/4,q=new V(p.x+Math.sin(a)*r+fx*r,p.y+.6,p.z+Math.cos(a)*r+fz*r),c=descer(q,2.2);if(c&&Math.abs(c.y-p.y)<1.4&&cabe(c))return c}return null};
 // para onde a mira leva: chão ou telhado apontado, a borda de cima da parede, ou o pé dela
 Te.mirar=()=>{const olho=C.cam.position,f=C.frente,al=Te.alcance(),eu=P.corpo.position,peito=em(eu,0,1.3,0);const perto=p=>p&&V.Distance(p,eu)<=al+1.5&&V.Distance(p,eu)>1.6?p:null;const ini=olho.add(f.scale(Math.max(.2,V.Dot(peito.subtract(olho),f)))),fim=olho.add(f.scale(al+C.dist)),h=raio(ini,fim);
  if(!h){if(P.voando){const p=eu.add(f.scale(al*.8));p.y=Math.max(p.y,.3);return P.dentro(p.x,p.z)&&cabe(p)?{p,ar:true}:null}const p=perto(ajeitar(descer(fim),0,0));if(p)return{p};for(const d of[.8,.6,.4]){const q=perto(ajeitar(descer(ini.add(f.scale(al*d))),0,0));if(q)return{p:q}}return null}
  if(h.n.y>.55){const p=perto(ajeitar(h.p,0,0));return p?{p}:null}
  if(h.n.y<-.3){const p=perto(ajeitar(descer(em(h.p,0,-.4,0)),0,0));return p?{p}:null}
  const n=new V(h.n.x,0,h.n.z).normalize();
  // sobe pela parede, contornando beirais, até achar por onde entrar
  let fo=.35,y0=0;const ALTO=9.5;for(let y=.4;y<=ALTO;y+=.55){while(fo<2.4&&raio(em(h.p,n.x*fo,y0,n.z*fo),em(h.p,n.x*fo,y+.25,n.z*fo)))fo+=.45;if(fo>=2.4)break;y0=y;const a=em(h.p,n.x*fo,y,n.z*fo);let c=null;for(const d of[1,1.7]){const b=em(h.p,-n.x*d,y,-n.z*d);if(raio(a,b))break;c=ajeitar(descer(b,1.9),0,0);if(c)break}if(!c||c.y<h.p.y-.8)continue;const p=perto(c);if(p)return{p,borda:true};if(c.y>eu.y+al)break}
  const p=perto(ajeitar(descer(h.p.add(n.scale(.75))),n.x,n.z));return p?{p}:null};
 // na luta: seis metros para onde a alavanca aponta (ou para trás), sem sair da arena
 Te.esquiva=(x,z)=>{const eu=P.corpo.position;let a=Math.hypot(x,z)>.2?Math.atan2(x,z):P.giro+Math.PI,melhor=null;for(const g of[0,.5,-.5,1,-1]){const s=Math.sin(a+g),o=Math.cos(a+g);let d=0,ok=null;while(d<6.2){d+=.4;const q=new V(eu.x+s*d,eu.y,eu.z+o*d);if(P.barreira){const[vx,vz]=P.barreira(em(q,0,1,0),s*6,o*6);if(vx*s+vz*o<3)break}if(raio(em(eu,0,1,0),em(q,s*.4,1,o*.4)))break;const c=descer(em(q,0,1.4,0),3.4);if(!c)break;if(cabe(c))ok={p:c,d}}if(ok&&(!melhor||ok.d>melhor.d+1.5))melhor=ok;if(melhor&&melhor.d>4)break}return melhor};
 Te.lancar=(x=0,z=0)=>{if(!Te.aprendido||P.sentado||Te.espera>0)return false;const u=k.luta();if(!u&&Te.fechado?.()){I.dica('Aqui dentro não há espaço para o Passo Curto',3);return false}if(u&&u.fase!=='luta')return false;
  const m=u?Te.esquiva(x,z):Te.mirar();if(!m){I.dica(u?'Sem espaço para o Passo Curto desse lado':'Não há onde pisar ali. Aponte para o chão, um telhado ou a borda de uma parede',3);return false}
  const de=P.corpo.position.clone(),voava=P.voando&&m.ar;Te.espera=Te.recarga()*(u?.75:1);const olho=C.cam.position.clone();
  X.explodir(em(de,0,1,0),120,ROXO,1.5);som.tocar('arremesso',.55,1.7);P.ir(em(m.p,0,.04,0),u?P.giro:Math.atan2(m.p.x-de.x,m.p.z-de.z));if(voava)P.voar(true,true);C.saltar?.(olho);
  X.explodir(em(m.p,0,1,0),150,ROXO,1.9);X.poeirar(em(m.p,0,.05,0),16);som.brilho([1318,988,1760],.035);C.tremer(.2);navigator.vibrate?.([10,25,22]);brilho=1;clarao.setEnabled(true);clarao.position.copyFrom(em(m.p,0,1.1,0));Te.usos++;Te.eventos.usou?.(de,m.p.clone());return true};
 const esconder=()=>{if(Te.mira||anel.isEnabled()){Te.mira=null;anel.setEnabled(false);dentro.setEnabled(false)}};
 // mostra: a magia está escolhida e dá para usar agora
 Te.passo=(dt,mostra)=>{if(!Te.aprendido)return;Te.espera=Math.max(0,Te.espera-dt);I.recargaPasso(Te.espera/Te.recarga());if(brilho>0){brilho-=dt*3.2;clarao.scaling.setAll(1.6+3.4*(1-brilho));clarao.material.setColor4('cor',new B.Color4(1,1,0,Math.max(0,brilho)));clarao.material.setFloat('t',brilho*4);if(brilho<=0)clarao.setEnabled(false)}
  if(!mostra||k.luta()||P.sentado||Te.fechado?.()){esconder();return}if((conta-=dt)<=0){conta=.09;Te.mira=Te.mirar()}if(!Te.mira){anel.setEnabled(false);dentro.setEnabled(false);return}
  if(!anel.isEnabled()){anel.setEnabled(true);dentro.setEnabled(true);anel.position.copyFrom(Te.mira.p)}const q=em(Te.mira.p,0,.07,0);if(V.Distance(q,anel.position)>3)anel.position.copyFrom(q);else V.LerpToRef(anel.position,q,1-Math.exp(-16*dt),anel.position);anel.rotation.y+=dt;const pr=Te.espera<=0;anel.scaling.setAll((pr?1:.7)+.05*Math.sin(scene.tempoJogo*5));anel.material.alpha=pr?1:.35};
 Te.aprender=calado=>{Te.aprendido=true;I.passo(true);if(!calado)Te.eventos.aprendeu?.()};return Te}
