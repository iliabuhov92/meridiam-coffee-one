import * as THREE from 'three';
import {GLTFExporter} from '../../vendor/GLTFExporter.js';
import {RGBELoader} from '../../vendor/RGBELoader.js';
import {WebGLPathTracer,DenoiseMaterial} from '../../vendor/pathtracer-study.js';
import {createScene} from '../scene-physical-study.js';
import {FullScreenQuad} from '../../vendor/postprocessing/Pass.js';
import {Story} from '../story.js';
const status=document.querySelector('#status');
try{
 const walnut=new Image();walnut.src='../../assets/materials/walnut.png';await walnut.decode();
 const hdr=await new RGBELoader().loadAsync('../../assets/environment/studio_small_09_1k.hdr');const physicalHDR=hdr.clone();
 const stoneAssets={};await Promise.all(['diffuse','roughness','normal'].map(async k=>{stoneAssets[k]=await new THREE.TextureLoader().loadAsync('../../assets/materials/rock-'+k+'.jpg');}));
 const world=createScene(document.querySelector('#scene'),{walnut,studioHDR:hdr,stoneAssets});world.update(new Story(),.016);
 const c=world.renderStudy(),renderer=world.renderer;let meshId=0;c.scene.traverse(o=>{if(o.isMesh)o.name='coffee_mesh_'+String(meshId++).padStart(4,'0');});
 c.scene.environment=physicalHDR;c.scene.environmentIntensity=.35;c.scene.fog=null;
 c.scene.traverse(o=>{
  if(o.isDirectionalLight||o.isHemisphereLight)o.visible=false;
  if(o.isMesh){
   if(o.material===c.propContactMaterial||o===c.contact)o.visible=false;
   const m=o.material;
   if(m?.isMeshBasicMaterial){o.material=new THREE.MeshStandardMaterial({color:m.color,map:m.map,transparent:m.transparent,opacity:m.opacity,roughness:.6,side:m.side});if(!m.map){o.material.emissive.copy(m.color);o.material.emissiveIntensity=o.geometry.type==='PlaneGeometry'?.15:1;}}
  }
 });
 const key=new THREE.RectAreaLight('#fff4e6',5,4,6);key.position.set(-5.65,3,-.3);key.lookAt(0,1.3,0);c.scene.add(key);
 c.waterSurface.visible=c.meniscus.visible=false;
 c.pitcherWater.geometry.dispose();c.pitcherWater.geometry=new THREE.CylinderGeometry(.25,.245,.4,64,1,false);
 c.pitcherWater.material=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.01,transmission:1,ior:1.333,metalness:0,thickness:0,attenuationColor:'#e2f3f1',attenuationDistance:4});
 c.pitcherBody.material=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.015,transmission:1,ior:1.46,metalness:0,thickness:0});
 document.querySelector('#export').onclick=async()=>{
 status.textContent='Экспортируем сцену…';
 const glb=await new GLTFExporter().parseAsync(c.scene,{binary:true,onlyVisible:true,maxTextureSize:1024});
 await fetch('/__export-scene',{method:'POST',body:glb});
 const lights=[];c.scene.traverse(o=>{if(o.isRectAreaLight&&o.visible)lights.push({position:o.getWorldPosition(new THREE.Vector3()).toArray(),quaternion:o.getWorldQuaternion(new THREE.Quaternion()).toArray(),width:o.width,height:o.height,intensity:o.intensity,color:o.color.toArray()});});
 await fetch('/__export-camera',{method:'POST',body:JSON.stringify({matrix:c.camera.matrixWorld.toArray(),fov:c.camera.fov,view:c.camera.view,width:innerWidth,height:innerHeight,lights})});document.querySelector('#export').textContent='Сцена экспортирована';
 };
 const pt=new WebGLPathTracer(renderer);pt.bounces=5;pt.filterGlossyFactor=.5;pt.textureSize.set(512,512);pt.renderScale=.8;pt.tiles.set(2,2);pt.minSamples=1;pt.fadeDuration=0;pt.renderDelay=0;
 status.textContent='Строим структуру сцены…';pt.setScene(c.scene,c.camera);
 const denoise=new FullScreenQuad(new DenoiseMaterial({sigma:3,threshold:.12,kSigma:1}));pt.renderToCanvasCallback=(target,r)=>{denoise.material.map=target.texture;denoise.render(r);};
 let paused=false;const start=performance.now();
 function frame(){if(!paused&&pt.samples<64)pt.renderSample();status.textContent=`Физический рендер · ${pt.samples.toFixed(1)} / 64 · ${((performance.now()-start)/1000).toFixed(0)} с`;requestAnimationFrame(frame);}frame();
 document.addEventListener('visibilitychange',()=>{paused=document.hidden;});
}catch(error){status.textContent=String(error);console.error(error);}
