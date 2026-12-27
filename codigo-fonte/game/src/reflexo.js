// Chão molhado: espelho plano na altura da rua, usado pelos materiais marcados como molhados.
import * as B from './bab.js';
export function criarReflexo(scene,G,mundo){let t=null;const R={};const fora=/decalque|grade|vidro|granito|metal|ardosia|azulejo|laje|paralelepipedo|asfalto|largo/;
 R.definir=k=>{t?.dispose();t=null;G.uni.espelho=null;if(k){t=new B.MirrorTexture('espelho',{ratio:k},scene,false,B.Engine.TEXTURETYPE_HALF_FLOAT,B.Texture.BILINEAR_SAMPLINGMODE,true);t.mirrorPlane=new B.Plane(0,-1,0,.03);t.adaptiveBlurKernel=0;t.wrapU=t.wrapV=0;t.renderList=[];scene.customRenderTargets=[t];t.ignoreCameraViewport=true;G.uni.espelho=t}else scene.customRenderTargets=[]};
 const pequeno=new Map();
 // peças miúdas ou distantes não se notam no reflexo
 const perto=(m,o)=>{let q=pequeno.get(m);if(q===undefined)pequeno.set(m,q=m.getTotalIndices()<240);const b=m.getBoundingInfo().boundingBox,a=b.minimumWorld,z=b.maximumWorld,x=Math.max(a.x-o.x,0,o.x-z.x),w=Math.max(a.z-o.z,0,o.z-z.z);return x*x+w*w<(q?100:3000)};
 R.atualizar=olho=>{if(!t)return;if(olho.y>11){t.renderList=[G.domo];return}const l=[G.domo];for(const n of mundo.rua){const m=n.leve||n;if(!m.isEnabled()||/_d(_prim|$)/.test(n.name)||mundo.molhados.includes(m)||fora.test(m.material?.name||'')||!perto(m,olho))continue;l.push(m)}
  for(const c of mundo.corte)if(c.vis&&/arvore|poste|guarda/.test(c.no.name)&&B.Vector3.Distance(c.p,olho)<34)l.push(...c.partes);for(const c of mundo.carros)if(B.Vector3.Distance(c.p,olho)<26)l.push(...c.partes);l.push(...(mundo.vivos||[]));if(mundo.vivosMagia)l.push(...mundo.vivosMagia);t.renderList=l};return R}
