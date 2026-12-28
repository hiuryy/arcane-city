// Mago: corpo físico, movimento em terra e no ar, mistura das animações e os detalhes que o deixam vivo (inclinação, olhar, molas).
import {MOD} from './itens.js';import * as B from './bab.js';import {recurso} from './recursos.js';import {FIXO,SOLTO,MAGO,CARRO} from './fisica.js';import {criarPano} from './pano.js';
const V=B.Vector3,Q=B.Quaternion,lim=B.Scalar.Clamp;const ALT=1.8,RAIO=.33,suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),volta=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,rampa=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const mola=(w,z)=>({x:0,v:0,passo(alvo,dt){const n=dt>.02?2:1,h=dt/n;for(let i=0;i<n;i++){this.v+=(w*w*(alvo-this.x)-2*z*w*this.v)*h;this.x+=this.v*h}return this.x}});
export const VOO={normal:10,rapido:24,sobe:7,teto:62};
export async function criarPersonagem(scene,mundo,F){
 const inf=await recurso('hero.json').json(),c=await B.LoadAssetContainerAsync(await recurso('hero.glb').abrir(),scene,{pluginExtension:'.glb'});recurso('hero.glb').soltar();c.addAllToScene();
 // corpo = pés no chão e rumo; vis = só o que se vê, para inclinar sem mexer na física
 const corpo=new B.TransformNode('mago',scene),vis=new B.TransformNode('mago_vis',scene);corpo.rotationQuaternion=Q.Identity();vis.rotationQuaternion=Q.Identity();vis.parent=corpo;c.meshes[0].parent=vis;
 const P={corpo,vis,malhas:c.meshes.filter(m=>m.getTotalVertices()),vel:new V(),noChao:true,giro:mundo.dados.nascimento.ry,raiz:c.meshes[0],ossos:new Map(c.transformNodes.map(n=>[n.name,n])),rapidez:0,voando:false,inf};
 for(const m of P.malhas){m.isPickable=false;m.receiveShadows=true;m.alwaysSelectAsActiveMesh=true;m.metadata={};if(m.material&&m.name.includes('Hair'))m.material.backFaceCulling=false}
 mundo.vivos=P.malhas.filter(m=>!m.name.includes('Eyes'));
 const nasc=V.FromArray(mundo.dados.nascimento.p);const cc=new B.PhysicsCharacterController(nasc.add(new V(0,ALT/2+.05,0)),{capsuleHeight:ALT,capsuleRadius:RAIO},scene);
 cc.maxStepHeight=.27;cc.footOffset=ALT/2;cc.maxSlopeCosine=Math.cos(50*Math.PI/180);cc.characterMass=75;cc.characterStrength=260;cc.keepDistance=.03;cc.shape.filterMembershipMask=MAGO;cc.shape.filterCollideMask=FIXO|SOLTO|CARRO;P.cc=cc;
 // animações que giram sempre, misturadas pela velocidade; saltar e pousar entram por cima
 const an=Object.fromEntries(c.animationGroups.map(g=>[g.name,g]));for(const g of Object.values(an))g.stop();const peso={};const ciclo=['Idle','Walk','Run','Sprint','Fall','Hover','Fly'];for(const n of ciclo){an[n].start(true);an[n].setWeightForAllAnimatables(n==='Idle'?1:.0001);peso[n]=n==='Idle'?1:0}
 for(const n of['JumpStart','Land'])peso[n]=0;const uma=(n,v=1)=>{an[n].stop();an[n].start(false,v);an[n].setWeightForAllAnimatables(peso[n]=.01)};
 const dur=n=>(an[n].to-an[n].from)/60,Tw=dur('Walk'),Tr=dur('Run'),Ts=dur('Sprint'),W=inf.walkSpeed,R=inf.runSpeed,S=inf.sprintSpeed;const compasso=g=>{const m=g.animatables[0]?.masterFrame??g.from;return((m-g.from)/(g.to-g.from)%1+1)%1};P.compasso=n=>compasso(an[n]);const pano=criarPano(P.ossos,corpo);P.pano=pano;
 let ar=0,pouso=9,saltou=9,desdeChao=0,pediu=9,yVis=null,fase=0,forcaPouso=0,decolou=9;const G=new V(0,-16.5,0),baixo=new V(0,-1,0),desejo=new V();P.eventos={passo:null,pouso:null,salto:null,voo:null,borda:null};
 const inc=mola(11,.5),rol=mola(9,.55),tombo=mola(6,.7),curva=mola(5.5,.75),afunda=mola(17,.42),tor=mola(8,.6);let velFrente=0,giroVel=0,parado=0;
 P.ir=(p,ry)=>{P.levantar?.();cc.setPosition(new V(p.x,p.y+ALT/2+.05,p.z));cc.setVelocity(V.Zero());P.vel.setAll(0);yVis=null;P.voar(false,true);if(ry!=null)P.giro=ry};
 P.pe=()=>{const p=cc.getPosition();return new V(p.x,p.y-ALT/2,p.z)};
 P.voar=(on,mudo)=>{if(on===P.voando)return;P.voando=on;if(on){decolou=0;saltou=9;const v=cc.getVelocity();P.vel.set(v.x,Math.max(v.y,0)+(P.noChao?5.5:1.5),v.z)}else{P.vel.y=Math.min(P.vel.y,2)}if(!mudo)P.eventos.voo?.(on,P.noChao)};
 const virar=(g,rap,max,dt)=>{const d=volta(g-P.giro),m=max*dt,a=Math.abs(d)<.004?d:lim(d*(1-Math.exp(-rap*dt)),-m,m);P.giro+=a;return a/dt};
 // ent: {x,z} direção no mundo com intensidade 0..1; correr; saltar (toque); segurar; subir -1..1; y (para onde a câmera aponta, no voo); olhar (giro que a magia pede); carga
 const empurra={x:0,z:0,t:0};P.empurrar=(x,z,t)=>{empurra.x=x;empurra.z=z;empurra.t=t};P.empurrado=()=>empurra.t>0;P.barreira=null;
 P.passo=(dt,ent)=>{if(P.sentado)return;if(ent.saltar)pediu=0;else pediu+=dt;const forca=Math.min(1,Math.hypot(ent.x,ent.z)),anda=forca>.08;if(P.voando){voo(dt,ent,forca,anda);return}
  const s=cc.checkSupport(dt,baixo),ap=s.supportedState===B.CharacterSupportedState.SUPPORTED;let alvo=!anda?0:forca<.55?W*(.6+forca*.8):W+(R-W)*rampa(.5,.98,forca);if(anda&&ent.correr)alvo=S;alvo*=MOD.corrida;if(ent.carga)alvo=Math.min(alvo,3.1);
  if(anda)desejo.set(ent.x/forca*alvo,0,ent.z/forca*alvo);else desejo.setAll(0);const v=cc.getVelocity(),rap=Math.hypot(P.vel.x,P.vel.z);
  const k=ap?(anda?(alvo>rap?(alvo>R+.5?4.2:7.5):8):(rap>R?6.5:10)):2.4;const ax=P.vel.x,az=P.vel.z;let nx=suave(P.vel.x,desejo.x,k,dt),nz=suave(P.vel.z,desejo.z,k,dt);
  if(empurra.t>0){empurra.t-=dt;const e=empurra.t<.08?.55:1;nx=empurra.x*e;nz=empurra.z*e}
  desdeChao=ap&&saltou>.12?0:desdeChao+dt;
  if(pediu<.16&&desdeChao<.13&&saltou>.3){pediu=9;saltou=0;desdeChao=9;v.y=6*MOD.salto;uma('JumpStart',1.7);afunda.v+=1.2;P.eventos.salto?.()}else if(saltou>.1&&saltou<.4&&v.y>2.6&&!ent.segurar)v.y*=Math.exp(-9*dt);
  [nx,nz]=cercar(cc.getPosition(),nx,nz,2.8);if(P.barreira)[nx,nz]=P.barreira(cc.getPosition(),nx,nz);let nv;P.vel.set(nx,0,nz);if(ap&&saltou>.12){const N=s.averageSurfaceNormal;nv=new V(nx,N.y>.5?-(nx*N.x+nz*N.z)/N.y:0,nz);nv.y=lim(nv.y,-2.5,1.2)-.4*dt}else nv=new V(nx,Math.max(v.y+G.y*dt*(v.y<0?1.15:1),-26),nz);
  const vy=v.y;cc.setVelocity(nv);cc.integrate(dt,s,G);saltou+=dt;
  if(!ap)ar+=dt;else{if(ar>.22){pouso=0;forcaPouso=lim(ar*1.1,.25,1);afunda.v-=1.1+2.1*forcaPouso;if(ar>.42||rap<1)uma('Land',rap>2?2.1:1.5);P.eventos.pouso?.(ar)}ar=0}pouso+=dt;P.noChao=ap;P.ar=ar;
  const p=cc.getPosition();if(p.y<-8){P.ir(nasc,0);return}
  const cv=cc.getVelocity(),real=Math.hypot(cv.x,cv.z);P.rapidez=suave(P.rapidez,Math.min(real,rap+.3),14,dt);
  let g=null;if(ent.olhar!=null)g=ent.olhar;else if(anda)g=Math.atan2(ent.x,ent.z);giroVel=g==null?0:virar(g,ent.olhar!=null?11:13,ap?13:7,dt);
  // o corpo se joga na arrancada, segura na freada e deita na curva
  const sn=Math.sin(P.giro),cs=Math.cos(P.giro),af=((nx-ax)*sn+(nz-az)*cs)/dt;velFrente=nx*sn+nz*cs;const lateral=((nx-ax)*cs-(nz-az)*sn)/dt;
  const li=inc.passo(ap?lim(af*.0135,-.17,.2):lim(-vy*.012,-.1,.14),dt),lr=rol.passo(lim(giroVel*Math.min(1,rap/R)*.028+lateral*.006,-.2,.2),dt);tombo.x=suave(tombo.x,0,7,dt);tombo.v=0;curva.x=suave(curva.x,0,7,dt);curva.v=0;
  posicionar(p,ap,dt,tombo.x+li,lr+curva.x,rampa(.05,.6,Math.abs(tombo.x))*1);
  // pesos por velocidade
  const r=P.rapidez,a={Idle:0,Walk:0,Run:0,Sprint:0,Fall:0,Hover:0,Fly:0};const f=!ap&&(ar>.14&&saltou>.24||ar>.26)?1:0;
  if(r<W*.85){a.Walk=rampa(0,W*.75,r);a.Idle=1-a.Walk}else if(r<R){a.Run=rampa(W*1.02,R*.72,r);a.Walk=1-a.Run}else{a.Sprint=rampa(R*1.04,S*.92,r);a.Run=1-a.Sprint}
  for(const n in a)a[n]*=1-f;a.Fall=f;misturar(a,saltou<.34&&!ap?Math.min(1,saltou/.05)*(1-rampa(.2,.34,saltou)):0,pouso<.42&&ap?Math.min(1,pouso/.05)*(1-rampa(.12,.42,pouso))*forcaPouso*(1-.85*rampa(.4,R*.6,r)):0,dt);
  // andar, correr e disparar no mesmo compasso: os pés nunca trocam de lado na passagem
  const fq=r<W?1/Tw*lim(r/W,.6,1):r<R?1/Tw+(1/Tr-1/Tw)*(r-W)/(R-W):Math.min(1.12/Ts,1/Tr+(1/Ts-1/Tr)*(r-R)/(S-R));an.Walk.speedRatio=fq*Tw;an.Run.speedRatio=fq*Tr;an.Sprint.speedRatio=fq*Ts;const dom=an[a.Sprint>.5?'Sprint':a.Run>.5?'Run':'Walk'],f0=fase;fase=compasso(dom);for(const n of['Walk','Run','Sprint']){const g=an[n];if(g!==dom&&peso[n]<.02&&Math.abs(volta((compasso(g)-fase)*2*Math.PI))>.12)g.goToFrame(g.from+fase*(g.to-g.from),true)}if(ap&&r>.4&&(f0<.5)!==(fase<.5))P.eventos.passo?.(r>R*.7?(r>R*1.15?1.25:1):.55);
  parado=r<.15&&ap&&!ent.carga?parado+dt:0};
 const misturar=(a,js,la,dt)=>{for(const n of ciclo){peso[n]=suave(peso[n],a[n]*(1-Math.max(js,la)),n==='Hover'||n==='Fly'?7:13,dt);an[n].setWeightForAllAnimatables(Math.max(peso[n],.0001))}
  for(const[n,x]of[['JumpStart',js],['Land',la]]){if(x<=.001){if(peso[n]){peso[n]=0;an[n].setWeightForAllAnimatables(0)}}else{peso[n]=x;an[n].setWeightForAllAnimatables(x)}}};
 // piv: 0 inclina pelos pés, 1 pelo meio do corpo (voo)
 const qa=new Q(),posicionar=(p,ap,dt,pit,rl,piv)=>{const y=p.y-ALT/2-.02;yVis=yVis==null||Math.abs(yVis-y)>.6?y:ap?suave(yVis,y,16,dt):y;corpo.position.set(p.x,yVis,p.z);Q.RotationYawPitchRollToRef(P.giro,0,0,corpo.rotationQuaternion);Q.RotationYawPitchRollToRef(0,pit,-rl,qa);vis.rotationQuaternion.copyFrom(qa);const h=1.0*piv,c=new V(0,h,0),d=c.clone().applyRotationQuaternionInPlace(qa);vis.position.set(-d.x,h-d.y,-d.z)};
 // fim da cidade: perto da borda a velocidade para fora cai até zero; quem ficou fora é trazido de volta
 const AREA=mundo.dados.limites?.area||[],dentroDe=(x,z)=>AREA.some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]);
 const livre=(x,z,dx,dz,ate)=>{for(let d=.4;d<=ate;d+=.4)if(!dentroDe(x+dx*d,z+dz*d))return d-.4;return ate};
 function cercar(p,vx,vz,ate){if(!AREA.length)return[vx,vz];if(!dentroDe(p.x,p.z)){let m=1e9,qx=0,qz=0;for(const r of AREA){const x=lim(p.x,r[0]+.5,r[2]-.5)-p.x,z=lim(p.z,r[1]+.5,r[3]-.5)-p.z,d=Math.hypot(x,z);if(d<m){m=d;qx=x;qz=z}}return[qx*3,qz*3]}
  const eixo=(v,dx,dz)=>{if(Math.abs(v)<.05)return v;const s=Math.sign(v),l=livre(p.x,p.z,dx*s,dz*s,ate);if(l>=ate)return v;const t=l*3;if(Math.abs(v)<=t)return v;if(t<1)P.eventos.borda?.();return s*t};vx=eixo(vx,1,0);vz=eixo(vz,0,1);const h=Math.hypot(vx,vz);if(h>1){const l=livre(p.x,p.z,vx/h,vz/h,ate);if(l<ate&&h>l*3+1){if(Math.abs(vx)>Math.abs(vz))vz=0;else vx=0}}return[vx,vz]}
 function voo(dt,ent,forca,anda){decolou+=dt;const max=ent.carga?6:(ent.correr?VOO.rapido:VOO.normal)*MOD.voo;const p=cc.getPosition(),pe=p.y-ALT/2;let tx=0,ty=0,tz=0;if(anda){const k=max/forca*(ent.correr?1:.25+.75*forca);tx=ent.x*k;tz=ent.z*k;ty=ent.y*max}ty+=ent.subir*VOO.sobe*(ent.correr?1.5:1);if(!anda)ty+=Math.sin(scene.tempoJogo*1.7)*.12;
  if(pe>VOO.teto-6)ty=Math.min(ty,(VOO.teto-pe)*1.2);[tx,tz]=cercar(p,tx,tz,8);
  const ax=P.vel.x,az=P.vel.z,k=anda?(ent.correr?1.7:2.6):2.2;P.vel.x=suave(P.vel.x,tx,k,dt);P.vel.z=suave(P.vel.z,tz,k,dt);[P.vel.x,P.vel.z]=cercar(p,P.vel.x,P.vel.z,8);P.vel.y=suave(P.vel.y,ty,decolou<.35?1.2:ty*P.vel.y<0?5.5:3.2,dt);
  const s=cc.checkSupport(dt,baixo),ap=s.supportedState===B.CharacterSupportedState.SUPPORTED;if(ap&&decolou>.5&&(ent.subir<0||P.vel.y<-1.2)){P.voando=false;P.noChao=true;pouso=0;forcaPouso=.7;ar=0;afunda.v-=1.4;uma('Land',1.6);P.eventos.voo?.(false,true);P.eventos.pouso?.(.5);return}
  cc.setVelocity(P.vel.clone());cc.integrate(dt,s,V.Zero());const cv=cc.getVelocity();P.vel.x=suave(P.vel.x,cv.x,20,dt);P.vel.z=suave(P.vel.z,cv.z,20,dt);if(Math.abs(cv.y)<Math.abs(P.vel.y))P.vel.y=suave(P.vel.y,cv.y,20,dt);P.noChao=false;ar=0;
  const h=Math.hypot(P.vel.x,P.vel.z),tot=Math.hypot(h,P.vel.y);P.rapidez=h;P.rapidezAr=tot;let g=null;if(ent.olhar!=null)g=ent.olhar;else if(h>1.2)g=Math.atan2(P.vel.x,P.vel.z);else if(anda)g=Math.atan2(ent.x,ent.z);giroVel=g==null?0:virar(g,6,5.5,dt);
  const sn=Math.sin(P.giro),cs=Math.cos(P.giro),fr=P.vel.x*sn+P.vel.z*cs,q=ent.olhar!=null?.25:1,m=rampa(1.5,VOO.normal*1.05,h)*q,el=Math.atan2(P.vel.y,Math.max(h,.01));const af=((P.vel.x-ax)*sn+(P.vel.z-az)*cs)/dt;
  const alvo=(Math.PI/2-el)*m*(h>VOO.normal*1.3?.95:.8)+lim(af*.012,-.3,.25)*(1-m);curva.passo(lim(giroVel*.22*rampa(1,VOO.normal,h),-.75,.75),dt);tombo.passo(lim(alvo,-.35,2.3),dt);inc.x=suave(inc.x,0,8,dt);rol.x=suave(rol.x,0,8,dt);
  posicionar(p,false,dt,tombo.x,curva.x,1);misturar({Idle:0,Walk:0,Run:0,Sprint:0,Fall:0,Hover:1-m,Fly:m},0,0,dt);an.Fly.speedRatio=1+h/VOO.rapido*.8;parado=0;P.altura=pe}
 // depois da animação: olhar, tronco, amortecimento e tecido
 const os=n=>P.ossos.get(n),qx=new Q(),soma=(n,yaw,pit,rl=0)=>{const o=os(n);if(!o?.rotationQuaternion)return;Q.RotationYawPitchRollToRef(yaw,pit,rl,qx);qx.multiplyToRef(o.rotationQuaternion,o.rotationQuaternion)};
 let oy=0,op=0,alvoY=0,alvoP=0,tq=2,sorte=7;const acaso=()=>(sorte=(sorte*16807)%2147483647)/2147483647;const pel=os('pelvis');let segura=0;
 P.pose=(dt,cam,ocupado)=>{if(P.sentado){sentar(P.sentado,dt);return}let ty,tp;const d=volta(cam.giro-P.giro);if(P.posando){ty=tp=0;tq=1.5}else if(parado>2.5&&!ocupado){tq-=dt;if(tq<0){tq=1.8+acaso()*3.5;if(acaso()<.35){alvoY=0;alvoP=0}else{alvoY=(acaso()-.5)*1.5;alvoP=(acaso()-.6)*.4}}ty=alvoY;tp=alvoP}else{tq=1.5;const at=1-rampa(1.5,2.4,Math.abs(d));ty=lim(d,-1.05,1.05)*at*(P.voando?.5:.8)+lim(giroVel*.05,-.3,.3);tp=lim(cam.altura-.12,-.5,.45)*at*.6}
  const k=parado>2.5?3.2:7;oy=suave(oy,ty,k,dt);op=suave(op,tp,k,dt);soma('spine_03',oy*.14,op*.08);soma('neck_01',oy*.32,op*.35);soma('head',oy*.5,op*.55);
  // ombros atrasam em relação ao quadril nas viradas, e o peso muda de perna quando parado
  const tw=tor.passo(lim(giroVel*.035,-.28,.28)*(P.voando?.4:1),dt);soma('spine_01',tw*.5,inc.x*-.25,rol.x*.35);soma('spine_02',tw*.5,inc.x*-.2,rol.x*.3);
  segura=suave(segura,parado>1?1:0,2,dt);if(segura>.01){const t=scene.tempoJogo,z=Math.sin(t*.42)*.5+Math.sin(t*.27+1)*.5;soma('spine_01',z*.035*segura,0,z*.02*segura);soma('spine_03',-z*.03*segura,Math.sin(t*1.35)*.012*segura,-z*.02*segura)}
  const b=afunda.passo(0,dt);if(Math.abs(b)>.0005){const y=lim(b,-.16,.03);soma('spine_01',0,-y*1.3);soma('spine_02',0,-y*1);dobrar(y)}
    if(aceno>0){aceno-=dt;const w=lim(Math.min((2.1-aceno)*4,aceno*4),0,1),n=pel.parent;os('upperarm_r').computeWorldMatrix(true);const o=os('upperarm_r').getAbsolutePosition(),g=P.giro,d=(l,c,f)=>new V(Math.cos(g)*l+Math.sin(g)*f,c,-Math.sin(g)*l+Math.cos(g)*f),L=Math.sin(aceno*9.5)*.09;alcancar(os('upperarm_r'),os('lowerarm_r'),os('hand_r'),o.add(d(-.2+L,.36,.16)),d(-.8,-.5,.1),w);const m=os('middle_01_r');if(m)mirarOsso(os('hand_r'),m,d(L*2.4,1,.05).normalize(),w)}
  };let aceno=0;P.acenar=()=>{aceno=2.1};P.tecido=dt=>{if(!P.sentado)pano.passo(dt)};P.dentro=dentroDe;
 // agacha de verdade: baixa o quadril e dobra joelhos, mantendo os pés no lugar
 const pv=new V(),dobrar=y=>{if(P.voando||!P.noChao||y>=0){return}const pes=['l','r'].map(s=>{const f=os('foot_'+s);f.computeWorldMatrix(true);return[s,f.getAbsolutePosition().clone()]});pel.position.y+=y;pel.computeWorldMatrix(true);for(const[s,q]of pes)alcancar(os('thigh_'+s),os('calf_'+s),os('foot_'+s),q)};
 const alcancar=(cx,jo,pe,q,polo,w=1)=>{for(const n of[cx,jo,pe])n.computeWorldMatrix(true);const a=cx.getAbsolutePosition().clone(),b=jo.getAbsolutePosition().clone(),c=pe.getAbsolutePosition().clone();const l1=V.Distance(a,b),l2=V.Distance(b,c),v=q.subtract(a),d=Math.min(v.length(),(l1+l2)*.999);v.normalize();const ca=lim((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);let h=polo||b.subtract(a);h=h.clone();h.subtractInPlace(v.scale(V.Dot(h,v)));if(h.length()<.02)h=new V(Math.sin(P.giro),0,Math.cos(P.giro));h.normalize();const j=a.add(v.scale(l1*ca)).add(h.scale(l1*Math.sqrt(1-ca*ca)));mirarOsso(cx,jo,j.subtract(a).normalize(),w);mirarOsso(jo,pe,q.subtract(jo.getAbsolutePosition()).normalize(),w)};P.soma=soma;P.alcancar=alcancar;
 // ao volante: S = {pai, w 0..1, quadril, pes[2], maos[2], olhar} com pontos em coordenadas do carro
 const LADOS=['l','r'],mundoDe=(n,p)=>V.TransformCoordinates(p,n.computeWorldMatrix(true)),dirDe=(n,d)=>V.TransformNormal(d,n.computeWorldMatrix(true)).normalize(),i4=new B.Matrix();
 const sentar=(S,dt)=>{const w=S.w,n=S.pai;for(const k of ciclo)an[k].setWeightForAllAnimatables(peso[k]=k==='Idle'?1:.0001);pel.computeWorldMatrix(true);const q=V.Lerp(pel.getAbsolutePosition(),mundoDe(n,S.quadril),w);pel.parent.computeWorldMatrix(true).invertToRef(i4);pel.position.copyFrom(V.TransformCoordinates(q,i4));pel.computeWorldMatrix(true);
  soma('pelvis',0,-.16*w);soma('spine_01',0,-.1*w);soma('spine_02',0,-.04*w);soma('spine_03',0,.03*w);soma('neck_01',S.olhar*.35*w,.12*w);soma('head',S.olhar*.6*w,.12*w);for(const o of['pelvis','spine_01','spine_02','spine_03','neck_01','head'])os(o).computeWorldMatrix(true);
  LADOS.forEach((s,i)=>{const cima=dirDe(n,new V(i?-.12:.12,1,.1)),fora=dirDe(n,new V(i?-.75:.75,-.65,-.1));alcancar(os('thigh_'+s),os('calf_'+s),os('foot_'+s),mundoDe(n,S.pes[i]),cima,w);mirarOsso(os('foot_'+s),os('ball_'+s)||os('foot_'+s).getChildTransformNodes()[0],dirDe(n,new V(0,.35,1)),w);
   alcancar(os('upperarm_'+s),os('lowerarm_'+s),os('hand_'+s),mundoDe(n,S.maos[i]),fora,w);const m=os('middle_01_'+s);if(m)mirarOsso(os('hand_'+s),m,dirDe(n,new V(i?.35:-.35,.45,.8)),w)});
  // a barra do casaco acompanha as coxas em vez de atravessar o banco
  for(const k of['fl','fr','sl','sr','bl','br']){const a=os('saia1_'+k),b=os('saia2_'+k);if(a&&b){mirarOsso(a,b,dirDe(n,new V(0,k[0]==='f'?.12:-.05,k[0]==='b'?.5:1)),w)}}};
 P.sentar=S=>{P.voar(false,true);P.vel.setAll(0);P.rapidez=0;P.sentado=S;cc.shape.filterMembershipMask=0};P.levantar=()=>{if(!P.sentado)return;P.sentado=null;corpo.parent=null;cc.shape.filterMembershipMask=MAGO;ar=0;pouso=9;desdeChao=0};
 return P}
// Gira um osso para que ele aponte numa direção do mundo, depois da animação.
const q1=new Q(),q2=new Q(),q3=new Q();
export function mirarOsso(osso,filho,dir,peso){if(peso<=.001)return;osso.computeWorldMatrix(true);filho.computeWorldMatrix(true);const a=osso.getAbsolutePosition(),d=filho.getAbsolutePosition().subtract(a).normalize();const eixo=V.Cross(d,dir),w=1+V.Dot(d,dir);q1.set(eixo.x,eixo.y,eixo.z,Math.max(w,1e-4)).normalize();Q.SlerpToRef(Q.Identity(),q1,peso,q2);
 const pai=osso.parent;pai.getWorldMatrix().decompose(undefined,q3,undefined);const inv=Q.Inverse(q3);osso.rotationQuaternion=inv.multiply(q2).multiply(q3).multiply(osso.rotationQuaternion);osso.computeWorldMatrix(true);for(const c of osso.getChildTransformNodes?.()||[])c.computeWorldMatrix(true)}
