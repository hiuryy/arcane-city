// Catálogo do que se compra na alfaiataria e o efeito de cada item. Os outros módulos só leem MOD.
export const AMULETOS=[
 {id:'botas',nome:'Botas de Vento',preco:220,efeito:'Você corre 15% mais rápido e pula mais alto.'},
 {id:'luvas',nome:'Luvas do Telecinético',preco:180,efeito:'A telecinese alcança 4 metros a mais e arremessa mais forte.'},
 {id:'anel',nome:'Anel de Brasa',preco:200,efeito:'As chamas recarregam 40% mais rápido.'},
 {id:'broche',nome:'Broche do Guardião',preco:260,efeito:'Mais 30 de vida nos duelos.'},
 {id:'bolsa',nome:'Bolsa Acolchoada',preco:140,efeito:'Encomendas frágeis sofrem só metade do dano.'},
 {id:'cronometro',nome:'Cronômetro de Bolso',preco:160,efeito:'25% mais tempo nas entregas com relógio.'},
 {id:'bussola',nome:'Bússola de Centelhas',preco:120,efeito:'As centelhas que faltam aparecem no mapa.'},
 {id:'pluma',nome:'Pluma do Céu',preco:240,efeito:'Você voa 20% mais rápido.'}];
export const POCOES=[
 {id:'cha',nome:'Chá de Cura',preco:15,efeito:'Devolve 40 de vida no duelo. Até três por luta.',cor:'#e2566b'},
 {id:'elixir',nome:'Elixir de Ímpeto',preco:18,efeito:'Por um minuto, você corre 35% mais rápido.',cor:'#4fb7e8'},
 {id:'biscoito',nome:'Biscoito da Sorte',preco:8,efeito:'O próximo serviço paga 30% a mais.',cor:'#e8b34a'},
 {id:'viagem',nome:'Café para viagem',preco:12,efeito:'No meio da luta, devolve 60 de vida. Conta nas três doses por luta.',cor:'#8a5a34',cafe:true},
 {id:'dourado',nome:'Pão dourado',preco:0,efeito:'No meio da luta, enche sua vida inteira. Conta nas três doses por luta.',cor:'#f0a52e',cafe:true,premio:true}];
// quanto de vida cada uma devolve no meio da luta
export const CURA={cha:40,viagem:60,dourado:999};
// o que se serve nos balcões do bairro: faz efeito na hora e dura um tempo (loja diz de quem é; sem ela, é do Otávio)
export const CAFES=[
 {id:'casa',nome:'Café da casa',peca:'xicara',preco:6,dura:600,enche:true,verbo:'Tomar',efeito:'Enche sua vida e dá mais 25 de vida nas lutas, por 10 minutos.',selo:'Café: +25 de vida'},
 {id:'espresso',nome:'Espresso duplo',peca:'xicara',preco:9,dura:300,verbo:'Tomar',efeito:'Chamas e raio recarregam 25% mais rápido, por 5 minutos.',selo:'Espresso: magia rápida'},
 {id:'bolo',nome:'Bolo de canela',peca:'fatia',preco:8,dura:600,verbo:'Comer',efeito:'Nas lutas, você recupera 2 de vida por segundo, por 10 minutos.',selo:'Bolo: vida aos poucos'},
 {id:'nozes',loja:'padaria',nome:'Pão de nozes',peca:'nozes',preco:7,dura:600,enche:true,verbo:'Comer',efeito:'Enche sua vida. A telecinese alcança 3 metros a mais e arremessa mais forte, por 10 minutos.',selo:'Nozes: telecinese forte'},
 {id:'sonho',loja:'padaria',nome:'Sonho de creme',peca:'sonho',preco:9,dura:300,verbo:'Comer',efeito:'Você voa 15% mais rápido, por 5 minutos.',selo:'Sonho: voo rápido'},
 {id:'broa',loja:'padaria',nome:'Broa de milho',peca:'broa',preco:6,dura:600,verbo:'Comer',efeito:'Você corre um pouco mais e pula mais alto, por 10 minutos.',selo:'Broa: salto alto'},
 {id:'corda',loja:'relojoaria',nome:'Corda de bolso',peca:'corda',preco:8,dura:600,verbo:'Usar',efeito:'As entregas com relógio que você aceitar dão 25% mais tempo, por 10 minutos.',selo:'Corda: mais prazo'},
 {id:'oleo',loja:'relojoaria',nome:'Óleo de engrenagem',peca:'oleo',preco:10,dura:600,verbo:'Usar',efeito:'O carro arranca mais forte e corre 12% mais, por 10 minutos.',selo:'Óleo: carro mais rápido'},
 {id:'cha_casa',loja:'casa',nome:'Chá de casa',preco:0,dura:600,enche:true,selo:'Chá: +15 de vida'},
 {id:'breu',loja:'missao',nome:'Asas de Breu',preco:0,dura:420,enche:true,selo:'Asas de Breu: voo 25% mais veloz'},
 {id:'selo',loja:'missao',nome:'Luz do lampião',preco:0,dura:420,enche:true,selo:'Luz do lampião: magias mais rápidas'},
 {id:'sono',loja:'casa',nome:'Noite bem dormida',preco:0,dura:480,enche:true,selo:'Descanso: corrida leve'},
 {id:'areia',loja:'relojoaria',nome:'Areia lenta',peca:'areia',preco:12,dura:300,verbo:'Virar',efeito:'Quem luta com você fica 15% mais lento, por 5 minutos.',selo:'Areia: rivais lentos'}];
export const LUGARES_AMULETO=2,MAXIMO=9;
export const MOD={corrida:1,salto:1,alcance:0,arremesso:1,recarga:1,vida:0,fragil:1,prazo:1,voo:1,centelhas:false,paga:1,usarSorte:null,regenera:0,motor:1,rival:1};
export function aplicar(equip,impeto,sorte,cafe={}){const t=id=>equip.includes(id);const c=i=>cafe[i]>0;MOD.corrida=Math.min(1.5,(t('botas')?1.15:1)*(impeto?1.35:1)*(c('broa')?1.06:1)*(c('sono')?1.06:1));MOD.salto=(t('botas')?1.17:1)*(c('broa')?1.12:1);MOD.alcance=(t('luvas')?4:0)+(c('nozes')?3:0);MOD.arremesso=(t('luvas')?1.3:1)*(c('nozes')?1.2:1);MOD.recarga=(t('anel')?.6:1)*(cafe.espresso>0?.75:1)*(c('selo')?.7:1);MOD.vida=(t('broche')?30:0)+(cafe.casa>0?25:0)+(c('cha_casa')?15:0);MOD.regenera=cafe.bolo>0?2:0;MOD.fragil=t('bolsa')?.5:1;MOD.prazo=(t('cronometro')?1.25:1)*(c('corda')?1.25:1);MOD.motor=c('oleo')?1.12:1;MOD.rival=c('areia')?.85:1;MOD.centelhas=t('bussola');MOD.voo=(t('pluma')?1.2:1)*(c('sonho')?1.15:1)*(c('breu')?1.25:1);MOD.paga=sorte?1.3:1}
