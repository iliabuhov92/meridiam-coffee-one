import * as THREE from 'three';
import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {GLTFExporter} from '../vendor/GLTFExporter.js';
import {loadBakedLighting} from './lighting.js?v=final11';
import {createScene} from './scene.js?v=sequence-35b';
import {Story} from './story.js?v=install-22e';
const optional=(promise,label)=>promise.catch(error=>{console.warn(label+' unavailable; using local fallback',error);return null;});
const walnut=new Image();walnut.src='./assets/materials/walnut.png';
const stoneAssets={};
const [woodReady,studioHDR,kitchenHDR,plant,contactLighting,windowView]=await Promise.all([
 optional(walnut.decode().then(()=>true),'Wood'),
 optional(new RGBELoader().loadAsync('./assets/environment/studio_small_09_1k.hdr'),'Studio environment'),
 optional(new RGBELoader().loadAsync('./assets/lighting/kitchen-reflections.hdr'),'Kitchen reflections'),
 optional(new GLTFLoader().loadAsync('./assets/models/pachira.glb').then(gltf=>gltf.scene),'Plant'),
 optional(loadBakedLighting(),'Baked lighting'),
 optional(new TextureLoader().loadAsync('./assets/environment/window-garden-final.jpg'),'Window view'),
 Promise.all(['diffuse','roughness','normal'].map(async kind=>{stoneAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/rock-'+kind+'.jpg'),'Stone '+kind);})),
 Promise.all([Promise.resolve(),Promise.resolve()])
]);

const world=createScene(document.querySelector('#scene'),{walnut,studioHDR,stoneAssets,kitchenHDR,plant,contactLighting,windowView});
const story=new Story();world.setCamera('hero');for(let i=0;i<180;i++)world.update(story,.1);
const c=world.reviewScene();
const target=c.pitcherBody.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.32,0));c.camera.clearViewOffset();c.camera.position.copy(target).add(new THREE.Vector3(.9,.65,1.8));c.camera.fov=30;c.camera.lookAt(target);c.camera.updateProjectionMatrix();world.renderer.render(c.scene,c.camera);
document.querySelector('#export').remove();
