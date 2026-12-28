// Carro: entrar, dirigir, bater e sair. A física é por velocidade: o motor decide a velocidade desejada e o Havok resolve as batidas.
import * as B from './bab.js';import {FIXO,SOLTO,CARRO,GUIA} from './fisica.js';import {material} from './materiais.js';import {MOD} from './itens.js';
const V=B.Vector3,Q=B.Quaternion,lim=B.Scalar.Clamp,suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),liso=x=>x*x*(3-2*x),volta=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export const MOTOR={max:14.5,re:5,arranque:6.2,freio:13,solto:1.6,entreEixos:2.65};
const QUADRIL=new V(.37,.6,-.13),PES=[new V(.46,.3,.62),new V(.26,.31,.64)],PORTA=new V(1.55,0,.15);
export function criarCarros(scene,M,F,P,C,X,som,hist){
 const D={atual:null,estado:'fora',vel:0,batida:0,desliza:0,noChao:0,eventos:{bateu:null,entrou:null,saiu:null,borda:null}};const pc=M.pecasCarro,vol=[pc.volante.e,pc.volante.g];const mancha=X.mancha();mancha.scaling.set(2.5,1,5.1);mancha.setEnabled(false);
 // barreiras que só o carro sente: os degraus da escadaria, os da biblioteca e a borda da fonte
 F.caixasFixas([{c:[0,.7,-57.7],m:[9.6,.7,.2]},{c:[0,.7,95.7],m:[8.1,.7,.2]},{c:[-7.9,.7,98],m:[.2,.7,2.3]},{c:[7.9,.7,98],m:[.2,.7,2.3]}],'guias',GUIA);
 const farol=material('carro_farol'),lant=material('carro_lanterna'),luzes=(f,l)=>{for(const[m,v]of[[farol,f],[lant,l]]){m.emissiveIntensity=v}};
 // S descreve o motorista para o corpo do mago (pontos em coordenadas do carro)
 const S={pai:M.carcaca,w:0,quadril:QUADRIL,pes:PES,maos:[new V(),new V()],olhar:0};let t=0,dirY=0,volX=0,incl=0,arfa=0,vAnt=new V(),de=null,fimPorta=1,yRoda=[0,0,0,0],gira=0,tent=0;
 const frente=(q,o=new V())=>new V(0,0,1).rotateByQuaternionToRef(q,o),eixoY=new V(0,1,0);
 const girar=a=>volta(a);const giroDe=no=>{const f=frente(no.rotationQuaternion);return Math.atan2(f.x,f.z)};
 const local=(no,p)=>V.TransformCoordinates(p,B.Matrix.Invert(no.computeWorldMatrix(true))),mundo=(no,p)=>V.TransformCoordinates(p,no.computeWorldMatrix(true));
 // carro ao alcance da mão, medido até a lataria e não até o centro
 D.perto=()=>{if(D.atual||P.voando||!P.noChao)return null;const p=P.corpo.position;let m=null,d=1.25;for(const c of M.carros){if(Math.abs(c.p.x-p.x)+Math.abs(c.p.z-p.z)>6)continue;const l=local(c.no,p);if(Math.abs(l.y)>1.2)continue;const x=Math.hypot(Math.max(0,Math.abs(l.x)-.92),Math.max(0,Math.abs(l.z)-2.15));if(x<d){d=x;m=c}}return m};
 D.entrar=c=>{if(D.atual||!c)return false;D.atual=c;M.dirigido=c;D.estado='entrando';t=0;D.vel=0;c.giro=giroDe(c.no);M.trocarCarro(c.p);const l=local(c.no,P.corpo.position);de={p:l,a:volta(P.giro-c.giro)};P.sentar(S);S.w=0;P.corpo.parent=M.carcaca;P.corpo.position.copyFrom(l);guardaVivos=M.vivos;P.vis.position.setAll(0);P.vis.rotationQuaternion.copyFromFloats(0,0,0,1);C.carro=c;c.vel=0;c.cam=0;c.malhas=P.malhas;som.tocar('toque',.3,.7);return true};let guardaVivos=null;
 // de que lado dá para sair: motorista, carona, traseira; por último, em cima
 const saida=c=>{for(const[x,z]of[[1.5,.05],[-1.5,.05],[1.5,-1.2],[-1.5,-1.2],[0,-2.9],[0,2.9]]){const a=mundo(c.no,new V(x*.2,.95,z*.6)),b=mundo(c.no,new V(x+Math.sign(x)*.35,.95,z+Math.sign(z)*(x?0:.35)));if(F.raio(a,b,FIXO|SOLTO)||!P.dentro(b.x,b.z))continue;const q=mundo(c.no,new V(x,1.2,z)),h=F.raio(q,q.subtract(new V(0,2.4,0)),FIXO);if(!h||Math.abs(h.p.y-c.p.y)>.7)continue;const chao=h.p.clone();if(F.raio(new V(q.x,chao.y+.3,q.z),new V(q.x,chao.y+1.9,q.z),FIXO))continue;return chao}return mundo(c.no,new V(0,1.75,0))};
 D.sair=()=>{if(D.estado!=='dirigindo')return false;D.estado='parando';return true};
 const sentarFim=()=>{const c=D.atual;P.levantar();P.ir(de.fim,c.giro);C.carro=null;C.dist=C.dist;luzes(.0,0);mancha.setEnabled(false);som.motor(false);som.buzina(false);if(guardaVivos)M.vivos=guardaVivos;D.atual=null;M.dirigido=null;D.estado='fora';D.vel=0;pc.porta.g.rotation.y=0;D.eventos.saiu?.(c)};
 const corpoEm=(p,a,w)=>{P.corpo.position.copyFrom(p);Q.RotationYawPitchRollToRef(a,0,0,P.corpo.rotationQuaternion);S.w=w};
 // devolve um carro à vaga de origem
 D.guardar=(c,p=c.vaga.p,q=c.vaga.q)=>{c.corpo.setMotionType(B.PhysicsMotionType.STATIC);c.corpo.disablePreStep=false;c.no.position.copyFrom(p);c.no.rotationQuaternion.copyFrom(q);c.no.computeWorldMatrix(true);c.corpo.setTargetTransform?.(p,q);c.giro=giroDe(c.no);let n=0;const o=scene.onAfterPhysicsObservable.add(()=>{if(++n<2)return;scene.onAfterPhysicsObservable.remove(o);if(D.atual!==c)c.corpo.disablePreStep=true})};
 D.largar=()=>{if(!D.atual)return;const c=D.atual;c.corpo.setLinearVelocity(V.Zero());c.corpo.setAngularVelocity(V.Zero());c.corpo.setMotionType(B.PhysicsMotionType.STATIC);de={fim:saida(c)};sentarFim()};
 const AX=[new V(.79,0,1.325),new V(-.79,0,1.325),new V(.79,0,-1.325),new V(-.79,0,-1.325)];const ordem=pc.rodas.map(r=>AX.reduce((m,a,i)=>Math.hypot(a.x-r.sx,a.z-r.sz)<Math.hypot(AX[m].x-r.sx,AX[m].z-r.sz)?i:m,0));
 // ent: x -1..1 (direita positivo), gas, freio, mao, buzina
 D.passo=(dt,ent)=>{const c=D.atual;if(!c)return;const no=c.no;t+=dt;
  if(D.estado==='entrando'){const T=.85,k=Math.min(1,t/T);pc.porta.g.rotation.y=-1.13*liso(lim(k/.3,0,1))*(1-liso(lim((k-.68)/.32,0,1)));const a=liso(lim(k/.42,0,1)),b=liso(lim((k-.34)/.42,0,1));const l=V.Lerp(V.Lerp(de.p,PORTA,a),new V(QUADRIL.x,0,QUADRIL.z),b);corpoEm(l,de.a+volta(-de.a)*Math.max(a*.6,b),b);S.maos[0].set(.55,.93,.44);S.maos[1].set(.2,.93,.44);P.vis.rotationQuaternion.copyFromFloats(0,0,0,1);
   if(k>=1){D.estado='dirigindo';M.vivos=[];c.corpo.disablePreStep=true;c.corpo.setMotionType(B.PhysicsMotionType.DYNAMIC);c.corpo.setMassProperties({mass:1100,centerOfMass:new V(0,.45,0),inertia:new V(1500,1700,420),inertiaOrientation:Q.Identity()});vAnt.setAll(0);dirY=0;mancha.setEnabled(true);corpoEm(new V(QUADRIL.x,0,QUADRIL.z),0,1);luzes(1.6,.5);som.tocar('impacto',.12,1.6);D.eventos.entrou?.(c)}}
  else if(D.estado==='saindo'){const k=Math.min(1,t/.7);pc.porta.g.rotation.y=-1.13*liso(lim(k/.3,0,1));const a=liso(lim((k-.18)/.5,0,1)),b=liso(lim((k-.6)/.4,0,1));corpoEm(V.Lerp(V.Lerp(new V(QUADRIL.x,0,QUADRIL.z),de.lado?PORTA:de.p,a),de.p,b),0,1-a);if(k>=1){sentarFim();return}}
  else dirigir(c,no,dt,D.estado==='parando'?{x:0,gas:false,freio:false,mao:true,pare:true}:ent);
  const f=no.position;mancha.position.set(f.x,f.y+.018,f.z);mancha.rotation.y=c.giro};
 const w=new V(),v=new V(),U=new V(),fr=new V(),esq=new V();
 function dirigir(c,no,dt,ent){const b=c.corpo;b.getLinearVelocityToRef(v);b.getAngularVelocityToRef(w);const q=no.rotationQuaternion;frente(q,fr);new V(0,1,0).rotateByQuaternionToRef(q,U);c.giro=Math.atan2(fr.x,fr.z);const sx=Math.sin(c.giro),cz=Math.cos(c.giro);
  // batida: velocidade que sumiu desde o último passo sem ninguém ter pedido
  const perdeu=Math.hypot(vAnt.x-v.x,vAnt.z-v.z);if(perdeu>1.6&&D.estado!=='parando'&&t-(D.ultima||-9)>.25){D.ultima=t;const f=lim(perdeu/11,0,1);D.batida=f;som.tocar('impacto',.25+.6*f,.75+.3*Math.random());C.tremer(.25+f*.9);navigator.vibrate?.(20+f*60|0);const s=vAnt.length()||1;X.poeirar(no.position.add(new V(vAnt.x/s*2,.35,vAnt.z/s*2)),10+f*20);D.eventos.bateu?.(perdeu,c)}
  // rodas: quatro raios até o chão dizem altura e inclinação
  let n=0,sy=0,yf=0,yt=0,ye=0,yd=0;const hs=AX.map((a,i)=>{const p=mundo(no,new V(a.x,.95,a.z)),h=F.raio(p,p.add(new V(0,-1.75,0)),FIXO);if(!h)return null;const y=h.p.y;n++;sy+=y;if(i<2)yf+=y/2;else yt+=y/2;if(i%2)yd+=y/2;else ye+=y/2;return y});D.noChao=n;const chao=n>=3&&no.position.y<sy/n+.45;
  let vf=v.x*sx+v.z*cz,vl=v.x*cz-v.z*sx;const quer=D.estado==='parando'?0:ent.x*-1,lx=.6-.44*Math.min(1,Math.abs(vf)/14);dirY=suave(dirY,quer*lx,Math.abs(quer)<.05?9:5.5,dt);
  if(chao){if(ent.gas){if(vf<-.2)vf=Math.min(0,vf+MOTOR.freio*dt);else if(vf>MOTOR.max*MOD.motor)vf-=4*dt;else vf=Math.min(MOTOR.max*MOD.motor,Math.max(vf,vf+MOTOR.arranque*MOD.motor*(1-.72*vf/(MOTOR.max*MOD.motor))*dt))}else if(ent.freio){if(vf>.3)vf=Math.max(0,vf-MOTOR.freio*dt);else vf=Math.max(-MOTOR.re,vf-MOTOR.arranque*.7*dt)}else vf-=Math.sign(vf)*Math.min(Math.abs(vf),(MOTOR.solto+Math.abs(vf)*.12)*dt);
   if(ent.mao)vf-=Math.sign(vf)*Math.min(Math.abs(vf),(ent.pare?MOTOR.freio:7.5)*dt);vl*=Math.exp(-(ent.mao&&!ent.pare?1.5:9)*dt)}
  D.desliza=lim((Math.abs(vl)-.8)/4,0,1)*(chao?1:0);const giro=vf*Math.tan(dirY)/MOTOR.entreEixos*(ent.mao&&!ent.pare&&Math.abs(vf)>3?1.65:1);let vx=sx*vf+cz*vl,vz=cz*vf-sx*vl;
  // fim da cidade: para fora dela o carro não anda
  const fora=(dx,dz)=>AX.some(a=>{const x=no.position.x+sx*a.z*1.6+cz*a.x*1.15,z=no.position.z+cz*a.z*1.6-sx*a.x*1.15;return P.dentro(x,z)&&!P.dentro(x+dx,z+dz)});if(Math.abs(vx)>.05&&fora(vx*.12+Math.sign(vx)*.25,0)){vx=0;D.eventos.borda?.()}if(Math.abs(vz)>.05&&fora(0,vz*.12+Math.sign(vz)*.25)){vz=0;D.eventos.borda?.()}
  D.vel=c.vel=vx*sx+vz*cz;c.re=Math.abs(volta(C.giro-c.giro));
  if(chao){const alvoY=sy/n,inc=(yf-yt)/2.65,ang=(ye-yd)/1.58;const vy=lim((alvoY-no.position.y)*13,-6,3.2)+vf*inc+9.81*dt;const N=new V(-sx*inc-cz*ang,1,-cz*inc+sx*ang).normalize(),k=V.Cross(U,N);b.setLinearVelocity(new V(vx,vy,vz));b.setAngularVelocity(new V(k.x*10,suave(w.y,giro,14,dt),k.z*10))}
  else{const k=V.Cross(U,eixoY);b.setLinearVelocity(new V(vx,v.y,vz));b.setAngularVelocity(new V(k.x*3,w.y*.98,k.z*3))}
  vAnt.set(vx,0,vz);if(no.position.y<-4){D.largar();D.guardar(c);return}
  // o que se vê: rodas, volante, carroceria que inclina, luz de freio
  gira+=vf*dt/.33;pc.rodas.forEach((r,i)=>{const k=ordem[i],h=hs[k],a=AX[k],pl=no.position.y+(fr.y*a.z)+(-U.x*0);yRoda[i]=suave(yRoda[i],h==null?-.07:lim(h-(mundo(no,new V(a.x,0,a.z)).y),-.08,.08),18,dt);r.e.position.y=r.p.y+yRoda[i];r.e.rotation.y=k<2?dirY:0;r.g.rotation.x=gira*r.s});
  volX=suave(volX,-dirY*4.2,12,dt);pc.volante.g.rotation.z=volX;const acel=(vf-(c.vfAnt??vf))/Math.max(dt,.004);c.vfAnt=vf;arfa=suave(arfa,lim(-acel*.0042,-.035,.05),6,dt);incl=suave(incl,lim(vf*w.y*.0052,-.055,.055),6,dt);M.carcaca.rotation.set(arfa,0,-incl);M.carcaca.position.y=Math.abs(vf)>.5?Math.sin(t*17)*.0025:0;
  lant.emissiveIntensity=suave(lant.emissiveIntensity,(ent.freio&&vf>-.2)||ent.mao?3.4:.5,18,dt);
  // mãos no aro do volante, girando com ele até o limite do braço
  const g=lim(volX,-1.25,1.25);[1.15,-1.15].forEach((o,i)=>{const a=o-g*-1,e=vol[0];const l=new V(Math.sin(a)*.172,Math.cos(a)*.172,-.03);V.TransformCoordinatesToRef(l,B.Matrix.Compose(V.One(),e.rotationQuaternion,e.position),S.maos[i])});S.olhar=suave(S.olhar,lim(dirY*1.3,-.6,.6),5,dt);
  som.motor(true,vf,ent.gas?1:0,D.desliza);if(D.desliza>.35&&(tent-=dt)<0){tent=.09;X.poeirar(mundo(no,new V(Math.random()>.5?.7:-.7,.1,-1.4)),2)}
  if(D.estado==='parando'&&Math.abs(vf)<.35){b.setLinearVelocity(V.Zero());b.setAngularVelocity(V.Zero());b.setMotionType(B.PhysicsMotionType.STATIC);som.motor(false);const fim=saida(c);const l=local(no,fim);de={fim,p:l,lado:l.x>1};D.vel=c.vel=0;D.estado='saindo';t=0;if(guardaVivos)M.vivos=guardaVivos}}
 luzes(0,0);return D}
