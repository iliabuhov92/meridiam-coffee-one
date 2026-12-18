import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {loadCarafe} from '../src/carafe.js';
import {loadBakedLighting} from '../src/lighting.js';
import {resourceBytes} from '../src/resource-loader.js';
import {hdrTexture} from '../src/packed-hdr.js';
import {lighting} from './packed-assets.js';

const url=path=>new URL('../assets/'+path,import.meta.url).href;
const optional=(promise,name)=>promise.catch(error=>{console.warn(name+' unavailable',error);return null;});
async function hdr(key,original){
 if('DecompressionStream' in globalThis)try{
  const packed=await resourceBytes(url(lighting[key]));
  const data=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return hdrTexture(data);
 }catch(error){console.warn('Packed lighting unavailable; using original',key,error);}
 return new RGBELoader().loadAsync(url(original));
}
async function imageURL(path,decode){
 const bytes=await resourceBytes(url(path)),objectURL=URL.createObjectURL(new Blob([bytes]));
 try{return await decode(objectURL);}finally{URL.revokeObjectURL(objectURL);}
}
const texture=path=>imageURL(path,href=>new TextureLoader().loadAsync(href));
export async function loadAssets(){
 const stoneAssets={},woodAssets={};
 const [walnut,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR]=await Promise.all([
  optional(imageURL('materials/wood-detail-diffuse.jpg',async href=>{const image=new Image();image.src=href;await image.decode();return image;}),'Wood'),
  optional(hdr('studio','environment/studio_small_09_1k.hdr'),'Studio'),
  optional(hdr('machine','lighting/machine-details-16.hdr'),'Reflections'),
  optional(resourceBytes(url('models/pachira.glb')).then(b=>new GLTFLoader().parseAsync(b.buffer,url('models/'))).then(g=>g.scene),'Plant'),
  optional(hdr('counter','lighting/counter-final.hdr').then(kitchen=>loadBakedLighting({kitchen})),'Baked lighting'),
  optional(texture('environment/window-garden-final.jpg'),'Window'),
  resourceBytes(url('models/carafe.bin?v=details-04')).then(b=>loadCarafe(b.buffer)),
  optional(hdr('glass','lighting/carafe-details-16.hdr'),'Glass reflections'),
  Promise.all(['diffuse','roughness','normal'].map(async key=>{stoneAssets[key]=await optional(texture('materials/rock-'+key+'.jpg'),'Stone');})),
  Promise.all(['roughness','normal'].map(async key=>{woodAssets[key]=await optional(texture('materials/wood-detail-'+key+'.jpg'),'Wood');})),
  document.fonts.load('400 40px Meridiam','МЕРИДИАМ')
 ]);
 return {walnut,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR,stoneAssets,woodAssets};
}
