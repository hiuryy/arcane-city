// O progresso da Entrega 6 sobe para o formato novo sem perder nada, e o código de texto leva e traz tudo.
import fs from 'fs';import assert from 'assert';const L=new Map();globalThis.localStorage={getItem:k=>L.has(k)?L.get(k):null,setItem:(k,v)=>L.set(k,String(v)),removeItem:k=>L.delete(k)};
const g=await import('../game/src/guardar.js');const s=JSON.parse(fs.readFileSync(new URL('./roteiros/salvo_entrega6.json',import.meta.url)));const K='arcane-city.progresso.';
const certo=t=>console.log('certo  ',t),velho=JSON.parse(s.a).n>JSON.parse(s.b).n?JSON.parse(s.a):JSON.parse(s.b);
for(const k in s)L.set(K+k,s[k]);const d=g.lerProgresso(),{bairro,mago,...resto}=d;assert.deepEqual(resto,velho.dados);assert.equal(bairro,null);assert.equal(mago,null);certo('tudo da Entrega 6 continua igual: '+Object.keys(resto).join(', '));
assert.deepEqual(JSON.parse(L.get(K+'formato1')),velho);certo('o arquivo antigo fica guardado à parte');
{const dois={...velho.dados,bairro:{relogio:{dia:3}}};assert.deepEqual(g.migrar({formato:2,n:5,dados:dois}).dados??g.migrar({formato:2,n:5,dados:dois}),{...dois,mago:null});certo('progresso das Entregas 7 e 8 também sobe, com tudo')}d.mago={nome:'Lia',cabelo:'longo',rosto:{olho_tam:.5}};d.bairro={relogio:{dia:2,hora:9}};assert(g.guardarProgresso(d));assert.deepEqual(g.lerProgresso(),d);certo('grava e lê no formato novo');assert(g.guardarProgresso(d));
L.set(K+'a',L.get(K+'a').slice(0,40));assert.deepEqual(g.lerProgresso(),d);L.set(K+'b','{');assert.equal(g.lerProgresso(),null);certo('cópia estragada não derruba a outra');
const c=await g.gerarCodigo(d);assert.deepEqual((await g.lerCodigo('  '+c.replace(/(.{40})/g,'$1\n')+' ')).dados,d);certo('código de '+c.length+' letras vai e volta, mesmo quebrado em linhas');
for(const r of[c.slice(0,-9),c.slice(0,60)+(c[60]==='A'?'B':'A')+c.slice(61),'oi','']){assert((await g.lerCodigo(r)).erro)}certo('código cortado, trocado ou vazio é recusado com aviso');
const t=globalThis.CompressionStream;globalThis.CompressionStream=undefined;assert.deepEqual((await g.lerCodigo(await g.gerarCodigo(d))).dados,d);globalThis.CompressionStream=t;certo('funciona em navegador sem compressão');
assert.equal(g.migrar({formato:9,n:1,dados:{}}),null);console.log('TUDO CERTO');
