// Ambiente mínimo de navegador para rodar o jogo em Node, com imagem real (Mesa).
const RAIZ=new URL('../',import.meta.url).pathname;
import {createGL,png} from './gl.mjs';import fs from 'fs';import path from 'path';import {JSDOM} from 'jsdom';
import {createCanvas,loadImage} from '@napi-rs/canvas';
export function criarNavegador({w=960,h=432,raiz=RAIZ+'game',html='<canvas id="tela"></canvas>',mudo=false}={}){
 const d=new JSDOM('<!DOCTYPE html><body>'+html+'</body>',{pretendToBeVisual:true,url:'http://localhost/'});
 for(const k of ['document','HTMLElement','HTMLCanvasElement','Event','CustomEvent','PointerEvent','MouseEvent','KeyboardEvent','DOMParser','Node','Element','localStorage'])try{if(d.window[k]!==undefined)globalThis[k]=d.window[k]}catch{}
 globalThis.window=d.window;Object.defineProperty(globalThis,'navigator',{value:{userAgent:'Node',hardwareConcurrency:4,maxTouchPoints:5,language:'pt-BR',vibrate(){}},configurable:true});
 globalThis.location=d.window.location;globalThis.addEventListener??=d.window.addEventListener.bind(d.window);globalThis.removeEventListener??=d.window.removeEventListener.bind(d.window);
 const canvas=d.window.document.querySelector('canvas');canvas.width=w;canvas.height=h;Object.defineProperties(canvas,{clientWidth:{get:()=>w},clientHeight:{get:()=>h}});canvas.getBoundingClientRect=()=>({left:0,top:0,right:w,bottom:h,width:w,height:h,x:0,y:0});canvas.setPointerCapture=()=>{};
 Object.defineProperty(d.window,'innerWidth',{value:w});Object.defineProperty(d.window,'innerHeight',{value:h});globalThis.innerWidth=w;globalThis.innerHeight=h;globalThis.devicePixelRatio=1;d.window.devicePixelRatio=1;
 const gl=createGL({width:w,height:h});gl.canvas=canvas;{const r=gl.renderbufferStorage;gl.renderbufferStorage=(t,f,a,b)=>r(t,f===0x84F9?0x88F0:f,a,b)}const erroGL=gl.getError;for(const k in gl)if(typeof gl[k]==='function'&&k!=='constructor'){const f=gl[k];gl[k]=(...a)=>{try{const r=f(...a);if(process.env.GLDEBUG&&k!=='getError'){const e=erroGL();if(e&&(gl.__n=(gl.__n||0)+1)<12)console.log('ERR',e.toString(16),k,a.map(x=>typeof x==='object'?x?.constructor?.name:x).join(','),new Error().stack.split('\n').slice(2,6).map(l=>l.replace(/.*core\//,'')).join(' < '))}return r}catch(e){if(!gl.__avisou){gl.__avisou=1;console.log('GL '+k,a.map(x=>typeof x==='object'?x?.constructor?.name:x),e.stack.split('\n').slice(0,9).join('\n'))}throw e}}}for(const k of ['stencilOpSeparate','stencilFuncSeparate','stencilMaskSeparate'])gl[k]??=()=>{};
 globalThis.WebGL2RenderingContext=class{static[Symbol.hasInstance](x){return x===gl}};for(const k in gl)if(typeof gl[k]==="number")WebGL2RenderingContext[k]=gl[k];globalThis.WebGLRenderingContext=class{};
 const blobs=new Map();let nb=0;URL.createObjectURL=b=>{const u='blob:n'+nb++;blobs.set(u,b);return u};URL.revokeObjectURL=u=>{};
 const abrir=u=>{u=String(u).split('?')[0].replace('http://localhost/','');return path.isAbsolute(u)?u:path.join(raiz,u)};
 const bytesDe=async u=>{if(u instanceof Blob)return Buffer.from(await u.arrayBuffer());u=String(u);if(u.startsWith('data:')){const i=u.indexOf(',');return u.slice(0,i).includes('base64')?Buffer.from(u.slice(i+1),'base64'):Buffer.from(decodeURIComponent(u.slice(i+1)))}if(u.startsWith('blob:'))return Buffer.from(await blobs.get(u).arrayBuffer());return fs.readFileSync(abrir(u))};
 const paraTela=async b=>{const i=await loadImage(b);const c=createCanvas(i.width,i.height);c.getContext('2d').drawImage(i,0,0);return c};
 globalThis.createImageBitmap=async b=>{const c=b.getContext?b:await paraTela(await bytesDe(b));c.close=()=>{};return c};
 globalThis.Image=class{constructor(){this.width=0;this.height=0;this._l={}}addEventListener(k,f){this._l[k]=f}removeEventListener(k){delete this._l[k]}set src(u){this._s=u;(async()=>{try{const c=await paraTela(await bytesDe(u));this.width=this.naturalWidth=c.width;this.height=this.naturalHeight=c.height;this.__napi=c;this.complete=true;this.onload?.({target:this});this._l.load?.call(this,{target:this})}catch(e){this.onerror?.(e);this._l.error?.call(this,e)}})()}get src(){return this._s}decode(){return Promise.resolve()}};d.window.Image=globalThis.Image;
 const ce=d.window.document.createElement.bind(d.window.document);d.window.document.createElement=(t,...a)=>{if(t==='canvas'){const c=createCanvas(4,4);c.style={};c.addEventListener=()=>{};c.setAttribute=()=>{};return c}return ce(t,...a)};
 globalThis.fetch=async u=>{const b=await bytesDe(u);return new Response(b,{status:200,headers:{'content-length':String(b.length)}})};
 globalThis.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),0);globalThis.cancelAnimationFrame=clearTimeout;d.window.requestAnimationFrame=globalThis.requestAnimationFrame;
 globalThis.OffscreenCanvas=undefined;
 const foto=(f)=>{const b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);fs.writeFileSync(f,png(w,h,b))};
 return{gl,canvas,dom:d,foto,w,h}}
