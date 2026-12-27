// Voa e anda ao acaso com os controles de verdade e grava a linha cabeça→câmera; com SEG= em vazados.mjs diz se a câmera ficou atrás de alguma parede.
import fs from 'fs';import os from 'os';
export default async({j,B,passos})=>{const{P,M,C,E}=j;const V=B.Vector3;await j.entrar();passos(2);let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647,area=M.dados.limites.area,reg=[],cx=M.dados.colisores;
 const dentro=(x,y,z)=>cx.some(c=>{const a=-c.ry,S=Math.sin(a),k=Math.cos(a),X=x-c.c[0],Z=z-c.c[2];return Math.abs(X*k+Z*S)<c.m[0]+.45&&Math.abs(-X*S+Z*k)<c.m[2]+.45&&Math.abs(y-c.c[1])<c.m[1]+.9});
 const N=+process.env.N||150;for(let i=0;i<N;i++){const voa=i%3>0,r=area[R()*area.length|0],x=r[0]+R()*(r[2]-r[0]),z=r[1]+R()*(r[3]-r[1]),y=voa?(R()<.6?2+R()*6:36):.1;if(dentro(x,y+1.6,z)){i--;continue}P.ir(new V(x,y,z),0);if(voa)P.voar(true,true);C.giro=R()*6.283;C.altura=.2;passos(.4);
  for(let t=0;t<5;t+=.1){if(R()<.08)C.giro+=(R()-.5)*3;if(R()<.08)C.altura=(R()-.35)*1.3;E.y=R()<.03?0:1;E.x=(R()-.5)*.4;E.correr=R()<.5;passos(.1);if(voa&&!P.voando)P.voar(true,true);const q=P.corpo.position,c=C.cam.position;reg.push(q.x,q.y+1.45,q.z,c.x,c.y,c.z)}E.x=E.y=0}
 fs.writeFileSync(os.tmpdir()+'/cam.bin',Buffer.from(Float32Array.from(reg).buffer));console.log('olhares',reg.length/6)}
