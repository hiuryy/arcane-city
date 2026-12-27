// Esgrima: golpes descritos por quadros-chave da mão e da lâmina, iguais para o mago e para a Sentinela.
// Tudo no referencial do corpo: origem entre os ombros, x para a esquerda, y para cima, z para a frente.
import * as B from './bab.js';import {mirarOsso} from './personagem.js';const V=B.Vector3,Q=B.Quaternion;
const rampa=x=>x*x*(3-2*x),suave=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
// quadro: tempo, mão (x,y,z), direção da lâmina (x,y,z), giro do tronco, inclinação do tronco
const G=(ativo,fim,q,o={})=>({ativo,fim,q,...o});
export const GOLPES={
 // mago: três golpes que se emendam
 m1:G([.15,.27],.46,[[.12,-.4,.13,.02,-.45,.72,-.55,-.55,.02],[.2,-.02,-.04,.5,-.12,.22,.97,.05,.14],[.28,.36,-.3,.26,.9,-.3,.25,.5,.2],[.46,.1,-.32,.34,.5,.55,.65,.2,.08]],{dano:9,avanco:2.6}),
 m2:G([.13,.25],.46,[[.11,.34,-.02,.24,.75,.55,-.4,.55,.04],[.18,.02,-.06,.52,.2,.06,.98,.05,.1],[.26,-.46,-.12,.24,-.92,-.05,.35,-.5,.1],[.46,-.28,-.28,.32,-.2,.75,.6,-.12,.06]],{dano:9,avanco:2.4}),
 m3:G([.24,.36],.68,[[.2,-.14,.42,.02,-.05,.45,-.9,-.18,-.16],[.29,-.08,.12,.52,0,.5,.86,.08,.2],[.36,-.02,-.44,.44,.06,-.42,.9,.14,.42],[.5,-.02,-.44,.42,.06,-.36,.9,.12,.38],[.68,-.2,-.3,.34,.1,.8,.55,0,.05]],{dano:17,avanco:3.4,forte:true}),
 // Sentinela: preparo longo e visível (a lâmina acende), golpe rápido
 s1:G([.62,.76],1.2,[[.4,-.46,.2,-.04,-.55,.72,-.45,-.6,-.04],[.58,-.48,.22,-.08,-.6,.68,-.5,-.68,-.05],[.68,-.02,-.02,.52,-.1,.2,.97,.05,.14],[.78,.4,-.32,.24,.92,-.25,.25,.55,.22],[1,.4,-.32,.24,.92,-.25,.25,.5,.2],[1.2,-.2,-.3,.32,.1,.85,.5,0,.03]],{dano:13,avanco:3.6,marca:.4}),
 s2:G([.5,.64],1.1,[[.32,.36,.02,.2,.75,.5,-.5,.6,0],[.46,.38,.04,.16,.78,.45,-.55,.66,0],[.56,.02,-.05,.52,.2,.05,.98,.05,.1],[.66,-.5,-.14,.2,-.94,-.05,.3,-.55,.12],[.86,-.5,-.14,.2,-.94,-.05,.3,-.5,.12],[1.1,-.2,-.3,.32,.1,.85,.5,0,.03]],{dano:12,avanco:3.2,marca:.3}),
 s3:G([.86,1],1.65,[[.5,-.12,.5,.02,-.05,.4,-.92,-.1,-.2],[.8,-.12,.54,-.02,-.05,.32,-.95,-.12,-.25],[.92,-.06,.12,.55,0,.45,.9,.05,.22],[1,-.02,-.5,.46,.05,-.42,.9,.1,.5],[1.36,-.02,-.5,.46,.05,-.42,.9,.1,.48],[1.65,-.2,-.3,.32,.1,.85,.5,0,.03]],{dano:22,avanco:4.4,marca:.5,forte:true})};
export const POSES={
 guarda:[-.22,-.3,.32,.12,.84,.52,-.1,.05],defesa:[-.04,-.02,.42,.88,.42,.05,.1,.04],lado:[-.27,-.52,.1,-.12,-.42,.9,0,.02],saudar:[-.04,-.16,.32,.02,1,.02,0,0],
 descanso:[-.02,-.5,.27,.01,-1,.03,0,.02],tonto:[-.32,-.52,.12,-.3,-.85,.42,.15,.42],lancar:[-.34,-.36,.08,-.3,.7,.3,-.35,.02]};
