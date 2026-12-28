// Gráficos: céu, sol, névoa, luz pré-calculada, reflexos, pós-processamento e níveis de qualidade.
import * as B from './bab.js';
import {recurso,texCfg} from './recursos.js';
import {criarNitidez} from './nitidez.js';

export const SOL=new B.Vector3(.36,.5,.79).normalize();
export const NIVEIS={
 baixa:{nome:'Baixa',escala:.62,minimo:.5,fps:60,sombra:1024,cascatas:2,brilho:false,msaa:1,espelho:0,fxaa:true,particulas:.35,distancia:260},
 media:{nome:'Média',escala:.8,minimo:.6,contato:true,fps:60,sombra:1024,cascatas:2,brilho:true,msaa:1,espelho:0,fxaa:true,particulas:.6,distancia:260},
 alta:{nome:'Alta',escala:1,minimo:.7,fps:60,sombra:1536,cascatas:3,brilho:true,msaa:4,espelho:.4,fxaa:false,particulas:1,distancia:400},
 ultra:{nome:'Ultra',escala:1.3,minimo:.95,fps:45,sombra:2048,cascatas:4,brilho:true,msaa:4,espelho:.6,fxaa:false,particulas:1.4,distancia:500}};

// Qualidade de imagem: o equivalente prático a DLSS/FSR no celular. A cena é desenhada menor
// (teto = lado curto interno em pixels, fator = desconto extra sem MSAA) e o passo de nitidez
// amplia seguindo as bordas e realça sem contorno. Equilibrada é o comportamento da Entrega 7.3.
export const IMAGENS={
 nitida:{nome:'Nítida',teto:1260,fator:1,realce:.8,contorno:.85,contato:true,aniso:16},
 equilibrada:{nome:'Equilibrada',teto:1080,fator:.925,realce:1.1,contorno:.75,contato:null,aniso:8},
 desempenho:{nome:'Desempenho',teto:900,fator:.85,realce:1.3,contorno:.7,contato:false,aniso:4},
 desligada:{nome:'Desligada',teto:1080,fator:1,realce:0,contorno:0,contato:false,aniso:8}};

const clima={ // valores do fim de tarde; o ciclo de dia e noite vai interpolar isto
 sol:new B.Color3(1,.80,.56),forcaSol:9.2,ceu:3.9,rebote:new B.Color3(1.1,.86,.66),lampada:new B.Color3(1,.52,.2),
 nevoa:new B.Color3(.46,.66,1.02),nevoaSol:new B.Color3(1.7,1.25,.95),densidade:.0030,queda:.09,exposicao:1.18};

