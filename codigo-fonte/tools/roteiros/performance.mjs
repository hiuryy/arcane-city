// Entrega 24: peso das piores vistas depois do tree-shaking do Babylon.
export default async({j,B,passos,foto})=>{const{P,C,Re}=j;
 await j.entrar();await j.gente;Re.hora=10;passos(2);
 P.ir(new B.Vector3(0,.2,20),0);C.giro=0;passos(1.5);await foto('cidade_antiga');
 P.ir(new B.Vector3(20,.2,128),0);C.giro=0;passos(1.5);await foto('praca_grande');
 console.log('TUDO CERTO')};
