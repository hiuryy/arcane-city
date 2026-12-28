// Entrega 22: donos e público no mesmo padrão dos moradores originais.
export default async({j,B,passos,foto,espera})=>{const{Ex,Ge,P,C,Re}=j;let mal=0;
 const ok=(n,v,x='')=>{console.log(v?'ok ':'FALHOU ',n,x);if(!v)mal++};
 await j.entrar();await j.gente;passos(3);
 const donos=Ex.testar.donos();
 ok('sete donos criados do sistema original',Object.keys(donos).length===7,Object.keys(donos).join(','));
 const dono=donos.teatro;
 ok('dono tem malha com ossos e gestos',!!dono.m.sk&&typeof dono.m.fazer==='function'&&dono.m.niveis.length>=1);
 // entrar no teatro e fotografar a Lira de perto
 Ex.testar.entrar(Ex.testar.PREDIOS[0]);passos(1);
 ok('dona visível dentro do teatro',dono.visivel&&dono.m.nivel>=0,'nivel '+dono.m.nivel);
 P.ir(new B.Vector3(Ex.testar.PREDIOS[0].ix+3.4,.2,1.6),0);C.giro=0;passos(1.5);
 await foto('dona_teatro');
 Ex.testar.sair();passos(1);
 ok('dona some ao sair',!dono.visivel);
 // público do show de sexta às 10h
 Re.hora=10.2;P.ir(new B.Vector3(20,.2,150),0);C.giro=0;passos(2);
 ok('público presente no show',Ex.testar.multidao()>=10,Ex.testar.multidao());
 await foto('publico_show');
 // morador original ao lado de um clone, mesma luz
 const orig=Ge.todos[0];orig.m.p.set(17,0,146);orig.m.giro=Math.PI;orig.m.detalhe(0);
 passos(1);await foto('original_e_publico');
 console.log(mal?'ERROS '+mal:'TUDO CERTO')};