export function criarBraco(pose='guarda'){const p=POSES[pose];const A={h:new V(p[0],p[1],p[2]),d:new V(p[3],p[4],p[5]).normalize(),giro:p[6],inc:p[7],nome:null,g:null,t:0,vel:1,acertou:false};let ini=null;
 A.iniciar=(n,vel=1)=>{A.nome=n;A.g=GOLPES[n];A.t=0;A.vel=vel;A.acertou=false;ini=[0,A.h.x,A.h.y,A.h.z,A.d.x,A.d.y,A.d.z,A.giro,A.inc]};A.parar=()=>{A.g=null;A.nome=null};
 A.naJanela=()=>!!A.g&&A.t>=A.g.ativo[0]&&A.t<=A.g.ativo[1];
 A.passo=(dt,pose,k=13)=>{if(A.g){A.t+=dt*A.vel;if(A.t>=A.g.fim)A.parar()}
  if(A.g){const q=A.g.q;let i=0;while(i<q.length-1&&q[i][0]<A.t)i++;const b=q[i],a=i?q[i-1]:ini,u=Math.min(1,Math.max(0,(A.t-a[0])/(b[0]-a[0]))),corte=A.t>A.g.ativo[0]-.05&&A.t<A.g.ativo[1]+.03,s=corte?u:rampa(u),m=j=>a[j]+(b[j]-a[j])*s;A.h.set(m(1),m(2),m(3));A.d.set(m(4),m(5),m(6));if(A.d.lengthSquared()<.01)A.d.set(0,1,0);A.d.normalize();A.giro=m(7);A.inc=m(8)}
  else{const p=typeof pose==='string'?POSES[pose]:pose,s=1-Math.exp(-k*dt);A.h.x+=(p[0]-A.h.x)*s;A.h.y+=(p[1]-A.h.y)*s;A.h.z+=(p[2]-A.h.z)*s;A.d.x+=(p[3]-A.d.x)*s;A.d.y+=(p[4]-A.d.y)*s;A.d.z+=(p[5]-A.d.z)*s;A.d.normalize();A.giro+=(p[6]-A.giro)*s;A.inc+=(p[7]-A.inc)*s}};
 return A}
// rotação que leva o par (y,z aproximado) para as direções pedidas
export function orientar(y,z,r=new Q()){const a=y.normalizeToNew();let x=V.Cross(a,z);if(x.lengthSquared()<1e-5)x=V.Cross(a,Math.abs(a.y)<.9?V.Up():V.Forward());x.normalize();const f=V.Cross(x,a);B.Quaternion.RotationQuaternionFromAxisToRef(x,a,f,r);return r}
const tmp=new Q();function girarMundo(osso,rot,w){const q=w<1?Q.Slerp(Q.Identity(),rot,w):rot;osso.parent.getWorldMatrix().decompose(undefined,tmp,undefined);osso.rotationQuaternion=Q.Inverse(tmp).multiply(q).multiply(tmp).multiply(osso.rotationQuaternion);osso.computeWorldMatrix(true);for(const c of osso.getChildTransformNodes())c.computeWorldMatrix(true)}
// o corpo do mago: tronco, braço da espada, dedos fechados no punho e a espada na mão
// base de esgrima: joelhos soltos, um pé à frente do outro, só enquanto o mago está parado
export function firmarPernas(P,w,baixa=.03){if(w<.02)return;const os=n=>P.ossos.get(n),s=Math.sin(P.giro),k=Math.cos(P.giro),m=(x,y,z)=>new V(x*k+z*s,y,-x*s+z*k);const pv=os('pelvis');pv.computeWorldMatrix(true);const c=pv.getAbsolutePosition().clone(),pes=['l','r'].map(l=>{const f=os('foot_'+l);f.computeWorldMatrix(true);return{l,f,y:f.getAbsolutePosition().y,q:f.absoluteRotationQuaternion.clone()}});c.y-=baixa*w;pv.setAbsolutePosition(c);pv.computeWorldMatrix(true);
 for(const{l,f,y,q}of pes){const e=l==='l'?1:-1,a=c.add(m(e*.13,0,e*(e>0?.1:.17)));a.y=y;P.alcancar(os('thigh_'+l),os('calf_'+l),f,a,m(e*.25,0,1),w);f.computeWorldMatrix(true);girarMundo(f,q.multiply(Q.Inverse(f.absoluteRotationQuaternion)),w)}}
