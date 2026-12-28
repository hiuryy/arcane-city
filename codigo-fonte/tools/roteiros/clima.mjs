// Entrega 23: chuva, vento, feira cancelada e teto de partículas.
export default async({j,B,passos,foto})=>{const{Cl,Ex,P,C,Re}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();passos(2);
 Cl.forcado=true;Re.hora=12.5;P.ir(new B.Vector3(20,.2,140),0);C.giro=0;passos(1.5);
 ok('chuva ligada',Cl.chuva&&Ex.chuva);
 ok('teto de partículas em Média',Cl.testar.teto()===190,Cl.testar.teto());
 const ev=Ex.testar.eventoDe();
 ok('feira cancelada na chuva',!ev||ev.id!=='feira',ev?.id);
 await foto('chuva_praca');
 Cl.forcado=false;passos(1);
 ok('chuva desligada',!Cl.chuva&&!Ex.chuva);
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
