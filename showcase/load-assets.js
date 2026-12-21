import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {loadCarafe} from '../src/carafe.js';
import {loadBakedLighting} from '../src/lighting.js';
import {resourceBytes} from '../src/resource-loader.js';
import {hdrTexture} from '../src/packed-hdr.js';


const url=path=>new URL('../assets/'+path,import.meta.url).href;
const optional=(promise,name)=>promise.catch(error=>{console.warn(name+' unavailable',error);return null;});
async function unpack(path){
 const bytes=await resourceBytes(url('fast45/'+path),{timeoutMs:8000,attempts:2});
 if(bytes[0]!==31||bytes[1]!==139)return bytes.buffer;
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function model(name){
 if('DecompressionStream' in globalThis)try{return await unpack(name+'.gz');}catch(error){console.warn(name,error);}
 return (await resourceBytes(url('models/'+name))).buffer;
}
async function hdr(key,original){
 if('DecompressionStream' in globalThis)try{
  return hdrTexture(await unpack(key+'.hdr.gz'));
 }catch(error){console.warn('Packed lighting unavailable; using original',key,error);}
 return new RGBELoader().loadAsync(url(original));
}
async function imageURL(path,decode){
 const bytes=await resourceBytes(url(path),{timeoutMs:8000,attempts:2}),objectURL=URL.createObjectURL(new Blob([bytes]));
 try{return await decode(objectURL);}finally{URL.revokeObjectURL(objectURL);}
}
const texture=path=>imageURL(path,href=>new TextureLoader().loadAsync(href));
export async function loadAssets(progress=()=>{}){
 let count=0;
 const track=promise=>promise.finally(()=>progress(++count,13));
 const stoneAssets={},woodAssets={};
 const [walnut,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR]=await Promise.all([
  optional(imageURL('fast45/wood-detail-diffuse.webp',async href=>{const image=new Image();image.src=href;await image.decode();return image;}),'Wood'),
  optional(hdr('studio','environment/studio_small_09_1k.hdr'),'Studio'),
  optional(hdr('machine','lighting/machine-details-16.hdr'),'Reflections'),
  optional(model('pachira.glb').then(b=>new GLTFLoader().parseAsync(b,url('models/'))).then(g=>g.scene),'Plant'),
  optional(hdr('counter','lighting/counter-final.hdr').then(kitchen=>loadBakedLighting({kitchen})),'Baked lighting'),
  optional(texture('fast45/garden.webp'),'Window'),
  model('carafe.bin').then(loadCarafe),
  optional(hdr('glass','lighting/carafe-details-16.hdr'),'Glass reflections'),
  Promise.all(['diffuse','roughness','normal'].map(async key=>{stoneAssets[key]=await track(optional(texture('fast45/rock-'+key+'.webp'),'Stone'));})),
  Promise.all(['roughness','normal'].map(async key=>{woodAssets[key]=await track(optional(texture('fast45/wood-detail-'+key+'.webp'),'Wood'));})),
  document.fonts.load('400 40px Meridiam','МЕРИДИАМ')
 ].map((task,i)=>i<8?track(task):task));
 return {walnut,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR,stoneAssets,woodAssets};
}
