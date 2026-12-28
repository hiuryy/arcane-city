// Pano vivo: a saia do casaco e a ponta do cachecol balançam com gravidade, vento e movimento, e as pernas empurram o tecido.
import * as B from './bab.js';const V=B.Vector3,Q=B.Quaternion,M=B.Matrix;const BAIXO=new V(0,-1,0),rad=Math.PI/180,lim=B.Scalar.Clamp,sua=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const deitado=(o,t,a,b)=>{const y=-Math.cos(a)*Math.cos(b);return new V(o.x*Math.sin(a)+t.x*Math.sin(b),y,o.z*Math.sin(a)+t.z*Math.sin(b)).normalize()};
const giro=(d,r)=>{const e=V.Cross(BAIXO,d);r.set(e.x,e.y,e.z,1+V.Dot(BAIXO,d));return r.normalize()};
export function criarPano(ossos,corpo){const O=n=>ossos.get(n);if(!O('saia1_fl'))return{passo(){}};
 const cadeia=(n1,n2,ang,cfg)=>({n1:O(n1),n2:O(n2),pai:O(n1).parent,o:new V(Math.sin(ang*rad),0,Math.cos(ang*rad)),t:new V(Math.cos(ang*rad),0,-Math.sin(ang*rad)),piv:O(n1).position.clone(),L1:Math.abs(O(n2).position.y),a1:0,b1:0,a2:0,b2:0,va1:0,vb1:0,va2:0,vb2:0,ang,...cfg});
 const saia=[['fl',35],['sl',90],['bl',145],['br',-145],['sr',-90],['fr',-35]].map(([k,a])=>cadeia('saia1_'+k,'saia2_'+k,a,{L2:.26,w1:9,w2:11,z:.36,arr:.85,min:-.12,max:1.35}));
 const cach=cadeia('cachecol1','cachecol2',172,{L2:.24,w1:7,w2:8.5,z:.24,arr:1.25,min:-.02,max:1.9});for(const c of[...saia,cach]){c.n1.rotationQuaternion=new Q();c.n2.rotationQuaternion=new Q()}
 const pernas=['l','r'].map(s=>['thigh_','calf_','foot_'].map(n=>O(n+s)));const pel=O('pelvis'),esp=O('spine_03');const inv=new M(),ult=[null,null],vel=[new V(),new V()],ac=[new V(),new V()],q1=new Q(),q2=new Q(),qi=new Q(),qw=new Q();let tempo=0;
 const passoAng=(c,s,alvoA,alvoB,w,dt)=>{const k=w*w,z=2*c.z*w;c['va'+s]+=(k*(alvoA-c['a'+s])-z*c['va'+s])*dt;c['vb'+s]+=(k*(alvoB-c['b'+s])-z*c['vb'+s])*dt;c['a'+s]+=c['va'+s]*dt;c['b'+s]+=c['vb'+s]*dt};
 const mundo=(n,i,dt)=>{n.computeWorldMatrix(true);const p=n.getAbsolutePosition();if(!ult[i]||V.DistanceSquared(p,ult[i])>4){ult[i]=p.clone();vel[i].setAll(0);ac[i].setAll(0);return}const vx=(p.x-ult[i].x)/dt,vy=(p.y-ult[i].y)/dt,vz=(p.z-ult[i].z)/dt,k=1-Math.exp(-22*dt),k2=1-Math.exp(-14*dt);const nx=vel[i].x+(vx-vel[i].x)*k,ny=vel[i].y+(vy-vel[i].y)*k,nz=vel[i].z+(vz-vel[i].z)*k;
  ac[i].x+=(lim((nx-vel[i].x)/dt,-30,30)-ac[i].x)*k2;ac[i].y+=(lim((ny-vel[i].y)/dt,-30,30)-ac[i].y)*k2;ac[i].z+=(lim((nz-vel[i].z)/dt,-30,30)-ac[i].z)*k2;vel[i].set(nx,ny,nz);ult[i].copyFrom(p)};
 // força sentida pelo tecido, no espaço do osso pai
 const forca=(n,i,arr,vento)=>{const f=new V(-ac[i].x*.55-vel[i].x*arr*1.35+vento.x,-9.8-ac[i].y*.5-vel[i].y*arr*1.1,-ac[i].z*.55-vel[i].z*arr*1.35+vento.z);n.getWorldMatrix().decompose(undefined,qw,undefined);Q.InverseToRef(qw,qi);return f.applyRotationQuaternionInPlace(qi)};
 const P={ligado:true,medir(){for(const c of[...saia,cach]){c.piv.copyFrom(c.n1.position);c.L1=Math.abs(c.n2.position.y)}},passo(dt){dt=lim(dt,.004,.05);tempo+=dt;mundo(pel,0,dt);mundo(esp,1,dt);const rj=.5+.5*Math.sin(tempo*.7)*Math.sin(tempo*.31+1),vento=new V(.35*rj*Math.sin(tempo*1.3),0,-.55*rj);
  pel.getWorldMatrix().invertToRef(inv);const pts=[];for(let s=0;s<2;s++){const[a,b,c]=pernas[s].map(n=>{n.computeWorldMatrix(true);return V.TransformCoordinates(n.getAbsolutePosition(),inv)});const l=(p,q,t)=>V.Lerp(p,q,t);pts.push([l(a,b,.55),.085],[l(a,b,.8),.078],[b,.076],[l(b,c,.22),.074],[l(b,c,.45),.07],[l(b,c,.7),.066])}
  const n=dt>.02?2:1,h=dt/n,fs=forca(pel,0,saia[0].arr,vento),fc=forca(esp,1,cach.arr,vento);const rap=Math.hypot(vel[0].x,vel[0].y,vel[0].z);
  for(const c of[...saia,cach]){const f=c===cach?fc:fs;c.treme=Math.sin(tempo*(9+c.ang*.013)+c.ang)*.045*Math.min(1.6,rap*.22);const fo=V.Dot(f,c.o),ft=V.Dot(f,c.t),g=Math.max(2.5,-f.y);c.ta=lim(Math.atan2(fo,g),-1,c.max)+c.treme;c.tb=lim(Math.atan2(ft,g)*.55,-.6,.6)}
  for(let i=0;i<n;i++)for(const c of[...saia,cach]){passoAng(c,1,c.ta*.82,c.tb*.8,c.w1,h);passoAng(c,2,c.ta*1.05+(c.a1-c.ta)*.35+c.treme,c.tb,c.w2,h)}
  // vizinhos puxam uns aos outros, menos nas aberturas da frente e de trás
  for(const[i,j]of[[0,1],[1,2],[3,4],[4,5]]){const a=saia[i],b=saia[j];for(const s of['a1','a2']){const d=(b[s]-a[s])*.10;a[s]+=d;b[s]-=d}}
  {const a=saia[2],b=saia[3];for(const s of['a1','a2']){const d=(b[s]-a[s])*.06;a[s]+=d;b[s]-=d}}
  // pernas empurram
  for(const c of saia){let n1=c.min,n2=c.min;const base=.045;for(const[p,r]of pts){const x=p.x-c.piv.x,y=p.y-c.piv.y,z=p.z-c.piv.z,fo=x*c.o.x+z*c.o.z+r,lat=Math.abs(x*c.t.x+z*c.t.z),dn=-y;if(dn<.03&&fo<.12)continue;const w=1-sua(.09,.23,lat);if(w<=0)continue;const d=Math.hypot(fo,dn);if(d>c.L1+c.L2+.07)continue;
     const a=Math.atan2(fo,dn)-base;if(d<c.L1+.03)n1=Math.max(n1,c.min+(a-c.min)*w);else{// ponto na altura do segundo trecho: resolve com o primeiro já onde está
      const ax=fo-Math.sin(Math.max(c.a1,n1))*c.L1,ay=dn-Math.cos(Math.max(c.a1,n1))*c.L1;const e=Math.atan2(ax,Math.max(.02,ay))-base;n2=Math.max(n2,c.min+(Math.min(e,1.7)-c.min)*w);n1=Math.max(n1,c.min+(a*.62-c.min)*w)}}
    if(c.a1<n1){c.va1=Math.max(c.va1,Math.min(4,(n1-c.a1)/dt*.35));c.a1=n1}if(c.a2<n2){c.va2=Math.max(c.va2,Math.min(4,(n2-c.a2)/dt*.35));c.a2=n2}if(c.a2<c.a1-.5)c.a2=c.a1-.5}
  if(cach.a1<cach.min){cach.a1=cach.min;cach.va1=Math.max(0,cach.va1)}if(cach.a2<-.05){cach.a2=-.05;cach.va2=Math.max(0,cach.va2)}
  for(const c of[...saia,cach]){c.a1=lim(c.a1,-.4,c.max);c.a2=lim(c.a2,-.6,c.max+.35);c.b1=lim(c.b1,-.7,.7);c.b2=lim(c.b2,-.9,.9);giro(deitado(c.o,c.t,c.a1,c.b1),q1);giro(deitado(c.o,c.t,c.a2,c.b2),q2);c.n1.rotationQuaternion.copyFrom(q1);Q.InverseToRef(q1,qi);qi.multiplyToRef(q2,c.n2.rotationQuaternion);c.n1.computeWorldMatrix(true);c.n2.computeWorldMatrix(true)}},saia,cach};
 return P}
