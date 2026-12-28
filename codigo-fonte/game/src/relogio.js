// O relógio do bairro. Um dia inteiro dura 24 minutos: cada hora da cidade é um
// minuto do jogo. O dia vai das 7h às 19h; à noite a cidade continua jogável,
// com criaturas nos postes e moradores em casa (Entregas 13 e 14).
export const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],SINO=[9,12,15,18],ABRE=7,FECHA=19;
export function criarRelogio(){const R={dia:0,hora:8.4,eventos:{}};
 R.semana=(d=R.dia)=>(5+d)%7;R.nome=(d=R.dia)=>DIAS[R.semana(d)];
 // a feirinha é todo sábado, das 8h às 18h
 R.feira=()=>R.semana()===6&&R.hora>=8&&R.hora<18;R.faltaFeira=()=>(6-R.semana()+7)%7;
 R.texto=()=>{const h=Math.floor(R.hora),m=Math.floor((R.hora-h)*6)*10;const n=R.nome();return n[0].toUpperCase()+n.slice(1)+', '+h+'h'+(m?String(m).padStart(2,'0'):'')};
 R.manha=()=>R.hora>=ABRE&&R.hora<11;
 R.noite=()=>R.hora>=FECHA||R.hora<ABRE;
 // quanto tempo faz, do jeito que se diz na rua
 R.quando=(d,h)=>{const n=R.dia-d;return n<=0?(R.hora-h<1.2?'agora há pouco':'hoje mais cedo'):n===1?'ontem':n<5?'outro dia':'faz um tempo'};
 R.passo=dt=>{const a=R.hora;R.hora+=dt/60;
  for(const s of SINO)if(a<s&&R.hora>=s)R.eventos.sino?.(s);
  if(a<FECHA&&R.hora>=FECHA)R.eventos.noite?.();
  if(R.hora>=24){R.hora-=24;R.dia++;R.eventos.meianoite?.()}
  if(a<ABRE&&R.hora>=ABRE)R.eventos.dia?.(false)};
 // dormir até uma hora escolhida: se ela já passou hoje, é amanhã
 R.dormirAte=(h=ABRE)=>{const virou=h<=R.hora;if(virou)R.dia++;R.hora=h;
  if(virou||h===ABRE)R.eventos.dia?.(true);else R.eventos.acordou?.(h)};
 R.amanhecer=descansou=>R.dormirAte(ABRE);
 R.dados=()=>({dia:R.dia,hora:+R.hora.toFixed(2)});
 R.restaurar=d=>{if(!d)return;if(Number.isInteger(d.dia)&&d.dia>=0)R.dia=d.dia;
  if(d.hora>=0&&d.hora<24)R.hora=d.hora};
 R.zerar=()=>{R.dia=0;R.hora=8.4};return R}
