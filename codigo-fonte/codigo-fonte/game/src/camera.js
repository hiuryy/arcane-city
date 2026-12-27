// Câmera em terceira pessoa, por cima do ombro, que não atravessa paredes.
import * as B from './bab.js';import {FIXO} from './fisica.js';const V=B.Vector3,suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export function criarCamera(scene,F){const cam=new B.FreeCamera('camera',new V(0,2,-48),scene);cam.minZ=.08;cam.fov=.92;cam.inputs.clear();cam.inertia=0;
 const C={cam,giro:0,altura:.12,dist:3.5,frente:new V(0,0,1),direita:new V(-1,0,0),mag:0,sens:1,quieta:0};const foco=new V();let d=3.5,pronto=false,trem=0;
 C.arrastar=(dx,dy)=>{if(dx||dy)C.quieta=0;C.giro-=dx*.0052*C.sens;C.altura=B.Scalar.Clamp(C.altura+dy*.0042*C.sens,-.95,1.15)};C.tremer=f=>{trem=Math.max(trem,f)};
 C.passo=(dt,P,magia)=>{const p=P.corpo.position;const ar=C.ar=suave(C.ar||0,P.voando?1:0,3,dt),ax=p.x,ay=p.y+1.5-.25*ar,az=p.z;if(!pronto||Math.hypot(ax-foco.x,az-foco.z)>4){foco.set(ax,ay,az);pronto=true}else{const k=11+5*ar;foco.x=suave(foco.x,ax,k,dt);foco.z=suave(foco.z,az,k,dt);foco.y=suave(foco.y,ay,9+5*ar,dt)}
  C.mag=suave(C.mag,magia?1:0,6,dt);const cp=Math.cos(C.altura),sp=Math.sin(C.altura);C.frente.set(Math.sin(C.giro)*cp,-sp,Math.cos(C.giro)*cp);C.direita.set(-Math.cos(C.giro),0,Math.sin(C.giro));
  const lado=.42+.22*C.mag,quer=C.dist-(C.altura<0?C.altura*-1.1:0)-.35*C.mag+1.3*ar*(1-C.mag);
  const a=foco.clone();let o=foco.add(C.direita.scale(lado));let h=F?.raio(a,o.add(C.direita.scale(.2)),FIXO);if(h)o=foco.add(C.direita.scale(Math.max(0,h.d-.22)));
  const fim=o.subtract(C.frente.scale(quer+.25));h=F?.raio(o,fim,FIXO);let lim=quer;if(h)lim=Math.max(.1,h.d-.25);d=lim<d?suave(d,lim,30,dt):suave(d,lim,5,dt);
  cam.position.copyFrom(o).subtractInPlace(C.frente.scale(d));cam.position.y=Math.max(cam.position.y,.18);trem*=Math.exp(-7*dt);if(trem>.002){cam.position.x+=(Math.random()-.5)*trem*.12;cam.position.y+=(Math.random()-.5)*trem*.12}
  cam.setTarget(o.add(C.frente.scale(12)));const v=P.voando?(P.rapidezAr||0):P.rapidez,l=(a,b)=>B.Scalar.Clamp((v-a)/(b-a),0,1),f=.92+(P.voando?.05+.13*l(8,24):.05*l(2,4.4)+.06*l(4.6,6.8));cam.fov=suave(cam.fov,f,3,dt);
  // de muito perto o corpo tamparia a tela
  const some=d<.75;for(const m of P.malhas)m.visibility=some?0:1};return C}
