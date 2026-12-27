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
 {id:'biscoito',nome:'Biscoito da Sorte',preco:8,efeito:'O próximo serviço paga 30% a mais.',cor:'#e8b34a'}];
export const LUGARES_AMULETO=2,MAXIMO=9;
export const MOD={corrida:1,salto:1,alcance:0,arremesso:1,recarga:1,vida:0,fragil:1,prazo:1,voo:1,centelhas:false,paga:1,usarSorte:null};
export function aplicar(equip,impeto,sorte){const t=id=>equip.includes(id);MOD.corrida=Math.min(1.45,(t('botas')?1.15:1)*(impeto?1.35:1));MOD.salto=t('botas')?1.17:1;MOD.alcance=t('luvas')?4:0;MOD.arremesso=t('luvas')?1.3:1;MOD.recarga=t('anel')?.6:1;MOD.vida=t('broche')?30:0;MOD.fragil=t('bolsa')?.5:1;MOD.prazo=t('cronometro')?1.25:1;MOD.centelhas=t('bussola');MOD.voo=t('pluma')?1.2:1;MOD.paga=sorte?1.3:1}
