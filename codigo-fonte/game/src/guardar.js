// Progresso guardado neste navegador. Duas cópias se alternam: se uma gravação falhar no meio, a outra continua inteira.
const CHAVE='arcane-city.progresso.',FORMATO=3;let n=0;
// cada degrau leva os dados de um formato para o seguinte; nenhum valor antigo é jogado fora
const SOBE={1:d=>({...d,bairro:null}),2:d=>({...d,mago:null})}; // 1 = até a Entrega 6; 2 = relógio, feitos, nome e pedidos dos moradores; 3 = a ficha do personagem
export function migrar(d){if(!d||typeof d!=='object'||!d.dados||typeof d.dados!=='object'||!(d.formato>=1)||d.formato>FORMATO)return null;let{formato:f,dados}=d;while(f<FORMATO)dados=SOBE[f++](dados);return{...d,formato:FORMATO,dados}}
const cru=k=>{try{const d=JSON.parse(localStorage.getItem(CHAVE+k));return d&&d.n>0?d:null}catch{return null}};
export function lerProgresso(){const l=['a','b'].map(cru).filter(Boolean).sort((x,y)=>y.n-x.n);n=l[0]?.n||0;for(const d of l){const m=migrar(d);if(!m)continue;
  // o arquivo antigo fica guardado como estava, para o caso de precisar voltar
  if(d.formato<FORMATO)try{localStorage.setItem(CHAVE+'formato'+d.formato,JSON.stringify(d))}catch{}return m.dados}return null}
export function guardarProgresso(dados){n++;try{localStorage.setItem(CHAVE+(n%2?'a':'b'),JSON.stringify({formato:FORMATO,n,quando:Date.now(),dados}));return true}catch{return false}}
export function apagarProgresso(){n=0;try{localStorage.removeItem(CHAVE+'a');localStorage.removeItem(CHAVE+'b')}catch{}}
// ---------- código de texto, para levar o progresso a outro aparelho ----------
const soma=b=>{let h=2166136261;for(const x of b)h=Math.imul(h^x,16777619)>>>0;return h.toString(36).padStart(7,'0')};
const para64=b=>{let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},de64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const cano=async(b,C)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer());
export async function gerarCodigo(dados){let b=new TextEncoder().encode(JSON.stringify({formato:FORMATO,dados})),m='T';if(globalThis.CompressionStream)try{b=await cano(b,CompressionStream);m='C'}catch{}return`ARCANE${m}.${soma(b)}.${para64(b)}`}
// devolve os dados já no formato de hoje, ou o motivo de não servir
export async function lerCodigo(texto){const t=String(texto).replace(/\s+/g,''),p=/ARCANE([TC])\.([0-9a-z]+)\.([A-Za-z0-9_-]+)/.exec(t);if(!p)return{erro:'Isto não parece um código do Arcane City. Copie o código inteiro, do começo ao fim.'};
 try{let b=de64(p[3]);if(soma(b)!==p[2])return{erro:'O código está incompleto ou foi alterado. Copie de novo, inteiro.'};if(p[1]==='C')b=await cano(b,DecompressionStream);const m=migrar(JSON.parse(new TextDecoder().decode(b)));return m?{dados:m.dados}:{erro:'Este código foi feito por uma versão mais nova do jogo.'}}catch{return{erro:'Não consegui ler o código. Copie de novo, inteiro.'}}}
export function trocarProgresso(dados){return guardarProgresso(dados)&&guardarProgresso(dados)}
