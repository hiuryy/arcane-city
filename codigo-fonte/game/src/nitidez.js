// Imagem nítida: a cena é desenhada menor e este último passo a leva ao tamanho da tela seguindo a direção das bordas, depois realça os detalhes.
// A ideia de esticar o filtro ao longo da borda vem do FidelityFX Super Resolution 1 (AMD, licença MIT); o código abaixo foi escrito para o jogo.
import * as B from './bab.js';
B.Effect.ShadersStore.nitidezFragmentShader=`precision highp float;precision highp int;varying vec2 vUV;uniform highp sampler2D textureSampler;uniform vec4 ajuste;uniform highp sampler2D contato;
float lu(vec3 c){return c.g+.5*(c.r+c.b);}
void borda(inout vec2 d,inout float n,float w,float a,float b,float c,float e,float f){float x=max(abs(e-c),abs(c-b)),dx=e-b;d.x+=dx*w;float l=clamp(abs(dx)/max(x,1e-4),0.,1.);n+=l*l*w;x=max(abs(f-c),abs(c-a));float dy=f-a;d.y+=dy*w;l=clamp(abs(dy)/max(x,1e-4),0.,1.);n+=l*l*w;}
void soma(inout vec3 s,inout float t,vec2 o,vec2 d,vec2 k,float lo,float cl,vec3 c){vec2 v=vec2(dot(o,d),dot(o,vec2(-d.y,d.x)))*k;float q=min(dot(v,v),cl),b=.4*q-1.,a=lo*q-1.;b=1.5625*b*b-.5625;float w=b*a*a;s+=c*w;t+=w;}
void main(void){ivec2 z=textureSize(textureSampler,0);vec2 p=vUV*vec2(z)-.5,f=fract(p);ivec2 i=ivec2(floor(p)),m=z-1;
#define P(x,y) texelFetch(textureSampler,clamp(i+ivec2(x,y),ivec2(0),m),0).rgb
vec3 b=P(0,-1),c=P(1,-1),e=P(-1,0),g=P(0,0),h=P(1,0),j=P(2,0),k=P(-1,1),l=P(0,1),n=P(1,1),o=P(2,1),q=P(0,2),r=P(1,2);
float B_=lu(b),C=lu(c),E=lu(e),G=lu(g),H=lu(h),J=lu(j),K=lu(k),L=lu(l),N=lu(n),O=lu(o),Q=lu(q),R=lu(r);
vec2 d=vec2(0.);float t=0.;borda(d,t,(1.-f.x)*(1.-f.y),B_,E,G,H,L);borda(d,t,f.x*(1.-f.y),C,G,H,J,N);borda(d,t,(1.-f.x)*f.y,G,K,L,N,Q);borda(d,t,f.x*f.y,H,L,N,O,R);
float z2=dot(d,d);d=z2<3e-5?vec2(1.,0.):d*inversesqrt(z2);t*=.5;t*=t;float es=1./max(abs(d.x),abs(d.y));vec2 k2=vec2(1.+(es-1.)*t,1.-.5*t);float lo=.5-.29*t,cl=1./lo;
vec3 s=vec3(0.);float w=0.;
soma(s,w,vec2(0.,-1.)-f,d,k2,lo,cl,b);soma(s,w,vec2(1.,-1.)-f,d,k2,lo,cl,c);soma(s,w,vec2(-1.,0.)-f,d,k2,lo,cl,e);soma(s,w,-f,d,k2,lo,cl,g);soma(s,w,vec2(1.,0.)-f,d,k2,lo,cl,h);soma(s,w,vec2(2.,0.)-f,d,k2,lo,cl,j);soma(s,w,vec2(-1.,1.)-f,d,k2,lo,cl,k);soma(s,w,vec2(0.,1.)-f,d,k2,lo,cl,l);soma(s,w,vec2(1.,1.)-f,d,k2,lo,cl,n);soma(s,w,vec2(2.,1.)-f,d,k2,lo,cl,o);soma(s,w,vec2(0.,2.)-f,d,k2,lo,cl,q);soma(s,w,vec2(1.,2.)-f,d,k2,lo,cl,r);
vec3 a0=min(min(g,h),min(l,n)),a1=max(max(g,h),max(l,n)),x=clamp(s/w,a0,a1);
// realce adaptativo (ideia do RCAS do FSR 1, código próprio): mexe só no brilho, sem mudar a cor;
// onde o contraste já é alto a força cai para não criar contorno, e detalhe miúdo demais não vira ruído
vec3 u=(b+c+e+j+k+o+q+r)*.075+(g+h+l+n)*.1;vec3 v0=min(a0,min(min(min(b,c),min(e,j)),min(min(k,o),min(q,r)))),v1=max(a1,max(max(max(b,c),max(e,j)),max(max(k,o),max(q,r))));
float lx=lu(x),dl=lx-lu(u),rf=ajuste.x/(1.+(lu(v1)-lu(v0))*2.2);rf*=abs(dl)/(abs(dl)+.012);
vec3 y=x*(max(lx+dl*rf,0.)/max(lx,1e-3));x=clamp(y,mix(x,v0,ajuste.y),mix(x,v1,ajuste.y));
// sombra de contato: quatro leituras apagam o grão; luz forte (lampião, céu) não escurece
if(ajuste.z>0.){vec2 e2=ajuste.zw;float ao=.25*(texture2D(contato,vUV+e2*vec2(-.5,-1.5)).r+texture2D(contato,vUV+e2*vec2(1.5,-.5)).r+texture2D(contato,vUV+e2*vec2(.5,1.5)).r+texture2D(contato,vUV+e2*vec2(-1.5,.5)).r);x*=mix(ao,1.,smoothstep(.62,.95,max(x.r,max(x.g,x.b))));}
gl_FragColor=vec4(x,1.);}`;
B.Effect.ShadersStore.contatoFragmentShader=`precision highp float;precision highp int;varying vec2 vUV;uniform highp sampler2D fundo;uniform vec4 lente;uniform vec4 tam;
float ZZ(float d){return lente.x*lente.y/(lente.y-d*(lente.y-lente.x));}
vec3 PP(ivec2 q){float z=ZZ(texelFetch(fundo,q,0).r);return vec3(((vec2(q)+.5)*tam.xy*2.-1.)*lente.zw*z,z);}
void main(void){ivec2 m=ivec2(tam.zw)-1,q=min(ivec2(gl_FragCoord.xy)*2,m);vec3 p=PP(q);if(p.z>45.){gl_FragColor=vec4(1.);return;}
vec3 a=PP(min(q+ivec2(1,0),m))-p,b=p-PP(max(q-ivec2(1,0),ivec2(0))),c=PP(min(q+ivec2(0,1),m))-p,d=p-PP(max(q-ivec2(0,1),ivec2(0)));vec3 x=abs(a.z)<abs(b.z)?a:b,y=abs(c.z)<abs(d.z)?c:d,n=normalize(cross(y,x));
ivec2 k=ivec2(gl_FragCoord.xy)&3;float g=float((k.x*5+k.y*7+((k.x^k.y)&1)*8)&15)*.0625;float r=min(.55*tam.w*.5/(lente.w*p.z),tam.w*.13),s=0.;
for(int i=0;i<9;i++){float f=(float(i)+g+.35)/9.35,t=float(i)*2.399963+g*6.2832;ivec2 o=q+ivec2(vec2(cos(t),sin(t))*r*f);vec3 v=PP(clamp(o,ivec2(0),m))-p;float l=dot(v,v);s+=max(0.,dot(v,n)-.012-.0025*p.z)/(l+.02)*max(0.,1.-l/.42);}
float ao=1.-clamp(s*FORCA,0.,.78);gl_FragColor=vec4(mix(ao,1.,smoothstep(28.,45.,p.z)));}`.replace('FORCA','.08');
export function criarNitidez(engine,camera,comContato,falhou){const scene=camera.getScene(),p=new B.PostProcess('nitidez','nitidez',['ajuste'],['contato'],1,camera,B.Texture.NEAREST_SAMPLINGMODE,engine);p.forca=.9;p.contorno=.75;/* aparelho que não aceitar o programa volta sozinho para a imagem comum */p.getEffect()?.onErrorObservable.addOnce(()=>falhou?.());let rt=null,obs=null,pronto=false,rd=null,ew=null;const e2=[0,0];
 if(comContato){rd=new B.EffectRenderer(engine);ew=new B.EffectWrapper({engine,name:'contato',fragmentShader:B.Effect.ShadersStore.contatoFragmentShader,uniformNames:['lente','tam'],samplerNames:['fundo']});
  let W=1,H=1,D=null;ew.onApplyObservable.add(()=>{const e=ew.effect,m=camera.getProjectionMatrix().m;e._bindTexture('fundo',D);e.setFloat4('lente',camera.minZ,camera.maxZ,1/m[0],1/m[5]);e.setFloat4('tam',1/W,1/H,W,H)});
  // a profundidade já foi escrita pela própria cena: só é preciso lê-la, sem desenhar nada de novo
  obs=scene.onAfterDrawPhaseObservable.add(()=>{pronto=false;if(scene.activeCamera!==camera)return;const c=camera._getFirstPostProcess()?.inputTexture;if(!c)return;if(!c._depthStencilTexture){c.createDepthStencilTexture(0,false,false,1);return}if(!ew.effect.isReady())return;
   W=c.width;H=c.height;D=c._depthStencilTexture;const w=W>>1,h=H>>1;if(!rt||rt.getSize().width!==w||rt.getSize().height!==h){rt?.dispose();rt=new B.RenderTargetTexture('contato',{width:w,height:h},scene,false,true,B.Constants.TEXTURETYPE_UNSIGNED_BYTE,false,B.Texture.BILINEAR_SAMPLINGMODE,false,false,false,B.Constants.TEXTUREFORMAT_R);rt.wrapU=rt.wrapV=0}
   rd.render(ew,rt);e2[0]=1/w;e2[1]=1/h;pronto=true})}
 p.onApply=e=>{const v=pronto&&!p.semContato;e.setTexture('contato',v?rt:scene._vazia||(scene._vazia=B.RawTexture.CreateRTexture(new Uint8Array([255]),1,1,scene,false,false,1,0)));e.setFloat4('ajuste',p.forca,p.contorno,v?e2[0]:0,e2[1])};
 const fim=p.dispose.bind(p);p.dispose=c=>{if(obs)scene.onAfterDrawPhaseObservable.remove(obs);rt?.dispose();ew?.dispose();rd?.dispose();fim(c)};return p}
