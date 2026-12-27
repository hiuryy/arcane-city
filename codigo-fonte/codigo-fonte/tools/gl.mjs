// WebGL2 -> GLES3 (Mesa llvmpipe) shim for running the game headless in Node.
import koffi from 'koffi'; import fs from 'fs'; import zlib from 'zlib';
const egl=koffi.load('libEGL.so.1'), g=koffi.load('libGLESv2.so.2');
const E={
 disp:egl.func('void* eglGetPlatformDisplay(uint32 p, void* d, void* a)'), init:egl.func('int eglInitialize(void* d,void* a,void* b)'),
 choose:egl.func('int eglChooseConfig(void* d, int32* a, _Out_ void** c, int n, _Out_ int* m)'), bind:egl.func('int eglBindAPI(uint32 a)'),
 ctx:egl.func('void* eglCreateContext(void* d, void* c, void* s, int32* a)'), pb:egl.func('void* eglCreatePbufferSurface(void* d,void* c,int32* a)'),
 mk:egl.func('int eglMakeCurrent(void* d,void* a,void* b,void* c)'), err:egl.func('int eglGetError()')};
const T={v:'void',u:'uint32',i:'int32',f:'float',p:'void*',s:'str',l:'int64',b:'uint8'};
const fn=(n,sig)=>{const[r,a='']=sig.split(':');return g.func('gl'+n,T[r],[...a].map(c=>T[c]))};
const consts={};
Object.assign(consts,JSON.parse(fs.readFileSync(new URL('./gl_constantes.json',import.meta.url),'utf8')));
export function createGL(canvas){
 const d=E.disp(0x31DD,null,null); E.init(d,null,null); E.bind(0x30A0);
 const c=[null],n=[0]; E.choose(d,new Int32Array([0x3040,0x40,0x3033,1,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3038]),c,1,n);
 const cx=E.ctx(d,c[0],null,new Int32Array([0x3098,3,0x30FB,2,0x3038]));
 const s=E.pb(d,c[0],new Int32Array([0x3057,canvas.width,0x3056,canvas.height,0x3038])); if(!E.mk(d,s,s,cx)) throw Error('egl '+E.err().toString(16));
 const gl={...consts,canvas,drawingBufferWidth:canvas.width,drawingBufferHeight:canvas.height,drawingBufferColorSpace:'srgb'};
 const st={flip:0,pre:0}; const calls={draw:0,tris:0}; gl.__calls=calls;
 const direct={ActiveTexture:'v:u',BlendColor:'v:ffff',BlendEquation:'v:u',BlendEquationSeparate:'v:uu',BlendFunc:'v:uu',BlendFuncSeparate:'v:uuuu',Clear:'v:u',ClearColor:'v:ffff',ClearStencil:'v:i',ColorMask:'v:bbbb',CullFace:'v:u',DepthFunc:'v:u',DepthMask:'v:b',Disable:'v:u',Enable:'v:u',DisableVertexAttribArray:'v:u',EnableVertexAttribArray:'v:u',Finish:'v:',Flush:'v:',FrontFace:'v:u',GenerateMipmap:'v:u',Hint:'v:uu',IsEnabled:'b:u',LineWidth:'v:f',PolygonOffset:'v:ff',ReadBuffer:'v:u',RenderbufferStorage:'v:uuii',RenderbufferStorageMultisample:'v:uiuii',Scissor:'v:iiii',StencilFunc:'v:uiu',StencilFuncSeparate:'v:uuiu',StencilMask:'v:u',StencilOp:'v:uuu',TexParameteri:'v:uui',TexParameterf:'v:uuf',TexStorage2D:'v:uiuii',TexStorage3D:'v:uiuiii',VertexAttribDivisor:'v:uu',Viewport:'v:iiii',BlitFramebuffer:'v:iiiiiiiiuu',CheckFramebufferStatus:'u:u',CopyTexSubImage2D:'v:uiiiiiii',CopyTexImage2D:'v:uiuiiiii',ClearBufferfi:'v:uifi',GetError:'u:'};
 const low=x=>x[0].toLowerCase()+x.slice(1);
 for(const k in direct) gl[low(k)]=fn(k,direct[k]);
 gl.clearDepth=fn('ClearDepthf','v:f'); gl.depthRange=fn('DepthRangef','v:ff');
 const num=(f)=>(...a)=>f(...a.map(x=>x===true?1:x===false?0:x??0)); for(const k in direct) gl[low(k)]=num(gl[low(k)]);
 for(const o of ['Buffer','Texture','Framebuffer','Renderbuffer','VertexArray','Query']){const p=o==='Query'?'Queries':o+'s';
  const gen=g.func('gl'+(o==='Query'?'GenQueries':'Gen'+p),'void',['int',koffi.out(koffi.pointer('uint32'))]),del=g.func('gl'+(o==='Query'?'DeleteQueries':'Delete'+p),'void',['int','uint32*']);
  gl['create'+o]=()=>{const a=[0];gen(1,a);return{id:a[0],t:o}}; gl['delete'+o]=x=>{if(x)del(1,new Uint32Array([x.id]))};}
 const id=x=>x?x.id:0;
 {const b=fn('BindBuffer','v:uu');gl.bindBuffer=(t,x)=>b(t,id(x));const c1=fn('BindTexture','v:uu');gl.bindTexture=(t,x)=>c1(t,id(x));const e=fn('BindFramebuffer','v:uu');gl.bindFramebuffer=(t,x)=>e(t,id(x));const r=fn('BindRenderbuffer','v:uu');gl.bindRenderbuffer=(t,x)=>r(t,id(x));const v=fn('BindVertexArray','v:u');gl.bindVertexArray=x=>v(id(x));const bb=fn('BindBufferBase','v:uuu');gl.bindBufferBase=(t,i,x)=>bb(t,i,id(x));
 const ft=fn('FramebufferTexture2D','v:uuuui');gl.framebufferTexture2D=(a,b,c,x,l)=>ft(a,b,c,id(x),l);const fl=fn('FramebufferTextureLayer','v:uuuii');gl.framebufferTextureLayer=(a,b,x,l,y)=>fl(a,b,id(x),l,y);const fr=fn('FramebufferRenderbuffer','v:uuuu');gl.framebufferRenderbuffer=(a,b,c,x)=>fr(a,b,c,id(x));
 const bq=fn('BeginQuery','v:uu');gl.beginQuery=(t,q)=>bq(t,id(q));const eq=fn('EndQuery','v:u');gl.endQuery=t=>eq(t);gl.getQueryParameter=()=>0;}
 const bytes=x=>x==null?null:x instanceof ArrayBuffer?new Uint8Array(x):ArrayBuffer.isView(x)?new Uint8Array(x.buffer,x.byteOffset,x.byteLength):x;
 {const bd=g.func('void glBufferData(uint32 t,int64 n,void* p,uint32 u)'),bs=g.func('void glBufferSubData(uint32 t,int64 o,int64 n,void* p)');
  gl.bufferData=(t,x,u,o,l)=>{if(typeof x==='number')bd(t,x,null,u);else{let b=bytes(x);if(o||l){const z=x.BYTES_PER_ELEMENT||1;b=b.subarray(o*z,l?(o+l)*z:undefined)}bd(t,b.byteLength,b,u)}};
  gl.bufferSubData=(t,off,x,o,l)=>{let b=bytes(x);if(o||l){const z=x.BYTES_PER_ELEMENT||1;b=b.subarray((o||0)*z,l?((o||0)+l)*z:undefined)}bs(t,off,b.byteLength,b)};}
 {const df=fn('DrawArrays','v:uii'),de=fn('DrawElements','v:uiul'),dfi=fn('DrawArraysInstanced','v:uiii'),dei=fn('DrawElementsInstanced','v:uiuli');const nn=(f,i)=>(...a)=>{calls.draw++;calls.tris+=a[1+(i===1||i===3?1:0)]*(i>1?a.at(-1):1)/3;f(...a)};
  gl.drawArrays=nn(df,1);gl.drawElements=nn(de,0);gl.drawArraysInstanced=nn(dfi,3);gl.drawElementsInstanced=nn(dei,2);gl.drawRangeElements=(m,s,e,c,t,o)=>gl.drawElements(m,c,t,o);}
 {const vp=fn('VertexAttribPointer','v:uiubil'),vi=fn('VertexAttribIPointer','v:uiuil');gl.vertexAttribPointer=(i,s,t,n,st,o)=>vp(i,s,t,n?1:0,st,o);gl.vertexAttribIPointer=vi;
  for(const k of[1,2,3,4]){const f=fn(`VertexAttrib${k}f`,'v:u'+'f'.repeat(k));gl[`vertexAttrib${k}fv`]=(i,a)=>f(i,...Array.from(a).slice(0,k));gl[`vertexAttrib${k}f`]=f}}
 // shaders
 {const cs=fn('CreateShader','u:u'),ss=g.func('void glShaderSource(uint32 s,int n,const char** p,void* l)'),co=fn('CompileShader','v:u'),gi=g.func('void glGetShaderiv(uint32 s,uint32 p,_Out_ int* o)'),gp=g.func('void glGetProgramiv(uint32 s,uint32 p,_Out_ int* o)'),sl=g.func('void glGetShaderInfoLog(uint32 s,int n,void* l,void* b)'),pl=g.func('void glGetProgramInfoLog(uint32 s,int n,void* l,void* b)');
  gl.createShader=t=>({id:cs(t)});gl.shaderSource=(s,x)=>{s.src=x;ss(s.id,1,[x],null)};gl.compileShader=s=>co(s.id);gl.getShaderParameter=(s,p)=>{const o=[0];gi(s.id,p,o);return p===0x8B81?!!o[0]:o[0]};
  const lg=f=>s=>{const b=Buffer.alloc(8192);f(s.id,8192,null,b);return b.toString('utf8',0,b.indexOf(0))};gl.getShaderInfoLog=lg(sl);gl.getProgramInfoLog=lg(pl);gl.getShaderSource=s=>s.src;gl.deleteShader=(f=>s=>s&&f(s.id))(fn('DeleteShader','v:u'));
  const cp=fn('CreateProgram','u:'),at=fn('AttachShader','v:uu'),lk=fn('LinkProgram','v:u'),up=fn('UseProgram','v:u'),ba=fn('BindAttribLocation','v:uus'),ga=fn('GetAttribLocation','i:us'),gu=fn('GetUniformLocation','i:us'),dp=fn('DeleteProgram','v:u');
  gl.createProgram=()=>({id:cp()});gl.attachShader=(p,s)=>at(p.id,s.id);gl.linkProgram=p=>lk(p.id);gl.useProgram=p=>up(id(p));gl.bindAttribLocation=(p,i,n)=>ba(p.id,i,n);gl.getAttribLocation=(p,n)=>ga(p.id,n);gl.getUniformLocation=(p,n)=>{const l=gu(p.id,n);return l<0?null:{l}};gl.deleteProgram=p=>dp(id(p));gl.detachShader=()=>{};gl.validateProgram=()=>{};
  gl.getProgramParameter=(p,k)=>{const o=[0];if(k===0x91B1)return true;gp(p.id,k,o);return k===0x8B82||k===0x8B83?!!o[0]:o[0]};
  const act=n=>{const f=g.func(`void glGetActive${n}(uint32 p,uint32 i,int b,_Out_ int* l,_Out_ int* s,_Out_ uint32* t,void* nm)`);return(p,i)=>{const l=[0],s=[0],t=[0],b=Buffer.alloc(256);f(p.id,i,256,l,s,t,b);return{name:b.toString('utf8',0,l[0]),size:s[0],type:t[0]}}};gl.getActiveUniform=act('Uniform');gl.getActiveAttrib=act('Attrib');
  gl.getUniformBlockIndex=(p,n)=>fn('GetUniformBlockIndex','u:us')(p.id,n);gl.uniformBlockBinding=(p,a,b)=>fn('UniformBlockBinding','v:uuu')(p.id,a,b);}
 for(const k of[1,2,3,4])for(const[t,A]of[['f',Float32Array],['i',Int32Array],['ui',Uint32Array]]){const f=g.func('gl'+`Uniform${k}${t}`,'void',['int',...Array(k).fill(t==='f'?'float':t==='i'?'int':'uint32')]),fv=g.func('gl'+`Uniform${k}${t}v`,'void',['int','int','void*']);
  gl[`uniform${k}${t}`]=(l,...a)=>l&&f(l.l,...a.map(Number));gl[`uniform${k}${t}v`]=(l,a)=>{if(l){const b=a instanceof A?a:A.from(a);fv(l.l,b.length/k|0,b)}}}
 for(const k of['2','3','4','3x4','4x3']){const fv=g.func(`void glUniformMatrix${k}fv(int l,int n,uint8 t,void* p)`),z={2:4,3:9,4:16,'3x4':12,'4x3':12}[k];gl[`uniformMatrix${k}fv`]=(l,t,a)=>{if(l){const b=a instanceof Float32Array?a:Float32Array.from(a);fv(l.l,b.length/z|0,t?1:0,b)}}}
 // textures
 const ps=fn('PixelStorei','v:ui');gl.pixelStorei=(k,v)=>{if(k===0x9240)st.flip=v;else if(k===0x9241)st.pre=v;else if(k===0x9243);else ps(k,+v)};
 const img=(x)=>{ // canvas or image-like → RGBA bytes
  if(x&&x.__napi)x=x.__napi; let w=x.width,h=x.height,data; if(ArrayBuffer.isView(x.data))data=x.data;else data=x.getContext('2d').getImageData(0,0,w,h).data; data=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
  if(st.flip){const o=new Uint8Array(data.length);for(let y=0;y<h;y++)o.set(data.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);data=o}return{w,h,data}};
 {const t2=g.func('void glTexImage2D(uint32 t,int l,int i,int w,int h,int b,uint32 f,uint32 y,void* p)'),s2=g.func('void glTexSubImage2D(uint32 t,int l,int x,int y,int w,int h,uint32 f,uint32 ty,void* p)'),t3=g.func('void glTexImage3D(uint32 t,int l,int i,int w,int h,int d,int b,uint32 f,uint32 y,void* p)'),s3=g.func('void glTexSubImage3D(uint32 t,int l,int x,int y,int z,int w,int h,int d,uint32 f,uint32 ty,void* p)');
  gl.texImage2D=(...a)=>{if(a.length===6){const m=img(a[5]);t2(a[0],a[1],a[2],m.w,m.h,0,0x1908,0x1401,m.data)}else{if(a[8]&&a[8].getContext)a[8]=img(a[8]).data;t2(...a.slice(0,8),bytes(a[8]))}};
  gl.texSubImage2D=(...a)=>{if(a.length===7){const m=img(a[6]);s2(a[0],a[1],a[2],a[3],m.w,m.h,0x1908,0x1401,m.data)}else{let p=a[8];if(p&&!ArrayBuffer.isView(p))p=img(p).data;s2(...a.slice(0,8),bytes(p))}};
  gl.texImage3D=(...a)=>t3(...a.slice(0,9),bytes(a[9]));gl.texSubImage3D=(...a)=>s3(...a.slice(0,10),ArrayBuffer.isView(a[10])?bytes(a[10]):img(a[10]).data);}
 {const rp=g.func('void glReadPixels(int x,int y,int w,int h,uint32 f,uint32 t,void* p)');gl.readPixels=(x,y,w,h,f,t,p)=>rp(x,y,w,h,f,t,bytes(p));}
 {const db=g.func('void glDrawBuffers(int n,uint32* p)');gl.drawBuffers=a=>db(a.length,Uint32Array.from(a));const iv=g.func('void glInvalidateFramebuffer(uint32 t,int n,uint32* p)');gl.invalidateFramebuffer=(t,a)=>iv(t,a.length,Uint32Array.from(a));const cf=g.func('void glClearBufferfv(uint32 b,int d,float* p)');gl.clearBufferfv=(b,d,a)=>cf(b,d,Float32Array.from(a));gl.clearBufferiv=gl.clearBufferuiv=()=>{}}
 {const gi=g.func('void glGetIntegerv(uint32 p,void* o)'),gf=g.func('void glGetFloatv(uint32 p,void* o)'),gs=fn('GetString','s:u'),gsi=fn('GetStringi','s:uu');
  const arr=[consts.VIEWPORT,consts.SCISSOR_BOX,consts.MAX_VIEWPORT_DIMS];gl.getParameter=p=>{if(p===consts.VERSION)return'WebGL 2.0 (shim)';if(p===consts.SHADING_LANGUAGE_VERSION)return'WebGL GLSL ES 3.00';if([consts.VENDOR,consts.RENDERER].includes(p))return gs(p);if(p===0x9240)return st.flip;if([consts.COLOR_CLEAR_VALUE,consts.ALIASED_LINE_WIDTH_RANGE,consts.ALIASED_POINT_SIZE_RANGE].includes(p)){const o=new Float32Array(4);gf(p,o);return o}if(p===0x84FF)return 16;const o=new Int32Array(16);gi(p,o);return arr.includes(p)?o.slice(0,4):o[0]};
  const n=new Int32Array(1);gi(0x821D,n);const ex=new Set;for(let i=0;i<n[0];i++)ex.add(gsi(0x1F03,i));gl.__ext=ex;
  const map={EXT_color_buffer_float:{},EXT_color_buffer_half_float:{},OES_texture_float_linear:{},EXT_texture_filter_anisotropic:{TEXTURE_MAX_ANISOTROPY_EXT:0x84FE,MAX_TEXTURE_MAX_ANISOTROPY_EXT:0x84FF}};gl.getExtension=k=>map[k]||null;gl.getSupportedExtensions=()=>Object.keys(map);}
 gl.getShaderPrecisionFormat=()=>({precision:23,rangeMin:127,rangeMax:127});gl.getContextAttributes=()=>({alpha:false,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});gl.isContextLost=()=>false;gl.fenceSync=()=>({});gl.clientWaitSync=()=>gl.CONDITION_SATISFIED;gl.deleteSync=()=>{};gl.getInternalformatParameter=()=>new Int32Array([4,2,1]);
 return gl}
const crcT=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return~c>>>0};
export function png(w,h,rgba,flip=true){const raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++){const sy=flip?h-1-y:y;let o=y*(w*3+1)+1;for(let x=0;x<w;x++){const i=(sy*w+x)*4;raw[o++]=rgba[i];raw[o++]=rgba[i+1];raw[o++]=rgba[i+2]}}const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(crc(b),b.length+4);return o};const hd=Buffer.alloc(13);hd.writeUInt32BE(w);hd.writeUInt32BE(h,4);hd[8]=8;hd[9]=2;return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n','latin1'),ch('IHDR',hd),ch('IDAT',zlib.deflateSync(raw,{level:4})),ch('IEND',Buffer.alloc(0))])}
