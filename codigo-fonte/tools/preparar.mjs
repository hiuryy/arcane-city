// Prepara uma cópia nova do projeto: abre os zips de arte/, refaz a cidade e monta os pacotes. Uso: node tools/preparar.mjs
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {execFileSync} from 'child_process';
const raiz=path.resolve(import.meta.dirname,'..')+path.sep;
// leitor mínimo de zip: índice central, armazenado ou comprimido; o que termina em .br é aberto em seguida
function abrir(zip){const b=fs.readFileSync(zip);let f=b.length-22;while(b.readUInt32LE(f)!==0x06054b50)f--;let n=b.readUInt16LE(f+10),o=b.readUInt32LE(f+16),q=0;
 for(;n--;){const met=b.readUInt16LE(o+10),tam=b.readUInt32LE(o+20),ln=b.readUInt16LE(o+28),lx=b.readUInt16LE(o+30),lc=b.readUInt16LE(o+32),loc=b.readUInt32LE(o+42),nome=b.toString('utf8',o+46,o+46+ln);o+=46+ln+lx+lc;if(nome.endsWith('/'))continue;
  const br=nome.endsWith('.br'),alvo=path.resolve(raiz,br?nome.slice(0,-3):nome);if(!alvo.startsWith(raiz))throw Error('caminho fora do projeto: '+nome);const ini=loc+30+b.readUInt16LE(loc+26)+b.readUInt16LE(loc+28),c=b.subarray(ini,ini+tam),d=met===8?zlib.inflateRawSync(c):c;fs.mkdirSync(path.dirname(alvo),{recursive:true});fs.writeFileSync(alvo,br?zlib.brotliDecompressSync(d):d);q++}
 console.log(path.basename(zip),q,'arquivos')}
for(const z of fs.readdirSync(raiz+'arte').filter(f=>f.endsWith('.zip')).sort())abrir(raiz+'arte/'+z);
fs.mkdirSync(raiz+'shots',{recursive:true});
for(const s of['tools/rua/rua.mjs','tools/mundo/gerar.mjs','tools/pacote/empacotar.mjs']){console.log('>',s);execFileSync(process.execPath,[raiz+s],{stdio:['ignore','ignore','inherit']})}
console.log('Pronto. Agora: npm run site');
