// Câmera em terceira pessoa, por cima do ombro, que não atravessa paredes.
import * as B from './bab.js';import {FIXO} from './fisica.js';const V=B.Vector3,suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export function criarCamera(scene,F){const cam=new B.FreeCamera('camera',new V(0,2,-48),scene);cam.minZ=.08;cam.fov=.92;cam.inputs.clear();cam.inertia=0;
 const C={cam,giro:0,altura:.12,dist:3.5,frente:new V(0,0,1),direita:new V(-1,0,0),mag:0,sens:1,quieta:0};const foco=new V();let d=3.5,pronto=false,trem=0;
 C.arrastar=(dx,dy)=>{if(dx||dy)C.quieta=0;C.giro-=dx*.0052*C.sens;C.altura=B.Scalar.Clamp(C.altura+dy*.0042*C.sens,-.95,1.15)};C.tremer=f=>{if(C.semTremor)return;trem=Math.max(trem,f)};
 // atrás do carro: acompanha o rumo quando ninguém mexe na tela, e abre o campo de visão com a velocidade
 const seguirCarro=dt=>{const k=C.carro,p=k.p;if(!k.cam){k.cam=1;d=Math.max(d,2.5)}foco.x=p.x;foco.z=p.z;foco.y=Math.abs(foco.y-p.y-1.25)>2?p.y+1.25:suave(foco.y,p.y+1.25,9,dt);const a=Math.abs(k.vel);
  if(C.auto!==false&&C.quieta>.55&&a>.6){let r=(k.giro-C.giro)%(2*Math.PI);r=((r+3*Math.PI)%(2*Math.PI))-Math.PI;if(k.vel<-1.2&&k.re>1.1)r=((r+2*Math.PI)%(2*Math.PI))-Math.PI;C.giro+=r*(1-Math.exp(-Math.min(1,(C.quieta-.55)*2)*Math.min(3.6,.7+a*.42)*dt));C.altura=suave(C.altura,.17,Math.min(2,a*.4),dt)}
  const cp=Math.cos(C.altura),sp=Math.sin(C.altura);C.frente.set(Math.sin(C.giro)*cp,-sp,Math.cos(C.giro)*cp);C.direita.set(-Math.cos(C.giro),0,Math.sin(C.giro));const v=Math.min(1,a/14),quer=5.1+.9*v-(C.altura<0?C.altura*-1.6:0),fim=foco.subtract(C.frente.scale(quer+.3)),h=F?.raio(foco,fim,FIXO),lim=h?Math.max(1.2,h.d-.3):quer;d=lim<d?suave(d,lim,30,dt):suave(d,lim,3.5,dt);
  cam.position.copyFrom(foco).subtractInPlace(C.frente.scale(d));cam.position.y=Math.max(cam.position.y,p.y+.3+1.8*B.Scalar.SmoothStep(0,1,B.Scalar.Clamp((3.1-d)/.8,0,1)));trem*=Math.exp(-7*dt);if(trem>.002){cam.position.x+=(Math.random()-.5)*trem*.12;cam.position.y+=(Math.random()-.5)*trem*.12}cam.setTarget(foco.add(C.frente.scale(12)));cam.fov=suave(cam.fov,.9+.2*v,3,dt);for(const m of k.malhas)m.visibility=1};
 const vO=new V(),vA=new V();let vP=0;
 C.saltar=de=>{if(C.vitrine)return;vO.copyFrom(de);vA.copyFrom(de.add(C.frente.scale(4)));vP=.8};
 C.passo=(dt,P,magia)=>{const q=C.vitrine;if(q){const e=vP?1-Math.exp(-6*dt):1;V.LerpToRef(vO,q.olho,e,vO);V.LerpToRef(vA,q.alvo,e,vA);vP=1;cam.position.copyFrom(vO);cam.setTarget(vA);cam.fov=suave(cam.fov,.92,6,dt);for(const m of P.malhas)m.visibility=q.esconde?0:1;return}seguir(dt,P,magia);if(vP&&(vP*=Math.exp(-9*dt))>.004){V.LerpToRef(cam.position,vO,vP,vO);V.LerpToRef(cam.position.add(C.frente.scale(4)),vA,vP,vA);cam.position.copyFrom(vO);cam.setTarget(vA)}else vP=0};
 const seguir=(dt,P,magia)=>{if(C.carro){seguirCarro(dt);return}const p=P.corpo.position;const ar=C.ar=suave(C.ar||0,P.voando?1:0,3,dt),ax=p.x,ay=p.y+1.5-.25*ar,az=p.z;if(!pronto||Math.hypot(ax-foco.x,az-foco.z)>4){foco.set(ax,ay,az);pronto=true}else{const k=11+5*ar;foco.x=suave(foco.x,ax,k,dt);foco.z=suave(foco.z,az,k,dt);foco.y=suave(foco.y,ay,9+5*ar,dt)}
  C.mag=suave(C.mag,magia?1:0,6,dt);const cp=Math.cos(C.altura),sp=Math.sin(C.altura);C.frente.set(Math.sin(C.giro)*cp,-sp,Math.cos(C.giro)*cp);C.direita.set(-Math.cos(C.giro),0,Math.sin(C.giro));
  const lado=.42+.22*C.mag,quer=C.dist-(C.altura<0?C.altura*-1.1:0)-.35*C.mag+1.3*ar*(1-C.mag);
  const a=foco.clone();let o=foco.add(C.direita.scale(lado));let h=F?.raio(a,o.add(C.direita.scale(.2)),FIXO);if(h)o=foco.add(C.direita.scale(Math.max(0,h.d-.22)));
  const fim=o.subtract(C.frente.scale(quer+.25));h=F?.raio(o,fim,FIXO);let lim=quer;if(h)lim=Math.max(.1,h.d-.25);d=lim<d?suave(d,lim,30,dt):suave(d,lim,5,dt);
  cam.position.copyFrom(o).subtractInPlace(C.frente.scale(d));cam.position.y=Math.max(cam.position.y,.18);trem*=Math.exp(-7*dt);if(trem>.002){cam.position.x+=(Math.random()-.5)*trem*.12;cam.position.y+=(Math.random()-.5)*trem*.12}
  cam.setTarget(o.add(C.frente.scale(12)));const v=P.voando?(P.rapidezAr||0):P.rapidez,l=(a,b)=>B.Scalar.Clamp((v-a)/(b-a),0,1),f=.92+(P.voando?.05+.13*l(8,24):.05*l(2,4.4)+.06*l(4.6,6.8));cam.fov=suave(cam.fov,f,3,dt);
  // de muito perto o corpo tamparia a tela
  const some=d<.75;for(const m of P.malhas)m.visibility=some?0:1};return C}
