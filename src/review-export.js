import {GLTFExporter} from '../vendor/GLTFExporter.js';
import {radiusAt,INNER_FLOOR} from './carafe.js?v=completion-19e';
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
const story=new Story();world.setCamera('hero');for(let i=0;i<80;i++)world.update(story,.1,false);
const c=world.reviewScene();world.syncOptics();world.renderer.render(c.scene,c.camera);
const lights=[];c.scene.traverse(o=>{if(o.isRectAreaLight&&o.visible)lights.push({position:o.getWorldPosition(new THREE.Vector3()).toArray(),quaternion:o.getWorldQuaternion(new THREE.Quaternion()).toArray(),width:o.width,height:o.height,intensity:o.intensity,color:o.color.toArray()});});
const camera={matrix:c.camera.matrixWorld.toArray(),fov:c.camera.fov,view:c.camera.view,width:innerWidth,height:innerHeight,lights};
document.querySelector('#export').disabled=false;
document.querySelector('#export').onclick=async()=>{
 const button=document.querySelector('#export');button.disabled=true;button.textContent='Экспорт…';
 c.polishedPanel.visible=false;c.contact.visible=false;c.pump.parent.visible=true;
 for(const key of ['root','fascia','portafilter','cup','tamper','spoon','pump','heater','valve','tank','sidewall','tray'])c[key].name=key;
 let id=0;c.scene.traverse(o=>{if(o.isMesh){o.name=o.name||'detail_mesh_'+String(id++).padStart(4,'0');if(o.material?.map?.image===c.propContactMaterial.map?.image||o.userData.lightOccluder||o.material?.blending===THREE.AdditiveBlending)o.visible=false;}});
 c.waterSurface.visible=c.meniscus.visible=false;
 const level=c.waterSurface.position.y,profile=[new THREE.Vector2(0,INNER_FLOOR)];for(let y=INNER_FLOOR;y<level;y+=.004)profile.push(new THREE.Vector2(radiusAt(y)+.0007,y));profile.push(new THREE.Vector2(radiusAt(level)+.0007,level),new THREE.Vector2(0,level));
 c.pitcherWater.visible=true;c.pitcherWater.position.y=0;c.pitcherWater.geometry=new THREE.LatheGeometry(profile,128);
 c.pitcherWater.material=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.008,transmission:1,ior:1.333,thickness:0});c.pitcherWater.name='Water volume';
 c.pitcherBody.material=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.016,transmission:1,ior:1.46,thickness:0});c.pitcherBody.name='Carafe glass';
 try{const glb=await new GLTFExporter().parseAsync(c.scene,{binary:true,onlyVisible:true,maxTextureSize:2048});const saved=await fetch('/__scene',{method:'POST',body:glb});if(!saved.ok)throw Error('Scene save '+saved.status);const meta=await fetch('/__camera',{method:'POST',body:JSON.stringify(camera)});if(!meta.ok)throw Error('Camera save '+meta.status);button.textContent='Сцена и камера сохранены';document.querySelector('#camera').textContent='Камера сохранена';}catch(error){button.textContent='Ошибка экспорта';console.error(error);}
};
