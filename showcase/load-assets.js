import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {loadCarafe} from '../src/carafe.js?v=perf-24b';
import {loadBakedLighting} from '../src/lighting.js?v=perf-24b';

const url=path=>new URL('../assets/'+path,import.meta.url).href;
const optional=(promise,name)=>promise.catch(error=>{console.warn(name+' unavailable',error);return null;});
export async function loadAssets(){
 const walnut=new Image();walnut.src=url('materials/wood-detail-diffuse.jpg');
 const stoneAssets={},woodAssets={};
 const [woodReady,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR]=await Promise.all([
  optional(walnut.decode().then(()=>true),'Wood'),
  optional(new RGBELoader().loadAsync(url('environment/studio_small_09_1k.hdr')),'Studio'),
  optional(new RGBELoader().loadAsync(url('lighting/machine-details-16.hdr')),'Reflections'),
  optional(new GLTFLoader().loadAsync(url('models/pachira.glb')).then(g=>g.scene),'Plant'),
  optional(loadBakedLighting(),'Baked lighting'),
  optional(new TextureLoader().loadAsync(url('environment/window-garden-final.jpg')),'Window'),
  loadCarafe(),
  optional(new RGBELoader().loadAsync(url('lighting/carafe-details-16.hdr')),'Glass reflections'),
  Promise.all(['diffuse','roughness','normal'].map(async key=>{stoneAssets[key]=await optional(new TextureLoader().loadAsync(url('materials/rock-'+key+'.jpg')),'Stone');})),
  Promise.all(['roughness','normal'].map(async key=>{woodAssets[key]=await optional(new TextureLoader().loadAsync(url('materials/wood-detail-'+key+'.jpg')),'Wood');})),
  document.fonts.load('400 40px Meridiam','МЕРИДИАМ')
 ]);
 return {walnut:woodReady?walnut:null,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR,stoneAssets,woodAssets};
}
