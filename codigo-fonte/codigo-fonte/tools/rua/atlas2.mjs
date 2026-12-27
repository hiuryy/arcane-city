// Segundo atlas de letreiros: lojas da Rua do Poente e da Praça do Relógio. node atlas2.mjs
const RAIZ=new URL('../../',import.meta.url).pathname;
import {createCanvas} from '@napi-rs/canvas';import fs from 'fs';
let sem=91;const R=()=>{sem=(sem*1664525+1013904223)>>>0;return sem/4294967296};
const c=createCanvas(1024,1024),g=c.getContext('2d');
const gv=(y0,y1,...p)=>{const l=g.createLinearGradient(0,y0,0,y1);p.forEach(([a,k])=>l.addColorStop(a,k));return l},ret=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
const ouro=(y,h)=>gv(y,y+h,[0,'#f0d79a'],[.45,'#c79c4c'],[.55,'#9b7230'],[1,'#e0bd72']);
const f=(t,x,y,font,cor,o={})=>{g.font=font;g.textAlign='center';g.textBaseline='middle';g.letterSpacing=(o.esp||0)+'px';if(o.som){g.fillStyle=o.som;g.fillText(t,x+3,y+4)}g.fillStyle=cor;g.fillText(t,x,y)};
const tab=(x,y,w,h,a,b,m)=>{ret(x,y,w,h,gv(y,y+h,[0,a],[1,b]));for(let i=0;i<w*h/900;i++)ret(x+R()*w,y+R()*h,1+R()*2,1+R()*2,R()<.5?'rgba(0,0,0,.06)':'rgba(255,240,210,.06)');if(m){g.strokeStyle=m;g.lineWidth=3;g.strokeRect(x+9,y+9,w-18,h-18)}};
const S=[['Sebo do Corvo','bold italic 68px "FreeSerif"','#33222f','#221620'],['Confeitaria Três Luas','italic 70px "Caladea"','#6b2f3c','#4c1f29'],['ANTIQUÁRIO BÚSSOLA','bold 54px "Liberation Serif"','#1f3440','#13232c',4],['FAÍSCA ELÉTRICA','600 66px "Inter Display"','#1a1b1e','#111214',6],['Violas do Poente','bold italic 68px "Caladea"','#5b3417','#3d220e'],['EMPÓRIO CASCA & MIOLO','bold 52px "Caladea"','#e4d3ae','#cfbb90',3],['Floreira da Praça','italic 72px "FreeSerif"','#264a3c','#193328'],['CHAPELARIA VENTO NORTE','bold 50px "FreeSerif"','#2c2a44','#1c1b30',4]];
S.forEach(([t,font,a,b,esp],i)=>{const y=i*112,claro=i===5;tab(0,y,1024,112,a,b,i===3?null:claro?'#6e4a24':'#b48f4a');f(t,512,y+58,font,i===3?'#e9f1f4':claro?'#4a2c14':ouro(y+24,66),{esp,som:claro?'rgba(255,250,230,.5)':'rgba(0,0,0,.55)'})});
['Rua do Poente','Praça do Relógio','Beco da Lanterna','Travessa dos Fundos'].forEach((t,i)=>{tab(i*256,900,256,60,'#24406a','#1b3152','#e8e2d0');f(t,i*256+128,931,`bold ${i===3?24:28}px "Caladea"`,'#f2ecda')});
ret(0,962,1024,62,'#cfc4af');f('BIBLIOTECA  DO  ARCO',512,995,'bold 50px "Liberation Serif"','#5a4c38',{esp:10,som:'rgba(255,250,235,.6)'});
const b=c.toBuffer('image/webp',86);fs.writeFileSync(RAIZ+'game/assets_rua/letreiro2_cor.webp',b);console.log('letreiro2',b.length/1024|0,'KB');fs.writeFileSync('/tmp/l2.png',c.toBuffer('image/png'));
