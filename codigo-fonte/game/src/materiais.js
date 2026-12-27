// Biblioteca de materiais: cada nome usado nas malhas vira um material PBR descrito em JSON.
import * as B from './bab.js';import {recurso} from './recursos.js';
const lib=new Map();
export async function carregarMateriais(scene,arquivo){const d=await recurso(arquivo).json();const texs=new Map();const tx=(n,srgb)=>{if(!n)return null;const k=n+srgb;if(!texs.has(k))texs.set(k,recurso(n).textura(scene,{srgb}));return texs.get(k)};
 await Promise.all(Object.entries(d).map(async([nome,m])=>{const p=new B.PBRMaterial(nome,scene);p.metadata={molhado:!!m.molhado,folha:!!m.folha,tinge:!!m.tinge,magico:!!m.magico,vento:m.vento||0,some:m.some||0,pano:m.pano||0,longe:!!m.longe,vivo:!!m.vivo};if(m.segunda)p.metadata.segunda=await tx(m.segunda,true);
  const[c,n,o,e]=await Promise.all([tx(m.cor,true),tx(m.normal,false),tx(m.orm,false),tx(m.emissivoMapa,true)]);
  p.albedoColor=B.Color3.FromArray(m.tinta||[1,1,1]);p.albedoTexture=c;p.metallic=m.metal??(o?1:0);p.roughness=m.rugosidade??1;p.environmentIntensity=1;
  if(o){p.metallicTexture=o;p.useAmbientOcclusionFromMetallicTextureRed=true;p.useRoughnessFromMetallicTextureGreen=true;p.useRoughnessFromMetallicTextureAlpha=false;p.useMetallnessFromMetallicTextureBlue=true}
  if(n){p.bumpTexture=n;n.level=m.forcaNormal??1;p.invertNormalMapY=true;p.invertNormalMapX=false}
  if(m.emissivo){p.emissiveColor=B.Color3.FromArray(m.emissivo);p.emissiveIntensity=m.emissivoForca??1;if(e)p.emissiveTexture=e}
  if(m.alfaLiso){p.alpha=m.alfaLiso;p.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHABLEND;p.useRadianceOverAlpha=true;p.useSpecularOverAlpha=true}
  else if(m.vidro){p.alpha=m.alfaVidro??.25;p.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHABLEND;p.useRadianceOverAlpha=true;p.useSpecularOverAlpha=true;p.metallic=0;p.roughness=m.rugosidade??.05}
  else if(m.alfa==='teste'){c.hasAlpha=true;p.useAlphaFromAlbedoTexture=true;p.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHATEST;p.alphaCutOff=m.corte??.45}
  else if(m.alfa==='mistura'){c.hasAlpha=true;p.useAlphaFromAlbedoTexture=true;p.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHABLEND}
  else{p.transparencyMode=B.PBRMaterial.PBRMATERIAL_OPAQUE}
  if(m.verniz){p.clearCoat.isEnabled=true;p.clearCoat.intensity=m.verniz;p.clearCoat.roughness=.04}
  p.backFaceCulling=!m.duplaFace;p.twoSidedLighting=!!m.duplaFace&&!m.folha;p.maxSimultaneousLights=2;if(m.vento||m.longe)p.metallicF0Factor=.18;
  lib.set(nome,p)}));return lib}
export const material=n=>{const m=lib.get(n);if(!m)console.warn('Material ausente: '+n);return m};
export function vestir(malhas){for(const m of malhas)if(m.material){const p=lib.get(m.material.name);if(p)m.material=p;else if(!m.material.albedoTexture&&!m.material.metallicTexture)console.warn('Material ausente: '+m.material.name+' em '+m.name)}}
