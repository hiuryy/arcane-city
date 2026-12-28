// Vida do bairro: catorze moradores com rotina. Andam pelas calçadas, varrem, leem, sentam, conversam entre si e reparam no mago.
import * as B from './bab.js';import {criarGente} from './gente.js';import {criarRotas,chao,altura} from './rotas.js';import {LUGARES} from './lugares.js';import {GUIA,CARRO,FIXO} from './fisica.js';import {PESSOAS,PAPOS,CURTAS} from './falas.js';
const V=B.Vector3,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),sorte=(a,b)=>a+Math.random()*(b-a),um=l=>l[Math.random()*l.length|0],volta=a=>((a+3*Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
// bancos do bairro: x, altura do piso, z, lado para onde se senta
export const BANCOS=[[-6.9,.14,-22,1.5708],[6.9,.14,-3,-1.5708],[-7,.14,38,1.5708],[7.1,.14,21.5,-1.5708],[-15.5,.01,11.2,0],[-15.5,.01,24.7,3.1416],[-6.6,.01,79,.7854],[6.6,.01,79,-.7854],[-6.6,.01,89,2.3562],[6.6,.01,89,-2.3562],[14.5,.01,84,-1.5708],[25.5,.01,84,1.5708],[45.8,.14,21,-1.5708],[33.8,.14,46,1.5708],[27.6,.14,-34.7,3.1416],[21.6,.14,-47.2,0]];
const porta=(id,g,t=[14,26],lat=0,dist=1.35)=>{const l=LUGARES[id];return{x:l.p[0]+l.n[0]*dist+l.n[1]*lat,z:l.p[1]+l.n[1]*dist+l.n[0]*lat,ry:Math.atan2(l.n[0],l.n[1]),g,t}};
const em=(x,z,ry,g='Idle',t=[10,20])=>({x,z,ry,g,t}),banco=(i,lado,t=[22,40])=>({banco:i,lado,g:'Senta',t}),com=id=>({com:id}),entra=(id,t=[14,24])=>{const l=LUGARES[id];return{entra:id,x:l.p[0]+l.n[0]*1.35,z:l.p[1]+l.n[1]*1.35,ry:Math.atan2(-l.n[0],-l.n[1]),g:'Idle',t}};
// onde cada um trabalha: é para lá que a pessoa entra depois de um pedido resolvido
export const CASA={celeste:'padaria',otavio:'cafe',anselmo:'relojoaria',livia:'livraria',nara:'musgo',iris:'violas',tome:'bussola',zuleica:'luas',cirilo:'chapelaria',beto:'faisca'};
// o dia de cada um: a lista se repete enquanto a cidade está aberta
const ROTINA={
 celeste:[porta('padaria','Varre',[18,28],1.1),porta('padaria','Maos'),com('otavio'),entra('padaria'),porta('padaria','Varre',[16,24],-1.4),em(6.4,-24,-1.57,'Idle',[8,14]),com('anselmo')],
 otavio:[porta('cafe','Maos'),porta('cafe','Varre',[16,24],1.6,1.7),com('celeste'),entra('cafe'),banco(0,-.45),com('livia')],
 anselmo:[porta('relojoaria','Maos'),banco(0,.45,[26,44]),porta('lume','Idle',[10,16],.8),com('beto'),entra('relojoaria'),porta('relojoaria','Idle',[8,14],.7)],
 livia:[porta('livraria','Livro',[22,34],.9),com('celeste'),porta('corvo','Idle',[12,18],.6),em(4,92.5,-2.6,'Livro',[18,30]),com('baltazar'),entra('livraria')],
 baltazar:[em(-4.4,91.5,2.7,'Livro',[24,36]),em(3.4,78.2,.4,'Idle',[14,22]),com('dora'),porta('bussola','Idle',[12,18],1),com('tome')],
 nara:[porta('musgo','Varre',[16,26],1.2),porta('musgo','Maos',[10,18],-.8),porta('floreira','Maos',[18,28],.6),entra('musgo'),banco(3,.45),com('zuleica')],
 iris:[porta('violas','Maos',[14,22],.7),banco(13,-.45),com('cirilo'),porta('cordas','Idle',[14,22],.7),em(9.5,82,-1.57,'Idle',[12,20]),entra('violas')],
 tome:[porta('bussola','Maos',[14,24],-.8),com('beto'),em(20.5,20,0,'Livro',[18,28]),em(-9.2,84,1.57,'Idle',[16,26]),com('valdemar'),entra('bussola')],
 zuleica:[porta('luas','Varre',[18,28],1.2),porta('luas','Maos',[12,20],-.7),com('cirilo'),porta('faisca','Idle',[10,16],-.9),entra('luas')],
 cirilo:[porta('chapelaria','Maos',[14,24],.8),com('zuleica'),porta('corvo','Idle',[12,20],-.7),em(34.2,62,2.4,'Idle',[12,18]),com('iris'),entra('chapelaria')],
 beto:[porta('faisca','Maos',[14,24],.8),banco(12,.45),porta('casca','Idle',[10,16],.8),com('guiomar'),entra('faisca'),porta('faisca','Idle',[8,14],-.8)],
 guiomar:[em(7,-7.2,1.57,'Maos',[7,11]),porta('alfaiataria','Idle',[6,9]),em(-6.6,49.6,-1.57,'Maos',[7,11]),com('valdemar'),em(46.6,57,1.57,'Maos',[7,11]),porta('luas','Idle',[6,9],1),em(33.5,-3.2,-1.57,'Maos',[7,11]),com('beto')],
 dora:[em(5.2,78,-.6,'Livro',[18,28]),com('baltazar'),em(-3.2,66.5,3.14,'Idle',[10,16]),porta('biblioteca','Idle',[12,20],2.6,3),com('livia'),em(-2.2,54.5,0,'Livro',[14,22])],
 valdemar:[banco(6,.45,[30,50]),em(-4.9,86,1.9,'Idle',[14,22]),com('dora'),banco(11,-.45,[26,40]),em(4.8,84.5,-1.57,'Idle',[12,20])]};
export function criarMoradores(scene,k){const{F,M,P,C,D,X,G,I,T,Fe,som,Re}=k;const Ge={pronto:false,todos:[],por:{},eventos:{}};let N=null,R=null,t=0;const olhoMago=new V(),aux=new V(),aux2=new V();
 // ---------- adereços ----------
 const mt=new B.PBRMaterial('adereco',scene);mt.metallic=0;mt.roughness=.85;mt.metadata={};
 const pinta=(m,c)=>{const n=m.getTotalVertices(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([c[0],c[1],c[2],1],i*4);m.setVerticesData('color',a);return m};
 const junta=(nome,l)=>{const m=B.Mesh.MergeMeshes(l,true,true);m.name=nome;m.material=mt;m.hasVertexAlpha=false;m.isPickable=false;m.receiveShadows=true;m.setEnabled(false);return m};
 const caixa=(w,h,d,x,y,z,c,rz=0)=>{const m=B.CreateBox('p',{width:w,height:h,depth:d},scene);m.rotation.z=rz;m.position.set(x,y,z);m.bakeCurrentTransformIntoVertices();return pinta(m,c)};
 let vassoura=null,livro=null;const aderecos=()=>{const cabo=B.CreateCylinder('p',{height:1.12,diameter:.026,tessellation:7},scene);cabo.position.y=.86;cabo.bakeCurrentTransformIntoVertices();const palha=B.CreateCylinder('p',{height:.3,diameterTop:.05,diameterBottom:.2,tessellation:10},scene);palha.position.y=.15;palha.bakeCurrentTransformIntoVertices();const laco=B.CreateCylinder('p',{height:.035,diameter:.075,tessellation:9},scene);laco.position.y=.285;laco.bakeCurrentTransformIntoVertices();
  vassoura=junta('vassoura',[pinta(cabo,[.3,.17,.08]),pinta(palha,[.62,.42,.15]),pinta(laco,[.4,.06,.04])]);const l=[];for(const s of[-1,1]){l.push(caixa(.155,.008,.22,s*.076,.0,0,[.26,.06,.05],s*.2),caixa(.145,.016,.205,s*.072,.012,0,[.83,.76,.6],s*.2))}livro=junta('livro_aberto',l)};
 const prop=r=>{const quer=r.m.nivel>=0&&r.m.gesto===r.gesto?(r.gesto==='Varre'?'v':r.gesto==='Livro'?'l':''):'';if(!quer||r.m.mistura<.5){r.prop?.setEnabled(false);r.prop=null;return}const o=quer==='v'?(r.pv||=vassoura.clone('vassoura_'+r.id)):(r.pl||=livro.clone('livro_'+r.id));if(r.prop!==o){r.prop?.setEnabled(false);r.prop=o;o.setEnabled(true);o.rotationQuaternion=new B.Quaternion()}
  const a=r.m.osso('hand_l',aux),b=r.m.osso('hand_r',aux2);if(quer==='v'){const alto=a.y>b.y?a:b,baixo=a.y>b.y?b:a,d=alto.subtract(baixo).normalize();const h=(baixo.y-r.m.p.y-.01)/Math.max(.35,d.y);o.position.copyFrom(baixo).subtractInPlace(d.scale(h));B.Quaternion.FromUnitVectorsToRef(V.UpReadOnly,d,o.rotationQuaternion)}
  else{const s=Math.sin(r.m.giro),c=Math.cos(r.m.giro);o.position.set((a.x+b.x)/2+s*.07,(a.y+b.y)/2+.035,(a.z+b.z)/2+c*.07);B.Quaternion.RotationYawPitchRollToRef(r.m.giro,-.55,0,o.rotationQuaternion)}};
 // ---------- balões de fala ----------
 const casa=document.querySelector('#baloes'),baloes=[0,1,2,3,4].map(()=>{const e=document.createElement('p');casa?.append(e);return{e,r:null,t:0}});
 Ge.balao=(r,txt,seg)=>{const b=baloes.find(x=>x.r===r)||baloes.find(x=>!x.r)||baloes.reduce((a,x)=>x.t<a.t?x:a);b.r=r;b.t=seg||1.6+txt.length*.055;b.e.textContent=txt;r.m.falando=Math.min(b.t,.5+txt.length*.055)};Ge.calar=r=>{for(const b of baloes)if(b.r===r)b.t=0};
 const mostrarBaloes=dt=>{const W=scene.getEngine().getRenderWidth(),H=scene.getEngine().getRenderHeight(),q=C.cam.position;for(const b of baloes){if(!b.r)continue;b.t-=dt;const m=b.r.m;aux.set(m.p.x,m.p.y+m.altura+.42,m.p.z);const d=V.Distance(aux,q);let on=b.t>0&&m.nivel>=0&&d<13&&!Ge.falando;if(on){const s=V.Project(aux,B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),{x:0,y:0,width:1,height:1});on=s.z>0&&s.z<1&&s.x>.04&&s.x<.96&&s.y>.04&&s.y<1;if(on)b.e.style.transform=`translate(-50%,-100%) translate(${(s.x*innerWidth).toFixed(1)}px,${(s.y*innerHeight).toFixed(1)}px) scale(${lim(1.12-d*.03,.76,1).toFixed(2)})`}b.e.classList.toggle('vista',on);if(b.t<=0)b.r=null}};
 // ---------- cada morador ----------
 const chaoDe=(x,z,y)=>{const c=chao(x,z);return c?altura(c):y};
 const ponto=p=>{if(p.banco==null)return p;const b=BANCOS[p.banco],s=Math.sin(b[3]),c=Math.cos(b[3]);return{x:b[0]+c*p.lado+s*.72,z:b[2]-s*p.lado+c*.72,ry:b[3],g:'Senta',t:p.t,assento:{x:b[0]+c*p.lado+s*.06,y:b[1],z:b[2]-s*p.lado+c*.06}}};
 const gesto=(r,g,seg,rit)=>{r.gesto=g;r.m.fazer(g,seg,rit)};
 const parar=r=>{r.rota=null;if(r.pedido){R.desistir(r.pedido);r.pedido=null}};
 const levantar=r=>{if(!r.sentado)return;r.sentado=false;const a=r.at;r.desliza={x:a.x,z:a.z,y:chaoDe(a.x,a.z,r.m.p.y)}};
 const irPara=(r,x,z,ok,extra)=>{if(!chao(x,z)){const q=R.perto(x,z);if(q){x=q.x;z=q.z}}parar(r);r.fura=0;r.px=1e9;levantar(r);r.estado='anda';r.alvo={x,z,ok};gesto(r,'Idle');r.pedido=R.pedir(r.desliza?.x??r.m.p.x,r.desliza?.z??r.m.p.z,x,z,s=>{r.pedido=null;if(!s||!s.length){r.falhou=(r.falhou||0)+1;r.rota=null;ok(false);return}r.rota=s;r.i=0;r.preso=0},extra)};
 const comecar=(r,p)=>{r.at=p;r.estado='faz';r.resta=sorte(...p.t)*.62;r.ry=p.ry;if(p.assento){r.sentado=true;r.desliza=p.assento}gesto(r,p.g,p.assento?.7:.45)};
 const livre=o=>o&&o.estado==='faz'&&!o.longe&&!(o.aqui>22)&&!(o.aceno>0),visitado=r=>Ge.todos.some(x=>x.visita===r&&x.estado==='anda'&&dist(x,r)<24);
 const proximo=(r,sai=r.longe)=>{r.visita=null;r.segurou=0;r.n=(r.n+1)%r.lista.length;let p=r.lista[r.n];if(r.longe){r.longe=false;for(let i=0;i<4&&!p.com&&!p.entra;i++){const q=ponto(p);if(Math.hypot(q.x-r.m.p.x,q.z-r.m.p.z)>4)break;r.n=(r.n+1)%r.lista.length;p=r.lista[r.n]}}if(p.com){let o=Ge.por[p.com];const la=x=>!sai||dist(r,x)>4;if(!livre(o)||!la(o)||visitado(o)||dist(r,o)>70){const l=Ge.todos.filter(x=>x!==r&&livre(x)&&la(x)&&!visitado(x)&&dist(r,x)<38&&x!==r.ultimo);o=l.length?um(l):null}if(!o){r.pulou=(r.pulou||0)+1;if(r.pulou<r.lista.length){proximo(r,sai);return}r.pulou=0;r.estado='faz';r.resta=4;gesto(r,'Idle');return}r.pulou=0;r.visita=r.ultimo=o;const a=o.m.giro+sorte(-.45,.45),L=o.sentado?1.35:1.15;let x=o.m.p.x+Math.sin(a)*L,z=o.m.p.z+Math.cos(a)*L;const q=R.perto(x,z);irPara(r,q?.x??x,q?.z??z,ok=>{r.visita=null;if(ok&&livre(o)&&dist(r,o)<2.6)conversar(r,o);else proximo(r)});return}
  r.pulou=0;if(p.entra){if(Ge.precisa?.(r.id)){r.pulou=1;const l=r.lista,i=l.findIndex((x,i)=>i!==r.n&&!x.com&&!x.entra);r.n=i;return ir(r,l[i])}return entrar(r,p)}ir(r,p)};
 const ir=(r,p)=>{const q=ponto(p),a=R.perto(q.x,q.z);irPara(r,q.assento?a.x:q.x,q.assento?a.z:q.z,ok=>ok?comecar(r,{...q,x:r.m.p.x,z:r.m.p.z}):proximo(r))};
 const entrar=(r,p)=>irPara(r,p.x,p.z,ok=>{const l=LUGARES[p.entra];if(!ok||Math.hypot(r.m.p.x-p.x,r.m.p.z-p.z)>1.6){proximo(r);return}r.estado='porta';r.at=p;r.alvo=null;r.dentro=false;r.vao={x:l.p[0]-l.n[0]*.12,z:l.p[1]-l.n[1]*.12};r.fora={x:r.m.p.x,z:r.m.p.z};r.resta=sorte(...p.t);gesto(r,'Walk',.2)});
 const sino=r=>{const p=P.corpo.position;if(Math.hypot(p.x-r.m.p.x,p.z-r.m.p.z)<13)som?.brilho?.([1568,2093],.03)};
 // atravessa a porta andando, some lá dentro e volta pelo mesmo caminho
 const naPorta=(r,dt)=>{const m=r.m,a=r.saindo?r.fora:r.vao,dx=a.x-m.p.x,dz=a.z-m.p.z,L=Math.hypot(dx,dz);if(L<.06){if(r.saindo){r.saindo=false;r.estado='faz';r.at={...r.at,g:'Idle',ry:m.giro};r.ry=m.giro;r.resta=.4;gesto(r,'Idle')}else{r.estado='dentro';r.v=0;sino(r)}return}const g=Math.atan2(dx,dz),e=volta(g-m.giro);m.giro+=lim(e,-6*dt,6*dt);if(Math.abs(e)>.9)return;const s=Math.min(L,1.15*dt);m.p.x+=dx/L*s;m.p.z+=dz/L*s;m.ritmo=.8;if(r.gesto!=='Walk')gesto(r,'Walk',.2)};
 const sair=r=>{r.saindo=true;r.estado='porta';r.m.giro=volta(r.at.ry+Math.PI);sino(r)};
 // depois do pedido resolvido a pessoa volta para o próprio estabelecimento
 Ge.irParaCasa=r=>{if(r?.estado==='prosa')r.casa=!!CASA[r.id]};
 const dist=(a,b)=>Math.hypot(a.m.p.x-b.m.p.x,a.m.p.z-b.m.p.z),rumo=(a,b)=>Math.atan2(b.m.p.x-a.m.p.x,b.m.p.z-a.m.p.z);
 // conversa entre dois: um fala, o outro escuta
 const gp=(r,g,s)=>gesto(r,r.sentado?'Senta':g,s);const conversar=(a,b)=>{const l=PAPOS[a.id+'+'+b.id]||PAPOS[b.id+'+'+a.id]&&PAPOS[b.id+'+'+a.id].map(x=>[1-x[0],x[1]])||um(PAPOS.geral);const p={a,b,l,i:-1,t:.7,volta:b.resta};a.papo=b.papo=p;a.estado=b.estado='conversa';b.volta={at:b.at,resta:Math.max(3,b.resta)};a.volta=null;a.ry=rumo(a,b);b.ry=rumo(b,a);gp(a,'Idle');gp(b,'Idle');if(b.sentado)b.ry=b.at.ry;papos.add(p)};const papos=new Set();
 const acabar=p=>{papos.delete(p);for(const r of[p.a,p.b]){r.papo=null;if(r.estado!=='conversa')continue;if(r.volta){r.estado='faz';r.resta=r.volta.resta;r.ry=r.at.ry;gesto(r,r.at.g);r.volta=null}else{r.estado='faz';r.resta=.6;gesto(r,'Idle')}}};
 const papear=dt=>{for(const p of papos){p.t-=dt;if(p.t>0)continue;p.i++;if(p.i>=p.l.length){acabar(p);continue}const[q,x]=p.l[p.i],f=q?p.b:p.a,o=q?p.a:p.b,d=1.9+x.length*.052;p.t=d+.5;gp(f,Math.random()<.5?'Fala1':'Fala2',.4);gp(o,'Idle',.5);Ge.balao(f,x,d)}};
 // o mago conversa: o morador para o que faz e se vira
 Ge.prender=r=>{if(r.papo)acabar(r.papo);r.guardado={estado:r.estado,alvo:r.alvo,resta:r.resta,at:r.at,sentado:r.sentado,g:r.gesto};if(r.estado==='anda')parar(r);r.estado='prosa';Ge.calar(r);const p=P.corpo.position;r.ry=r.sentado?r.ry:Math.atan2(p.x-r.m.p.x,p.z-r.m.p.z);gesto(r,r.sentado?'Senta':'Idle')};
 Ge.soltar=r=>{const g=r.guardado;r.guardado=null;r.saudou=t;if(!g)return;if(r.casa&&!Ge.precisa?.(r.id)){r.casa=false;const p=entra(CASA[r.id],[18,30]);r.visita=null;entrar(r,p);return}r.casa=false;if(g.estado==='anda'&&g.alvo){irPara(r,g.alvo.x,g.alvo.z,g.alvo.ok)}else{r.estado='faz';r.longe=true;r.resta=sorte(1.5,r.sentado?5:3);if(r.at){r.ry=r.at.ry;gesto(r,r.at.g)}}};
 Ge.gesto=gesto;
 const fechado=r=>r.estado==='dentro'||r.estado==='porta';
 const olhos=q=>{const p=P.corpo.position;return q.set(p.x,p.y+1.62,p.z)};
 // andar pela rota, desviando de gente, do mago e dos carros
 const carroVindo=(x,z)=>{const c=D.atual;if(!c||Math.abs(c.vel)<1.5)return false;const s=Math.sign(c.vel),dx=x-c.p.x,dz=z-c.p.z,f=(dx*Math.sin(c.giro)+dz*Math.cos(c.giro))*s,l=Math.abs(dx*Math.cos(c.giro)-dz*Math.sin(c.giro));return f>-1.5&&f<5+Math.abs(c.vel)*1.7&&l<2.6};
 const caminhar=(r,dt)=>{const m=r.m;if(!r.rota){return 0}let a=r.rota[r.i];while(a&&Math.hypot(a.x-m.p.x,a.z-m.p.z)<(a.justo||r.i===r.rota.length-1?.12:.4)){r.i++;a=r.rota[r.i]}if(!a){const ok=r.alvo.ok;r.rota=null;r.alvo=null;gesto(r,'Idle');ok(true);return 0}
  let dx=a.x-m.p.x,dz=a.z-m.p.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;let quer=r.pressa;const aqui=chao(m.p.x,m.p.z),la=chao(m.p.x+dx*.7,m.p.z+dz*.7);
  if(aqui===2)quer=Math.max(quer,carroVindo(m.p.x,m.p.z)?3:1.5);else if(la===2&&carroVindo(m.p.x+dx*2,m.p.z+dz*2)&&(r.espera=(r.espera||0)+dt)<5){quer=0}else r.espera=0;
  let sx=0,sz=0;if(r.atravessa>0)r.atravessa-=dt;else for(const o of Ge.todos){if(o===r||o.estado==='dentro')continue;const x=m.p.x-o.m.p.x,z=m.p.z-o.m.p.z,d=Math.hypot(x,z);if(d>1.25||d<.01||x*dx+z*dz>.2)continue;const f=(1.25-d)*1.5;sx+=x/d*f-dz*f*.7;sz+=z/d*f+dx*f*.7}
  const p=P.corpo.position,mx=m.p.x-p.x,mz=m.p.z-p.z,md=Math.hypot(mx,mz);if(r.passa>0)r.passa-=dt;else if(md<1.6&&!P.voando&&!D.atual){if((r.cerco=(r.cerco||0)+dt)>4){r.cerco=r.barrado=0;r.passa=2.2}}else r.cerco=0; // lugar estreito, sem volta: passa espremido
  if(!(r.passa>0)&&!P.voando&&!D.atual&&Math.abs(p.y-m.p.y)<1.2&&md<1.5&&mx*dx+mz*dz<.1){const f=(1.5-md)*1.6,lado=mx*-dz+mz*dx>=0?1:-1;sx+=mx/md*f*.5-dz*f*lado;sz+=mz/md*f*.5+dx*f*lado;if(md<.8){quer=0;r.barrado=(r.barrado||0)+dt;if(r.barrado>1.1&&t-(r.pediu||-9)>6){r.pediu=t;Ge.balao(r,um(CURTAS.licenca))}if(r.barrado>1.8){r.barrado=0;const g=r.alvo;irPara(r,g.x,g.z,g.ok,[{x:p.x,z:p.z,r:1}]);return 0}}}else r.barrado=0;
  let vx=dx+sx,vz=dz+sz;const n=Math.hypot(vx,vz)||1;vx/=n;vz/=n;const ok=(x,z)=>chao(m.p.x+x*.42,m.p.z+z*.42);if(!ok(vx,vz)||(aqui!==2&&la!==2&&ok(vx,vz)===2)){vx=dx;vz=dz}
  const g=Math.atan2(vx,vz),e=volta(g-m.giro);m.giro+=lim(e,-5.5*dt,5.5*dt);quer*=Math.abs(e)>1.2?.25:1;r.v+=(quer-r.v)*(1-Math.exp(-5*dt));const passo=Math.min(r.v*dt,L);const nx=m.p.x+vx*passo,nz=m.p.z+vz*passo;let andou=true;if(r.fura>0){r.fura-=dt;m.p.x+=dx*passo;m.p.z+=dz*passo}else if(chao(nx,nz)||!aqui){m.p.x=nx;m.p.z=nz}else if(Math.abs(dx)>.12&&chao(m.p.x+Math.sign(dx)*passo,m.p.z))m.p.x+=Math.sign(dx)*passo*.8;else if(Math.abs(dz)>.12&&chao(m.p.x,m.p.z+Math.sign(dz)*passo))m.p.z+=Math.sign(dz)*passo*.8;else andou=false;
  // barrado: quem está quase lá considera que chegou; quem virou cedo demais volta ao ponto da curva; senão corta a quina, e na segunda vez vai cuidar de outra coisa
  if(!andou){r.v*=.5;if(!(r.fura>0)){if(r.i===r.rota.length-1&&L<1.1){r.i++;return 0}const q=!a.justo&&r.i&&r.rota[r.i-1];if(q&&!q.justo&&Math.hypot(q.x-m.p.x,q.z-m.p.z)<1)r.rota.splice(r.i,0,{x:q.x,z:q.z,justo:true});else r.fura=.9}}
  if(quer>.2){r.preso+=dt;if(r.preso>.9){const q=Math.hypot(m.p.x-(r.px??1e9),m.p.z-(r.pz??1e9));r.px=m.p.x;r.pz=m.p.z;r.preso=0;if(q<.25){r.atravessa=2.5;if(r.i===r.rota.length-1&&L<1.1){r.i++;return 0}r.fura=.9;if((r.travou=(r.travou||0)+1)>2){r.travou=0;const g=r.alvo;parar(r);gesto(r,'Idle');g.ok(false);return 0}}else r.travou=0}}
  const y=chaoDe(m.p.x,m.p.z,m.p.y);m.p.y+=(y-m.p.y)*(1-Math.exp(-14*dt));if(r.v>.12){if(r.gesto!=='Walk')gesto(r,'Walk',.28);m.ritmo=r.v/1.5}else if(r.gesto==='Walk')gesto(r,'Idle',.25);return r.v};
 // parou com o pé fora da calçada: volta de leve para dentro
 const recolher=(r,dt)=>{const p=r.m.p,q=R.perto(p.x,p.z);if(!q||q.d<.01)return;const s=Math.min(q.d,.6*dt)/q.d;p.x+=(q.x-p.x)*s;p.z+=(q.z-p.z)*s};
 // ---------- reagir ao mago ----------
 // faz um gesto curto por cima do que estava fazendo; quem anda para um instante e se vira
 const reagir=(r,q,seg,g)=>{r.de.copyFrom(q);r.pasmo=Math.max(r.pasmo||0,seg);if(g&&!r.sentado&&!r.papo&&r.estado!=='prosa'){gesto(r,g,.25);r.aceno=Math.max(2.1,Math.min(seg,3))}};
 const dizer=(r,l,seg=20)=>{if(t-(r.disse??-99)<seg||t-dita<2.6)return false;r.disse=dita=t;Ge.balao(r,typeof l==='string'?l:um(l));return true};let dita=-9,ultima=-9;
 const enxerga=(r,q)=>{aux.set(r.m.p.x,r.m.p.y+(r.sentado?1.15:1.55),r.m.p.z);return!F.raio(aux,q,FIXO)};
 const reparar=(r,dt)=>{const m=r.m,p=P.corpo.position,d=Math.hypot(p.x-m.p.x,p.z-m.p.z),y=p.y-m.p.y;if(r.estado==='prosa'){m.olhar=olhos(r.olho);return}
  // no ar ou em cima de um telhado: olha para cima, para, comenta, e guarda para contar depois
  const ar=P.voando&&y>1.8&&d<30&&y<34,teto=!P.voando&&P.noChao&&y>6.5&&d<26&&!D.atual;if((ar&&r.ver||teto)&&!(r.susto>0)&&(!teto||(r.vt=(r.vt||0)-dt)>0||(r.vt=.7,r.vet=enxerga(r,olhos(olhoMago))))&&(!teto||r.vet)){if(r.noTeto!==teto){r.noTeto=teto;r.anotou=0;r.viu=Math.min(r.viu||0,.3)}r.viu=(r.viu||0)+dt;m.olhar=olhos(r.olho);if(r.viu>.5&&!r.anotou&&(r.anotou=enxerga(r,olhoMago.copyFrom(r.olho))?1:-1)>0){Fe?.anotar(teto?'telhado':'voo',[r.id]);if(t-(r.espanto??-99)>50){r.espanto=t;reagir(r,r.olho,2.8,Math.random()<.5?'Aceno':null);dizer(r,teto?CURTAS.telhado:PESSOAS[r.id].magia?CURTAS.voandoMagia:CURTAS.voando)}}if(r.anotou>0)return}else if(r.viu>0&&(r.viu=Math.min(r.viu,1.5)-dt*.5)<=0)r.anotou=0;
  if(r.susto>0){r.susto-=dt;m.olhar=r.de;return}if(r.pasmo>0){m.olhar=r.de;return}if(r.papo){const o=r.papo.a===r?r.papo.b:r.papo.a;m.olhar=r.olho.set(o.m.p.x,o.m.p.y+(o.sentado?1.2:o.m.altura+.08),o.m.p.z);return}
  const ve=d<6.5&&Math.abs(y)<2.5&&!D.atual;m.olhar=ve?olhos(r.olho):null;if(ve&&d<3.1&&!P.voando&&t-(r.saudou??-99)>95&&t-ultima>4&&!Ge.falando&&Math.abs(volta(Math.atan2(p.x-m.p.x,p.z-m.p.z)-m.giro))<1.9){r.saudou=ultima=dita=t;const f=Fe?.comentario(r.id);if(f){reagir(r,olhos(olhoMago),3.6,Math.random()<.5?'Fala1':'Fala2');Ge.balao(r,f)}else{Ge.balao(r,Ge.ola?.(r)||um(PESSOAS[r.id].ola));if(r.estado==='faz'&&!r.sentado){gesto(r,'Aceno',.3);r.aceno=2.1}}}};
 // o mago acena: quem vê acena de volta
 Ge.podeAcenar=()=>{if(!Ge.pronto||k.dentro()||D.atual||Ge.falando)return null;const p=P.corpo.position,ate=P.voando?22:14,f=C.cam.getDirection(V.Forward(true));let m=null,n=.86;for(const r of Ge.todos){if(!r.ver||fechado(r)||r.estado==='prosa'||r.susto>0||t-(r.acenou??-99)<25)continue;const x=r.m.p.x-C.cam.position.x,y=r.m.p.y+1.4-C.cam.position.y,z=r.m.p.z-C.cam.position.z,L=Math.hypot(x,y,z),d=V.Distance(p,r.m.p);if(d<2||d>ate)continue;const c=(x*f.x+y*f.y+z*f.z)/L;if(c>n){n=c;m=r}}return m};
 const volta_=[];Ge.acenar=()=>{const p=olhos(olhoMago).clone();P.acenar?.();let i=0;for(const r of Ge.todos.filter(r=>!fechado(r)).sort((a,b)=>V.DistanceSquared(a.m.p,p)-V.DistanceSquared(b.m.p,p))){if(V.Distance(r.m.p,p)>(P.voando?24:15)||!r.ver||r.estado==='prosa'||!enxerga(r,p))continue;r.acenou=t;volta_.push({r,t:.45+i*.3,fala:i<2});if(++i>4)break}return i};
 // magia à vista: espanto de quem está olhando, e o bairro comenta depois
 Ge.magia=(tipo,q)=>{if(!Ge.pronto||k.dentro())return[];const eu=olhos(olhoMago).clone(),viram=[];for(const r of Ge.todos){if(fechado(r))continue;const d=V.Distance(r.m.p,eu);if(d>15&&V.Distance(r.m.p,q)>12)continue;if(!enxerga(r,eu)&&!enxerga(r,q))continue;viram.push(r.id);const primeira=t-(r.magico??-99)>28;if(!(r.susto>0)&&(primeira||r.estado!=='anda'))reagir(r,q,2.6,primeira&&!r.papo?(Math.random()<.6?'Fala2':'Fala1'):null);if(primeira&&dizer(r,PESSOAS[r.id].magia?CURTAS.vejoMagia:r.vezes>0&&Math.random()<.6?CURTAS.denovo:CURTAS[tipo],12)){r.magico=t;r.vezes=(r.vezes||0)+1}}Fe?.anotar(tipo==='flutua'?'magia':tipo,viram);return viram};
 const assustar=(q,raio,linhas)=>{let falou=0;const viram=[];for(const r of Ge.todos){const d=V.Distance(q,r.m.p);if(d>raio||fechado(r))continue;viram.push(r.id);if(r.papo&&d<raio*.7)acabar(r.papo);r.de.set(q.x,q.y+.4,q.z);r.susto=2.4;reagir(r,r.de.clone(),2.4+Math.random(),'Fala2');if(!falou){falou=1;r.disse=dita=t;Ge.balao(r,um(linhas(r)))}}return viram};
 let pancada=-9;Ge.batida=(q,f)=>{if(!Ge.pronto||k.dentro()||f<.15||t-pancada<3)return;pancada=t;Fe?.anotar('batida',assustar(q,f>.35?18:12,()=>CURTAS.batida))};
 // todos param e olham para o mesmo ponto: o sino, por exemplo
 Ge.reparem=(q,raio,seg=3.5)=>{let n=0;if(!Ge.pronto||k.dentro())return 0;for(const r of Ge.todos)if(!fechado(r)&&V.Distance(q,r.m.p)<raio&&!(r.susto>0)&&r.estado!=='prosa'){reagir(r,q,seg+Math.random()*1.5);n++}return n};
 // ---------- barreira para o mago e corpo para o carro ----------
 const antes=P.barreira;P.barreira=(p,vx,vz)=>{if(antes)[vx,vz]=antes(p,vx,vz);if(!Ge.pronto||k.dentro())return[vx,vz];for(const r of Ge.todos){const m=r.m,x=p.x-m.p.x,z=p.z-m.p.z;if(r.estado==='dentro'||Math.abs(x)>1.4||Math.abs(z)>1.4||Math.abs(p.y-.95-m.p.y)>1.5)continue;const d=Math.hypot(x,z)||1e-3,n=(vx*x+vz*z)/d,q=.58;if(d<q+.02||n<(q-d)*6){const j=lim(Math.max(n,(q-d)*6),-9,2.5)-n;if(j>0){vx+=x/d*j;vz+=z/d*j}}}return[vx,vz]};
 let corpos=null;const criarCorpos=()=>{corpos=[0,1,2,3].map(i=>{const no=new B.TransformNode('morador_corpo'+i,scene);no.position.set(i*3,-60,0);const s=new B.PhysicsShapeCapsule(new V(0,.5,0),new V(0,1.45,0),.34,scene);s.filterMembershipMask=GUIA;s.filterCollideMask=CARRO;const b=new B.PhysicsBody(no,B.PhysicsMotionType.ANIMATED,false,scene);b.shape=s;b.disablePreStep=false;return{no,b}})};
 let naRua=false;const corposDoCarro=()=>{const c=D.atual;if(!c){if(naRua){naRua=false;corpos.forEach((o,i)=>o.no.position.set(i*3,-60,0))}return}naRua=true;const l=Ge.todos.filter(r=>r.estado!=='dentro').sort((a,b)=>Math.hypot(a.m.p.x-c.p.x,a.m.p.z-c.p.z)-Math.hypot(b.m.p.x-c.p.x,b.m.p.z-c.p.z));corpos.forEach((o,i)=>o.no.position.copyFrom(l[i].m.p));
  const r=l[0],dx=r.m.p.x-c.p.x,dz=r.m.p.z-c.p.z,s=Math.sin(c.giro),o=Math.cos(c.giro),u=Math.max(0,Math.abs(dx*s+dz*o)-2.1),w=Math.max(0,Math.abs(dx*o-dz*s)-.95);if(Math.hypot(u,w)<.9&&Math.abs(c.vel)>1&&t-(r.pediu||-9)>5){r.pediu=t;Ge.balao(r,um(CURTAS.carro))}};
 // ---------- quem aparece e com quanto detalhe ----------
 let vez=0;const escolher=()=>{const q=C.cam.position,f=C.cam.getDirection(V.Forward(true)),baixo=G.cfg.distancia<300,ate=baixo?40:60,max=baixo?7:10;for(let i=0;i<3;i++){const r=Ge.todos[vez=(vez+1)%Ge.todos.length],m=r.m,d=Math.hypot(m.p.x-q.x,m.p.y-q.y,m.p.z-q.z);if(d>ate||d<9){r.some=0;continue}const a=r.some%3;aux.set(m.p.x+(a===1?.35:a===2?-.35:0),m.p.y+(a?1:1.6),m.p.z);r.some=F.raio(q,aux,FIXO)?Math.min(9,r.some+1):0}
  for(const r of Ge.todos){const m=r.m,x=m.p.x-q.x,y=m.p.y+1-q.y,z=m.p.z-q.z;r.d=Math.hypot(x,y,z);const na=x*f.x+y*f.y+z*f.z>-1.2;r.ver=r.d<ate&&r.some<4&&r.estado!=='dentro';r.frente=na}
  const l=Ge.todos.filter(r=>r.ver).sort((a,b)=>a.d-b.d);l.forEach((r,i)=>{const v=r.m.nivel;r.quer=i>=max?-1:r.estado==='prosa'||(i<3&&r.d<(v===0?8:7)*(baixo?.8:1))?0:1});for(const r of Ge.todos){const n=r.ver?r.quer:-1;if(n!==r.m.nivel){r.m.detalhe(n);if(n>=0)r.m.posar(.001)}}
  M.gente=l.filter(r=>r.m.nivel>=0&&r.d<(baixo?13:20)).flatMap(r=>[r.m.niveis[r.m.nivel][0],...(r.prop?[r.prop]:[])])};
 Ge.esconder=()=>{if(!N)return;for(const r of Ge.todos){r.m.detalhe(-1);r.prop?.setEnabled(false);r.prop=null;r.mancha.setEnabled(false)}M.gente=[];for(const b of baloes){b.r=null;b.e.classList.remove('vista')}};
 // estouro ou objeto caindo por perto
 Ge.susto=(q,forte=true)=>{if(!Ge.pronto||k.dentro())return;const v=assustar(q,forte?11:5,r=>PESSOAS[r.id].magia?CURTAS.vejoMagia:CURTAS.susto);if(forte)Fe?.anotar('estouro',v)};
 // quem está ao alcance de uma conversa
 Ge.perto=()=>{if(!Ge.pronto||P.voando||D.atual)return null;const p=P.corpo.position;let m=null,d=1.95;for(const r of Ge.todos){const e=Math.hypot(r.m.p.x-p.x,r.m.p.z-p.z);if(e<d&&!fechado(r)&&Math.abs(r.m.p.y-p.y)<1.2&&r.estado!=='prosa'){d=e;m=r}}return m};
  // ---------- moradores dentro de um estabelecimento: o dono no balcão e quem estiver nas mesas ----------
 let visitas=[];Ge.hospede=id=>visitas.some(v=>v.r.id===id);
 Ge.fregueses=(id,n)=>{const l=LUGARES[id];return Ge.todos.filter(r=>!r.ver&&!fechado(r)&&r.estado!=='prosa'&&CASA[r.id]!==id&&!Ge.precisa?.(r.id)).sort((a,b)=>Math.hypot(a.m.p.x-l.p[0],a.m.p.z-l.p[1])-Math.hypot(b.m.p.x-l.p[0],b.m.p.z-l.p[1])).slice(0,n).map(r=>r.id)};
 Ge.hospedar=(id,lista)=>{if(!Ge.pronto)return;for(const{r}of visitas){r.m.detalhe(-1);r.m.olhar=null;r.m.p.set(r.vao.x,chaoDe(r.fora.x,r.fora.z,0),r.vao.z);r.resta=sorte(8,24)}visitas=[];if(!id)return;const l=LUGARES[id];
  for(const v of lista){const r=Ge.por[v.id];if(!r||r.estado==='prosa')continue;if(r.papo)acabar(r.papo);parar(r);r.desliza=null;r.sentado=false;r.susto=r.pasmo=r.aceno=0;r.visita=null;r.v=0;r.saindo=false;r.casa=false;r.alvo=null;r.at=entra(id);r.estado='dentro';r.dentro=false;r.resta=20;r.vao={x:l.p[0]-l.n[0]*.12,z:l.p[1]-l.n[1]*.12};r.fora={x:r.at.x,z:r.at.z};r.m.p.copyFrom(v.p);r.m.giro=v.giro;r.m.fazer(v.g,.01);r.gesto=v.g;visitas.push({...v,r,at:0})}};
 Ge.gesticular=(id,g,seg)=>{const v=visitas.find(x=>x.r.id===id);if(v){v.at=seg;v.r.m.fazer(g,.3)}};
 const receber=dt=>{olhos(aux2);const olho=C.vitrine?C.cam.position:aux2,nivel=G.cfg.distancia<300?1:0;for(const v of visitas){const m=v.r.m;if(m.nivel!==nivel)m.detalhe(nivel);if(v.at>0&&(v.at-=dt)<=0)m.fazer(v.g,.4);const d=Math.hypot(olho.x-m.p.x,olho.z-m.p.z);
   if(!v.sentado&&d<3.6){const a=Math.atan2(olho.x-m.p.x,olho.z-m.p.z);m.giro+=lim(volta(a-m.giro),-2*dt,2*dt)}else if(!v.sentado)m.giro+=lim(volta(v.giro-m.giro),-2*dt,2*dt);if(d<5){if(!v.viu)v.viu=new V();v.viu.copyFrom(olho);m.olhar=v.viu}else m.olhar=null;m.assentar();m.posar(dt)}
  M.gente=visitas.map(v=>v.r.m.niveis[v.r.m.nivel][0]);mostrarBaloes(dt)};
 let fora=false,flutua=0,quadro=0;Ge.passo=dt=>{const tempo=dt;if(!Ge.pronto)return;posarExtras(dt);if(k.dentro()){if(!fora){fora=true;Ge.esconder()}if(visitas.length)receber(dt);return}fora=false;t+=dt;if(Re?.noite())Ge.recolherNoite();else Ge.acordar();R.passo(G.cfg.distancia<300?260:420);papear(dt);
  for(let i=volta_.length;i--;){const v=volta_[i];if((v.t-=dt)<=0){volta_.splice(i,1);reagir(v.r,olhos(aux2),2.3,'Aceno');if(v.fala){v.r.saudou=t;dizer(v.r,CURTAS.aceno,4)}}}if(T?.preso&&(flutua-=dt)<=0){flutua=2.4;Ge.magia('flutua',T.preso.no.position)}
  // quem não aparece na tela anda em passos espaçados: um quadro em cada quatro, com o tempo somado
  quadro++;for(let n=0;n<Ge.todos.length;n++){const r=Ge.todos[n],m=r.m;r.folga=(r.folga||0)+tempo;if(m.nivel<0&&!r.desliza&&!(r.susto>0||r.pasmo>0)&&(quadro+n)%4)continue;const dt=Math.min(r.folga,.2);r.folga=0;if(Math.hypot(m.p.x-(r.ax??1e9),m.p.z-r.az)>.6){r.ax=m.p.x;r.az=m.p.z;r.aqui=0}else r.aqui+=dt;const para=(r.pasmo>0||r.susto>0)&&chao(m.p.x,m.p.z)!==2;if((r.estado==='faz'||r.estado==='conversa'||r.estado==='anda'&&(para||!(r.fura>0)))&&!r.sentado&&!r.desliza&&!chao(m.p.x,m.p.z))recolher(r,dt);if(r.pasmo>0)r.pasmo-=dt;if(r.estado==='dentro'){r.susto=r.pasmo=0;if(!recolhidos&&((r.resta-=dt)<=0||Ge.precisa?.(r.id))){const p=P.corpo.position;if(Math.hypot(p.x-r.fora.x,p.z-r.fora.z)>.8||P.voando)sair(r)}continue}if(r.estado==='porta'){r.susto=r.pasmo=r.aceno=0;naPorta(r,dt);reparar(r,dt);continue}if(r.estado==='anda'&&!r.desliza&&!para)caminhar(r,dt);else{r.v=0;if(r.estado==='anda'&&(r.gesto==='Walk'||r.aceno>0&&(r.aceno-=dt)<=0))gesto(r,'Idle',.25);if(r.estado==='faz'){if(r.aqui>30&&!r.papo){r.longe=true;r.resta=Math.min(r.resta,0)}if(r.aceno>0&&(r.aceno-=dt)<=0)gesto(r,r.at.g);if((r.resta-=dt)<=0&&!(r.aceno>0)&&!para){if(visitado(r)&&!r.longe&&!(r.aqui>30)&&(r.segurou=(r.segurou||0)+2)<20)r.resta=2;else proximo(r)}}const g=para&&!r.sentado&&!r.papo?Math.atan2(r.de.x-m.p.x,r.de.z-m.p.z):r.estado==='anda'?m.giro:r.ry??m.giro;m.giro+=lim(volta(g-m.giro),-4*dt,4*dt)}
   if(r.desliza){const a=r.desliza,e=1-Math.exp(-4.5*dt);m.p.x+=(a.x-m.p.x)*e;m.p.z+=(a.z-m.p.z)*e;m.p.y+=(a.y-m.p.y)*e;if(Math.hypot(a.x-m.p.x,a.z-m.p.z)<.05){m.p.set(a.x,a.y,a.z);r.desliza=null}}
   if(!r.sentado&&!r.desliza&&!P.voando&&!D.atual){const p=P.corpo.position,x=m.p.x-p.x,z=m.p.z-p.z,d=Math.hypot(x,z)||1e-3;if(d<.5&&Math.abs(m.p.y-p.y)<1.2){const a=p.x+x/d*.5,c=p.z+z/d*.5;if(chao(a,c)){m.p.x=a;m.p.z=c}}}
   reparar(r,dt)}
  corposDoCarro();escolher();
  for(const r of Ge.todos){const m=r.m,on=m.nivel>=0;r.mancha.setEnabled(on&&!r.sentado);if(!on){if(r.prop){r.prop.setEnabled(false);r.prop=null}continue}m.assentar();r.mancha.position.set(m.p.x,m.p.y+.012,m.p.z);r.acum=(r.acum||0)+dt;r.conta=(r.conta||0)+1;const cada=!r.frente?6:r.d<12?1:r.d<26?2:3;if(r.conta%cada===0){m.posar(r.acum);r.acum=0;prop(r)}}
  mostrarBaloes(dt)};
 Ge.capturar=()=>N?.dispor();
 Ge.extras=[];
 Ge.clonar=(base,id,tint)=>{if(!N)return null;const m=N.clonar(base,id,tint);if(!m)return null;
  const e={id,m,visivel:false,conta:Math.random()*4|0};Ge.extras.push(e);return e};
 const posarExtras=dt=>{const p=P.corpo.position;
  for(const e of Ge.extras){const m=e.m;
   if(!e.visivel){if(m.nivel>=0)m.detalhe(-1);continue}
   const d=Math.hypot(m.p.x-p.x,m.p.z-p.z);
   const nivel=d<9?0:1;if(m.nivel!==nivel)m.detalhe(nivel);
   m.olhar=d<6?olhos(e.olho||(e.olho=new V())):null;
   m.assentar();e.conta++;
   if(e.conta%(d<14?1:3)===0)m.posar(dt*(d<14?1:3))}};
 // novo dia: cada um aparece no seu lugar (sumidos: só quem está fora da vista)
 let recolhidos=false;
 Ge.recolherNoite=()=>{if(recolhidos||!Ge.todos.length)return;recolhidos=true;
  for(const r of Ge.todos){if(r.estado==='prosa'||r.estado==='dentro')continue;
   if(r.papo)acabar(r.papo);const casa=CASA[r.id];
   if(casa){r.visita=null;parar(r);r.sentado=false;const p=entra(casa,[9999,9999]),l=LUGARES[casa];
    r.estado='porta';r.at=p;r.alvo=null;r.dentro=false;r.vao={x:l.p[0]-l.n[0]*.12,z:l.p[1]-l.n[1]*.12};
    r.fora={x:p.x,z:p.z};r.resta=9999;r.m.p.set(p.x,chaoDe(p.x,p.z,0),p.z);gesto(r,'Walk',.2)}
   else{parar(r);r.sentado=false;r.estado='dentro';r.resta=9999;
    const l=LUGARES.biblioteca;r.at=entra('biblioteca');r.vao={x:l.p[0],z:l.p[1]};r.fora={x:r.at.x,z:r.at.z};
    r.m.p.set(l.p[0],chaoDe(l.p[0],l.p[1],0),l.p[1])}}};
 Ge.acordar=()=>{if(!recolhidos)return;recolhidos=false;Ge.recolocar()};
 Ge.recolhidos=()=>recolhidos;
 Ge.recolocar=sumidos=>{if(!Ge.todos.length)return;for(const r of Ge.todos){if(sumidos&&r.ver||r.estado==='prosa')continue;if(r.papo)acabar(r.papo);parar(r);r.desliza=null;r.sentado=false;r.susto=r.pasmo=r.aceno=0;r.visita=null;r.v=0;r.saindo=false;r.casa=false;const c=r.lista.map((p,i)=>p.com||p.entra?-1:i).filter(i=>i>=0);r.n=um(c);const q=ponto(r.lista[r.n]);const a=q.assento||R.perto(q.x,q.z);const x=q.assento?q.assento.x:a.d<.6?q.x:a.x,z=q.assento?q.assento.z:a.d<.6?q.z:a.z;r.m.p.set(x,q.assento?q.assento.y:chaoDe(x,z,0),z);r.m.giro=q.ry;comecar(r,{...q,...(q.assento?{}:{x,z})});r.resta=sorte(3,q.t[1])}};
 // baixa e monta os moradores depois que a rua já está pronta
 Ge.carregar=async arquivo=>{N=await criarGente(scene,G,arquivo);R=Ge.R=criarRotas(M);aderecos();criarCorpos();for(const m of N.todos){const l=ROTINA[m.id];if(!l)continue;const r={id:m.id,m,nome:PESSOAS[m.id].nome,lista:l,n:0,estado:'faz',v:0,pressa:sorte(1.15,1.4)*(m.id==='valdemar'||m.id==='baltazar'?.82:m.id==='dora'?1.12:1),some:0,olho:new V(),de:new V(),resta:0,mancha:X.mancha()};r.mancha.scaling.set(.95,1,.95);r.mancha.setEnabled(false);Ge.todos.push(r);Ge.por[m.id]=r}
  Ge.recolocar();
  await N.aquecer();Ge.pronto=true;fora=k.dentro();if(fora)Ge.esconder();Ge.eventos.pronto?.()};
 return Ge}
