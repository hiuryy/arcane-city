// Progresso guardado neste navegador. Duas cópias se alternam: se uma gravação falhar no meio, a outra continua inteira.
const CHAVE='arcane-city.progresso.',FORMATO=1;let n=0;
const ler=k=>{try{const d=JSON.parse(localStorage.getItem(CHAVE+k));return d&&d.formato===FORMATO&&d.n>0?d:null}catch{return null}};
export function lerProgresso(){const a=ler('a'),b=ler('b'),d=!a?b:!b?a:a.n>b.n?a:b;n=d?.n||0;return d?.dados||null}
export function guardarProgresso(dados){n++;try{localStorage.setItem(CHAVE+(n%2?'a':'b'),JSON.stringify({formato:FORMATO,n,quando:Date.now(),dados}));return true}catch{return false}}
export function apagarProgresso(){n=0;try{localStorage.removeItem(CHAVE+'a');localStorage.removeItem(CHAVE+'b')}catch{}}
