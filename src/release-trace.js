import * as THREE from 'three';
import {WebGLPathTracer,DenoiseMaterial} from '../vendor/pathtracer-study.js';
import {FullScreenQuad} from '../vendor/postprocessing/Pass.js';
import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {GLTFExporter} from '../vendor/GLTFExporter.js';
import {loadBakedLighting} from './lighting.js?v=final11';
import {createScene} from './scene.js?v=sequence-35b';
import {Story} from './story.js?v=install-22e';
const optional=(promise,label)=>promise.catch(error=>{console.warn(label+' unavailable; using local fallback',error);return null;});
const walnut=new Image();walnut.src='./assets/materials/wood-detail-diffuse.jpg';
const stoneAssets={},woodAssets={};
const [woodReady,studioHDR,kitchenHDR,plant,contactLighting,windowView]=await Promise.all([
 optional(walnut.decode().then(()=>true),'Wood'),
 optional(new RGBELoader().loadAsync('./assets/environment/studio_small_09_1k.hdr'),'Studio environment'),
 optional(new RGBELoader().loadAsync('./assets/lighting/kitchen-reflections-17.hdr'),'Kitchen reflections'),
 optional(new GLTFLoader().loadAsync('./assets/models/pachira.glb').then(gltf=>gltf.scene),'Plant'),
 optional(loadBakedLighting(),'Baked lighting'),
 optional(new TextureLoader().loadAsync('./assets/environment/window-garden-final.jpg'),'Window view'),
 Promise.all(['diffuse','roughness','normal'].map(async kind=>{stoneAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/rock-'+kind+'.jpg'),'Stone '+kind);})),
 Promise.all(['normal','roughness'].map(async k=>woodAssets[k]=await new TextureLoader().loadAsync('./assets/materials/wood-detail-'+k+'.jpg')))
]);

const world=createScene(document.querySelector('#scene'),{walnut,studioHDR,stoneAssets,woodAssets,kitchenHDR,plant,contactLighting,windowView});
const story=new Story();world.setCamera('hero');for(let i=0;i<180;i++)world.update(story,.1);
const c=world.reviewScene();

const status=document.querySelector('#export');
c.polishedPanel.visible=c.contact.visible=false;c.daylightOccluder.visible=true;
c.waterSurface.visible=c.meniscus.visible=false;
c.pitcherWater.geometry=new THREE.CylinderGeometry(.255,.249,.4,64,1,false);c.pitcherWater.position.y=.256;
c.pitcherWater.visible=true;c.pitcherWater.material=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.008,transmission:1,ior:1.333,thickness:0});
c.pitcherBody.material=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.012,transmission:1,ior:1.46,thickness:0});
c.scene.traverse(o=>{
 if(o.material===c.propContactMaterial)o.visible=false;
 if(o.isHemisphereLight)o.visible=false;if(o.isDirectionalLight)o.intensity*=.77;
 
 if(o.isMesh){const m=o.material;
  if(m){m.lightMap=null;m.onBeforeCompile=()=>{};if(m.transmission>0){m.thickness=1;m.transparent=false;m.opacity=1;}
   if(m.isMeshBasicMaterial){m.castShadow=false;}
   if(o.userData.cameraBackdrop){m.castShadow=false;}
  }
 }
});
c.scene.environment=await new RGBELoader().loadAsync('./assets/environment/studio_small_09_1k.hdr');c.scene.environmentIntensity=.2;c.scene.fog=null;

const lowFill=new THREE.RectAreaLight('#edf4ff',1.8,2.2,4);lowFill.position.set(-3,1.5,4.5);lowFill.lookAt(0,1.8,.7);c.scene.add(lowFill);
const renderer=world.renderer;renderer.setPixelRatio(1);
const pt=new WebGLPathTracer(renderer);pt.bounces=8;pt.transmissiveBounces=12;pt.filterGlossyFactor=.5;pt.textureSize.set(1024,1024);pt.renderScale=.8;pt.tiles.set(2,2);pt.minSamples=1;pt.fadeDuration=0;pt.renderDelay=0;
status.textContent='Preparing';
pt.setScene(c.scene,c.camera);
const denoise=new FullScreenQuad(new DenoiseMaterial({sigma:2,threshold:.08,kSigma:1}));pt.renderToCanvasCallback=(target,r)=>{denoise.material.map=target.texture;denoise.render(r);};
const start=performance.now();
function frame(){if(pt.samples<256){pt.renderSample();status.textContent=pt.samples.toFixed(1)+' samples / '+((performance.now()-start)/1000).toFixed(1)+' seconds';requestAnimationFrame(frame);}else status.textContent='Complete / '+((performance.now()-start)/1000).toFixed(1)+' seconds';}frame();
