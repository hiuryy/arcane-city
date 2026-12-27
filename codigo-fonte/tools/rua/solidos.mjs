// Volumes maciços para a física: telhados e peças inclinadas viram sólidos convexos, para o mago nunca ficar dentro de uma casca.

export const convexos=[];export const colConvexo=(F,pts)=>convexos.push(pts.map(p=>F.P(...p).map(x=>+x.toFixed(3))));
// telhado de duas águas: base em h, de w0 (frente) a w1 (fundo), cumeeira em wm
export const colPrisma=(F,u0,u1,h,alt,w0,w1,wm)=>colConvexo(F,[[u0,h-.4,w0-.45],[u1,h-.4,w0-.45],[u0,h-.4,w1],[u1,h-.4,w1],[u0,h,w0],[u1,h,w0],[u0,h,w1],[u1,h,w1],[u0,h+alt,wm],[u1,h+alt,wm]]);
// sólido de revolução: cada par de anéis [raio, altura] vira um convexo de n lados
export const colTorno=(F,u,w,aneis,n=10)=>{for(let i=0;i+1<aneis.length;i++)colConvexo(F,aneis.slice(i,i+2).flatMap(([q,v])=>q<.05?[[u,v,w]]:Array.from({length:n},(_,k)=>[u+Math.sin(k/n*6.2832)*q,v,w+Math.cos(k/n*6.2832)*q])))};
