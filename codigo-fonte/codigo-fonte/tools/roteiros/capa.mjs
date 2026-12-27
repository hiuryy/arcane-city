export default async({j,B,passos,foto})=>{const{C,P,G,M}=j,V=B.Vector3;await j.entrar();passos(.3);P.ir(new V(-1.2,.2,-41),2.6);passos(.4);
 // capa: mago de costas, baixo, com um objeto no ar
 P.ir(new V(.4,.2,-45),0);C.giro=.12;C.altura=-.02;C.dist=3;passos(1);const o=M.soltos.find(o=>o.nome==='pedra_runica_1');o.no.position.set(-.35,1.75,-41.9);o.corpo.disablePreStep=false;passos(.05);o.corpo.disablePreStep=true;for(let i=0;i<8;i++){passos(.1);if(j.T.alvo===o){j.T.pegar();break}}passos(1.5);j.ver?.(1);foto('a')}
