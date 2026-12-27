export default async({j,B,passos,foto})=>{await j.entrar();passos(.5);const nav=globalThis.__nav;const g=j.engine._gl,c=g.__calls;foto('p');
 const conta=(n,o)=>{let a=0,t=0;o.onBeforeRenderObservable?.add(()=>{a=c.draw;t=c.tris});o.onAfterRenderObservable?.add(()=>{console.log(n,c.draw-a,Math.round(c.tris-t))})};
 for(const t of j.scene.customRenderTargets)conta('espelho',t);for(const l of j.scene.lights){const s=l.getShadowGenerator?.();if(s)conta('sombra',s.getShadowMap())}
 c.draw=c.tris=0;j.render();console.log('total',c.draw,Math.round(c.tris));
 const am=j.scene.getActiveMeshes();const m=new Map();for(let i=0;i<am.length;i++){const x=am.data[i];if(!x||!x.getTotalVertices?.())continue;const s=x.sourceMesh||x;const k=s.name;const e=m.get(k)||{n:0,t:s.getTotalIndices()/3,mat:s.material?.name};e.n++;m.set(k,e)}
 console.log('fontes ativas',m.size);console.log([...m].map(([k,e])=>[k,e.n,Math.round(e.n*e.t),e.mat]).sort((a,b)=>b[2]-a[2]).slice(0,45).map(x=>x.join(' ')).join('\n'))}
