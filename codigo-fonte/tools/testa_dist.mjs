// Abre a pasta pronta (dist/) como o celular abriria, sob /arcane-city/, e joga alguns segundos.
const RAIZ=new URL('../',import.meta.url).pathname;
import {criarNavegador} from './navegador.mjs';import fs from 'fs';import {pathToFileURL} from 'url';
const D=process.argv[2]||RAIZ+'dist/',falta=process.argv[3];const w=960,h=432;const html=fs.readFileSync(D+'index.html','utf8');const nav=criarNavegador({w,h,html:html.match(/<body>([\s\S]*)<script/)[1]});globalThis.matchMedia=()=>({matches:true});
const pedidos=[];globalThis.fetch=async(u)=>{u=String(u);pedidos.push(u);if(/^(https?:)?\/\//.test(u))throw Error('pedido externo '+u);const f=u.split('?')[0];if(f===falta||!fs.existsSync(D+f))return new Response('x',{status:404});return new Response(fs.readFileSync(D+f))};if(globalThis.window)window.fetch=globalThis.fetch;
for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){const f=m[1].split('?')[0];console.log(fs.existsSync(D+f)?'ok':'FALTA',m[1])}
const tela=document.getElementById('tela');tela.getContext=t=>/webgl2/.test(t)?nav.gl:null;let raf=[];globalThis.requestAnimationFrame=window.requestAnimationFrame=f=>{raf.push(f);return raf.length};
const erros=[];const ce=console.error;console.error=(...a)=>{erros.push(a.join(' ').slice(0,300))};
await import(pathToFileURL(D+'jogo.js').href+'?x=1');const t0=Date.now();const roda=async(ms)=>{const f=Date.now()+ms;while(Date.now()<f){const l=raf;raf=[];for(const x of l)x(performance.now());await new Promise(r=>setTimeout(r,5))}};
while(!globalThis.jogo&&document.querySelector('#falha').classList.contains('oculto')&&Date.now()-t0<150000)await roda(200);
if(!globalThis.jogo){console.log('TELA DE FALHA:',document.querySelector('#falha-texto').textContent,'|',document.querySelector('#falha-det').textContent.slice(0,500));console.log(pedidos,erros);process.exit(1)}
console.log('carregou em',Date.now()-t0,'ms');document.querySelector('#b-entrar').click();await roda(4000);jogo.E.y=1;const a=jogo.P.corpo.position.clone();await roda(8000);console.log('andou',jogo.P.corpo.position.subtract(a).length().toFixed(2),'fps',document.querySelector('#fps').textContent,'|',document.querySelector('#sobre').textContent);nav.foto(RAIZ+'shots/dist.png');console.log(pedidos,'erros',erros);process.exit(0);
