// compara o que o jogo mostra com a cidade inteira ligada em detalhe máximo: tudo que sumir ou abrir vira contagem
export default async({j,B,passos,foto})=>{const{C,P,M,G}=j,V=B.Vector3,gl=j.R?.scene?.getEngine?.()._gl||j.scene.getEngine()._gl;await j.entrar();passos(.5);
 const zs=[...M.zonas.values()],w=j.scene.getEngine().getRenderWidth(),h=j.scene.getEngine().getRenderHeight();const cam=C.cam;const pts=[];
 const areas=JSON.parse(process.env.AREAS||'null')||[[-3,-60,3,66],[-24,70,24,98],[37,-55,43,66],[-28,-60,56,100]];
 const io=+process.env.IDX||0,alturas=[[2.4,3],[2.4,3],[2.4,3],[14,26]].slice(io);let s=7+io*101;const r=()=>(s=(s*16807)%2147483647)/2147483647;const N=+process.env.N||20;
 areas.forEach((a,i)=>{for(let k=0;k<N;k++)pts.push([a[0]+r()*(a[2]-a[0]),alturas[i][0]+r()*(alturas[i][1]-alturas[i][0]),a[1]+r()*(a[3]-a[1]),i])});
 const le=()=>{j.render();const p=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p};
 const tab=[];const guarda=[];
 for(const[x,y,z,i]of pts){for(let g=0;g<4;g++){const a=g*Math.PI/2+r();cam.position.set(x,y,z);const inc=i===3?-.5:-.02;cam.setTarget(new V(x+Math.sin(a),y+inc,z+Math.cos(a)));cam.computeWorldMatrix(true);
  M.mostrarZonas(cam.position);j.render();const A=le();const est=[];for(const q of zs)for(const m of q.ms)est.push([m,m.isEnabled(),m.leve]);
  for(const q of zs){q.vis=q.longe=null;for(const m of q.ms){m.setEnabled(true);if(m.leve)m.leve.setEnabled(false)}}
  j.render();const D=le();let n=0;for(let k=0;k<A.length;k+=4)if(Math.abs(A[k]-D[k])+Math.abs(A[k+1]-D[k+1])+Math.abs(A[k+2]-D[k+2])>70)n++;
  tab.push([n/(w*h)*100,x,y,z,a,i])}}
 tab.sort((a,b)=>b[0]-a[0]);for(const i of[0,1,2,3]){const t=tab.filter(q=>q[5]===i);console.log('area',i,'média',(t.reduce((s,q)=>s+q[0],0)/t.length).toFixed(2)+'%','acima de 1%:',t.filter(q=>q[0]>1).length+'/'+t.length)}
 for(const q of tab.slice(0,12))console.log(q.map(v=>+v.toFixed(2)).join(' '));
 let k=0;for(const q of tab.slice(0,6)){cam.position.set(q[1],q[2],q[3]);cam.setTarget(new V(q[1]+Math.sin(q[4]),q[2]+(q[5]===3?-.5:-.02),q[3]+Math.cos(q[4])));cam.computeWorldMatrix(true);for(const z of zs)z.vis=z.longe=null;M.mostrarZonas(cam.position);for(let i=0;i<2;i++)j.render();console.log('GL',gl.getError());globalThis.__foto?.(k+'a');for(const z of zs){for(const m of z.ms){m.setEnabled(true);if(m.leve)m.leve.setEnabled(false)}}for(let i=0;i<2;i++)j.render();globalThis.__foto?.(k+'b');k++}};
