// Física (Havok): chão, paredes, objetos soltos e consultas de raio.
import * as B from './bab.js';import HavokPhysics from '@babylonjs/havok';import {recurso} from './recursos.js';
// CARRO: carros parados e em movimento; GUIA: barreiras invisíveis que só o carro sente (escadas, fonte)
export const FIXO=1,SOLTO=2,MAGO=4,CARRO=8,GUIA=16;
export async function criarFisica(scene){
 const hk=await HavokPhysics({wasmBinary:recurso('fisica.wasm').bytes.slice().buffer});const plugin=new B.HavokPlugin(true,hk);scene.enablePhysics(new B.Vector3(0,-9.81,0),plugin);plugin.setMaxLinearVelocity?.(40);
 const F={plugin,hk,scene};const V=B.Vector3,Q=B.Quaternion;
 F.caixasFixas=(lista,nome='cenario',grupo=FIXO)=>{const no=new B.TransformNode(nome,scene),c=new B.PhysicsShapeContainer(scene);
  for(const k of lista){const s=k.r?new B.PhysicsShapeCylinder(new V(0,-k.m[1],0),new V(0,k.m[1],0),k.r,scene):new B.PhysicsShapeBox(V.Zero(),Q.Identity(),new V(k.m[0]*2,k.m[1]*2,k.m[2]*2),scene);s.material={friction:.7,restitution:.05};s.filterMembershipMask=grupo;c.addChild(s,V.FromArray(k.c),Q.RotationYawPitchRoll(k.ry||0,0,0))}
  c.filterMembershipMask=grupo;const b=new B.PhysicsBody(no,B.PhysicsMotionType.STATIC,false,scene);b.shape=c;return b};
 // telhados e peças inclinadas maciças: por dentro também é sólido, ninguém fica preso numa casca
 F.convexos=lista=>{if(!lista?.length)return;const no=new B.TransformNode('macicos',scene),c=new B.PhysicsShapeContainer(scene);for(const p of lista){const m=new B.Mesh('macico',scene),v=new B.VertexData();v.positions=p.flat();v.indices=p.flatMap((_,i)=>i>1?[0,i-1,i]:[]);v.applyToMesh(m);const s=new B.PhysicsShapeConvexHull(m,scene);s.material={friction:.8,restitution:.03};s.filterMembershipMask=FIXO;c.addChild(s);m.dispose()}c.filterMembershipMask=FIXO;const b=new B.PhysicsBody(no,B.PhysicsMotionType.STATIC,false,scene);b.shape=c;return b};
 // telhados: a mesma malha das sombras, acima da altura da porta, para o mago pousar neles
 F.telhados=(m,min=3.6)=>{const p=m.getVerticesData('position'),ix=m.getIndices(),i=[];for(let k=0;k<ix.length;k+=3){const cx=(p[ix[k]*3]+p[ix[k+1]*3]+p[ix[k+2]*3])/3,cz=(p[ix[k]*3+2]+p[ix[k+1]*3+2]+p[ix[k+2]*3+2])/3;
   const xs=[0,1,2].map(q=>p[ix[k+q]*3]),ys=[0,1,2].map(q=>p[ix[k+q]*3+1]),zs=[0,1,2].map(q=>p[ix[k+q]*3+2]);
   const travessa=Math.max(...xs)>16.5&&Math.min(...xs)<23.5&&Math.max(...zs)>98&&Math.min(...zs)<125&&Math.min(...ys)<4.4;
   if(Math.max(...ys)>min&&!(cz>112&&cx>-36&&cx<76)&&!travessa)i.push(ix[k],ix[k+1],ix[k+2])}const t=new B.Mesh('telhados',scene),v=new B.VertexData();v.positions=p;v.indices=i;v.applyToMesh(t);const s=new B.PhysicsShapeMesh(t,scene);s.material={friction:.8,restitution:.03};s.filterMembershipMask=FIXO;const no=new B.TransformNode('telhados',scene),b=new B.PhysicsBody(no,B.PhysicsMotionType.STATIC,false,scene);b.shape=s;t.dispose();return i.length/3};
 const formas=new Map();
 F.solto=(no,nome,o)=>{let s=formas.get(nome);if(!s){const m=o.caixa,c=V.FromArray(o.centro);
   s=o.forma==='cilindro'?new B.PhysicsShapeCylinder(c.add(new V(0,-m[1],0)),c.add(new V(0,m[1],0)),(m[0]+m[2])/2,scene):o.forma==='esfera'?new B.PhysicsShapeSphere(c,(m[0]+m[1]+m[2])/3,scene):new B.PhysicsShapeBox(c,Q.Identity(),new V(m[0]*2,m[1]*2,m[2]*2),scene);
   s.material={friction:.62,restitution:.12};s.filterMembershipMask=SOLTO;formas.set(nome,s)}
  const b=new B.PhysicsBody(no,B.PhysicsMotionType.DYNAMIC,true,scene);b.shape=s;b.setMassProperties({mass:Math.max(1,o.massa)});b.setLinearDamping(.12);b.setAngularDamping(.35);return b};
 // carro: parado é um corpo fixo; ao dirigir vira dinâmico. O fundo fica acima da guia, e as rodas são raios
 F.carro=no=>{const c=new B.PhysicsShapeContainer(scene);for(const[y,z,mx,my,mz]of[[.62,.03,.88,.36,2.08],[1.2,-.35,.68,.26,1.05]]){const s=new B.PhysicsShapeBox(V.Zero(),Q.Identity(),new V(mx*2,my*2,mz*2),scene);s.material={friction:.04,restitution:.12,frictionCombine:B.PhysicsMaterialCombineMode.MINIMUM};s.filterMembershipMask=CARRO;s.filterCollideMask=FIXO|SOLTO|MAGO|CARRO|GUIA;c.addChild(s,new V(0,y,z),Q.Identity())}
  c.filterMembershipMask=CARRO;c.filterCollideMask=FIXO|SOLTO|MAGO|CARRO|GUIA;const b=new B.PhysicsBody(no,B.PhysicsMotionType.STATIC,false,scene);b.shape=c;b.setMassProperties({mass:1100,centerOfMass:new V(0,.45,0),inertia:new V(1500,1700,420),inertiaOrientation:Q.Identity()});b.setLinearDamping(0);b.setAngularDamping(.4);return b};
 const res=new B.PhysicsRaycastResult();
 F.raio=(a,b,mascara=FIXO|CARRO)=>{plugin.raycast(a,b,res,{membership:0xffff,collideWith:mascara});return res.hasHit?{p:res.hitPointWorld,n:res.hitNormalWorld,d:res.hitDistance,corpo:res.body}:null};
 return F}
