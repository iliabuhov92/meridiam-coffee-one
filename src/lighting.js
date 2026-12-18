import {BufferGeometry,BufferAttribute} from 'three';
import {RGBELoader} from '../vendor/RGBELoader.js';

export async function loadBakedLighting({kitchen:providedKitchen}={}){
 const [metadata,data,kitchen]=await Promise.all([
  fetch(new URL('../assets/lighting/counter-final.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Contact metadata');return r.json();}),
  fetch(new URL('../assets/lighting/counter-final.bin.gz',import.meta.url)).then(r=>{if(!r.ok)throw Error('Contact geometry');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}),
  providedKitchen!==undefined?Promise.resolve(providedKitchen):new RGBELoader().loadAsync(new URL('../assets/lighting/counter-final.hdr',import.meta.url).href).catch(()=>null)
 ]);
 for(const entry of Object.values(metadata))for(const [offset,length] of Object.values(entry)){
  if(offset<0||length<0||offset%4||offset+length*4>data.byteLength)throw Error('Contact geometry version mismatch');
 }
 if(kitchen){kitchen.flipY=true;kitchen.channel=1;}
 return {metadata,data,kitchen};
}

export function applyBakedLighting(scene,assets){
 let id=0;const materials=[];
 scene.traverse(mesh=>{
  if(mesh.userData.bakedIdSpan){id+=mesh.userData.bakedIdSpan;return;}
  if(!mesh.isMesh)return;
  const name='coffee_mesh_'+String(id++).padStart(4,'0');
  const entry=assets?.metadata[name];
  if(!entry||id-1<368||id-1>401||mesh.material.transmission>0||mesh.material.transparent)return;
  const geometry=new BufferGeometry();
  for(const [key,[offset,length]] of Object.entries(entry)){
   const attribute=new BufferAttribute(key==='index'?new Uint32Array(assets.data,offset,length):new Float32Array(assets.data,offset,length),key==='index'?1:key.startsWith('uv')?2:3);
   if(key==='uv'){for(let i=0;i<attribute.count;i++)attribute.setY(i,1-attribute.getY(i));}
   if(key==='index')geometry.setIndex(attribute);else geometry.setAttribute(key,attribute);
  }
  geometry.computeBoundingBox();mesh.geometry.computeBoundingBox();
  if(geometry.boundingBox.min.distanceTo(mesh.geometry.boundingBox.min)>.002||geometry.boundingBox.max.distanceTo(mesh.geometry.boundingBox.max)>.002){
   geometry.dispose();console.warn('Baked geometry no longer matches '+name);return;
  }
  mesh.geometry=geometry;mesh.userData.bakedKitchen=true;mesh.userData.bakedKitchenId=name;
  const material=mesh.material;
  if(material.isMeshStandardMaterial){
   material.aoMapIntensity=0;
   if(assets.kitchen&&id-1>=368&&id-1<=401&&!material.userData.bakedLight){
    const weight={value:1};material.userData.bakedLight=weight;
    material.lightMap=assets.kitchen;material.lightMapIntensity=0;
    material.onBeforeCompile=shader=>{
     shader.uniforms.bakedKitchenWeight=weight;
     shader.fragmentShader='uniform float bakedKitchenWeight;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      reflectedLight.directDiffuse *= 1.0-bakedKitchenWeight;
      reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, texture2D(lightMap,vLightMapUv).rgb * diffuseColor.rgb, bakedKitchenWeight);
     `);
    };
    material.customProgramCacheKey=()=> 'baked-kitchen-v1';
   }
   material.needsUpdate=true;if(!materials.includes(material))materials.push(material);
  }
 });
 return materials;
}