// Extensão aplicada a todos os materiais PBR: luz pré-calculada por vértice, sonda para objetos móveis, névoa com altura, brilho mágico.
let uni={luz:null,sonda:null,sondaArea:new B.Vector4(-32,-72,1/92,1/176),espelho:null,tela:new B.Vector2(1,1),tempo:0,terra:null,passo:new B.Vector2(1e6,1e6)};
class Atmosfera extends B.MaterialPluginBase{
 constructor(m){super(m,'Atmosfera',210,{ATM_LUZ:false,ATM_ESPELHO:false,ATM_MOLHADO:false,ATM_AURA:false,ATM_FOLHA:false,ATM_TINGE:false,ATM_TERRENO:false,ATM_VENTO:false,ATM_PANO:false,ATM_LONGE:false,ATM_VIVO:false},true,true);this.aura=0;this.corAura=new B.Color3(.35,.75,1)}
 getClassName(){return'Atmosfera'}
 isCompatible(l){return l===B.ShaderLanguage.GLSL}
 prepareDefinesBeforeAttributes(d,scene,mesh){d.ATM_LUZ=!!mesh.isVerticesDataPresent?.('luz');d.ATM_MOLHADO=!!this._material.metadata?.molhado;d.ATM_ESPELHO=!!(this._material.metadata?.molhado&&uni.espelho);d.ATM_AURA=!!this._material.metadata?.magico;d.ATM_FOLHA=!!this._material.metadata?.folha;const x=this._material.metadata;d.ATM_TINGE=!!x?.tinge;d.ATM_TERRENO=!!(x?.segunda&&uni.terra);d.ATM_VENTO=!!x?.vento;d.ATM_PANO=!!x?.pano;d.ATM_LONGE=!!x?.longe;d.ATM_VIVO=!!x?.vivo}
 getAttributes(a,s,mesh){if(mesh.isVerticesDataPresent?.('luz'))a.push('luz')}
 getSamplers(s){s.push('atmSonda','atmEspelho');if(this._material.metadata?.segunda)s.push('atmSegunda','atmMapa')}
 getUniforms(){const u=[['atmCeu',4],['atmRebote',4],['atmLampada',4],['atmNevoa',4],['atmNevoaCor',4],['atmNevoaSol',4],['atmSol',4],['atmArea',4],['atmTela',4],['atmAura',4],['atmVento',4],['atmOlho',4]];return{ubo:u.map(([name,size])=>({name,size,type:'vec4'})),vertex:'',fragment:u.map(([n])=>`uniform vec4 ${n};`).join('\n')}}
 bindForSubMesh(b){const c=clima;b.updateFloat4('atmCeu',c.ceu,uni.tempo,0,0);b.updateFloat4('atmRebote',c.rebote.r,c.rebote.g,c.rebote.b,c.copa||0);b.updateFloat4('atmLampada',c.lampada.r,c.lampada.g,c.lampada.b,1);
  b.updateFloat4('atmNevoa',c.densidade,c.queda,6,.9);b.updateFloat4('atmNevoaCor',c.nevoa.r,c.nevoa.g,c.nevoa.b,1);b.updateFloat4('atmNevoaSol',c.nevoaSol.r,c.nevoaSol.g,c.nevoaSol.b,1);b.updateFloat4('atmSol',SOL.x,SOL.y,SOL.z,0);
  b.updateFloat4('atmArea',uni.sondaArea.x,uni.sondaArea.y,uni.sondaArea.z,uni.sondaArea.w);b.updateFloat4('atmTela',uni.tela.x,uni.tela.y,0,0);b.updateFloat4('atmAura',this.corAura.r,this.corAura.g,this.corAura.b,this.aura);
  const x=this._material.metadata,o=this._material.getScene().activeCamera?.globalPosition;b.updateFloat4('atmVento',x?.vento||x?.pano||0,x?.some||0,uni.passo.x,uni.passo.y);if(o)b.updateFloat4('atmOlho',o.x,o.y,o.z,0);else b.updateFloat4('atmOlho',0,0,0,0);if(x?.segunda&&uni.terra){b.setTexture('atmSegunda',x.segunda);b.setTexture('atmMapa',uni.terra)}
  if(uni.sonda)b.setTexture('atmSonda',uni.sonda);if(uni.espelho&&this._material.metadata?.molhado)b.setTexture('atmEspelho',uni.espelho)}
 isReadyForSubMesh(){return true}
 getCustomCode(t){
  if(t==='vertex')return{CUSTOM_VERTEX_DEFINITIONS:'#ifdef ATM_LUZ\nattribute vec4 luz;varying vec4 vLuz;\n#endif',CUSTOM_VERTEX_MAIN_BEGIN:'#ifdef ATM_LUZ\nvLuz=luz;\n#endif',CUSTOM_VERTEX_UPDATE_WORLDPOS:`
#ifdef ATM_LONGE
{vec3 o=finalWorld[3].xyz;vec3 q=atmOlho.xyz-o;vec3 z=normalize(q);vec3 r=normalize(cross(vec3(0.,1.,0.),z));vec3 c=cross(z,r);c=normalize(mix(vec3(0.,1.,0.),c,.55));float e=length(finalWorld[1].xyz);worldPos.xyz=o+(r*positionUpdated.x+c*positionUpdated.y)*e;vPositionW=worldPos.xyz;
#ifdef NORMAL
vNormalW=normalize(vec3(z.x*.45,.85,z.z*.45));
#endif
}
#endif
#ifdef ATM_VENTO
{vec3 o=finalWorld[3].xyz;float h=max(worldPos.y-o.y,0.);float a=atmCeu.y;float f=o.x*.37+o.z*.21;if(atmVento.y>0.){float d=distance(o.xz,atmOlho.xz);worldPos.xyz=mix(o,worldPos.xyz,1.-smoothstep(atmVento.y-7.,atmVento.y,d));vec2 e=worldPos.xz-atmVento.zw;float l=length(e);worldPos.xz+=e/max(l,.05)*max(0.,.75-l)*.55*min(h*2.,1.);}
float g=.5+.5*sin(a*.55+o.x*.05+o.z*.04);float s=min(h*.018+.012,.14)*atmVento.x*(.45+.9*g);if(h>.02){worldPos.x+=sin(a*1.35+f+worldPos.y*.6)*s;worldPos.z+=cos(a*1.1+f*1.3+worldPos.y*.5)*s*.8;worldPos.y+=sin(a*3.1+worldPos.x*2.3+worldPos.z*1.9)*s*.22;}vPositionW=worldPos.xyz;}
#endif
#ifdef ATM_PANO
{vec3 o=finalWorld[3].xyz;float h=clamp(1.15-(worldPos.y-o.y),0.,1.2);float a=atmCeu.y;worldPos.x+=sin(a*3.3+worldPos.y*5.+o.z)*h*.075;worldPos.z+=cos(a*2.7+worldPos.y*4.3+o.x)*h*.075;vPositionW=worldPos.xyz;}
#endif
`};
  return{CUSTOM_FRAGMENT_DEFINITIONS:`
#ifdef ATM_LUZ
varying vec4 vLuz;
#endif
uniform sampler2D atmSonda;
#ifdef ATM_TERRENO
uniform sampler2D atmSegunda;uniform sampler2D atmMapa;
#endif
#ifdef ATM_ESPELHO
uniform sampler2D atmEspelho;
#endif
float atmH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float atmRuido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(atmH(i),atmH(i+vec2(1.,0.)),f.x),mix(atmH(i+vec2(0.,1.)),atmH(i+vec2(1.,1.)),f.x),f.y);}
vec3 atmAplicar(vec3 cor,vec3 pos,vec3 olho){vec3 d=pos-olho;float L=length(d);vec3 v=d/max(L,.001);float k=atmNevoa.y;float dy=d.y;float h=exp(-max(olho.y,0.)*k);float f=abs(dy)>.01?(1.-exp(-clamp(dy*k,-8.,8.)))/(dy*k):1.;float q=atmNevoa.x*max(L-atmNevoa.z,0.)*h*f+max(L-30.,0.)*.0008;float a=min(1.-exp(-q),atmNevoa.w);float s=max(dot(v,atmSol.xyz),0.);vec3 c=mix(atmNevoaCor.rgb,atmNevoaSol.rgb,.16*s+.5*pow(s,6.)+.34*pow(s,40.));return mix(cor,c,a);}
`,CUSTOM_FRAGMENT_UPDATE_ALBEDO:`
#ifdef ATM_TERRENO
{vec2 p=vPositionW.xz;float r1=atmRuido(p*.17),r2=atmRuido(p*1.7+3.);float m=texture2D(atmMapa,(p-atmArea.xy)*atmArea.zw).r;vec3 t=texture2D(atmSegunda,p*.31).rgb;t=t*t*1.15;float k=smoothstep(.34,.62,m+(r2-.5)*.34+(.35-dot(surfaceAlbedo,vec3(.4)))*.25);float s=smoothstep(.80,.62,normalize(vNormalW).y);vec3 e=toLinearSpace(texture2D(albedoSampler,p.yx*.083+.37).rgb);surfaceAlbedo=mix(surfaceAlbedo,e*vColor.rgb,.38)*mix(vec3(.80,.86,.72),vec3(1.16,1.12,.98),r1);surfaceAlbedo=mix(surfaceAlbedo,t*mix(.85,1.1,r1),max(k,s*.85));}
#endif
`,CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION:`
#if defined(ATM_TINGE) && defined(VERTEXCOLOR)
finalEmissive*=vColor.rgb*(.55+.9*pow(max(dot(normalW,viewDirectionW),0.),1.5));
#endif
#ifdef REFLECTION
#ifdef ATM_LUZ
vec4 aL=vLuz;aL.g*=.5;aL.b*=3.;
#else
vec4 aL=texture2D(atmSonda,(vPositionW.xz-atmArea.xy)*atmArea.zw);aL.g*=.5;aL.b*=3.;aL.r=max(aL.r,atmRebote.w*smoothstep(3.,12.,vPositionW.y)*.95);
#endif
float aEsp=0.;float aSeco=1.;
#ifdef ATM_MOLHADO
{float aN=atmRuido(vPositionW.xz*.33)*.62+atmRuido(vPositionW.xz*1.15+7.)*.27+atmRuido(vPositionW.xz*4.1)*.11;float aP=smoothstep(.57,.66,aN)*smoothstep(.75,.95,normalW.y+.12);float aU=smoothstep(.42,.64,aN);aSeco=1.-.38*aU-.22*aP;float aV=max(dot(viewDirectionW,vec3(0.,1.,0.)),0.);float aF=pow(1.-aV,5.);
#ifdef ATM_ESPELHO
vec2 aO=(normalW.xz)*mix(.10,.012,aP);vec3 aE=texture2D(atmEspelho,gl_FragCoord.xy*atmTela.xy+aO).rgb;
#else
vec3 aE=vec3(.40,.55,.80)*aL.r+atmLampada.rgb*aL.b*.25;
#endif
float aK=mix(aU*.30,1.,aP)*(.035+.93*aF)*1.25;finalRadianceScaled=mix(finalRadianceScaled,aE*aK,max(aP,aU*.55));aEsp=max(aP,aU*.55);finalSpecularScaled*=(1.-aP)*.45;float aB=dot(finalDiffuse+finalSpecularScaled,vec3(.3,.55,.15));float aJ=1./(1.+max(aB-.55,0.)*.9);finalDiffuse*=aJ;finalSpecularScaled*=aJ;}
#endif
finalIrradiance*=aL.r*atmCeu.x;finalIrradiance+=surfaceAlbedo.rgb*aoOut.ambientOcclusionColor*(atmRebote.rgb*aL.g+atmLampada.rgb*aL.b);
#ifdef ATM_VIVO
{vec3 aLado=normalize(cross(vec3(0.,1.,0.),viewDirectionW)+vec3(1e-4));float aW=.5+.5*dot(normalW,normalize(vec3(0.,.8,0.)+aLado*.7+viewDirectionW*.5));aW=smoothstep(.02,.98,aW);finalIrradiance*=mix(vec3(.42,.34,.33),vec3(.96),aW);float aR=1.-max(dot(normalW,viewDirectionW),0.);finalIrradiance+=surfaceAlbedo.rgb*vec3(.8,.95,1.2)*aR*aR*aR*aL.r*.8;}
#endif
finalIrradiance*=aSeco;finalDiffuse*=aSeco;
finalRadianceScaled*=mix(mix(.22,1.,min(1.,aL.r*1.25))*mix(.5,1.,aL.a),1.,aEsp);
#ifdef ATM_FOLHA
finalDiffuse+=surfaceAlbedo.rgb*vec3(1.25,1.05,.55)*pow(max(dot(-viewDirectionW,atmSol.xyz),0.),3.)*.8*aL.r;
#endif
#endif
`,CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:`
#ifdef ATM_AURA
{float aF=pow(1.-abs(dot(normalW,viewDirectionW)),2.2);float aO=.5+.5*sin(vPositionW.y*22.-atmCeu.y*5.+sin(vPositionW.x*9.+atmCeu.y*2.)*2.);finalColor.rgb+=atmAura.rgb*atmAura.a*(aF*2.6+aO*aO*.14);}
#endif
if(isnan(finalColor.r+finalColor.g+finalColor.b)||isinf(finalColor.r+finalColor.g+finalColor.b))finalColor=vec4(.05,.035,.025,1.);
finalColor.rgb=atmAplicar(min(finalColor.rgb,vec3(40.)),vPositionW,vEyePosition.xyz);
`}}}
let registrado=false;

