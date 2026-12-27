// Pousa fora das ruas (quintais, bordas) e confere que o mago não cai no vazio nem fica preso.
export default async({j,B,passos,foto,p})=>{const{E,C,P}=j;const V=B.Vector3;await j.entrar();passos(1);let k=0,n=0;const ruins=[];
 for(let x=-29;x<=63;x+=8)for(let z=-66;z<=110;z+=11){P.ir(new V(x,40,z),0);if(!P.voando)P.voar(true);passos(.05);P.voar(false);let t=0;while(!P.noChao&&t++<45)passos(.1,()=>{});const q=P.corpo.position;n++;if(!P.noChao||q.y<-.5)ruins.push([x,z,+q.y.toFixed(1),P.noChao])}
 console.log('soltos',n,'ruins',JSON.stringify(ruins))}
