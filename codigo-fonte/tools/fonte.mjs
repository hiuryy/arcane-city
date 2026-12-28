// Monta o zip do código-fonte (pasta codigo-fonte/, até 100 arquivos). Uso: node tools/fonte.mjs <saida.zip>
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const raiz=path.resolve(import.meta.dirname,'..')+'/',saida=path.resolve(process.argv[2]||'codigo-fonte.zip'),D=raiz+'fonte_tmp/',F=D+'codigo-fonte/';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(F+'arte',{recursive:true});
const anda=d=>fs.readdirSync(raiz+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?anda(d+'/'+e.name):e.isFile()?[d+'/'+e.name]:[]).filter(f=>!/__pycache__|carro\/tmp\//.test(f));
const REFEITOS=/^game\/(assets_rua\/(rua|sombra)\.glb|assets_rua\/rua\.json|assets\/mundo\.json|pacote\/)/;
const FOTO=/^tools\/(roteiros\/(?!(basico|dirigir)\.mjs$)|bancada|testa_|vistas_dist|cena|tela\.py)/; // os outros roteiros vão no zip de geradores, para caber em 100 arquivos
const ART=['hero','carro','objetos','ceu','floresta','interior','gente','luz'].map(x=>'tools/'+x);const zipar=(nome,lista)=>{execFileSync('python3',['-I','-c','import sys,zipfile,json\nz=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED,compresslevel=9)\nfor f in json.load(sys.stdin): z.write(sys.argv[1]+f,f)\nz.close()',raiz,nome],{input:JSON.stringify(lista)})};
zipar(F+'arte/arte-cidade.zip',[...anda('game/assets_rua'),...anda('game/assets_interior'),...anda('game/assets_loja'),...anda('game/assets_cafe'),...anda('game/assets_floresta')].filter(f=>!REFEITOS.test(f)));
zipar(F+'arte/arte-personagem-objetos.zip',['game/assets','game/assets_gente','game/assets_objetos','game/assets_carro','game/assets_som'].flatMap(anda).filter(f=>!REFEITOS.test(f)).concat(['game/capa.webp','game/icone.png','game/icone192.png']));
zipar(F+'arte/geradores-de-arte.zip',ART.flatMap(anda).concat(anda('tools').filter(f=>FOTO.test(f))));
const solto=[...anda('game/src'),'game/index.html','game/estilo.css','game/manifesto.json',...anda('docs'),...anda('tools').filter(f=>!ART.some(a=>f.startsWith(a+'/'))&&!/capa\.png$/.test(f)&&!FOTO.test(f)),'package.json','package-lock.json','CONTRATO.md','GUIA-DE-ENVIO.md','LEIA-PRIMEIRO.md',...(fs.existsSync(raiz+'guardado')?anda('guardado'):[])];
for(const f of solto){fs.mkdirSync(path.dirname(F+f),{recursive:true});fs.copyFileSync(raiz+f,F+f)}
const n=solto.length+3;let t=0,m=0;for(const f of[...solto,'arte/arte-cidade.zip','arte/arte-personagem-objetos.zip','arte/geradores-de-arte.zip']){const b=fs.statSync(F+f).size;t+=b;m=Math.max(m,b)}
if(n>100)throw Error(n+' arquivos: o GitHub aceita 100 por envio');if(m>24.5e6)throw Error('arquivo grande demais');fs.rmSync(saida,{force:true});
execFileSync('python3',['-I','-c','import sys,zipfile,os\nr=sys.argv[1];z=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED,compresslevel=9)\nfor d,_,fs in sorted(os.walk(r)):\n  for f in sorted(fs): p=os.path.join(d,f);z.write(p,os.path.relpath(p,r))\nz.close()',D,saida]);fs.rmSync(D,{recursive:true});
console.log(n,'arquivos',(t/1e6).toFixed(1),'MB, maior',(m/1e6).toFixed(1),'MB, zip',(fs.statSync(saida).size/1e6).toFixed(1),'MB');