B.Effect.ShadersStore.ceuVertexShader='precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 vD;void main(){vD=position;vec4 p=worldViewProjection*vec4(position,1.);gl_Position=p.xyww;}';
B.Effect.ShadersStore.ceuFragmentShader='precision highp float;varying vec3 vD;uniform sampler2D mapa;uniform vec3 sol;uniform vec3 nevoa;uniform vec3 nevoaSol;uniform float noite;void main(){vec3 d=normalize(vD);float az=atan(d.x,d.z)/6.2831853;float el=asin(clamp(d.y,0.,1.))/1.5707963;vec3 a=textureLod(mapa,vec2(fract(az),1.-max(el,.002)),0.).rgb;vec3 c=a*a*6.;float s=max(dot(d,sol),0.);c+=vec3(9.,6.,3.)*smoothstep(.9993,.9998,s)+vec3(1.6,.9,.36)*pow(s,90.)*.5;vec3 n=mix(mix(nevoa,vec3(1.05,1.,1.05),.45),nevoaSol,.10*s+.38*pow(s,8.)+.34*pow(s,40.));float f=exp(-max(d.y,0.)*13.)*.8;vec3 cor=mix(c,n,f);float est=fract(sin(dot(floor(d.xz/max(.12,1.-d.y)*90.),vec2(12.9898,78.233)))*43758.5453);cor=mix(cor,vec3(.03,.05,.16)+vec3(step(.997,est)*smoothstep(.08,.4,d.y)*.8),noite*.92);gl_FragColor=vec4(cor,1.);}';

