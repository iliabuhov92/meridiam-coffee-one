import * as THREE from 'three';
import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {loadBakedLighting} from './lighting.js?v=final11';
import {loadCarafe,updateSurface,updateMeniscus,preparationPose} from './carafe.js?v=completion-19e';
import {createScene} from './scene.js?v=sequence-35b';
import {Story} from './story.js?v=install-22e';
const optional=(promise,label)=>promise.catch(error=>{console.warn(label+' unavailable; using local fallback',error);return null;});
const walnut=new Image();walnut.src='./assets/materials/wood-detail-diffuse.jpg';
const stoneAssets={},woodAssets={};
const [woodReady,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR]=await Promise.all([
 optional(walnut.decode().then(()=>true),'Wood'),
 optional(new RGBELoader().loadAsync('./assets/environment/studio_small_09_1k.hdr'),'Studio environment'),
 optional(new RGBELoader().loadAsync('./assets/lighting/machine-details-16.hdr'),'Kitchen reflections'),
 optional(new GLTFLoader().loadAsync('./assets/models/pachira.glb').then(gltf=>gltf.scene),'Plant'),
 optional(loadBakedLighting(),'Baked lighting'),
 optional(new TextureLoader().loadAsync('./assets/environment/window-garden-final.jpg'),'Window view'),
 loadCarafe(),
 optional(new RGBELoader().loadAsync('./assets/lighting/carafe-details-16.hdr'),'Carafe reflections'),
 Promise.all(['diffuse','roughness','normal'].map(async kind=>{stoneAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/rock-'+kind+'.jpg'),'Stone '+kind);})),
 Promise.all(['normal','roughness'].map(async kind=>{woodAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/wood-detail-'+kind+'.jpg'),'Wood '+kind);})),
 Promise.all([document.fonts.load('400 64px Meridiam','МЕРИДИАМ'),document.fonts.load('500 16px Meridiam','МЕРИДИАМ')])
]);

const world=createScene(document.querySelector('#scene'),{walnut:woodReady?walnut:null,studioHDR,stoneAssets,woodAssets,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR});
const story=new Story(),parts=world.reviewScene();
let view='front',tilted=false,empty=false,isolated=false;
const originalVisibility=new Map();parts.scene.traverse(o=>originalVisibility.set(o,o.visible));
function draw(){
 for(const [o,visible] of originalVisibility)o.visible=visible;
 const key=document.querySelector('#part').value,object=parts[key];
 const motion=Number(document.querySelector('#motion').value),stage=motion||{pump:9,heater:8,valve:11,tank:7}[key]||0;story.go(motion|| (key==='portafilter'?1:stage));if(motion){story.acting=true;story.progress=Math.max(0,Math.min(1,Number(document.querySelector('#progress').value)/100));story.time=story.progress*story.duration;}world.setCamera(stage>=7?'inside':'hero');for(let i=0;i<(stage>=7?20:1);i++)world.update(story,.1,false);
 if(tilted&&key==='pitcher'){story.go(1);story.acting=true;story.progress=.43;world.update(story,0,false);story.go(0);}
 parts.waterSurface.visible=parts.meniscus.visible=!empty;
 if(empty){parts.pitcherBody.material.onBeforeCompile=()=>{};parts.pitcherBody.material.customProgramCacheKey=()=> 'dry-review';parts.pitcherBody.material.needsUpdate=true;}
 if(isolated){
  parts.scene.traverse(o=>{if(!o.isMesh)return;let p=o,inside=false;while(p){if(p===object){inside=true;break;}p=p.parent;}if(!inside)o.visible=false;});
 }
 const box=new THREE.Box3().setFromObject(key==='root'?parts.exterior:object),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 const direction={front:[.55,.25,1],side:[1,.24,.05],back:[-.4,.25,-1],top:[.1,1,.2]}[view];
 const distance=key==='root'?9.5:Math.max(size.y,size.x,size.z)*2.4;if(key==='root')center.set(0,1.6,.2);
 parts.camera.clearViewOffset();parts.camera.fov=32;parts.camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(distance));parts.camera.lookAt(center);parts.camera.updateProjectionMatrix();
 parts.pitcherBody.updateWorldMatrix(true,false);world.renderer.shadowMap.needsUpdate=true;
 world.syncOptics();world.renderer.render(parts.scene,parts.camera);
 document.querySelector('#status').textContent=key+' · '+view+' · '+(motion?'действие '+motion+' · '+Math.round(story.progress*100)+'%':empty?'без воды':'с водой');
}
for(const id of ['motion','progress'])document.getElementById(id).oninput=draw;
for(const v of ['front','side','back','top'])document.getElementById(v).onclick=()=>{view=v;draw();};
document.querySelector('#part').onchange=()=>{tilted=false;empty=false;draw();};
document.querySelector('#tilt').onclick=()=>{tilted=!tilted;draw();};
document.querySelector('#empty').onclick=()=>{empty=!empty;location.href=location.pathname+'?dry='+(empty?'1':'0');};
document.querySelector('#isolate').onclick=()=>{isolated=!isolated;draw();};
document.querySelector('#export').onclick=()=>{
 const key=document.querySelector('#part').value,object=parts[key],meshes=[];
 object.updateWorldMatrix(true,true);object.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,m=o.material;meshes.push({name:o.name||'detail_'+meshes.length,position:Array.from(g.attributes.position.array),normal:Array.from(g.attributes.normal?.array||[]),uv:Array.from(g.attributes.uv?.array||[]),index:g.index?Array.from(g.index.array):null,matrix:o.matrixWorld.toArray(),color:m.color?.toArray(),metalness:m.metalness||0,roughness:m.roughness,transmission:m.transmission||0,ior:m.ior||1.5});});
 const data={part:key,meshes,camera:{matrix:parts.camera.matrixWorld.toArray(),fov:32}},a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='coffee-'+key+'.json';a.click();URL.revokeObjectURL(a.href);
};
empty=new URLSearchParams(location.search).get('dry')==='1';draw();document.querySelector('#loading').hidden=true;
