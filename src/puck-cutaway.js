import * as THREE from '../vendor/three.module.js';

// All dimensions are portafilter-local. Nothing is drawn in front of the basket.
export const PUCK=Object.freeze({bottom:-.068,top:.072,rBottom:.145,rTop:.255,section:.025,nx:.6,nz:.8});
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function puckCutawayState(index,p,cut=1){
 const open=index===12?smooth(p/.13):index===13?1:index===14?clamp(cut):0;
 const wet=index===12?smooth((p-.14)/.72):index>=13?1:0;
 const water=(index===12?smooth((p-.12)/.1):index===13||index===14?1:0)*open;
 return {open,wet,water};
}
export const puckRadius=y=>PUCK.rBottom+(PUCK.rTop-PUCK.rBottom)*clamp((y-PUCK.bottom)/(PUCK.top-PUCK.bottom));
export function puckSectionGeometry(){
 const shape=new THREE.Shape(),rows=16,points=[];
 for(let i=0;i<=rows;i++){const y=PUCK.bottom+(PUCK.top-PUCK.bottom)*i/rows;points.push([Math.sqrt(puckRadius(y)**2-PUCK.section**2),y]);}
 const boundary=[...points.map(([x,y])=>[-x,y]),...points.slice().reverse()];
 shape.moveTo(...boundary[0]);boundary.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
 const geometry=new THREE.ShapeGeometry(shape);geometry.rotateY(Math.atan2(PUCK.nx,PUCK.nz));geometry.translate(PUCK.nx*PUCK.section,0,PUCK.nz*PUCK.section);
 return geometry;
}
function patchLocal(material,{uniforms,fragment='',color='',roughness='',key}){
 const previous=material.onBeforeCompile,oldKey=material.customProgramCacheKey?.();
 material.onBeforeCompile=(shader,renderer)=>{
  previous?.call(material,shader,renderer);Object.assign(shader.uniforms,uniforms);
  const declarations=Object.keys(uniforms).map(n=>`uniform float ${n};`).join('\n');
  shader.vertexShader='varying vec3 puckLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npuckLocal=position;');
  shader.fragmentShader='varying vec3 puckLocal;\n'+declarations+'\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+fragment);
  if(color)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+color);
  if(roughness)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+roughness);
 };
 material.customProgramCacheKey=()=>`${oldKey}|puck-37-${key}`;material.needsUpdate=true;
}
export function createPuckCutaway({portafilter,basket,group,groupCollar,coffeeMaterial,metalMaterial}){
 const opened={value:0},wetting={value:0};
 const clip='if(dot(puckLocal.xz,vec2(.6,.8))>mix(.4,.025,cutOpening))discard;';
 for(const [mesh,lowOnly] of [[basket,false],[groupCollar,false],[group,true]]){
  // Do not mutate shared steel or the material of any unrelated component.
  mesh.material=mesh.material.clone();mesh.userData.cutawayOpening=opened;
  patchLocal(mesh.material,{uniforms:{cutOpening:opened},fragment:lowOnly?'if(puckLocal.y<-.075){'+clip+'}':clip,key:'metal-'+lowOnly});
 }
 const view=new THREE.Group();view.name='Разрез корзины: кофе и вода';portafilter.add(view);view.visible=false;
 const color=`float depth=clamp((.072-puckLocal.y)/.14,0.,1.);
 float textureNoise=sin(puckLocal.x*813.+puckLocal.y*607.)*sin(puckLocal.z*727.-puckLocal.y*491.);
 float boundaryNoise=.025*sin(puckLocal.x*67.+puckLocal.z*83.)*sin(puckLocal.y*93.+puckLocal.z*41.);
 float wet=wettingDepth<=0.?0.:wettingDepth>=1.?1.:1.-smoothstep(wettingDepth-.045,wettingDepth+.045,depth+boundaryNoise);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.34,.29),wet)*(.75+.25*textureNoise);`;
 const material=coffeeMaterial.clone();material.color.set('#93643f');material.roughness=.94;material.bumpScale=.0007;material.emissive.set('#593723');material.emissiveIntensity=.09;
 patchLocal(material,{uniforms:{wettingDepth:wetting},color,roughness:'roughnessFactor=mix(.94,.71,wet);',key:'coffee-section'});
 const bodyMaterial=material.clone();bodyMaterial.onBeforeCompile=THREE.Material.prototype.onBeforeCompile;bodyMaterial.customProgramCacheKey=THREE.Material.prototype.customProgramCacheKey;
 // The wet material is shared by the cut face and the volume; colour is continuous.
 patchLocal(bodyMaterial,{uniforms:{wettingDepth:wetting},color,roughness:'roughnessFactor=mix(.94,.71,wet);',fragment:'if(dot(puckLocal.xz,vec2(.6,.8))>.025)discard;',key:'coffee-volume'});
 const geometry=new THREE.CylinderGeometry(PUCK.rTop,PUCK.rBottom,PUCK.top-PUCK.bottom,64,1,false);geometry.translate(0,(PUCK.top+PUCK.bottom)/2,0);
 const body=new THREE.Mesh(geometry,bodyMaterial);body.name='Кофейная таблетка внутри корзины';body.userData.cutawayOpening=opened;view.add(body);
 const face=new THREE.Mesh(puckSectionGeometry(),material);face.name='Срез кофейной таблетки';view.add(face);
 // A small physical shower screen, located above the coffee, below the group.
 const screenMaterial=metalMaterial.clone();screenMaterial.roughness=.5;screenMaterial.color.set('#a9b3b5');
 patchLocal(screenMaterial,{uniforms:{},fragment:'if(dot(puckLocal.xz,vec2(.6,.8))>-.10)discard;vec2 cell=fract(puckLocal.xz/.018)-.5;if(dot(cell,cell)<.055)discard;',key:'screen'});
 const screenGeometry=new THREE.CylinderGeometry(.26,.26,.004,64);screenGeometry.translate(0,.123,0);
 const screen=new THREE.Mesh(screenGeometry,screenMaterial);screen.name='Душевая сетка над кофе';screen.userData.cutawayOpening=opened;view.add(screen);
 const waterMaterial=new THREE.MeshBasicMaterial({color:'#9bc8d2',transparent:true,opacity:.13,depthWrite:false});
 const filmGeometry=new THREE.CylinderGeometry(.253,.253,.003,64);filmGeometry.translate(0,.076,0);
 patchLocal(waterMaterial,{uniforms:{},fragment:'if(dot(puckLocal.xz,vec2(.6,.8))>.025)discard;',key:'water-film'});
 const film=new THREE.Mesh(filmGeometry,waterMaterial);film.name='Тонкий слой воды над таблеткой';view.add(film);
 const jetMaterial=new THREE.MeshBasicMaterial({color:'#c9e0e2',transparent:true,opacity:.28,depthWrite:false});
 const jets=new THREE.Group();jets.name='Короткие потоки под сеткой';view.add(jets);
 for(const [x,z] of [[-.16,-.07],[-.10,.015],[-.04,-.14],[.04,-.08],[.12,-.12],[-.18,.06],[.16,-.17]]){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.002,.0028,.037,6),jetMaterial);mesh.position.set(x,.0995,z);jets.add(mesh);
 }
 return {view,body,face,screen,film,jets,
  update(index,p,cut){const state=puckCutawayState(index,p,cut);opened.value=state.open;wetting.value=state.wet;view.visible=state.open>.001;film.visible=jets.visible=state.water>.001;waterMaterial.opacity=.13*state.water;jetMaterial.opacity=.28*state.water;return state;},
 };
}