export async function criarGraficos(engine,scene,opc={}){
 if(!registrado){B.RegisterMaterialPlugin('Atmosfera',m=>m instanceof B.PBRMaterial||m instanceof B.PBRMetallicRoughnessMaterial?new Atmosfera(m):null);registrado=true}
 scene.clearColor=new B.Color4(.45,.58,.8,1);scene.ambientColor=B.Color3.Black();
 const tex=(u,o={})=>new B.Texture(null,scene,{invertY:false,noMipmap:false,...o,buffer:u});
 // céu
 const mapa=await recurso('ceu.webp').textura(scene,{srgb:false});mapa.wrapU=1;mapa.wrapV=0;
 const domo=B.CreateSphere('ceu',{diameter:2,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene);domo.scaling.setAll(500);domo.infiniteDistance=true;domo.isPickable=false;domo.applyFog=false;
 const mc=new B.ShaderMaterial('ceu',scene,'ceu',{attributes:['position'],uniforms:['worldViewProjection','sol','nevoa','nevoaSol','noite'],samplers:['mapa']});mc.setTexture('mapa',mapa);mc.setVector3('sol',SOL);mc.setColor3('nevoa',clima.nevoa);mc.setColor3('nevoaSol',clima.nevoaSol);mc.setFloat('noite',0);mc.backFaceCulling=false;mc.disableDepthWrite=true;domo.material=mc;domo.renderingGroupId=0;domo.alphaIndex=-1;
 // sol e sombras
 const sol=new B.DirectionalLight('sol',SOL.scale(-1),scene);sol.position=SOL.scale(80);sol.diffuse=clima.sol;sol.specular=clima.sol;sol.intensity=clima.forcaSol;sol.autoCalcShadowZBounds=false;sol.shadowMinZ=1;sol.shadowMaxZ=200;
 // reflexos do ambiente: harmônicos só do céu (a oclusão vem da luz pré-calculada)
 const sh=(await recurso('ceu.json').json()).sh;
 const G={scene,engine,sol,domo,clima,uni,nivel:'alta',cfg:NIVEIS.alta,imagemNome:'nitida',nitida:true,projetores:new Set(),pipeline:null,sombras:null};
 // troca a sonda de luz dos objetos móveis ao entrar e sair de um interior
 G.criarSonda=(d,w,h,a)=>{const t=texSonda(scene,d,w,h);return{t,a:new B.Vector4(a[0],a[1],1/(a[2]-a[0]),1/(a[3]-a[1]))}};let sondaRua=null;G.usarSonda=s=>{sondaRua??={t:uni.sonda,a:uni.sondaArea.clone()};const x=s||sondaRua;uni.sonda=x.t;uni.sondaArea.copyFrom(x.a)};
 G.capturarAmbiente=async(pos=new B.Vector3(0,3.2,0),so=null)=>{
  const p=new B.ReflectionProbe('ambiente',opc.sondaTam||256,scene,true,true,true);p.position=pos;if(so)p.renderList.push(...so);else for(const m of scene.meshes)if((m.metadata?.estatico&&m.isEnabled())||m===domo)p.renderList.push(m);
  p.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;const antes=scene.environmentTexture;scene.environmentTexture=G.envBase;
  await new Promise(r=>{let n=0;const o=p.cubeTexture.onAfterUnbindObservable.add(()=>{if(++n>=1){p.cubeTexture.onAfterUnbindObservable.remove(o);r()}});setTimeout(r,4000)});
  await new Promise(r=>setTimeout(r,30));
  const f=new B.HDRFiltering(engine,{hdrScale:1,samples:opc.amostras||64});await new Promise(r=>{const x=f.prefilter(p.cubeTexture,r);if(x?.then)x.then(r)});
  const t=p.cubeTexture;t.lodGenerationScale=.8;aplicarSH(t,sh);t.level=1;scene.environmentTexture=t;scene.environmentIntensity=1;G.sondaRef=p;return t};
 G.envBase=ambienteBase(scene,sh);scene.environmentTexture=G.envBase;scene.environmentIntensity=1;
 G.projetar=(m,sim=true)=>{for(const x of [m,...(m.getChildMeshes?.()||[])]){if(!x.getTotalVertices?.())continue;x.receiveShadows=x.metadata?.semSombra?false:true;if(sim)G.projetores.add(x);else G.projetores.delete(x);if(G.sombras)sim?G.sombras.addShadowCaster(x,false):G.sombras.removeShadowCaster(x,false)}};
 G.listaSombras=l=>{G.projetores=new Set(l);const m=G.sombras?.getShadowMap();if(m)m.renderList=l};
 G.definir=(nome,camera)=>{const c=NIVEIS[nome];G.nivel=nome;G.cfg=c;G.camera=camera;
  G.sombras?.dispose();const estava=[...G.projetores];
  {const s=new B.CascadedShadowGenerator(c.sombra,sol,undefined,camera);s.numCascades=c.cascatas;s.lambda=.86;s.shadowMaxZ=nome==='baixa'?30:nome==='media'?45:75;s.stabilizeCascades=true;s.cascadeBlendPercentage=.08;s.filter=B.ShadowGenerator.FILTER_PCF;s.filteringQuality=c.cascatas<3?B.ShadowGenerator.QUALITY_LOW:B.ShadowGenerator.QUALITY_MEDIUM;s.bias=.006;s.normalBias=.018;s.depthClamp=true;s.autoCalcDepthBounds=false;s.getShadowMap().refreshRate=nome==='ultra'?1:nome==='baixa'?3:2;G.sombras=s;
   // cada cascata desenha só o que cai dentro dela
   const v=new B.Vector3(),listas=Array.from({length:c.cascatas},()=>[]);s.getShadowMap().getCustomRenderList=(k,l,n)=>{const m=s.getCascadeTransformMatrix(k);if(!m)return null;const a=m.m,e=Math.hypot(a[0],a[4],a[8]),r=listas[k];r.length=0;for(let i=0;i<n;i++){const x=l[i];if(!x)continue;const b=x.getBoundingInfo().boundingSphere,R=b.radiusWorld*e+1.02;B.Vector3.TransformCoordinatesToRef(b.centerWorld,m,v);if(Math.abs(v.x)<R&&Math.abs(v.y)<R)r.push(x)}return r}}
  for(const m of estava)G.sombras.addShadowCaster(m,false);
  G.nitidez?.dispose(camera);G.nitidez=null;G.pipeline?.dispose();const p=new B.DefaultRenderingPipeline('pos',true,scene,[camera]);p.samples=c.msaa;/* com a ampliação ligada o FXAA só borra antes de ampliar: as bordas ficam com o passo de nitidez */p.fxaaEnabled=G.nitida?false:c.fxaa;p.bloomEnabled=c.brilho;p.bloomThreshold=1.05;p.bloomWeight=.34;p.bloomKernel=nome==='ultra'?72:56;p.bloomScale=nome==='ultra'?.5:.35;p.imageProcessingEnabled=true;
  const ip=p.imageProcessing;ip.toneMappingEnabled=true;ip.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;ip.exposure=clima.exposicao;ip.contrast=1.12;ip.vignetteEnabled=true;ip.vignetteWeight=.8;ip.vignetteStretch=.4;ip.vignetteColor=new B.Color4(.12,.05,.02,0);ip.vignetteBlendMode=0;
  const cc=new B.ColorCurves();cc.globalSaturation=34;cc.shadowsHue=225;cc.shadowsDensity=10;cc.highlightsHue=38;cc.highlightsDensity=6;ip.colorCurvesEnabled=true;ip.colorCurves=cc;G.pipeline=p;if(G.nitida)G.nitidez=criarPasso();aplicarAniso();
  camera.maxZ=c.distancia;G.aoMudar?.(c);G.escala=c.escala;teto=9;subiu=0;aplicarEscala();for(const m of scene.materials)m.markAsDirty?.(B.Material.AllDirtyFlag)};
 // resolução dinâmica: alvo em pixels de altura, ajustada pela fluidez medida
 // com a imagem nítida, a tela fica no tamanho do aparelho e só a cena é desenhada menor; sem ela, a tela inteira diminui e o navegador estica
 const preset=()=>IMAGENS[G.imagemNome]||IMAGENS.nitida;
 const comContato=()=>preset().contato??G.cfg.contato;
 const criarPasso=()=>{const p=criarNitidez(engine,G.camera,comContato(),()=>setTimeout(()=>G.imagem('desligada')));p.comContato=!!comContato();p.forca=preset().realce;p.contorno=preset().contorno;return p};
 const aplicarAniso=()=>{const teto=engine.getCaps?.().maxAnisotropy||16,n=Math.min(preset().aniso,teto);texCfg.aniso=n;for(const t of scene.textures)if(t.anisotropicFilteringLevel>=4)t.anisotropicFilteringLevel=n};
 function aplicarEscala(){const cv=engine.getRenderingCanvas(),h=Math.max(1,Math.min(cv?.clientWidth||innerWidth,cv?.clientHeight||innerHeight)),d=devicePixelRatio||1,pr=preset(),px=Math.max(.4,Math.min(d,pr.teto/h*G.escala*(G.nitidez&&G.cfg.msaa<2?pr.fator:1))),cheio=G.nitidez?Math.max(px,Math.min(d,(G.nivel==='baixa'?1080:1440)/h)):px;
  engine.setHardwareScalingLevel(1/cheio);G.razao=G.razaoTeste||px/cheio;for(const x of G.camera?._postProcesses||[])if(x){x.razao0??=x._options;x._options=x.razao0*G.razao}
  G.larg=Math.max(1,engine.getRenderWidth()*G.razao|0);G.alt=Math.max(1,engine.getRenderHeight()*G.razao|0);uni.tela.set(1/G.larg,1/G.alt)}
 // liga e desliga sem refazer sombras nem brilho, para comparar na hora
 G.imagem=nome=>{if(!IMAGENS[nome])nome='nitida';G.imagemNome=nome;G.nitida=nome!=='desligada';if(G.nitida)G.ultimaImagem=nome;
  if(!G.nitida&&G.nitidez){G.nitidez.dispose(G.camera);G.nitidez=null}
  else if(G.nitida&&(!G.nitidez||G.nitidez.comContato!==!!comContato())){G.nitidez?.dispose(G.camera);G.nitidez=G.camera?criarPasso():null}
  else if(G.nitidez){G.nitidez.forca=preset().realce;G.nitidez.contorno=preset().contorno}
  if(G.pipeline)G.pipeline.fxaaEnabled=G.nitida?false:G.cfg.fxaa;aplicarAniso();aplicarEscala()};
 G.nitidar=v=>G.imagem(v?G.ultimaImagem||'nitida':'desligada');
 G.aplicarEscala=aplicarEscala;let soma=0,q=0,bons=0,teto=9,subiu=0;
 G.medir=dt=>{uni.tempo+=dt;if(G.ignorar>0){G.ignorar-=dt;soma=q=0;return}soma+=dt;if(++q<30)return;const fps=q/soma;G.fps=fps;soma=0;q=0;if(G.fixa)return;const c=G.cfg;if(fps<c.fps*.9&&G.escala>c.minimo){/* subiu e não aguentou: não tenta de novo, porque cada troca de tamanho é um tranco. A queda é proporcional ao tombo, para sair do aperto em meia dúzia de quadros */if(subiu){teto=subiu;subiu=0}G.escala=Math.max(c.minimo,G.escala-(.06+.22*Math.max(0,1-fps/(c.fps*.95))));bons=0;aplicarEscala()}else if(fps>c.fps*.985&&G.escala<Math.min(c.escala,teto)-.001){if(++bons>6){subiu=G.escala;G.escala=Math.min(c.escala,teto,G.escala+.04);bons=0;aplicarEscala()}}else bons=0};
 return G}

function aplicarSH(t,sh){const s=new B.SphericalHarmonics();const v=sh.map(a=>B.Vector3.FromArray(a));s.updateFromArray(sh);s.convertIncidentRadianceToIrradiance();s.convertIrradianceToLambertianRadiance();const p=B.SphericalPolynomial.FromHarmonics(s);t._texture&&(t._texture._sphericalPolynomial=p);t.sphericalPolynomial=p}
function ambienteBase(scene,sh){const n=8,f=[];for(let i=0;i<6;i++){const a=new Uint8Array(n*n*4);for(let k=0;k<n*n;k++)a.set([150,125,110,255],k*4);f.push(a)}const t=new B.RawCubeTexture(scene,f,n,B.Engine.TEXTUREFORMAT_RGBA,B.Engine.TEXTURETYPE_UNSIGNED_BYTE,true);t.gammaSpace=false;aplicarSH(t,sh);return t}
function texSonda(scene,dados,w,h){const t=B.RawTexture.CreateRGBATexture(dados,w,h,scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE);t.wrapU=t.wrapV=0;return t}
export function pintarSonda(scene,dados,w,h,area){uni.sonda?.dispose?.();uni.sonda=texSonda(scene,dados,w,h);uni.sondaArea.set(area[0],area[1],1/(area[2]-area[0]),1/(area[3]-area[1]))}