export function posarMago(P,A,espada,w,lancando,alvo,escudo){const os=n=>P.ossos.get(n);for(const n of['spine_01','spine_02','spine_03'])P.soma(n,A.giro*.36*w,A.inc*.36*w);for(const n of['neck_01','head'])P.soma(n,-A.giro*.42*w,-A.inc*.3*w);os('spine_01').computeWorldMatrix(true);for(const n of os('spine_01').getChildTransformNodes(false))n.computeWorldMatrix(true);
 const e=os('upperarm_l').getAbsolutePosition(),d=os('upperarm_r').getAbsolutePosition(),c=e.add(d).scale(.5),s=Math.sin(P.giro),k=Math.cos(P.giro),m=(x,y,z)=>new V(x*k+z*s,y,-x*s+z*k);
 const alvoMao=c.add(m(A.h.x,A.h.y,A.h.z)),lam=m(A.d.x,A.d.y,A.d.z);P.alcancar(os('upperarm_r'),os('lowerarm_r'),os('hand_r'),alvoMao,m(-.75,-.75,-.3),w);
 const mao=os('hand_r'),md=os('middle_01_r'),pos=n=>os(n).getAbsolutePosition();for(const n of['middle_01_r','index_01_r','pinky_01_r'])os(n).computeWorldMatrix(true);
 {const f=pos('hand_r').subtract(pos('lowerarm_r')).normalize();let b1=f.subtract(lam.scale(V.Dot(f,lam)*.999));if(b1.length()<.25)b1.addInPlace(m(0,-.3,.4));b1.subtractInPlace(lam.scale(V.Dot(b1,lam)));b1.normalize();
  const a1=pos('middle_01_r').subtract(pos('hand_r')).normalize(),ao=pos('index_01_r').subtract(pos('pinky_01_r')),de=orientar(ao.subtract(a1.scale(V.Dot(ao,a1))),a1),para=orientar(lam,b1);girarMundo(mao,para.multiply(Q.Inverse(de)),w);
  const palma=V.Cross(lam,b1).normalize();for(const f of['index','middle','ring','pinky']){const a=os(f+'_01_r'),b=os(f+'_02_r');if(a&&b){mirarOsso(a,b,palma.scale(.85).add(b1.scale(.3)).normalize(),w);const c=os(f+'_03_r')||b.getChildTransformNodes(true)[0];if(c)mirarOsso(b,c,b1.scale(-.8).add(palma.scale(.45)).normalize(),w)}}
  if(espada){const p=pos('hand_r').add(b1.scale(.075)).add(palma.scale(.035));espada.position.copyFrom(p);const x=b1;const z=V.Cross(x,lam).normalize();Q.RotationQuaternionFromAxisToRef(V.Cross(lam,z).normalize(),lam,z,espada.rotationQuaternion);espada.computeWorldMatrix(true)}}
 // mão livre: aponta o feitiço, ou reforça a defesa
 if(lancando>.02&&alvo){const o=pos('upperarm_l'),v=alvo.subtract(o).normalize();P.alcancar(os('upperarm_l'),os('lowerarm_l'),os('hand_l'),o.add(v.scale(.5)),m(.7,-.7,0),Math.min(1,lancando*1.6)*w);mirarOsso(os('hand_l'),os('middle_01_l'),v.add(new V(0,.6,0)).normalize(),Math.min(1,lancando*1.6)*w*.9)}
 else if(escudo>.02){P.alcancar(os('upperarm_l'),os('lowerarm_l'),os('hand_l'),c.add(m(.2,-.02,.36)),m(.7,-.7,0),escudo*w*.85)}}
// rastro de luz atrás da lâmina
const S=B.Effect.ShadersStore,cab='precision highp float;';
S.corteVertexShader=cab+'attribute vec3 position;attribute vec2 uv;uniform mat4 viewProjection;varying vec2 u;void main(){u=uv;gl_Position=viewProjection*vec4(position,1.);}';
S.corteFragmentShader=cab+'varying vec2 u;uniform vec4 cor;void main(){float a=u.x*u.x*smoothstep(0.,.5,u.y)*(1.-.35*smoothstep(.9,1.,u.y));gl_FragColor=vec4(mix(cor.rgb,vec3(1.),pow(u.y,6.)*.5*u.x)*a*cor.a,1.);}';
export function criarRastro(scene,nome,cor){const N=14,m=new B.Mesh('corte_'+nome,scene),ps=new Float32Array(N*6),uv=new Float32Array(N*4),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);const vd=new B.VertexData();vd.positions=ps;vd.uvs=uv;vd.indices=ix;vd.applyToMesh(m,true);
 const mt=new B.ShaderMaterial('corte_'+nome,scene,'corte',{attributes:['position','uv'],uniforms:['viewProjection','cor'],needAlphaBlending:true});mt.backFaceCulling=false;mt.disableDepthWrite=true;mt.alphaMode=B.Constants.ALPHA_ONEONE;mt.setColor4('cor',cor);m.material=mt;m.alwaysSelectAsActiveMesh=true;m.isPickable=false;m.setEnabled(false);let h=[],forca=0;const R={malha:m};
 R.passo=(dt,base,ponta,on)=>{forca=on?1:Math.max(0,forca-dt*6);if(!on&&forca<=0){if(m.isEnabled())m.setEnabled(false);h=[];return}for(const a of h)a.t+=dt;if(on)h.unshift({a:base.clone(),b:ponta.clone(),t:0});h=h.filter(a=>a.t<.17).slice(0,N);if(h.length<2){m.setEnabled(false);return}
  // amostras suavizadas entre os quadros, para a curva não ficar quebrada
  for(let i=0;i<N;i++){const f=i/(N-1)*(h.length-1),k=Math.min(h.length-2,f|0),u=f-k,A=h[Math.max(0,k-1)],p=h[k],q=h[k+1],Z=h[Math.min(h.length-1,k+2)],a=V.CatmullRom(A.a,p.a,q.a,Z.a,u),b=V.CatmullRom(A.b,p.b,q.b,Z.b,u);const e=(1-i/(N-1))*forca;ps.set([a.x,a.y,a.z,b.x,b.y,b.z],i*6);uv.set([e,0,e,1],i*4)}
  m.updateVerticesData('position',ps);m.updateVerticesData('uv',uv);m.setEnabled(true)};return R}
