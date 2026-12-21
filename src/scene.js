import {createPuckCutaway} from './puck-cutaway.js?v=puck-37';
import {TANK_READY,waterTransfer,waterColumn,waterDrop,mechanismSample,routeActivity,buttonPress} from './sequence.js?v=sequence-35b';
import {frameProbe} from './frame-probe.js?v=pilot-34a';
import {createProductLens} from './product-lens.js?v=pilot-34a';
import {espressoSample,espressoTime,espressoAmount,espressoVertex,espressoDrop,surfaceHeight,espressoColumn,carafeStaging,cupStaging} from './espresso-shot.js?v=pilot-34a';
import {streamVertex,valveLift,pumpValveTravel,waterImpact} from './process-visuals.js?v=sequence-35b';
import {renderStateKey} from './render-state-key.js';
import {batchStaticSiblings} from './batch-static.js';
import {pose,HOMES,FITTED,CUP_SEAT,pourPhase,lidOpen,tampCompression,GRAIN_COUNT,grainAt,doseAmounts,brewFlow,ease,CUES} from './motion.js?v=sequence-35b';
import {installCamera} from './install-shot.js?v=install-22e';
import {lathe,hollowTube,combine,perforatedDisc,variableHandle,groundsGeometry,puckGeometry} from './detail-geometry.js?v=completion-19e';
import {LIP,preparationPose,levelForVolume,FULL_VOLUME,updateSurface,updateMeniscus} from './carafe.js?v=perf-24b';
import {createJugGeometry} from './jug-geometry.js?v=completion-19e';
import {RectAreaLightUniformsLib} from '../vendor/lights/RectAreaLightUniformsLib.js';
import * as THREE from 'three';
import {addDaylightOccluder} from './photography.js?v=photo18b';
import {materialMap,finishMap} from './materials.js?v=photo18g';
import {applyBakedLighting} from './lighting.js?v=puck-37';
import {Reflector} from '../vendor/Reflector.js';
import {cameraFrame} from './camera.js?v=install-22e';
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {EffectComposer} from '../vendor/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/postprocessing/RenderPass.js';
import {applyJugOptics} from './jug-optics.js?v=pilot-34a';
import {ContactShading} from './contact-shading.js?v=puck-37';
import {OutputPass} from '../vendor/postprocessing/OutputPass.js';
export function createScene(container,assets={},options={}){
 RectAreaLightUniformsLib.init();
 const mobile=()=>innerWidth<701;
 let viewWidth=innerWidth,viewHeight=innerHeight,lastDetailLayout=false;
 const detailLayout=()=>!!options.presentation&&mobile()&&document.body.dataset.presentationDetail==='true';
 const highPixelRatio=()=>Math.min(devicePixelRatio,options.presentation?1.25:mobile()?1.25:1.35);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(highPixelRatio());renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;container.append(renderer.domElement);
 const gpuProbe=frameProbe(renderer,new URLSearchParams(location.search).has('perf'));
 const scene=new THREE.Scene();scene.background=new THREE.Color('#201810');scene.fog=new THREE.Fog('#201810',18,45);
 const camera=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.05,80);
 const renderTarget=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});const composer=new EffectComposer(renderer,renderTarget);const basePass=new RenderPass(scene,camera);composer.addPass(basePass);const contactShading=new ContactShading(scene,camera,innerWidth,innerHeight);composer.addPass(contactShading);const productLens=createProductLens(contactShading.normalRenderTarget.depthTexture,camera);composer.addPass(productLens);composer.addPass(new OutputPass());composer.setSize(innerWidth,innerHeight);renderer.info.autoReset=false;
 const controls=new OrbitControls(camera,renderer.domElement);controls.enabled=false;controls.enableDamping=true;controls.enablePan=false;controls.minDistance=4.5;controls.maxDistance=12;controls.minPolarAngle=.35;controls.maxPolarAngle=1.5;controls.minAzimuthAngle=-1.1;controls.maxAzimuthAngle=1.15;
 // Large softboxes provide shaped reflections instead of a uniformly white metal surface.
 const studio=new THREE.Scene();studio.background=new THREE.Color('#151b21');
 const diffusion=document.createElement('canvas');diffusion.width=256;diffusion.height=32;
 const diffusionContext=diffusion.getContext('2d'),diffusionGradient=diffusionContext.createLinearGradient(0,0,256,0);
 for(const [stop,color] of [[0,'#050505'],[.18,'#777777'],[.42,'#ffffff'],[.62,'#ededed'],[.86,'#444444'],[1,'#050505']])diffusionGradient.addColorStop(stop,color);
 diffusionContext.fillStyle=diffusionGradient;diffusionContext.fillRect(0,0,256,32);
 const diffusionMap=new THREE.CanvasTexture(diffusion);diffusionMap.colorSpace=THREE.SRGBColorSpace;
 const panel=(w,h,pos,color,intensity)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:diffusionMap,color:new THREE.Color(color).multiplyScalar(intensity),side:THREE.DoubleSide}));m.position.set(...pos);m.lookAt(0,1,0);studio.add(m);};
 if(options.presentation){
  panel(4.5,6,[-5,3,2],'#fff3dc',2.0);panel(1.1,5,[4,2,2],'#e4edf4',.65);panel(5,1.5,[0,6,1],'#fff7e9',1.2);panel(2,4,[-1,2,7],'#e8edf1',.3);
 }else{panel(4,7,[-5,4,3],'#e4efff',1.5);panel(4,6,[5,3,2],'#dce9f5',1.8);panel(5,2,[0,7,1],'#ffffff',1.4);panel(2,4,[1,2,7],'#d5e4f5',.45);}
 const environment=new THREE.PMREMGenerator(renderer);const metalEnv=assets.kitchenHDR&&!options.presentation?null:environment.fromScene(studio,.04).texture;const env=assets.studioHDR?environment.fromEquirectangular(assets.studioHDR).texture:environment.fromScene(studio,.045).texture;scene.environment=env;scene.environmentIntensity=1.0;scene.environmentRotation.y=1.2;assets.studioHDR?.dispose();
 studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});environment.dispose();
 scene.add(new THREE.HemisphereLight('#cad9ea','#2b211b',.3));
 const sun=new THREE.DirectionalLight('#fff0dd',5.8);sun.position.set(-5.65,4.5,-.3);sun.target.position.set(-1.8,0,1.2);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:22});sun.shadow.normalBias=.004;sun.shadow.bias=-.00015;sun.shadow.radius=10;sun.shadow.blurSamples=16;scene.add(sun);
 const fill=new THREE.DirectionalLight('#c5dcf5',.3);fill.position.set(5,4,1);scene.add(fill);
 // Soft directional component of the front window bounce. Area lights alone
 // illuminate the surfaces but cannot cast shadows in this WebGL renderer.
 const windowShadow=new THREE.DirectionalLight('#e9eff4',.3);windowShadow.position.set(-3.8,3.6,4);windowShadow.target.position.set(0,1.2,0);scene.add(windowShadow.target);windowShadow.castShadow=true;windowShadow.shadow.mapSize.set(1024,1024);Object.assign(windowShadow.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:.3,far:18});windowShadow.shadow.normalBias=.008;windowShadow.shadow.bias=-.0002;windowShadow.shadow.radius=8;windowShadow.shadow.blurSamples=12;scene.add(windowShadow);

 const glassEdge=new THREE.RectAreaLight('#fffaf0',5,1.1,2.4);glassEdge.position.set(2.8,1.4,2);glassEdge.lookAt(1.96,.35,.4);scene.add(glassEdge);
 if(options.presentation){sun.intensity=3.4;fill.intensity=.13;windowShadow.intensity=.28;glassEdge.intensity=5.0;}
 const stoneTex=assets.stoneAssets?.diffuse||materialMap('stone',renderer);stoneTex.colorSpace=THREE.SRGBColorSpace;stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat.set(8,1.5);stoneTex.anisotropy=8;
 for(const key of ['roughness','normal']){const map=assets.stoneAssets?.[key];if(map){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.copy(stoneTex.repeat);map.anisotropy=8;}}
 const woodTex=assets.walnut?new THREE.Texture(assets.walnut):materialMap('wood',renderer);woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;woodTex.colorSpace=THREE.SRGBColorSpace;woodTex.anisotropy=8;woodTex.needsUpdate=true;woodTex.repeat.set(1,1);
 const backsplashTex=woodTex.clone();backsplashTex.center.set(.5,.5);backsplashTex.rotation=0;backsplashTex.repeat.set(6,1.5);
 const steelTex=finishMap('brushed',renderer);steelTex.repeat.set(2,2);const coatingTex=finishMap('coating',renderer);coatingTex.repeat.set(3,3);
 const satinTex=finishMap('satin',renderer);satinTex.repeat.set(1,3);
 const mats={steel:new THREE.MeshPhysicalMaterial({color:'#aab0b7',metalness:1,roughness:.5,roughnessMap:steelTex,anisotropy:.35,anisotropyRotation:Math.PI/2,bumpMap:steelTex,bumpScale:.00015}),dark:new THREE.MeshPhysicalMaterial({color:'#25282b',metalness:.12,roughness:.42,roughnessMap:coatingTex,bumpMap:coatingTex,bumpScale:.00035,clearcoat:.22,clearcoatRoughness:.26}),black:new THREE.MeshStandardMaterial({color:'#171b1b',roughness:.43}),chrome:new THREE.MeshStandardMaterial({color:'#e0e3e5',metalness:1,roughness:.19}),stone:new THREE.MeshPhysicalMaterial({color:'#838781',map:stoneTex,roughness:.78,roughnessMap:assets.stoneAssets?.roughness,normalMap:assets.stoneAssets?.normal,normalScale:new THREE.Vector2(.26,.26),clearcoat:.05,clearcoatRoughness:.5}),wood:new THREE.MeshStandardMaterial({color:'#9eb7c5',map:woodTex,roughness:.44,bumpMap:woodTex,bumpScale:.006}),glass:new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.09,metalness:0,transmission:1,thickness:.018,ior:1.46,transparent:false,opacity:1,depthWrite:true}),water:new THREE.MeshPhysicalMaterial({color:'#edf8fa',roughness:.035,transmission:.96,thickness:.35,ior:1.333,transparent:true,opacity:.8,metalness:0,depthWrite:false}),coffee:new THREE.MeshStandardMaterial({color:'#4a2511',roughness:.24}),crema:new THREE.MeshStandardMaterial({color:'#bc8042',roughness:.45}),copper:new THREE.MeshStandardMaterial({color:'#ba7645',metalness:.8,roughness:.3}),white:new THREE.MeshStandardMaterial({color:'#e9e8dc',roughness:.48}),cold:new THREE.MeshStandardMaterial({color:'#499dbb',metalness:.35,roughness:.28,emissive:'#227391',emissiveIntensity:.12}),hot:new THREE.MeshStandardMaterial({color:'#d6994f',metalness:.5,roughness:.3,emissive:'#b76613',emissiveIntensity:.15})};
 const root=new THREE.Group();root.name='coffee_machine';root.userData.isMachine=true;root.scale.set(1.12,.94,1);scene.add(root);const exterior=new THREE.Group();root.add(exterior);const internals=new THREE.Group();root.add(internals);
 function box(w,h,d,pos,mat,parent=scene,r=.04){const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function cyl(rt,rb,h,pos,mat,parent=root){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,48),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function tube(points,r,mat,parent=root){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,64,r,20,false),mat);mesh.castShadow=true;parent.add(mesh);mesh.userData.curve=curve;return mesh}
 function span(a,b,r,mat,parent=root){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b);const mesh=cyl(r,r,va.distanceTo(vb),va.clone().add(vb).multiplyScalar(.5).toArray(),mat,parent);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.sub(va).normalize());return mesh}
 function label(text,size,pos,parent,materialColor='#6c736b'){const c=document.createElement('canvas');c.width=1024;c.height=128;const ctx=c.getContext('2d');ctx.font=text==='МЕРИДИАМ'?'400 100px Meridiam':'500 65px Arial';ctx.fillStyle=materialColor;ctx.textAlign='center';ctx.fillText(text,512,text==='МЕРИДИАМ'?100:88);if(text==='МЕРИДИАМ'){ctx.strokeStyle=materialColor;ctx.lineWidth=3.8;ctx.strokeText(text,512,100);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size/8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.position.set(...pos);parent.add(m);return m}
 // Kitchen is real geometry: continuous stone, backsplash, cabinets, window, shelves.
 box(24,.24,4.5,[0,-.12,0],mats.stone,scene,.045);const backsplash=mats.wood.clone();backsplash.map=backsplashTex;backsplash.bumpMap=backsplashTex;backsplash.bumpScale=.002;for(let i=0;i<6;i++){const panelMat=backsplash.clone(),panelMap=woodTex.clone();panelMap.repeat.set(1.35,2.1);panelMap.offset.set((i*.337)%1,(i*.193)%1);panelMat.map=panelMat.bumpMap=panelMap;panelMat.color.multiplyScalar(.97+(i%3)*.025);box(3.985,6,.16,[-10+i*4,2.8,-2.2],panelMat,scene,.008);}
 for(let i=-5;i<6;i++){const doorMat=mats.wood.clone(),doorMap=woodTex.clone();doorMap.offset.set(((i+5)*.271)%1,((i+5)*.137)%1);doorMat.map=doorMat.bumpMap=doorMap;doorMat.color.multiplyScalar(.96+((i+5)%4)*.02);box(1.85,2.5,.14,[i*1.9,-1.55,2.16],doorMat,scene,.015);box(1.82,1.6,.85,[i*1.9,4.65,-1.75],doorMat,scene,.012)}
 box(24,.055,.84,[0,3.82,-1.76],mats.dark,scene,.01);const strip=box(20,.018,.025,[0,3.79,-1.31],new THREE.MeshPhysicalMaterial({color:'#eee4d3',roughness:.4,emissive:'#ffcd8e',emissiveIntensity:.65}),scene,.005);
 box(.13,7,.25,[-5.7,3,0],mats.dark,scene);box(.13,7,.25,[-5.7,3,-1.9],mats.dark,scene);box(.13,.12,2,[-5.7,2.2,-.9],mats.dark,scene);
 if(assets.windowView){assets.windowView.colorSpace=THREE.SRGBColorSpace;assets.windowView.anisotropy=4;}
 const windowLight=new THREE.Mesh(new THREE.PlaneGeometry(4,6),new THREE.MeshBasicMaterial({map:assets.windowView||null,color:new THREE.Color().setRGB(1.4,1.4,1.4)}));windowLight.userData.cameraBackdrop=true;windowLight.position.set(-5.8,3,-.3);windowLight.rotation.y=Math.PI/2;scene.add(windowLight);
 const cabinetLight=new THREE.RectAreaLight('#ffc88d',22,10,.14);cabinetLight.position.set(0,3.72,-1.4);cabinetLight.lookAt(0,1.5,-2.2);scene.add(cabinetLight);
 const windowFill=new THREE.RectAreaLight('#eee9e2',1.4,1.8,3.2);windowFill.position.set(3.8,3.4,2.6);windowFill.lookAt(0,1.6,0);scene.add(windowFill);
 const frontBounce=new THREE.RectAreaLight('#e6edf2',.8,1.8,3);frontBounce.position.set(-3,1.5,4.5);frontBounce.lookAt(0,1.8,.7);scene.add(frontBounce);
 const installBounce=new THREE.RectAreaLight('#e8f2ff',0,1.5,1);installBounce.position.set(-1.5,1.6,3.2);installBounce.lookAt(0,1.75,.61);scene.add(installBounce);
 // Nearby vertical photographic strip gives flat steel a position-dependent reflection.
 const steelStrip=new THREE.RectAreaLight('#fff4e8',4,.6,3.6);steelStrip.position.set(-1.25,2.6,2.15);steelStrip.lookAt(.1,1.8,.7);scene.add(steelStrip);
 const daylight=new THREE.RectAreaLight('#fff4e6',3,4,6);daylight.position.set(-5.65,3,-.3);daylight.lookAt(0,1.3,0);scene.add(daylight);
 if(options.presentation){windowFill.intensity=.85;frontBounce.intensity=.45;steelStrip.intensity=1.7;daylight.intensity=3.0;cabinetLight.position.set(0,3.74,-1.95);cabinetLight.lookAt(0,3.05,-2.2);cabinetLight.intensity=12;}
 // Soft contact occlusion anchors the feet to the stone without a hard baked silhouette.
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=256;const contactCtx=contactCanvas.getContext('2d');const contactGradient=contactCtx.createRadialGradient(128,128,30,128,128,128);contactGradient.addColorStop(0,'rgba(0,0,0,.48)');contactGradient.addColorStop(.65,'rgba(0,0,0,.22)');contactGradient.addColorStop(1,'rgba(0,0,0,0)');contactCtx.fillStyle=contactGradient;contactCtx.fillRect(0,0,256,256);
 const contact=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(contactCanvas),transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.set(0,.005,.05);scene.add(contact);
 const propContactMaterial=contact.material.clone();propContactMaterial.opacity=.7;
 function contactPatch(parent,x,y,z,w,d){const shadow=new THREE.Mesh(new THREE.PlaneGeometry(w,d),propContactMaterial);shadow.rotation.x=-Math.PI/2;shadow.position.set(x,y,z);parent.add(shadow);return shadow;}
 contactPatch(scene,-3.4,.009,-1.2,.9,.85);
 contactPatch(root,-1.8,.009,-.2,.7,.65);
 const toolContacts=new THREE.Group();root.add(toolContacts);
 const tamperContact=contactPatch(toolContacts,-1.4,.009,1.4,.65,.6);tamperContact.material=propContactMaterial.clone();
 const pitcherContact=contactPatch(toolContacts,1.75,.009,.4,.75,.7);pitcherContact.material=propContactMaterial.clone();
 // restrained kitchen props, away from machine
 // Rounded ceramic planter, soil and curved leaves replace the placeholder cylinders/ellipsoids.
 const ceramic=new THREE.MeshPhysicalMaterial({color:'#c9c3b5',roughness:.68,roughnessMap:coatingTex,bumpMap:coatingTex,bumpScale:.001,clearcoat:.04});
 const potProfile=new THREE.Path();potProfile.moveTo(0,.012);potProfile.lineTo(.22,.012);potProfile.bezierCurveTo(.265,.012,.28,.035,.287,.095);potProfile.bezierCurveTo(.31,.29,.33,.55,.342,.704);potProfile.bezierCurveTo(.345,.735,.34,.75,.323,.75);potProfile.bezierCurveTo(.306,.75,.301,.737,.302,.713);potProfile.lineTo(.267,.12);potProfile.quadraticCurveTo(.264,.085,.22,.085);potProfile.lineTo(0,.085);
 const pot=new THREE.Mesh(new THREE.LatheGeometry(potProfile.getPoints(32),80),ceramic);pot.position.set(-3.4,.012,-1.2);pot.castShadow=pot.receiveShadow=true;scene.add(pot);
 cyl(.29,.29,.035,[-3.4,.65,-1.2],new THREE.MeshStandardMaterial({color:'#211a12',roughness:1}),scene);
 const leafMat=new THREE.MeshStandardMaterial({color:'#536047',roughness:.72,side:THREE.DoubleSide});
 const stemMat=new THREE.MeshStandardMaterial({color:'#685b3e',roughness:.85});
 const placeholderFoliage=[];
 for(let i=0;i<7;i++){
  const angle=i*2.4,end=[-3.4+Math.sin(angle)*.38,1.6+(i%3)*.16,-1.2+Math.cos(angle)*.27];
  const stem=tube([[-3.4,.66,-1.2],[-3.4+Math.sin(angle)*.1,1.2,-1.2],end],.008,stemMat,scene);
  placeholderFoliage.push(stem);
  for(let j=0;j<4;j++){
   const t=.35+j*.17,base=stem.userData.curve.getPoint(t);const leafGeo=new THREE.PlaneGeometry(.15,.36,8,12);const pos=leafGeo.attributes.position;
   for(let k=0;k<pos.count;k++){const x=pos.getX(k),y=pos.getY(k),u=(y+.18)/.36;pos.setXYZ(k,x*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.65),y,.045*Math.sin(Math.PI*u)+Math.abs(x)*.14);}
   leafGeo.computeVertexNormals();const leaf=new THREE.Mesh(leafGeo,leafMat);leaf.position.copy(base);leaf.rotation.set(.4+Math.sin(angle)*.5,angle,j%2?.95:-.95);leaf.castShadow=true;scene.add(leaf);placeholderFoliage.push(leaf);
  }
 }
 box(.13,1.25,.85,[3.7,.65,-1.75],mats.wood,scene,.06);box(.12,1.5,.78,[3.85,.78,-1.8],mats.wood,scene,.06);
 // Outer machine. Side walls are separate so a clean cutaway leaves the silhouette readable.
 // Folded side panels have a chamfered silhouette rather than a padded box outline.
 function sidePanel(x){
  const outline=new THREE.Shape();
  const points=[[-.74,-1.40],[-.84,-1.29],[-.84,1.24],[-.68,1.40],[.70,1.40],[.84,1.25],[.84,-1.27],[.70,-1.40]];
  points.forEach(([u,v],i)=>i?outline.lineTo(u,v):outline.moveTo(u,v));outline.closePath();
  for(let i=0;i<7;i++){const y=.8-i*.065,r=.011,h=new THREE.Path();h.moveTo(.341,y-r);h.lineTo(.559,y-r);h.absarc(.559,y,r,-Math.PI/2,Math.PI/2,false);h.lineTo(.341,y+r);h.absarc(.341,y,r,Math.PI/2,Math.PI*1.5,false);outline.holes.push(h);}
  const geometry=new THREE.ExtrudeGeometry(outline,{depth:.07,steps:1,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:3,curveSegments:12});
  geometry.rotateY(Math.PI/2);geometry.translate(-.035,0,0);
  const panel=new THREE.Mesh(geometry,mats.dark.clone());panel.position.set(x,1.63,-.18);panel.castShadow=panel.receiveShadow=true;exterior.add(panel);return panel;
 }
 const shell=[sidePanel(-.94),sidePanel(.94)];
 for(const panel of shell){panel.material.color.set('#303236');panel.material.metalness=0;panel.material.roughness=.65;panel.material.clearcoat=0;panel.material.bumpScale=.0006;}
 shell.push(box(1.92,2.81,.09,[0,1.63,-1],mats.dark.clone(),exterior,.025));
 shell.push(box(2.02,.11,1.1,[0,3.055,.2],mats.dark.clone(),exterior,.035));
 box(1.33,.11,.65,[-.335,3.055,-.675],mats.dark,exterior,.035);
 const fascia=box(1.88,.75,.10,[0,2.62,.82],mats.steel.clone(),exterior,.015);shell.push(fascia);fascia.material.color.setRGB(.56,.57,.58);fascia.material.map=null;fascia.material.roughness=.38;fascia.material.roughnessMap=satinTex;fascia.material.bumpMap=satinTex;fascia.material.anisotropy=.55;fascia.material.anisotropyRotation=Math.PI/2;fascia.material.bumpScale=.00012;box(1.73,1.45,.09,[0,1.45,-.19],mats.steel.clone(),exterior,.008);const rearPlate=exterior.children.at(-1);rearPlate.material.color.setRGB(.43,.45,.46);rearPlate.material.map=null;rearPlate.material.roughness=.55;rearPlate.material.roughnessMap=satinTex;rearPlate.material.bumpMap=satinTex;rearPlate.material.bumpScale=.00012;rearPlate.material.anisotropy=.55;rearPlate.material.anisotropyRotation=Math.PI/2;shell.push(rearPlate);
 box(2.06,.15,2.28,[0,.14,.08],mats.dark,root,.045);box(1.98,.045,2.18,[0,.237,.08],mats.black,root,.018);box(1.94,.025,2.12,[0,.277,.08],mats.steel,root,.008);box(1.85,.13,1.9,[0,.31,.15],mats.dark,root,.018);box(1.72,.04,1.75,[0,.385,.15],mats.black,root,.02);
 const grilleMetal=mats.steel.clone();grilleMetal.roughness=.36;grilleMetal.roughnessMap=null;grilleMetal.color.set('#858d94');
 // Removable stamped drip plate: rounded drain slots cut through a thin steel sheet.
 const trayShape=new THREE.Shape();trayShape.moveTo(-.82,-.86);trayShape.lineTo(.82,-.86);trayShape.quadraticCurveTo(.86,-.86,.86,-.82);trayShape.lineTo(.86,.82);trayShape.quadraticCurveTo(.86,.86,.82,.86);trayShape.lineTo(-.82,.86);trayShape.quadraticCurveTo(-.86,.86,-.86,.82);trayShape.lineTo(-.86,-.82);trayShape.quadraticCurveTo(-.86,-.86,-.82,-.86);
 for(let x=-.72;x<.75;x+=.12)for(const z of [-.55,0,.55]){
  const slot=new THREE.Path(),r=.025,h=.19;slot.moveTo(x-r,z-h);slot.lineTo(x-r,z+h);slot.absarc(x,z+h,r,Math.PI,0,true);slot.lineTo(x+r,z-h);slot.absarc(x,z-h,r,0,-Math.PI,true);trayShape.holes.push(slot);
 }
 const trayGeo=new THREE.ExtrudeGeometry(trayShape,{depth:.015,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:6});trayGeo.rotateX(Math.PI/2);
 const trayPlate=new THREE.Mesh(trayGeo,grilleMetal);trayPlate.position.set(0,.422,.16);trayPlate.castShadow=trayPlate.receiveShadow=true;root.add(trayPlate);

 const machineFeet=[];for(const x of [-.78,.78])for(const z of [-.83,.97])machineFeet.push(cyl(.14,.15,.12,[x,.06,z],mats.black));
 const warmingPlate=new THREE.Mesh(trayGeo,grilleMetal);warmingPlate.scale.set(.92,1,.48);warmingPlate.position.set(0,3.119,.2);warmingPlate.castShadow=warmingPlate.receiveShadow=true;exterior.add(warmingPlate);
 label('МЕРИДИАМ',.94,[0,2.84,.881],exterior,'#171d20');label('КОФЕМАШИНА МЕРИДИАМ',.72,[0,2.30,.891],exterior,'#303536');
 // Recessed button bezels, engraved symbols and discrete indicator lenses.
 function buttonIcon(kind){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(4,4);x.strokeStyle='#e6edf2';x.lineWidth=6;x.lineCap='round';x.lineJoin='round';
  const mug=(ox,oy,scale=1)=>{x.save();x.translate(ox,oy);x.scale(scale,scale);x.beginPath();x.moveTo(30,42);x.lineTo(30,70);x.quadraticCurveTo(30,87,48,87);x.lineTo(61,87);x.quadraticCurveTo(76,87,76,70);x.lineTo(76,42);x.closePath();x.stroke();x.beginPath();x.moveTo(77,48);x.bezierCurveTo(105,42,105,76,77,72);x.moveTo(23,98);x.lineTo(86,98);x.stroke();x.restore();};
  if(kind===0)mug(0,-10);else if(kind===1){mug(-6,3,.78);mug(32,-18,.78);}else if(kind===2){for(const a of [38,64,90]){x.beginPath();x.moveTo(a,98);x.bezierCurveTo(a-24,77,a+24,57,a,32);x.stroke();}}else{x.beginPath();x.arc(64,67,34,-Math.PI*.3,Math.PI*1.3);x.stroke();x.beginPath();x.moveTo(64,20);x.lineTo(64,61);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 }
 box(1.57,.31,.035,[0,2.53,.874],new THREE.MeshPhysicalMaterial({color:'#0a1015',metalness:0,roughness:.26,clearcoat:.1,specularIntensity:.44}),exterior,.04);
 const buttons=[],buttonIndicators=[];const faceMat=new THREE.MeshPhysicalMaterial({color:'#0a1015',metalness:0,roughness:.28,clearcoat:.1,specularIntensity:.44});
 for(let i=0;i<4;i++){
  const x=-.55+i*.37;
  const seat=cyl(.114,.114,.018,[x,2.53,.882],mats.black,exterior);seat.rotation.x=Math.PI/2;
  const b=cyl(.103,.108,.045,[x,2.53,.907],mats.chrome,exterior);b.geometry.dispose();b.geometry=new THREE.LatheGeometry([[0,-.0225],[.101,-.0225],[.107,-.019],[.108,-.013],[.104,.016],[.101,.0225],[0,.0225]].map(p=>new THREE.Vector2(...p)),64);b.rotation.x=Math.PI/2;b.userData.action='start';buttons.push(b);
  const face=cyl(.088,.088,.018,[x,2.53,.931],faceMat,exterior);face.geometry.dispose();face.geometry=new THREE.LatheGeometry([[0,-.009],[.083,-.009],[.087,-.006],[.088,.003],[.086,.008],[.078,.009],[.05,.007],[0,.006]].map(p=>new THREE.Vector2(...p)),64);face.rotation.x=Math.PI/2;face.userData.action='start';buttons.push(face);
  const icon=new THREE.Mesh(new THREE.PlaneGeometry(.125,.125),buttonIcon(i));icon.position.set(x,2.53,.942);icon.userData.action='start';exterior.add(icon);buttons.push(icon);
  const indicator=cyl(.008,.008,.008,[x,2.38,.897],new THREE.MeshPhysicalMaterial({color:i===3?'#7ba594':'#475354',roughness:.16,clearcoat:1,emissive:i===3?'#7fcab0':'#000000',emissiveIntensity:.4}),exterior);indicator.rotation.x=Math.PI/2;buttonIndicators.push(indicator);
 }
 // Panel seams and captive screws follow the parent shell through the cutaway.
 const screwGeometry=new THREE.LatheGeometry([[0,-.0045],[.020,-.0045],[.023,-.003],[.023,.001],[.021,.0045],[.014,.0055],[0,.0055]].map(p=>new THREE.Vector2(...p)),32);const slotGeometry=new THREE.BoxGeometry(.025,.002,.003);
 function screw(parent,x,y,z,side=false){const assembly=new THREE.Group();assembly.position.set(x,y,z);if(side)assembly.rotation.y=Math.PI/2;parent.add(assembly);const head=new THREE.Mesh(screwGeometry,mats.chrome);head.rotation.x=Math.PI/2;assembly.add(head);const slot=new THREE.Mesh(slotGeometry,mats.black);slot.position.z=.006;assembly.add(slot);}
 for(const x of [-.82,.82])for(const y of [-.27,.27])screw(fascia,x,y,.055);
 for(const wall of [shell[0],shell[1]]){
  const side=wall===shell[1]?1:-1;
  for(const y of [-1.18,1.18])for(const z of [-.65,.65])screw(wall,side*.06,y,z,true);
  for(let i=0;i<7;i++)box(.002,.022,.24,[side*.058,.8-i*.065,-.45],mats.black,wall,.004).visible=false;
 }
 const edgeMetal=mats.steel.clone();edgeMetal.roughness=.4;edgeMetal.color.set('#757f89');
 for(const wall of [shell[0],shell[1]]){
  const direction=wall===shell[1]?1:-1;
  box(.012,2.53,.022,[direction*.06,0,.76],edgeMetal,wall,.005);
  box(.012,.022,1.42,[direction*.06,-1.24,0],edgeMetal,wall,.005);
  box(.008,.012,1.4,[direction*.058,1.24,0],mats.black,wall,.003);
 }
 // Thin gasket separates the fascia from the structural housing.
 box(1.82,.025,.018,[0,2.999,.772],mats.black,exterior,.004);
 box(1.7,.018,.016,[0,2.235,.8],mats.black,exterior,.004);
 box(1.88,.16,.035,[0,.31,1.105],mats.steel,root,.008);
 // Recessed warm task light under the fascia, visible in the original reference.
 const taskLightDiffuser=box(1.22,.012,.035,[0,2.235,.83],new THREE.MeshBasicMaterial({color:'#ffe0ad'}),root,.004);taskLightDiffuser.castShadow=false;
 const taskLight=new THREE.RectAreaLight('#ffd19b',55,1.2,.035);taskLight.position.set(0,2.22,.82);taskLight.lookAt(0,.42,.64);root.add(taskLight);
 // Lowered perimeter gives the removable drip grate a visible lip.
 for(const x of [-.84,.84])box(.035,.06,1.78,[x,.4,.16],mats.chrome,root,.012);
 box(1.7,.06,.035,[0,.4,1.04],mats.chrome,root,.012);
 const groupNeck=cyl(.22,.25,.16,[0,2.22,.61],mats.steel,exterior);box(.85,.055,.56,[0,2.31,.59],mats.dark,exterior,.025);
 const groupProfile=new THREE.Path();groupProfile.moveTo(0,-.145);groupProfile.lineTo(.27,-.145);groupProfile.quadraticCurveTo(.30,-.145,.30,-.12);groupProfile.lineTo(.30,-.09);groupProfile.quadraticCurveTo(.30,-.075,.32,-.075);groupProfile.lineTo(.32,.085);groupProfile.quadraticCurveTo(.32,.105,.34,.105);groupProfile.lineTo(.35,.105);groupProfile.lineTo(.35,.13);groupProfile.quadraticCurveTo(.35,.145,.33,.145);groupProfile.lineTo(0,.145);
 const group=new THREE.Mesh(new THREE.LatheGeometry(groupProfile.getPoints(20),80),mats.chrome.clone());group.material.roughness=.19;group.position.set(0,2.06,.61);group.castShadow=true;root.add(group);const groupCollar=cyl(.37,.37,.08,[0,1.91,.61],mats.steel);const groupCut=new THREE.Group();internals.add(groupCut);cyl(.26,.28,.11,[0,2.04,.61],mats.hot,groupCut);for(let i=0;i<13;i++){const a=i*2.4;span([Math.sin(a)*.19,2.02,.61+Math.cos(a)*.19],[Math.sin(a)*.19,1.8,.61+Math.cos(a)*.19],.008,mats.cold,groupCut)}
 const dryCoffee=mats.coffee.clone();dryCoffee.roughness=.95;dryCoffee.bumpMap=coatingTex;dryCoffee.bumpScale=.004;dryCoffee.roughnessMap=coatingTex;
 const portafilter=new THREE.Group();root.add(portafilter);const basketProfile=new THREE.Path();basketProfile.moveTo(.14,-.11);basketProfile.lineTo(.14,-.11);basketProfile.bezierCurveTo(.23,-.11,.275,-.04,.292,.065);basketProfile.quadraticCurveTo(.302,.10,.281,.105);basketProfile.lineTo(.274,.105);basketProfile.bezierCurveTo(.258,.02,.227,-.074,.14,-.077);basketProfile.lineTo(.14,-.077);basketProfile.closePath();const basket=new THREE.Mesh(new THREE.LatheGeometry(basketProfile.getPoints(24),80),mats.chrome.clone());basket.material.roughness=.17;basket.castShadow=basket.receiveShadow=true;portafilter.add(basket);const rim=new THREE.Mesh(new THREE.TorusGeometry(.295,.019,12,48),mats.steel);rim.rotation.x=Math.PI/2;rim.position.y=.105;portafilter.add(rim);const grounds=cyl(.26,.23,.055,[0,.085,0],dryCoffee,portafilter);grounds.visible=false;
 const handleProfile=new THREE.Path();handleProfile.moveTo(0,0);handleProfile.lineTo(.067,0);
 handleProfile.bezierCurveTo(.078,0,.085,.025,.085,.08);
 handleProfile.bezierCurveTo(.086,.24,.117,.46,.115,.64);
 handleProfile.bezierCurveTo(.115,.71,.105,.754,.076,.76);
 handleProfile.bezierCurveTo(.05,.766,.018,.766,0,.766);
 const handleMaterial=new THREE.MeshPhysicalMaterial({color:'#181b1b',roughness:.5,metalness:0,roughnessMap:coatingTex,bumpMap:coatingTex,bumpScale:.00045,clearcoat:.08,clearcoatRoughness:.5});
 const handle=new THREE.Mesh(new THREE.LatheGeometry(handleProfile.getPoints(16),64),handleMaterial);handle.rotation.x=Math.PI/2;handle.position.set(0,-.015,.36);handle.castShadow=true;portafilter.add(handle);
 span([0,0,.19],[0,-.015,.48],.075,mats.chrome,portafilter);
 const handleCollar=cyl(.089,.089,.035,[0,-.015,.49],mats.steel,portafilter);handleCollar.rotation.x=Math.PI/2;
 for(const x of [-.31,.31])box(.065,.065,.12,[x,.035,0],mats.steel,portafilter,.014);
 const spouts=[[-.13,-.22,.03],[.13,-.22,.03]];const spoutBody=tube([[-.13,-.22,.03],[-.13,-.15,.03],[0,-.12,0],[.13,-.15,.03],[.13,-.22,.03]],.035,mats.chrome,portafilter);
 // Reserve the retired diagram's baked-light IDs without retaining its geometry.
 const retiredWettingIds=new THREE.Group();retiredWettingIds.userData.bakedIdSpan=12;internals.add(retiredWettingIds);
 // Steam and independent hot-water outlets.
 const steamTube=tube([[.83,2.21,.65],[1.02,2.13,.78],[1.13,1.62,1.02],[1.12,1.02,1.12]],.036,mats.chrome);const steamGrip=cyl(.065,.065,.29,[1.1,1.62,1.01],mats.black);const steamTip=cyl(.052,.04,.14,[1.12,.95,1.12],mats.chrome);const steamPivot=cyl(.11,.11,.12,[.84,2.2,.68],mats.steel).rotation.z=Math.PI/2;
 tube([[.72,2.26,.7],[.72,2.08,.81],[.69,1.85,.93]],.028,mats.chrome);const waterOutlet=new THREE.Vector3(.69,1.85,.93);
 // Glazed porcelain espresso cup, matching the original presentation reference.
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#f0eeea',roughness:.17,metalness:0,clearcoat:1,clearcoatRoughness:.065,bumpMap:coatingTex,bumpScale:.00012});
 const cup=new THREE.Group();root.add(cup);
 const cupProfile=new THREE.Path();cupProfile.moveTo(0,.012);cupProfile.lineTo(.145,.012);cupProfile.quadraticCurveTo(.174,0,.193,.014);cupProfile.bezierCurveTo(.247,.027,.272,.19,.282,.385);cupProfile.quadraticCurveTo(.287,.43,.27,.432);cupProfile.quadraticCurveTo(.257,.433,.256,.410);cupProfile.bezierCurveTo(.249,.23,.224,.087,.184,.072);cupProfile.quadraticCurveTo(.13,.063,0,.065);
 const cupMesh=new THREE.Mesh(new THREE.LatheGeometry(cupProfile.getPoints(32),96),porcelain);cup.add(cupMesh);cupMesh.castShadow=cupMesh.receiveShadow=true;
 const cupHandle=tube([[.269,.35,0],[.40,.365,0],[.46,.285,0],[.44,.17,0],[.37,.115,0],[.245,.13,0]],.029,porcelain,cup);
 const coffee=cyl(.24,.21,.01,[0,.075,0],mats.coffee,cup);const crema=cyl(.24,.24,.008,[0,.082,0],mats.crema,cup);
 const cupFoot=new THREE.Mesh(new THREE.TorusGeometry(.184,.012,10,64),porcelain);cupFoot.rotation.x=Math.PI/2;cupFoot.position.y=.012;cup.add(cupFoot);
 const cupMark=label('МЕРИДИАМ',.28,[0,.225,0],cup,'#777972');cupMark.geometry=new THREE.CylinderGeometry(.2716,.2675,.035,48,1,true,-.52,1.04);
 // Fine crema mottling, attached to the liquid surface and following the fill level.
 const cremaCanvas=document.createElement('canvas');cremaCanvas.width=cremaCanvas.height=256;const cremaCtx=cremaCanvas.getContext('2d');cremaCtx.fillStyle='#b77d3d';cremaCtx.fillRect(0,0,256,256);let cremaSeed=49;const rand=()=>{cremaSeed=(Math.imul(cremaSeed,1664525)+1013904223)>>>0;return cremaSeed/4294967296;};
 for(let i=0;i<1800;i++){const x=rand()*256,y=rand()*256;cremaCtx.fillStyle=i%4?'rgba(236,191,113,.23)':'rgba(82,43,17,.15)';cremaCtx.beginPath();cremaCtx.arc(x,y,.4+rand()*2.6,0,Math.PI*2);cremaCtx.fill();}
 const cremaMap=new THREE.CanvasTexture(cremaCanvas);cremaMap.colorSpace=THREE.SRGBColorSpace;mats.crema.map=cremaMap;mats.crema.color.set('#ffffff');mats.crema.roughness=.6;
 // Tools start on countertop, never attached to invisible hands.
 // Open glass pitcher with a formed pouring lip, attached handle and visible water meniscus.
 const pitcher=new THREE.Group();root.add(pitcher);
 // Continuous wall section: rounded foot, straight vessel, rolled rim and inner floor.
 const jugGeometry=createJugGeometry();const pitcherGeometry=assets.carafe||jugGeometry.body;
 const jugGlass=mats.glass.clone();jugGlass.depthWrite=true;jugGlass.side=THREE.FrontSide;jugGlass.transparent=false;jugGlass.opacity=1;jugGlass.roughness=.018;jugGlass.thickness=.035;jugGlass.transmission=1;jugGlass.ior=1.46;jugGlass.clearcoat=0;jugGlass.clearcoatRoughness=.025;jugGlass.specularIntensity=1;
 const jugLevel={value:.456},jugTilt={value:0},jugCamera={value:new THREE.Vector3()};
 // Water refraction is evaluated in the outer vessel so it cannot overwrite glass reflections.
 jugGlass.onBeforeCompile=shader=>applyJugOptics(shader,THREE.ShaderChunk,jugLevel,jugTilt,jugCamera,options.presentation);
 jugGlass.customProgramCacheKey=()=> options.presentation?'jug-volume-surface-34':'jug-volume-release';

 const pitcherBody=new THREE.Mesh(pitcherGeometry,jugGlass);pitcher.add(pitcherBody);pitcherBody.renderOrder=3;
 const jugHandleMaterial=mats.glass.clone();jugHandleMaterial.roughness=.012;jugHandleMaterial.thickness=.055;
 const jugHandle=new THREE.Mesh(jugGeometry.handle,jugHandleMaterial);pitcher.add(jugHandle);jugHandle.visible=!assets.carafe;jugHandle.castShadow=false;
 const jugWaterMaterial=new THREE.MeshPhysicalMaterial({color:'#f5faf8',roughness:.008,metalness:0,transmission:1,ior:1.333,thickness:.52,transparent:true,opacity:.78,depthWrite:false});
 jugWaterMaterial.onBeforeCompile=shader=>{shader.uniforms.jugLevel=jugLevel;shader.uniforms.jugTilt=jugTilt;shader.vertexShader='varying vec2 waterYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwaterYZ=position.yz+vec2(.36,0.);');shader.fragmentShader='varying vec2 waterYZ; uniform float jugLevel; uniform float jugTilt;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(waterYZ.x-waterYZ.y*jugTilt>jugLevel)discard;');};jugWaterMaterial.customProgramCacheKey=()=> 'level-water-v1';
 const pitcherWater=new THREE.Mesh(jugGeometry.water,jugWaterMaterial);pitcherWater.position.y=0;pitcherWater.visible=false;pitcherWater.renderOrder=2;pitcher.add(pitcherWater);
 const waterSurface=new THREE.Mesh(new THREE.CircleGeometry(.258,96),new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.025,metalness:0,transmission:1,ior:1.333,thickness:.12,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide}));waterSurface.rotation.x=-Math.PI/2;waterSurface.position.y=.201;pitcher.add(waterSurface);waterSurface.renderOrder=4;
 const meniscus=new THREE.Mesh(new THREE.TorusGeometry(.258,.0025,16,96),waterSurface.material.clone());meniscus.material.opacity=.3;meniscus.material.transparent=true;meniscus.material.transmission=.25;meniscus.material.metalness=.05;meniscus.material.roughness=.015;meniscus.visible=true;meniscus.material.opacity=1;meniscus.material.transmission=1;meniscus.material.thickness=.006;meniscus.material.metalness=0;meniscus.rotation.x=Math.PI/2;meniscus.position.y=.201;pitcher.add(meniscus);meniscus.renderOrder=5;
 // Clip the free surface where a tilted vessel meets its inner floor.
 for(const [material,sign] of [[waterSurface.material,-1],[meniscus.material,-1]]){
  material.onBeforeCompile=shader=>{shader.uniforms.jugLevel=jugLevel;shader.uniforms.jugTilt=jugTilt;
   shader.vertexShader='varying float liquidSurfaceY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nliquidSurfaceY=position.y;');
   shader.fragmentShader='varying float liquidSurfaceY; uniform float jugLevel; uniform float jugTilt;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    float vesselY=jugLevel+${sign.toFixed(1)}*liquidSurfaceY*jugTilt;if(vesselY<.046||vesselY>.86)discard;`);
  };material.customProgramCacheKey=()=> 'liquid-floor-clip-'+sign;
 }
 const handleWoodMap=woodTex.clone();handleWoodMap.repeat.set(.45,.65);handleWoodMap.offset.set(.24,.12);
 const handleWood=new THREE.MeshPhysicalMaterial({map:handleWoodMap,color:'#a39b8e',roughness:.44,clearcoat:.18,clearcoatRoughness:.3});
 const tamper=new THREE.Group();root.add(tamper);const tamperBase=cyl(.25,.25,.08,[0,.04,0],mats.steel.clone(),tamper);const grip=new THREE.Mesh(new THREE.LatheGeometry([[0,.08],[.085,.08],[.075,.16],[.10,.25],[.145,.32],[.15,.38],[.12,.43],[.06,.455],[0,.46]].map(p=>new THREE.Vector2(...p)),64),handleWood);grip.castShadow=true;tamper.add(grip);cyl(.105,.105,.025,[0,.09,0],mats.chrome,tamper);
 const spoon=new THREE.Group();root.add(spoon);const spoonBowl=cyl(.16,.12,.1,[0,0,0],mats.chrome,spoon);const spoonHandle=span([0,0,0],[.65,0,0],.025,mats.chrome,spoon);const spoonCoffee=cyl(.14,.1,.035,[0,.022,0],dryCoffee,spoon);
 const bowlProfile=[[0,0],[.17,0],[.23,.04],[.28,.16],[.275,.19],[.255,.18],[.21,.07],[0,.055]].map(p=>new THREE.Vector2(...p));const beansBowl=new THREE.Mesh(new THREE.LatheGeometry(bowlProfile,48),ceramic);beansBowl.position.set(-1.8,.025,-.2);beansBowl.castShadow=true;root.add(beansBowl);const bowlCoffee=cyl(.25,.23,.025,[-1.8,.176,-.2],dryCoffee);
 // Engineering arrangement: reservoir -> pump -> thermoblock -> distribution -> group.
 const tank=new THREE.Group();root.add(tank);tank.position.set(.51,2.26,-.6);const tankShell=box(.58,1.48,.49,[0,0,0],mats.glass,tank,.04);const tankWater=box(.51,1.2,.42,[0,-.1,0],mats.water,tank,.02);const tankLid=box(.62,.06,.53,[.51,3.135,-.6],mats.dark,root,.02);
 const pump=new THREE.Group();internals.add(pump);pump.position.set(.48,.72,-.3);const pumpBody=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.58,40,1,false,Math.PI/2,Math.PI),mats.copper);pump.add(pumpBody);pumpBody.rotation.z=Math.PI/2;span([-.4,0,0],[-.3,0,0],.07,mats.chrome,pump);span([.3,0,0],[.4,0,0],.07,mats.chrome,pump);const piston=cyl(.105,.105,.12,[.02,0,0],mats.steel,pump);piston.rotation.z=Math.PI/2;const pumpSpring=[];for(let i=0;i<9;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.208,.009,8,32),mats.copper);ring.rotation.y=Math.PI/2;ring.position.x=-.22+i*.055;pump.add(ring);pumpSpring.push(ring)}
 const chamberMat=mats.cold.clone();chamberMat.transparent=true;chamberMat.opacity=.16;chamberMat.depthWrite=false;
 const pumpChamber=cyl(.135,.135,.49,[0,0,0],chamberMat,pump);pumpChamber.rotation.z=Math.PI/2;
 const checkValves=[];for(const x of [-.26,.26]){const seat=new THREE.Mesh(new THREE.TorusGeometry(.082,.014,10,32),mats.chrome);seat.rotation.y=Math.PI/2;seat.position.x=x;pump.add(seat);const disc=cyl(.071,.071,.02,[x,0,0],mats.dark,pump);disc.rotation.z=Math.PI/2;checkValves.push(disc);}
 const heater=new THREE.Group();internals.add(heater);heater.position.set(.5,1.53,.08);const heaterBody=box(.56,.6,.16,[0,0,-.08],mats.steel,heater,.035);box(.04,.6,.3,[-.27,0,.03],mats.steel,heater,.012);box(.04,.6,.3,[.27,0,.03],mats.steel,heater,.012);for(let i=0;i<6;i++)box(.56,.018,.015,[0,-.24+i*.09,.015],mats.chrome,heater,.005);const heatChannel=tube([[-.23,-.3,.22],[.2,-.22,.22],[-.2,-.1,.22],[.2,.02,.22],[-.2,.14,.22],[.23,.3,.22]],.028,mats.hot,heater);const heatWire=tube([[-.27,-.2,.16],[-.27,.22,.16],[.26,.22,.16],[.26,-.2,.16]],.018,mats.copper,heater);
 const valve=new THREE.Group();internals.add(valve);valve.position.set(.5,2.15,.15);const valveCase=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.25,32,1,false,Math.PI/2,Math.PI),mats.copper);valve.add(valveCase);const valveRod=cyl(.045,.045,.3,[0,.13,.035],mats.chrome,valve);const valveSeal=cyl(.11,.11,.025,[0,-.05,.035],mats.black,valve);const valveSeat=new THREE.Mesh(new THREE.TorusGeometry(.11,.015,12,32),mats.copper);valveSeat.rotation.x=Math.PI/2;valveSeat.position.set(0,-.075,.035);valve.add(valveSeat);box(.22,.2,.2,[0,.27,0],mats.black,valve,.02);
 tube([[0,-.125,.02],[0,-.05,.02],[.14,-.05,.02]],.025,mats.hot,valve);
 // Mounting structure stays behind the teaching cutaways; fittings follow actual tube ends.
 const brass=new THREE.MeshStandardMaterial({color:'#b69658',metalness:.82,roughness:.31});
 const rubber=new THREE.MeshStandardMaterial({color:'#171d21',roughness:.82});
 function hexFitting(position,direction,parent=internals){
  const fitting=new THREE.Group();fitting.position.set(...position);fitting.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...direction).normalize());parent.add(fitting);
  const nut=new THREE.Mesh(new THREE.CylinderGeometry(.066,.066,.075,6),brass);fitting.add(nut);
  cyl(.043,.043,.12,[0,0,0],mats.chrome,fitting);
  for(const y of [-.048,.048]){const seal=new THREE.Mesh(new THREE.TorusGeometry(.044,.006,8,20),rubber);seal.rotation.x=Math.PI/2;seal.position.y=y;fitting.add(seal);}
  return fitting;
 }
 // Pump cradle with vibration isolators, leaving piston and check valves visible.
 for(const x of [-.24,.24]){
  box(.085,.09,.28,[x,-.235,-.025],rubber,pump,.025);
  box(.12,.035,.34,[x,-.295,-.025],mats.steel,pump,.012);
  screw(pump,x,-.28,.15);
 }
 const pumpBack=new THREE.Mesh(new THREE.CylinderGeometry(.225,.225,.11,40,1,false,Math.PI/2,Math.PI),mats.dark);pumpBack.rotation.z=Math.PI/2;pumpBack.position.x=.16;pump.add(pumpBack);
 hexFitting([-.36,0,0],[1,0,0],pump);hexFitting([.36,0,0],[1,0,0],pump);
 // Heater mounting ears and sensor pocket are outside the visible water channel.
 for(const x of [-.32,.32]){box(.12,.48,.08,[x,0,-.1],mats.steel,heater,.018);for(const y of [-.17,.17])screw(heater,x,y,-.052);}
 box(.11,.13,.07,[.12,.19,-.16],mats.black,heater,.014);
 tube([[.12,.24,-.17],[.16,.32,-.18],[.26,.37,-.23],[.32,.48,-.27]],.009,rubber,heater);
 hexFitting([-.23,-.3,.12],[0,1,0],heater);hexFitting([.23,.3,.12],[0,1,0],heater);
 // Solenoid housing, connector and mounting strap; the moving stem remains exposed.
 box(.29,.045,.24,[0,.39,0],mats.steel,valve,.012);
 box(.105,.11,.09,[.17,.28,-.015],rubber,valve,.012);
 for(const x of [-.1,.1])screw(valve,x,.39,.125);
 tube([[.2,.29,-.03],[.27,.3,-.12],[.3,.16,-.25],[.29,-.1,-.3]],.012,rubber,valve);
 // Structural rails and wall brackets make the internal assembly read as a mounted system.
 for(const x of [-.58,.78]){box(.055,2.34,.065,[x,1.58,-.78],mats.steel,internals,.01);for(const y of [.47,1.45,2.68])screw(internals,x,y,-.74);}
 box(.68,.07,.28,[.45,.4,-.35],mats.dark,internals,.016);
 box(.75,.055,.45,[.43,1.15,-.25],mats.steel,internals,.012);
 // Tank edge ribs and graduation marks are conceptual, deliberately without capacity claims.
 for(const x of [-.255,.255])box(.012,1.3,.014,[x,0,.249],mats.glass,tank,.004);
 for(let i=0;i<5;i++)box(i%2?.07:.11,.008,.004,[.17,-.48+i*.22,.25],mats.chrome,tank,.002);
 // Each teaching node owns its materials: highlighting never leaks onto the kitchen.
 const nodeGlow=Object.entries({tank,pump,heater,valve,group:groupCut}).map(([name,node])=>{
  const materials=[],shared=new Map();node.traverse(mesh=>{if(!mesh.isMesh)return;const original=mesh.material;if(!shared.has(original)){const clone=original.clone();shared.set(original,clone);if(clone.emissive)materials.push({material:clone,color:clone.emissive.clone(),intensity:clone.emissiveIntensity});}mesh.material=shared.get(original);});
  return {name,materials,amount:0,color:new THREE.Color(name==='heater'?'#d98a37':name==='group'?'#cda368':'#65b5cb')};
 });
 const routes={intake:tube([[.51,1.55,-.6],[.63,.9,-.55],[.85,.72,-.3],[.75,.72,-.3]],.025,mats.cold,internals),pump:tube([[.2,.72,-.3],[.11,.87,.15],[.27,1.23,.2]],.025,mats.cold,internals),hot:tube([[.73,1.83,.2],[.75,2,.3],[.5,2.15,.3]],.025,mats.hot,internals),group:tube([[.5,2.15,.3],[.22,2.2,.42],[0,2.15,.61]],.025,mats.hot,internals),water:tube([[.5,2.15,.3],[.72,2.28,.5],[.72,2.26,.7]],.021,mats.hot,internals),steam:tube([[.5,2.15,.3],[.8,2.28,.35],[.83,2.21,.65]],.021,mats.hot,internals)};
 for(const pipe of Object.values(routes)){const curve=pipe.userData.curve;for(const t of [0,1])hexFitting(curve.getPoint(t).toArray(),curve.getTangent(t).toArray());}
 for(const pipe of Object.values(routes)){pipe.material=pipe.material.clone();pipe.material.transparent=true;pipe.material.depthWrite=false;}
 const tracePoints=[
 [[.51,2.65,-.6],[.51,1.55,-.6],[.63,.9,-.55],[.85,.72,-.3]],
 [[.85,.72,-.3],[.48,.72,-.3],[.2,.72,-.3],[.11,.87,.15],[.27,1.23,.2]],
 [[.27,1.23,.2],[.7,1.31,.2],[.3,1.43,.2],[.7,1.55,.2],[.3,1.67,.2],[.73,1.83,.2]],
 [[.73,1.83,.2],[.75,2,.3],[.5,2.15,.3]],
 [[.5,2.15,.3],[.22,2.2,.42],[0,2.15,.61],[0,1.82,.61],[0,1.66,.64],[-.13,1.55,.64]],
 [[-.13,1.55,.64],[-.13,1.1,.64],[-.13,.72,.64]]
 ];
 const traceCurves=tracePoints.map(points=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))));
 const traceBeacon=new THREE.Mesh(new THREE.SphereGeometry(.045,20,12),new THREE.MeshBasicMaterial({color:'#c9f2fc'}));internals.add(traceBeacon);
 const traceTrail=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),new THREE.MeshBasicMaterial({color:'#9bdbe9',transparent:true,opacity:1-i/12}));internals.add(m);traceTrail.push(m);}
 const routeNames=['intake','pump','hot','hot','group',null];
 const markers=[];for(const [name,pipe] of Object.entries(routes)){for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.045,8),new THREE.MeshBasicMaterial({color:name==='intake'||name==='pump'?'#b4dfea':'#efc590',transparent:true,opacity:1,depthWrite:false}));internals.add(m);markers.push({m,pipe,i,name})}}
 const liquidStreams=[];for(const x of [-.13,.13]){const stream=cyl(.012,.015,1,[x,1,.64],mats.coffee);stream.visible=false;liquidStreams.push(stream)}const drops=[-.13,.13].map(x=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.013,12,8),mats.coffee);m.scale.y=1.5;root.add(m);return m;});const waterStream=cyl(.009,.009,1,[.38,1,.9],mats.water);waterStream.visible=false;
 const pouringWater=cyl(.017,.017,1,[0,1,0],mats.water);pouringWater.visible=false;const groundsFall=cyl(.04,.04,.4,[0,1,0],mats.coffee);groundsFall.visible=false;const grains=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),dryCoffee,GRAIN_COUNT);grains.instanceMatrix.setUsage(THREE.DynamicDrawUsage);grains.frustumCulled=false;root.add(grains);const grainDummy=new THREE.Object3D();
 const steamTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();const steamSprites=[];for(let i=0;i<12;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTexture,color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));root.add(m);steamSprites.push(m)}
 const anchors={tank:new THREE.Vector3(.51,3.08,-.6),pump:new THREE.Vector3(.5,.72,-.05),heater:new THREE.Vector3(.5,1.55,.32),valve:new THREE.Vector3(.5,2.25,.3),group:new THREE.Vector3(0,1.9,.83),cup:new THREE.Vector3(0,.9,.7),start:new THREE.Vector3(.55,2.53,.95)};
 const homes=Object.fromEntries(Object.entries(HOMES).map(([name,p])=>[name,new THREE.Vector3(...p)]));
 const jugFillFor=p=>1-.7*THREE.MathUtils.clamp((p-.3)/.35,0,1);
 const fitted=new THREE.Vector3(...FITTED),cupHome=new THREE.Vector3(...CUP_SEAT);
 let lensAllowed=true;let quality='high',currentCamera='hero',pendingOrbit=false,heroCached=false;
 let idleCached=false,idleKey='',frozenKey=null,lastSurfaceTime=null,lastSurfaceFlow=null;
 let shadowClock=0,lastShadowIndex=-1,lastShadowCut=-1;
 let camTarget=new THREE.Vector3(),camPos=new THREE.Vector3(),cutAmount=0,free=false,lastFrame=0,frames=0,fps=0;
 const look=new THREE.Vector3(),focusPoint=new THREE.Vector3(),cameraFrom=new THREE.Vector3(),lookFrom=new THREE.Vector3();
 let cameraElapsed=2,cameraDuration=1.6;
 function setCamera(key='hero',explore=false){
  cameraFrom.copy(camera.position);lookFrom.copy(look);cameraElapsed=0;cameraDuration=key==='hero'?2:1.6;
  heroCached=false;idleCached=false;currentCamera=key||'hero';free=false;pendingOrbit=explore;controls.enabled=false;
  const frame=cameraFrame(currentCamera,mobile());
  const center=root.localToWorld(new THREE.Vector3(...frame.target));
  focusPoint.copy(center);camTarget.copy(center);camPos.copy(center).add(new THREE.Vector3(...frame.offset));
  camera.fov=frame.fov;camera.clearViewOffset();
  applyViewport();
  camera.updateProjectionMatrix();
 }
 scene.traverse(mesh=>{if(mesh.isMesh&&(mesh.material?.transmission>0||mesh.material?.transparent&&mesh.material.opacity<.5))mesh.castShadow=false;});
 // Capture the actual kitchen once for nearby metal and glass reflections.
 // The machine is excluded to avoid self-reflection feedback; animation keeps this probe static.
 const reflectionFilter=new THREE.PMREMGenerator(renderer);
 let kitchenReflection;
 if(assets.kitchenHDR){kitchenReflection=reflectionFilter.fromEquirectangular(assets.kitchenHDR);assets.kitchenHDR.dispose();}
 else{
  const reflectionTarget=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType});
  const reflectionCamera=new THREE.CubeCamera(.1,40,reflectionTarget);reflectionCamera.position.set(0,1.6,0);
  const backgroundBeforeProbe=scene.background;scene.background=env;scene.backgroundRotation.copy(scene.environmentRotation);root.visible=false;
  reflectionCamera.update(renderer,scene);root.visible=true;scene.background=backgroundBeforeProbe;
  kitchenReflection=reflectionFilter.fromCubemap(reflectionTarget.texture);reflectionTarget.dispose();
 }
 const reflectedMaterials=new Set();root.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.isMeshStandardMaterial&&!reflectedMaterials.has(m)){m.envMap=m.metalness>.5?env:kitchenReflection.texture;m.envMapIntensity=m.metalness>.5?.5:1.05;m.envMapRotation.set(0,m.metalness>.5?.4:0,0);m.needsUpdate=true;reflectedMaterials.add(m);}}}});

 const photoMetal=options.presentation?metalEnv:assets.kitchenHDR?kitchenReflection.texture:metalEnv;
 for(const material of reflectedMaterials){if(material.metalness>.5){material.envMap=photoMetal;material.envMapIntensity=material.roughness<.25?.85:.72;material.envMapRotation.set(0,options.presentation?.4:assets.kitchenHDR?0:.4,0);}}
 grilleMetal.envMap=photoMetal;grilleMetal.envMapIntensity=.65;grilleMetal.envMapRotation.set(0,options.presentation?.4:assets.kitchenHDR?0:.4,0);
 rearPlate.material.envMap=photoMetal;rearPlate.material.envMapIntensity=.55;rearPlate.material.envMapRotation.set(0,options.presentation?.4:assets.kitchenHDR?0:.4,0);
 // Narrow photographic reflection cards keep glass clear at grazing views.
 const glassStudio=new THREE.Scene();glassStudio.background=new THREE.Color('#172027');
 const glassCard=(w,h,pos,power)=>{const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:diffusionMap,color:new THREE.Color().setRGB(power,power*.98,power*.93),side:THREE.DoubleSide}));card.position.set(...pos);card.lookAt(0,0,0);glassStudio.add(card);};
 glassCard(2.3,5,[-3,1,2],3);glassCard(.6,4,[3,1,2],2.3);glassCard(3,2,[0,4,-2],1.3);
 const movingGlassReflection=assets.carafeHDR?reflectionFilter.fromEquirectangular(assets.carafeHDR):reflectionFilter.fromScene(glassStudio,.025);assets.carafeHDR?.dispose();
 glassStudio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});diffusionMap.dispose();
 for(const material of [jugGlass,jugHandleMaterial,jugWaterMaterial,waterSurface.material,meniscus.material]){material.envMap=movingGlassReflection.texture;material.envMapIntensity=1.1;material.envMapRotation.set(0,assets.carafeHDR?0:.4,0);material.needsUpdate=true;}
 
 jugGlass.envMapIntensity=1.55;meniscus.material.envMapIntensity=2.4;waterSurface.material.envMapIntensity=.35;waterSurface.material.thickness=.35;waterSurface.material.opacity=1;
 reflectionFilter.dispose();

 // Shared photographed wood maps use identical UV transforms on each panel.
 const woodFinishes=new Set();scene.traverse(o=>{if(!o.isMesh)return;for(const material of Array.isArray(o.material)?o.material:[o.material]){if(material.map?.image!==woodTex.image||woodFinishes.has(material))continue;woodFinishes.add(material);for(const [kind,slot] of [['normal','normalMap'],['roughness','roughnessMap']]){if(!assets.woodAssets?.[kind])continue;const map=assets.woodAssets[kind].clone();map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.copy(material.map.repeat);map.offset.copy(material.map.offset);map.center.copy(material.map.center);map.rotation=material.map.rotation;map.anisotropy=8;map.needsUpdate=true;material[slot]=map;}if(material.normalMap){material.bumpMap=null;material.normalScale=new THREE.Vector2(.12,.12);}material.roughness=material===handleWood?.44:.9;if(material!==handleWood)material.roughnessMap=null;if(material===handleWood&&material.normalMap)material.normalScale.set(.12,.12);}});
 const contactMaterials=applyBakedLighting(scene,assets.contactLighting);for(const material of contactMaterials)if(material.userData.bakedLight)material.userData.bakedLight.value=.4;
 // Append details after the indexed kitchen bake has been assigned.
 // Open reservoir with a measurable wall thickness and a closed floor.
 const roundedSection=(w,d,r,Type=THREE.Shape)=>{const p=new Type(),x=w/2,z=d/2;p.moveTo(-x+r,-z);p.lineTo(x-r,-z);p.quadraticCurveTo(x,-z,x,-z+r);p.lineTo(x,z-r);p.quadraticCurveTo(x,z,x-r,z);p.lineTo(-x+r,z);p.quadraticCurveTo(-x,z,-x,z-r);p.lineTo(-x,-z+r);p.quadraticCurveTo(-x,-z,-x+r,-z);return p;};
 const reservoirSection=roundedSection(.58,.49,.04);reservoirSection.holes.push(roundedSection(.544,.454,.026,THREE.Path));const reservoirWall=new THREE.ExtrudeGeometry(reservoirSection,{depth:1.585,bevelEnabled:false,curveSegments:12});reservoirWall.rotateX(-Math.PI/2);reservoirWall.translate(0,-.74,0);const reservoirFloor=new RoundedBoxGeometry(.58,.025,.49,3,.01);reservoirFloor.translate(0,-.7275,0);tankShell.geometry=combine([reservoirWall,reservoirFloor]);
 pumpSpring.forEach(r=>r.visible=false);
 const windingPoints=Array.from({length:289},(_,i)=>{const t=i/288,a=t*Math.PI*18;return[-.22+t*.44,Math.cos(a)*.208,Math.sin(a)*.208];});
 const pumpWinding=tube(windingPoints,.009,pumpBody.material,pump);pumpWinding.name='Непрерывная обмотка помпы';pumpWinding.geometry=new THREE.TubeGeometry(pumpWinding.userData.curve,288,.009,8,false);
 const springPoints=Array.from({length:193},(_,i)=>{const t=i/192,a=t*Math.PI*12;return[t,Math.cos(a)*.077,Math.sin(a)*.077];});
 const returnSpring=tube(springPoints,.006,mats.chrome,pump);returnSpring.name='Возвратная пружина';returnSpring.geometry=new THREE.TubeGeometry(returnSpring.userData.curve,192,.006,8,false);
 const heatingPath=new THREE.CurvePath(),vec=(x,y)=>new THREE.Vector3(x,y,.12);
 heatingPath.add(new THREE.QuadraticBezierCurve3(vec(-.23,-.3),vec(-.23,-.22),vec(-.175,-.22)));
 for(let row=0;row<5;row++){const y=-.22+row*.11,dir=row%2?-1:1;heatingPath.add(new THREE.LineCurve3(vec(-dir*.175,y),vec(dir*.175,y)));if(row<4)heatingPath.add(new THREE.CubicBezierCurve3(vec(dir*.175,y),vec(dir*(.175+.073333),y),vec(dir*(.175+.073333),y+.11),vec(dir*.175,y+.11)));}
 heatingPath.add(new THREE.QuadraticBezierCurve3(vec(.175,.22),vec(.23,.22),vec(.23,.3)));
 heatChannel.geometry=new THREE.TubeGeometry(heatingPath,180,.024,16,false);heatChannel.userData.curve=heatingPath;heatWire.position.z=-.08;
 traceCurves[2]=new THREE.CatmullRomCurve3(heatingPath.getPoints(180).map(p=>p.add(heater.position)));
 for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.045,8),new THREE.MeshBasicMaterial({color:'#efc590',transparent:true,opacity:1,depthWrite:false}));heater.add(m);markers.push({m,pipe:heatChannel,i,name:'heater'});}

 // Recessed ventilation backing and rubber feet; preserve the baked mesh indices.
 for(const wall of [shell[0],shell[1]]){const side=wall===shell[1]?1:-1;box(.006,.5,.32,[-side*.065,.6,-.45],mats.black,wall,.003);}
 for(const foot of machineFeet){foot.geometry=lathe([[0,-.06],[.125,-.06],[.144,-.054],[.15,-.04],[.15,.036],[.14,.05],[.13,.06],[0,.06]],64);foot.material=mats.black.clone();foot.material.roughness=.76;}
 const lidPull=box(.24,.035,.065,[0,.035,.13],mats.dark,tankLid,.012);lidPull.name='Ручка крышки резервуара';
 // Fired ceramic, machined tamper and hollow measuring spoon.
 cupHandle.geometry=variableHandle([[.265,.35,0],[.40,.365,0],[.46,.285,0],[.44,.17,0],[.37,.115,0],[.24,.13,0]],.029);
 cupFoot.material=porcelain.clone();cupFoot.material.roughness=.72;cupFoot.material.clearcoat=0;
 tamperBase.geometry=lathe([[0,-.04],[.239,-.04],[.249,-.035],[.25,-.029],[.25,.029],[.245,.038],[.235,.04],[0,.04]]);tamperBase.material.roughness=.32;tamperBase.material.roughnessMap=null;tamperBase.material.bumpMap=null;tamperBase.material.anisotropy=0;
 const tamperTop=new THREE.CircleGeometry(.235,96);tamperTop.rotateX(-Math.PI/2);tamperTop.translate(0,.04,0);const tamperBottom=new THREE.CircleGeometry(.239,96);tamperBottom.rotateX(Math.PI/2);tamperBottom.translate(0,-.04,0);tamperBase.geometry=combine([lathe([[.239,-.04],[.249,-.035],[.25,-.029],[.25,.029],[.245,.038],[.235,.04]]),tamperTop,tamperBottom]);
 handleWood.roughnessMap=null;handleWood.roughness=.48;handleWood.clearcoat=.1;
 const gripProfile=new THREE.Path();gripProfile.moveTo(0,.08);gripProfile.lineTo(.085,.08);gripProfile.bezierCurveTo(.078,.16,.07,.205,.115,.275);gripProfile.bezierCurveTo(.19,.365,.14,.455,.065,.46);gripProfile.quadraticCurveTo(.03,.464,0,.464);grip.geometry=new THREE.LatheGeometry(gripProfile.getPoints(48),96);
 const scoopProfile=new THREE.Path();scoopProfile.moveTo(0,-.05);scoopProfile.bezierCurveTo(.09,-.05,.14,-.04,.16,.043);scoopProfile.quadraticCurveTo(.161,.052,.151,.05);scoopProfile.bezierCurveTo(.138,-.025,.09,-.033,0,-.033);spoonBowl.geometry=new THREE.LatheGeometry(scoopProfile.getPoints(32),80);
 spoonHandle.geometry=new RoundedBoxGeometry(.065,.51,.018,4,.008);spoonHandle.position.set(.395,.022,0);
 const groundCanvas=document.createElement('canvas');groundCanvas.width=groundCanvas.height=512;const gc=groundCanvas.getContext('2d'),groundPixels=gc.createImageData(512,512);let groundSeed=73;for(let i=0;i<groundPixels.data.length;i+=4){groundSeed=(Math.imul(groundSeed,1664525)+1013904223)>>>0;const v=(groundSeed>>>24)/255;groundPixels.data[i]=48+v*40;groundPixels.data[i+1]=25+v*24;groundPixels.data[i+2]=13+v*15;groundPixels.data[i+3]=255;}gc.putImageData(groundPixels,0,0);const groundMap=new THREE.CanvasTexture(groundCanvas);groundMap.colorSpace=THREE.SRGBColorSpace;groundMap.anisotropy=8;dryCoffee.map=groundMap;dryCoffee.color.set('#ffffff');dryCoffee.roughnessMap=null;dryCoffee.bumpMap=groundMap;dryCoffee.bumpScale=.0012;
 bowlCoffee.geometry=groundsGeometry(.25,.025);spoonCoffee.geometry=groundsGeometry(.14,.035);grounds.geometry.dispose();grounds.geometry=puckGeometry();const groundsBase=grounds.geometry.attributes.position.array.slice();
 // Machined parts are detailed after indexed light-map geometry has been assigned.
 groupCollar.geometry=lathe([[.304,-.04],[.36,-.04],[.37,-.03],[.37,.03],[.36,.04],[.304,.04],[.304,-.04]]);
 const groupSeal=new THREE.Mesh(new THREE.TorusGeometry(.296,.008,12,96),rubber);groupSeal.rotation.x=Math.PI/2;groupSeal.position.set(0,1.873,.61);root.add(groupSeal);
 const basketHoles=[];for(let x=-.12;x<=.12;x+=.019)for(let z=-.12;z<=.12;z+=.019)if(Math.hypot(x,z)<.127)basketHoles.push([x,z,.0036]);
 const filterFloor=new THREE.Mesh(perforatedDisc(.142,basketHoles,.004),mats.steel);filterFloor.name='Перфорированное дно корзины';filterFloor.position.y=-.077;portafilter.add(filterFloor);
 spoutBody.geometry=combine([-.13,.13].map(x=>hollowTube([[0,-.12,0],[x*.65,-.16,.02],[x,-.19,.03],[x,-.22,.03]],.035,.025)));
 handleCollar.geometry=lathe([[0,-.0175],[.083,-.0175],[.09,-.012],[.09,.012],[.083,.0175],[0,.0175]],64);
 steamGrip.geometry=lathe([[0,-.145],[.052,-.145],[.064,-.123],[.065,-.09],[.065,.09],[.064,.123],[.052,.145],[0,.145]],64);
 const steamCurve=steamTube.userData.curve;let gripT=.5,gripDelta=Infinity;for(let i=0;i<=100;i++){const t=i/100,p=steamCurve.getPoint(t),d=Math.abs(p.y-1.62);if(d<gripDelta){gripDelta=d;gripT=t;}}
 steamGrip.position.copy(steamCurve.getPoint(gripT));steamGrip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),steamCurve.getTangent(gripT));
 steamTip.geometry=lathe([[.028,-.07],[.038,-.07],[.043,-.055],[.051,.055],[.052,.065],[.045,.07],[.032,.07],[.028,-.07]],64);
 const steamPorts=[0,1,2].map(i=>[Math.cos(i*Math.PI*2/3)*.017,Math.sin(i*Math.PI*2/3)*.017,.006]);const steamEnd=new THREE.Mesh(perforatedDisc(.029,steamPorts,.004),mats.chrome);steamEnd.position.y=-.066;steamTip.add(steamEnd);

 cyl(.043,.043,.032,[.72,2.235,.7],mats.chrome,root);
 const nozzleEnd=new THREE.Vector3(.69,1.815,.945),nozzleAxis=nozzleEnd.clone().sub(waterOutlet).normalize();
 const nozzle=span(waterOutlet.toArray(),nozzleEnd.toArray(),.034,mats.chrome,root);const nozzleLength=waterOutlet.distanceTo(nozzleEnd);nozzle.geometry=lathe([[.022,-nozzleLength/2],[.034,-nozzleLength/2],[.034,nozzleLength/2],[.022,nozzleLength/2],[.022,-nozzleLength/2]],48);
 const nozzleHole=new THREE.Mesh(new THREE.CircleGeometry(.022,32),mats.black);nozzleHole.position.copy(nozzleEnd);nozzleHole.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),nozzleAxis);root.add(nozzleHole);nozzleHole.visible=false;waterOutlet.copy(nozzleEnd);
 // Window reveal and off-camera walls complete the room seen in reflections.
 const plaster=new THREE.MeshStandardMaterial({color:'#706b62',roughness:.92});
 box(.16,8,6,[-5.95,2,4.72],plaster,scene,.012);
 box(.16,2.2,4.02,[-5.95,7.1,-.3],plaster,scene,.012);
 box(.16,3,4.02,[-5.95,-1.5,-.3],plaster,scene,.012);
 box(.14,6.1,.12,[-5.7,3,1.72],mats.dark,scene,.012);
 box(.14,.12,3.7,[-5.7,6,-.1],mats.dark,scene,.012);
 box(.14,.10,3.7,[-5.7,.02,-.1],mats.dark,scene,.012);
 box(18,9,.15,[2,1.5,12],plaster,scene,.01);
 box(.15,9,14,[10,1.5,5],plaster,scene,.01);
 const polishedPanel=new Reflector(new THREE.PlaneGeometry(1.66,1.37),{textureWidth:512,textureHeight:512,color:'#bac0c4',clipBias:.003,multisample:4});
 polishedPanel.position.set(0,0,.047);rearPlate.add(polishedPanel);
 polishedPanel.material.transparent=true;polishedPanel.material.depthWrite=false;
 polishedPanel.material.fragmentShader=polishedPanel.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec2 uv=vUv.xy/vUv.w;vec4 base=texture2D(tDiffuse,uv)*.4;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){if(x!=0||y!=0)base+=texture2D(tDiffuse,uv+vec2(float(x)*.018,float(y)*.006))*.075;}`)
 .replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4( blendOverlay( base.rgb, color ), .22 )');

 if(assets.plant){
  placeholderFoliage.forEach(o=>o.visible=false);
  const plant=assets.plant,bounds=new THREE.Box3().setFromObject(plant),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  const scale=1.55/size.y;plant.scale.set(scale*1.12,scale,scale*1.12);plant.position.set(-3.4-center.x*scale,.66-bounds.min.y*scale,-1.2-center.z*scale);
  plant.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.material.name.includes('leaves')){o.material.transparent=false;o.material.alphaTest=.45;o.material.depthWrite=true;o.material.emissive.set('#78963e');o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=.18;o.material.color.setRGB(1,1.4,.9);o.material.roughness=.62;o.material.normalScale.set(.22,.22);o.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.8));");};o.material.customProgramCacheKey=()=>"living-leaf-release";o.material.side=THREE.DoubleSide;}}});scene.add(plant);
 }

 // Flow meshes and small impact rings share the same action clock.
 const flowBase=[];for(const stream of liquidStreams){stream.geometry.dispose();stream.geometry=new THREE.CylinderGeometry(.010,.013,1,12,16,true);flowBase.push(stream.geometry.attributes.position.array.slice());}
 const impactRings=Array.from({length:6},(_,i)=>{const mat=new THREE.MeshBasicMaterial({color:'#d49d5e',transparent:true,opacity:0,depthWrite:false});const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.025,6,32),mat);ring.rotation.x=-Math.PI/2;cup.add(ring);return ring;});
 const glassFoot=new THREE.Mesh(new THREE.TorusGeometry(.252,.017,16,96),jugHandleMaterial.clone());glassFoot.rotation.x=Math.PI/2;glassFoot.position.y=.026;pitcher.add(glassFoot);glassFoot.visible=false;
 // A restrained focused-light footprint under the thick glass foot.
 const causticMaterial=new THREE.MeshBasicMaterial({color:'#e9e3c8',transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending});
 const glassCaustic=new THREE.Mesh(new THREE.TorusGeometry(.248,.006,8,96),causticMaterial);glassCaustic.rotation.x=-Math.PI/2;glassCaustic.position.set(1.75,.012,.4);glassCaustic.scale.set(1.1,.85,1);toolContacts.add(glassCaustic);
 const daylightOccluder=addDaylightOccluder(scene);

 // Final photographic finishes, independent of shared base-material defaults.
 if(options.presentation){
  fascia.material.color.setRGB(.46,.47,.49);fascia.material.roughness=.31;fascia.material.envMapIntensity=.78;
  rearPlate.material.roughness=.4;rearPlate.material.envMapIntensity=.7;
  grilleMetal.roughness=.29;grilleMetal.envMapIntensity=.8;
  for(const wall of shell.slice(0,2)){wall.material.roughness=.46;wall.material.clearcoat=.12;wall.material.clearcoatRoughness=.38;}
  group.material.roughness=.14;basket.material.roughness=.15;
  porcelain.color.set('#e1dfd9');porcelain.roughness=.24;porcelain.clearcoat=.65;porcelain.clearcoatRoughness=.14;
  handleMaterial.roughness=.58;handleMaterial.clearcoat=.04;
  jugGlass.envMapIntensity=1.85;jugGlass.roughness=.025;
  waterSurface.material.envMapIntensity=.65;meniscus.material.envMapIntensity=1.7;
 }
 // Product-shot finishes. Solid dielectric surfaces keep their physical transmission.
 if(options.presentation){
  fascia.material.roughness=.42;fascia.material.envMapIntensity=.95;fascia.material.bumpScale=.00045;
  fascia.material.anisotropy=.65;fascia.material.anisotropyRotation=0;
  rearPlate.material.color.setRGB(.37,.39,.40);rearPlate.material.roughness=.52;rearPlate.material.envMapIntensity=.8;
  grilleMetal.color.set('#a4a7a8');grilleMetal.roughness=.39;grilleMetal.envMapIntensity=.75;
  group.material.roughness=.24;basket.material.roughness=.22;
  for(const wall of shell.slice(0,2)){wall.material.color.set('#282a2b');wall.material.roughness=.62;wall.material.clearcoat=0;}
  porcelain.color.set('#ede9e0');porcelain.roughness=.21;porcelain.clearcoat=.32;porcelain.clearcoatRoughness=.2;
  mats.stone.normalScale.set(.24,.24);mats.stone.roughness=.6;mats.stone.clearcoat=.035;
  for(const m of [jugGlass,jugHandleMaterial,jugWaterMaterial,waterSurface.material,meniscus.material]){
   m.opacity=1;m.transparent=false;m.transmission=1;m.envMap=metalEnv;m.envMapRotation.set(0,.4,0);m.envMapIntensity=1.25;
  }
  jugGlass.roughness=.012;jugGlass.thickness=.045;jugGlass.ior=1.52;jugGlass.side=THREE.FrontSide;jugGlass.depthWrite=true;waterSurface.visible=false;meniscus.material.depthWrite=false;jugGlass.envMapIntensity=2.4;jugHandleMaterial.thickness=.065;
  waterSurface.material.side=THREE.FrontSide;waterSurface.material.roughness=.045;waterSurface.material.thickness=.2;
  meniscus.material.roughness=.09;meniscus.material.transmission=0;meniscus.material.metalness=.5;meniscus.material.color.set('#99a09c');meniscus.material.envMapIntensity=.7;
  // The backplate is brushed steel, not a second planar mirror rendering the whole room.
  polishedPanel.visible=false;
 }
 const shotDrops=[...drops];
 if(options.presentation)for(let slot=1;slot<3;slot++)for(let side=0;side<2;side++){
  const drop=drops[side].clone();root.add(drop);shotDrops.push(drop);
 }
 // A true displaced surface replaces the flat foam disc in presentation mode.
 let espressoSurface=null,espressoSurfaceBase=null;
 if(options.presentation){
  const geo=new THREE.PlaneGeometry(.48,.48,40,40);geo.rotateX(-Math.PI/2);
  const material=mats.crema.clone();material.roughness=.32;material.metalness=0;
  material.onBeforeCompile=shader=>{
   shader.uniforms.espressoClock={value:0};shader.uniforms.espressoAgitation={value:0};
   material.userData.shader=shader;
   shader.vertexShader='varying vec2 espressoXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nespressoXZ=position.xz;');
   shader.fragmentShader=`varying vec2 espressoXZ;uniform float espressoClock;uniform float espressoAgitation;
    float cremaHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float cremaNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cremaHash(i),cremaHash(i+vec2(1.,0.)),f.x),mix(cremaHash(i+vec2(0.,1.)),cremaHash(i+vec2(1.)),f.x),f.y);}
   `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float radius=length(espressoXZ);if(radius>.236)discard;
    float r0=length(espressoXZ-vec2(-.13,-.02)),r1=length(espressoXZ-vec2(.13,-.02));
    vec2 drift=vec2(sin(espressoXZ.y*28.+espressoClock*.55),cos(espressoXZ.x*25.-espressoClock*.4))*.008*espressoAgitation;
    float marbling=cremaNoise((espressoXZ+drift)*18.+cremaNoise(espressoXZ*36.)*1.5)*.9+cremaNoise(espressoXZ*420.)*.1;
    vec3 foam=mix(vec3(.26,.105,.028),vec3(.37,.18,.055),marbling);
    float impact=(exp(-r0*r0*7000.)+exp(-r1*r1*7000.))*espressoAgitation;
    diffuseColor.rgb=mix(foam,vec3(.13,.045,.012),clamp(impact*.55,0.,1.));
   `);
  };material.customProgramCacheKey=()=> 'espresso-foam-34';
  espressoSurface=new THREE.Mesh(geo,material);espressoSurface.castShadow=false;espressoSurface.receiveShadow=true;cup.add(espressoSurface);
  espressoSurfaceBase=geo.attributes.position.array.slice();
 }
 if(options.presentation){
  cupMesh.material=porcelain.clone();
  cupMesh.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying float cupCavity;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float radial=dot(normal.xz,normalize(position.xz+vec2(.000001)));
    cupCavity=(1.-smoothstep(-.15,.08,radial))*(1.-smoothstep(.07,.43,position.y));
   `);
   shader.fragmentShader='varying float cupCavity;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    reflectedLight.indirectDiffuse*=1.-cupCavity*.48;reflectedLight.indirectSpecular*=1.-cupCavity*.18;
   `);
  };cupMesh.material.customProgramCacheKey=()=> 'porcelain-cavity-34';
 }
 // Local contact shadows follow the lifted objects and never float above the support.
 const cupContact=contactPatch(toolContacts,HOMES.cup[0],.009,HOMES.cup[2],.65,.58);cupContact.material=propContactMaterial.clone();
 const filterContact=contactPatch(toolContacts,HOMES.portafilter[0],.009,HOMES.portafilter[2],.85,.65);filterContact.material=propContactMaterial.clone();
 const pourRings=Array.from({length:3},()=>{
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.018,5,32),new THREE.MeshBasicMaterial({color:'#dae9e8',transparent:true,opacity:0,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;root.add(ring);return ring;
 });
 const pourMaterial=mats.water.clone();pourMaterial.color.set('#d9e8e9');pourMaterial.roughness=.065;pourMaterial.transmission=.35;pourMaterial.thickness=.025;pourMaterial.opacity=.72;pourMaterial.envMap=movingGlassReflection.texture;pourMaterial.envMapIntensity=1.2;
 pouringWater.material=pourMaterial;pouringWater.geometry.dispose();pouringWater.geometry=new THREE.CylinderGeometry(.017,.011,1,12,24,true);
 const pourBase=pouringWater.geometry.attributes.position.array.slice();
 const waterDrops=Array.from({length:3},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.012,10,8),pourMaterial);m.visible=false;root.add(m);return m;});
 if(options.presentation){
  heatChannel.material=heatChannel.material.clone();heatWire.material=heatWire.material.clone();
  // A colour gradient follows distance along the channel, not the whole appliance.
  const colors=new Float32Array(heatChannel.geometry.attributes.position.count*3),cold=new THREE.Color('#6c9ca8'),warm=new THREE.Color('#c2925b');
  const uv=heatChannel.geometry.attributes.uv;for(let i=0;i<uv.count;i++)cold.clone().lerp(warm,ease(uv.getX(i))).toArray(colors,i*3);
  heatChannel.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));heatChannel.material.vertexColors=true;heatChannel.material.color.set('#ffffff');

 }

 const grainColor=new THREE.Color();for(let i=0;i<GRAIN_COUNT;i++){const tone=.68+.32*((i*73%101)/100);grainColor.setRGB(tone,tone*.92,tone*.82);grains.setColorAt(i,grainColor);}grains.instanceColor.needsUpdate=true;
 const espressoMaterial=mats.coffee.clone();espressoMaterial.color.set('#6b3514');espressoMaterial.roughness=.19;
 liquidStreams.forEach(stream=>stream.material=espressoMaterial);drops.forEach(drop=>drop.material=espressoMaterial);
 if(options.presentation){
  // The teaching reservoir is an optical overlay; it does not need another scene transmission pass.
  tank.traverse(o=>{if(!o.isMesh||!o.material.transmission)return;o.material.transmission=0;o.material.transparent=true;o.material.opacity=o===tankWater?.32:.16;o.material.depthWrite=false;});
  // Tiny moving internals keep screen-space contact shading, without rerendering the kitchen shadows.
  for(const o of [piston,returnSpring,...checkValves,valveRod,valveSeal])o.castShadow=false;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.blurSamples=8;sun.shadow.radius=5;
  windowShadow.castShadow=false;
 }
 // In the teaching cutaway the carafe is background context: use reflective thin glass,
 // avoiding a full room refraction pass for a vessel outside the explanatory subject.
 const contextGlass=jugGlass.clone();contextGlass.transmission=0;contextGlass.transparent=true;contextGlass.opacity=.22;contextGlass.depthWrite=false;contextGlass.metalness=.15;contextGlass.roughness=.045;
 contextGlass.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=.3+.7*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>');};
 contextGlass.customProgramCacheKey=()=> 'context-glass-35';
 const puckView=createPuckCutaway({portafilter,basket,group,groupCollar,coffeeMaterial:dryCoffee,metalMaterial:mats.steel});
 const batching=options.presentation?batchStaticSiblings(scene,new Set([...shell,...buttons,...buttonIndicators,heatChannel,heatWire,group,groupCollar,basket,tankLid,tankWater,pouringWater,groundsFall,grains,grounds,spoonCoffee,piston,returnSpring,...checkValves,valveRod,valveSeal,coffee,crema,waterSurface,meniscus,glassCaustic,tamperContact,pitcherContact,taskLightDiffuser,polishedPanel,...liquidStreams,...shotDrops,espressoSurface,...impactRings,...pourRings,...waterDrops,cupContact,filterContact,waterStream,...markers.map(m=>m.m),traceBeacon,...traceTrail])):{batches:0,removedDraws:0};
 let reflectionDrawn=false;
 if(options.presentation){const drawReflection=polishedPanel.onBeforeRender;polishedPanel.onBeforeRender=function(...args){if(reflectionDrawn)return;reflectionDrawn=true;drawReflection.apply(this,args);};}
 let scrollShadowKey='',lastShadowTime=-Infinity;
 setCamera();camera.position.copy(camPos);look.copy(camTarget);camera.lookAt(look);cameraElapsed=cameraDuration;
 const restingJugLevels=[levelForVolume(FULL_VOLUME,0),levelForVolume(FULL_VOLUME*.3,0)];
 let lastSurfaceLevel=NaN,lastSurfaceTilt=NaN,lastGroundCompression=NaN;
 function applyViewport(){
  const detail=detailLayout();camera.zoom=detail?.76:1;
  camera.setViewOffset(viewWidth,viewHeight,mobile()?(detail?-viewWidth*.08:0):-viewWidth*.19,mobile()?viewHeight*(detail?.15:.21):0,viewWidth,viewHeight);
 }
 function syncViewport(){
  const w=options.presentation?container.clientWidth:innerWidth,h=options.presentation?container.clientHeight:innerHeight;
  const detail=detailLayout();
  if(w<1||h<1||w===viewWidth&&h===viewHeight&&detail===lastDetailLayout)return;
  lastDetailLayout=detail;
  viewWidth=w;viewHeight=h;renderer.setSize(w,h);composer.setSize(w,h);camera.aspect=w/h;
  applyViewport();camera.updateProjectionMatrix();
  heroCached=false;idleCached=false;frozenKey=null;
 }
 function update(s,dt,render=true){syncViewport();const staticKey=renderStateKey(s,quality,viewWidth,viewHeight,currentCamera);if(render&&s.frozen&&frozenKey===staticKey)return;if(!s.frozen)frozenKey=null;const canIdle=!s.explore&&!free&&!pendingOrbit&&!s.acting&&(s.index<=6||s.index===16);if(render&&canIdle&&idleCached&&staticKey===idleKey)return;if(s.index===0&&!s.explore&&heroCached)return;const index=s.index,p=s.progress,t=s.time,mechanism=mechanismSample(index,p,t);jugWaterMaterial.depthTest=waterSurface.material.depthTest=meniscus.material.depthTest=true;waterSurface.material.opacity=options.presentation?1:.16;meniscus.material.opacity=options.presentation?1:.2;meniscus.material.transmission=options.presentation?0:.7;for(const material of contactMaterials){material.aoMapIntensity=material.userData.bakedLight?0:s.scrollDriven?.85:THREE.MathUtils.damp(material.aoMapIntensity,.85,5,dt);if(material.userData.bakedLight)material.userData.bakedLight.value=s.scrollDriven?.4:THREE.MathUtils.damp(material.userData.bakedLight.value,.4,5,dt);}const isTrace=index===19,isQuiz=index===20;const prep=index<=6;const inside=s.explore?s.inside:(index>=7&&index<=13||[17,18].includes(index)&&p<.45||isTrace||isQuiz);cutAmount=s.scrollDriven?s.scrubCut:THREE.MathUtils.damp(cutAmount,inside?1:0,4,dt);
 polishedPanel.visible=!options.presentation&&cutAmount<.01;
 if(options.presentation){pitcherBody.material=cutAmount>.5?contextGlass:jugGlass;if(!assets.carafe)jugHandle.material=cutAmount>.5?contextGlass:jugHandleMaterial;}
 // The closed opaque enclosure hides the reservoir completely in the authored views.
 // Do not trigger a full transmission pass for this invisible glass volume.
 if(options.presentation)tank.visible=cutAmount>.01||(index===1&&lidOpen(p)>.001);
 shell.forEach((m,i)=>{m.material.transparent=cutAmount>.01;m.material.opacity=1-cutAmount*([0,3].includes(i)?.35:i===4?.55:.9);m.material.depthWrite=m.material.opacity>.95;m.visible=!(i===1&&cutAmount>.94);m.castShadow=cutAmount<.1});internals.visible=cutAmount>.02;group.material.transparent=cutAmount>.01;group.material.opacity=1-cutAmount*.85;group.material.depthWrite=cutAmount<.1;basket.material.transparent=cutAmount>.01;basket.material.opacity=1-cutAmount*.8;
 for(const [name,obj] of Object.entries({portafilter,pitcher,tamper,spoon,cup}))obj.position.copy(homes[name]);pitcher.rotation.set(0,0,0);portafilter.rotation.set(0,0,0);tamper.rotation.set(0,0,0);spoon.rotation.set(0,0,0);cup.rotation.set(0,0,0);tankLid.position.set(.51,3.135,-.6);pouringWater.visible=false;waterDrops.forEach(d=>d.visible=false);pourRings.forEach(r=>r.visible=false);groundsFall.visible=false;grains.visible=false;
 const completed=n=>index>n||(index===n&&p>=1);const running=n=>index===n&&s.acting;
 const ready= index===0||index>=7||s.explore;const lightOn=index===0||index>6||index===6&&s.acting||s.explore;taskLightDiffuser.visible=lightOn;taskLight.intensity=lightOn?55:0;toolContacts.visible=true;
 installBounce.intensity=index===4&&s.acting?1.8*ease(p/.18)*(1-ease((p-.94)/.06)):0;
 if(ready||completed(4))portafilter.position.copy(fitted);if(ready||completed(5))cup.position.copy(cupHome);
 const dose=index===2?doseAmounts(p):index>2||ready?{remaining:0,landed:1}:{remaining:1,landed:0},compressed=index===3?tampCompression(p):completed(3)||ready?1:0;
 const groundHeight=.09*dose.landed-.035*compressed;
 const groundVertices=grounds.geometry.attributes.position;if(compressed!==lastGroundCompression){for(let i=0;i<groundVertices.count;i++){const y=groundsBase[i*3+1];groundVertices.setY(i,y>0?y+(1-y)*compressed:0);}groundVertices.needsUpdate=true;grounds.geometry.computeVertexNormals();lastGroundCompression=compressed;}
 const moundAmount=Math.cbrt(Math.max(0,dose.landed)),moundRadius=.26*moundAmount,moundHeight=(.18-.035*compressed)*moundAmount;
 grounds.visible=dose.landed>0;grounds.scale.set(moundRadius,Math.max(.001,moundHeight),moundRadius);grounds.position.y=-.07;
 spoonCoffee.visible=dose.remaining>0;spoonCoffee.scale.y=Math.max(.001,dose.remaining);spoonCoffee.position.y=-.025+.047*dose.remaining;
 const transfer=waterTransfer(p),qPour=options.presentation?transfer.q:pourPhase(p),waterLevel=ready||completed(1)?(options.presentation?TANK_READY:.8):running(1)?transfer.tankFill:.03;
 tankWater.scale.y=Math.max(.02,waterLevel-(options.presentation?mechanism.used:(index>=9?Math.min(.16,(index-9+p)*.022):0)));tankWater.position.y=-.7+.6*tankWater.scale.y;
 if(index>=1&&index<=5&&s.acting){const sample=pose(index,p),object={1:pitcher,2:spoon,3:tamper,4:portafilter,5:cup}[index];object.position.fromArray(sample.position);object.rotation.fromArray([...sample.rotation,index===1?'YXZ':'XYZ']);}
 if(options.presentation){pitcher.position.x+=mobile()?0:carafeStaging(index,p,s.acting);cup.position.x+=cupStaging(index,p,mobile());}
 if(running(3)&&p>=.29&&p<=.80){const surface=.22-.07+moundHeight;if(p<CUES.tamp)tamper.position.y=.82+(surface-.82)*ease((p-.29)/(CUES.tamp-.29));else if(p<=.68)tamper.position.y=surface;else tamper.position.y=surface+(.82-surface)*ease((p-.68)/.12);}
 if(running(1)){
  pitcher.rotation.x=preparationPose(qPour).angle;tankLid.position.x+=lidOpen(p)*.85;
  const flow=options.presentation?transfer.flow:ease((qPour-.3)/.025)*(1-ease((qPour-.625)/.025));pouringWater.visible=flow>0;
  pitcher.updateWorldMatrix(true,false);const pourStart=root.worldToLocal(pitcher.localToWorld(new THREE.Vector3(0,LIP.y,LIP.z))),pourEnd=new THREE.Vector3(.51,tank.position.y+tankWater.position.y+.6*tankWater.scale.y,-.6),direction=pourStart.clone().sub(pourEnd);
  pouringWater.position.copy(pourStart).add(pourEnd).multiplyScalar(.5);pouringWater.scale.set(Math.sqrt(flow),direction.length(),Math.sqrt(flow));pouringWater.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
  if(options.presentation){
   const column=waterColumn(p,direction.length()),a=pourStart.clone().lerp(pourEnd,column.tail),b=pourStart.clone().lerp(pourEnd,column.head);
   pouringWater.visible=column.visible;pouringWater.position.copy(a).add(b).multiplyScalar(.5);pouringWater.scale.set(column.width,a.distanceTo(b),column.width);
   waterDrops.forEach((drop,i)=>{const d=waterDrop(p,i,direction.length());drop.visible=d.visible;drop.position.copy(pourStart).lerp(pourEnd,d.travel);drop.scale.set(1,d.stretch,1);});
  }
  if(pouringWater.visible){
   const vertices=pouringWater.geometry.attributes.position;
   for(let i=0;i<vertices.count;i++){const q=streamVertex(pourBase[i*3],pourBase[i*3+1],pourBase[i*3+2],t);vertices.setXYZ(i,...q);}vertices.needsUpdate=true;pouringWater.geometry.computeVertexNormals();
   pourRings.forEach((ring,i)=>{const impact=waterImpact(i,t,options.presentation?waterColumn(p,direction.length()).impact:flow);ring.visible=true;ring.position.copy(pourEnd);ring.position.y+=.004;ring.scale.setScalar(impact.radius);ring.material.opacity=impact.opacity;});
  }
 }
 if(running(2)){
  grains.visible=true;for(let i=0;i<GRAIN_COUNT;i++){const grain=grainAt(i,p);grainDummy.position.fromArray(grain.position);grainDummy.rotation.set(grain.spin,grain.spin*.71,grain.spin*.37);grainDummy.scale.setScalar(grain.visible?grain.size:0);grainDummy.scale.y*=.7;grainDummy.updateMatrix();grains.setMatrixAt(i,grainDummy.matrix);}grains.instanceMatrix.needsUpdate=true;
 }
 for(const [patch,object] of [[tamperContact,tamper],[pitcherContact,pitcher]]){patch.position.x=object.position.x;patch.position.z=object.position.z;patch.material.opacity=.7*Math.exp(-Math.max(0,object.position.y-.02)*9);}
 const cupOnTray=Math.abs(cup.position.x)<.6&&cup.position.z<1.1&&cup.position.z>.2;
 cupContact.position.set(cup.position.x,cupOnTray?.425:.009,cup.position.z);cupContact.material.opacity=.48*Math.exp(-Math.max(0,cup.position.y-(cupOnTray?.423:.02))*10);
 filterContact.position.set(portafilter.position.x,.009,portafilter.position.z);filterContact.material.opacity=.45*Math.exp(-Math.max(0,portafilter.position.y-.22)*9);
 glassCaustic.position.x=pitcher.position.x;glassCaustic.position.z=pitcher.position.z;glassCaustic.material.opacity=.12*Math.exp(-Math.max(0,pitcher.position.y-.02)*12);
 const jugFill=running(1)?(options.presentation?transfer.jugFraction:jugFillFor(qPour)):index===0||!completed(1)?1:.3;
 waterSurface.position.y=meniscus.position.y=running(1)?preparationPose(qPour).level:restingJugLevels[jugFill===1?0:1];jugLevel.value=waterSurface.position.y;jugTilt.value=Math.tan(pitcher.rotation.x);
 waterSurface.rotation.x=-Math.PI/2-pitcher.rotation.x;meniscus.rotation.x=-Math.PI/2-pitcher.rotation.x;
 if(jugLevel.value!==lastSurfaceLevel||jugTilt.value!==lastSurfaceTilt){updateSurface(waterSurface.geometry,jugLevel.value,jugTilt.value);updateMeniscus(meniscus.geometry,waterSurface.geometry,options.presentation?.0025:.0018);lastSurfaceLevel=jugLevel.value;lastSurfaceTilt=jugTilt.value;}
 // The horizontal plane is clipped to the tapered inner profile.
 waterSurface.scale.y=meniscus.scale.y=1/Math.max(.12,Math.cos(pitcher.rotation.x));
 const pumping=(options.presentation?mechanism.power>.001:index>=9&&index<=14)||[17,18].includes(index)||isTrace&&s.traceIndex>=1||isQuiz&&s.quizSolved&&s.quizTime<6;
 const cycle=Math.sin(t*3),valveTravel=pumpValveTravel(cycle);
 piston.position.x=options.presentation?mechanism.piston:.02+(pumping?Math.cos(t*3)*.09:0);
 returnSpring.position.x=piston.position.x+.06;returnSpring.scale.x=Math.max(.035,.22-returnSpring.position.x);
 checkValves[0].position.x=-.26-(options.presentation?mechanism.intake:pumping?valveTravel[0]:0);checkValves[1].position.x=.26+(options.presentation?mechanism.outlet:pumping?valveTravel[1]:0);
 const valveOpen=index>=11&&index<=14||[17,18].includes(index)||isTrace&&s.traceIndex>=3;
 const lift=valveLift(index,p,valveOpen);valveRod.position.y=.13+lift;valveSeal.position.y=-.05+lift;
 mats.hot.emissiveIntensity=(index>=8&&index<=14||[17,18].includes(index)||isTrace)?.35:.05;heatWire.material.emissive.set('#d96619');heatWire.material.emissiveIntensity=(index>=8&&index<=14||[17,18].includes(index)||isTrace)?.7:.02;
 for(const [name,pipe] of Object.entries(routes)){
  const active=options.presentation?routeActivity(name,index,p,mechanism)>.001:isTrace?name===routeNames[s.traceIndex]:isQuiz?pumping&&['intake','pump'].includes(name):pumping&&(name==='intake'||name==='pump'&&(index>=10||isQuiz)||name==='hot'&&index>=10||name==='group'&&index>=11&&index<=14||name==='water'&&index===17||name==='steam'&&index===18);
  pipe.material.opacity=active?.95:.38;pipe.material.emissiveIntensity=active?.22:.025;
 }
 for(const marker of markers){
  const active=options.presentation?routeActivity(marker.name,index,p,mechanism)>.001:marker.name==='heater'?pumping&&index>=10&&index<=14:routes[marker.name].material.opacity>.9;
  marker.m.visible=active&&internals.visible&&!isTrace;
  const u=(t*.16+marker.i/5)%1;marker.m.material.opacity=ease(u/.1)*(1-ease((u-.9)/.1));marker.m.position.copy(marker.pipe.userData.curve.getPoint(u));marker.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),marker.pipe.userData.curve.getTangent(u).normalize());
  if(options.presentation){const a=routeActivity(marker.name,index,p,mechanism);marker.m.material.opacity*=a;if(marker.name==='heater')marker.m.material.color.set('#b4dfea').lerp(new THREE.Color('#efc590'),ease(u));}

 }
 traceBeacon.visible=isTrace;traceTrail.forEach(m=>m.visible=isTrace);
 if(isTrace){
  const curve=traceCurves[s.traceIndex],u=s.traceLocal;
  traceBeacon.position.copy(curve.getPointAt(u));
  const color=s.traceIndex<2?'#b8e6ef':s.traceIndex<4||s.traceIndex===4&&traceBeacon.position.y>1.77?'#f3c17a':'#bf8b54';
  traceBeacon.material.color.set(color);
  traceTrail.forEach((m,i)=>{m.position.copy(curve.getPointAt(Math.max(0,u-i*.023)));m.material.color.set(color);});
 }
 const extraction=index===13||index===14;const brew=index<13?0:index===13?p*.32:index===14?.32+p*.68:1;let amount=(index>=13&&index!==18||s.explore)?brew:0;if(index===0)amount=1;if(index===17)amount=1+p;if(index===16||index===18||isTrace||isQuiz||s.explore)amount=s.resultAmount;
 if(options.presentation&&[13,14,15].includes(index))amount=espressoAmount(espressoTime(index,p));
 const level=.065+Math.min(amount,1)*.22+Math.max(0,Math.min(amount,2)-1)*.1;coffee.visible=amount>0;crema.visible=amount>0;coffee.scale.y=Math.max(.01,(level-.07)/.01);coffee.position.y=.07+(level-.07)/2;crema.position.y=level;const radius=.216+level*.09;coffee.scale.x=coffee.scale.z=radius/.24;crema.scale.x=crema.scale.z=radius/.24;
 const shot=espressoSample(index,p),flow=options.presentation&&extraction?shot.flow:brewFlow(index,p);
 liquidStreams.forEach((stream,i)=>{
  stream.visible=flow>.001;const column=espressoColumn(shot.u,level),top=options.presentation?column.top:1.55,bottom=options.presentation?column.bottom:cupHome.y+level,height=top-bottom;
  stream.position.set(i?.13:-.13,(top+bottom)/2,.64);stream.scale.set(options.presentation?column.width:Math.sqrt(flow),height,options.presentation?column.width:Math.sqrt(flow));if(options.presentation)stream.visible=extraction&&column.visible;
  if(!stream.visible)return; // Hidden streams need no vertex or normal uploads.
  const vertices=stream.geometry.attributes.position,base=flowBase[i];for(let j=0;j<vertices.count;j++){const y=base[j*3+1],u=.5-y;vertices.setX(j,base[j*3]+Math.sin(t*7-u*9+i)*.003*u);vertices.setZ(j,base[j*3+2]+Math.sin(t*5-u*11+i)*.002*u);}if(options.presentation){for(let j=0;j<vertices.count;j++){const q=espressoVertex(base[j*3],base[j*3+1],base[j*3+2],shot.time,i);vertices.setXYZ(j,...q);}stream.geometry.computeVertexNormals();}
  vertices.needsUpdate=true;
 });
 drops.forEach((drop,i)=>{
  const first=index===13&&p>.025&&p<.24,last=index===14&&p>.90&&p<.995;
  const clock=first?(p-.025)*9:last?(p-.90)*9:0,period=.31,age=first?(clock-i*.11)%period:clock-i*.14,flight=Math.sqrt(2*(1.55-cupHome.y-level)/12);
  drop.visible=(first||last)&&age>=0&&clock>=(first?i*.11:i*.14)&&age<flight;
  drop.position.set(i?.13:-.13,1.55-6*age*age,.64);drop.scale.set(1,1.3+age*1.4,1);
 });
 if(options.presentation){
  shotDrops.forEach((drop,i)=>{const q=espressoDrop(shot.u,i%2,Math.floor(i/2),level);drop.visible=extraction&&q.visible;drop.position.set(q.x,q.y,q.z);drop.scale.set(1,q.stretch,1);});
  crema.visible=false;espressoSurface.visible=amount>.002;
  espressoSurface.position.y=level+.004;espressoSurface.scale.set(radius/.236,1,radius/.236);
  const shader=espressoSurface.material.userData.shader;if(shader){shader.uniforms.espressoClock.value=shot.time;shader.uniforms.espressoAgitation.value=flow;}
  if(espressoSurface.visible&&(lastSurfaceTime!==shot.time||lastSurfaceFlow!==flow)){
  lastSurfaceTime=shot.time;lastSurfaceFlow=flow;
  const vertices=espressoSurface.geometry.attributes.position;
  for(let j=0;j<vertices.count;j++)vertices.setY(j,surfaceHeight(espressoSurfaceBase[j*3],espressoSurfaceBase[j*3+2],shot.time,flow));
  vertices.needsUpdate=true;espressoSurface.geometry.computeVertexNormals();
  }
 }
 impactRings.forEach((ring,i)=>{const u=(t*1.8+(i%3)/3)%1;ring.visible=!options.presentation&&flow>.01;ring.position.set(i<3?-.13:.13,level+.0055,-.02);ring.scale.setScalar(.006+u*.073);ring.material.opacity=.2*flow*(1-u)**2;});
 const puckState=puckView.update(index,p,cutAmount);
 if(puckState.open>.001)grounds.visible=false;
 if(index>=12&&index<=14){groupCut.visible=false;group.material.transparent=false;group.material.opacity=1;group.material.depthWrite=true;basket.material.transparent=false;basket.material.opacity=1;basket.material.depthWrite=true;}else groupCut.visible=true;


 waterStream.visible=index===17&&p>.12&&p<.9;const wt=waterOutlet.y,wb=cupHome.y+level;const waterEnd=new THREE.Vector3(.12,wb,.66),waterDelta=waterOutlet.clone().sub(waterEnd);waterStream.position.copy(waterOutlet).add(waterEnd).multiplyScalar(.5);waterStream.scale.y=waterDelta.length();waterStream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),waterDelta.normalize());
 steamSprites.forEach((m,i)=>{m.visible=index===18;const u=(t*.35+i/12)%1;m.position.set(1.12+Math.sin(u*5+i)*.08,.88+u*.75,1.12+u*.35);m.scale.setScalar(.08+u*.35);m.material.opacity=index===18?.2*(1-u):0;});
 // Gentle, continuous handoff of attention between physical mechanisms.
 const glowNode=inside?(currentCamera==='extraction'?'group':currentCamera):null;
 for(const node of nodeGlow){
  node.amount=s.scrollDriven?(s.scrubFocus?.[node.name]??(node.name===glowNode?1:0)):THREE.MathUtils.damp(node.amount,node.name===glowNode?1:0,4,dt);
  for(const entry of node.materials){
   entry.material.emissive.copy(entry.color).lerp(node.color,node.amount*.1);
   entry.material.emissiveIntensity=entry.intensity+node.amount*.16;
  }
 }
 // Physical single-cup button: bezel, face and icon move together, other buttons stay still.
 if(options.presentation){heatWire.material.emissive.set('#a75e2c');heatWire.material.emissiveIntensity=.02+.15*mechanism.heat;heatChannel.material.emissiveIntensity=.02+.10*mechanism.heat;}
 for(const [i,b] of buttons.entries()){b.position.z=b.userData.baseZ??(b.userData.baseZ=b.position.z);if(index===6&&s.acting&&i<3)b.position.z-=buttonPress(p);}
 if(options.presentation){const on=index===6?ease((p-CUES.start)/.12):index>6?1:0;buttonIndicators[0].material.color.set('#475354').lerp(new THREE.Color('#87b5a0'),on);buttonIndicators[0].material.emissive.set('#87b5a0');buttonIndicators[0].material.emissiveIntensity=.32*on;taskLight.intensity=55*on;taskLightDiffuser.visible=on>.001;}

 if(s.scrollDriven){
  camera.position.fromArray(s.scrubCamera.position);look.fromArray(s.scrubCamera.target);camera.fov=s.scrubCamera.fov;camera.updateProjectionMatrix();camera.lookAt(look);
  camPos.copy(camera.position);camTarget.copy(look);cameraElapsed=cameraDuration;
 }else if(index===4&&s.acting&&!s.explore&&s.leadRemaining<=0){
  const shot=installCamera(p,mobile());camera.position.fromArray(shot.position);look.fromArray(shot.target);
  camPos.copy(camera.position);camTarget.copy(look);cameraElapsed=cameraDuration;camera.lookAt(look);
 }else if(!free){cameraElapsed=Math.min(cameraDuration,cameraElapsed+dt);const travel=ease(cameraElapsed/cameraDuration);camera.position.lerpVectors(cameraFrom,camPos,travel);look.lerpVectors(lookFrom,camTarget,travel);camera.lookAt(look);}else {controls.update();look.copy(controls.target);}if(pendingOrbit&&!free&&camera.position.distanceTo(camPos)<.03){controls.target.copy(look);const distance=camera.position.distanceTo(look);controls.maxDistance=Math.max(12,distance*1.1);const damping=controls.enableDamping;controls.enableDamping=false;controls.update();controls.enableDamping=damping;free=true;controls.enabled=true;}
 pitcherBody.updateWorldMatrix(true,false);jugCamera.value.copy(camera.position);pitcherBody.worldToLocal(jugCamera.value);
 shadowClock+=dt;
 const shadowTransition=Math.abs(cutAmount-lastShadowCut)>.025;
 if(s.scrollDriven){
  // Camera movement alone cannot change a world-space shadow map.
  const shadowKey=[index,index<=6?p:0,cutAmount>.02,cutAmount<.1,cutAmount>.94,0].join(':');
  if(shadowKey!==scrollShadowKey&&(!s.paceShadows||index!==lastShadowIndex||performance.now()-lastShadowTime>=65)){
   renderer.shadowMap.needsUpdate=true;scrollShadowKey=shadowKey;lastShadowTime=performance.now();
  }
 }
 if(index!==lastShadowIndex||s.acting&&index<=6&&dt>0||shadowClock>.1&&(shadowTransition||s.explore)){renderer.shadowMap.needsUpdate=true;shadowClock=0;lastShadowIndex=index;lastShadowCut=cutAmount;}
 productLens.configure(camera.position.distanceTo(look),viewWidth*renderer.getPixelRatio(),viewHeight*renderer.getPixelRatio(),lensAllowed&&!!options.presentation&&!mobile()&&quality!=='balanced'&&cutAmount<.01);
 if(!render)return;
 if(s.frozen)frozenKey=staticKey;
 idleCached=canIdle&&cutAmount<.001&&camera.position.distanceTo(camPos)<.001&&look.distanceTo(camTarget)<.001&&nodeGlow.every(n=>n.amount<.003);idleKey=staticKey;
 reflectionDrawn=false;heroCached=index===0&&!s.explore&&cutAmount<.001&&camera.position.distanceTo(camPos)<.001&&look.distanceTo(camTarget)<.001&&contactMaterials.every(m=>!m.userData.bakedLight||Math.abs(m.userData.bakedLight.value-.4)<.003);renderer.info.reset();gpuProbe.begin();contactShading.enabled=!mobile()&&quality!=='balanced';if(mobile()||quality==='balanced')renderer.render(scene,camera);else composer.render();gpuProbe.end();frames++;if(performance.now()-lastFrame>1000){fps=frames*1000/(performance.now()-lastFrame);frames=0;lastFrame=performance.now();}
 }
 async function warmup(states,notify=()=>{}){
  // Compile both visible-material variants before the visitor reaches them.
  // Small offscreen draws also prepare depth/transmission programs, without changing the hero canvas.
  const target=new THREE.WebGLRenderTarget(96,96,{type:THREE.HalfFloatType});
  try{
   for(let i=0;i<states.length;i++){
    update(states[i],0,false);scene.updateMatrixWorld(true);camera.updateMatrixWorld();
    await renderer.compileAsync(scene,camera);
    const previous=renderer.getRenderTarget();
    try{renderer.setRenderTarget(target);await renderer.compileAsync(scene,camera);reflectionDrawn=false;const screen=composer.renderToScreen;try{composer.renderToScreen=false;if(mobile()||quality==='balanced')renderer.render(scene,camera);else composer.render();}finally{composer.renderToScreen=screen;}}
    finally{renderer.setRenderTarget(previous);}
    notify(i+1,states.length);await new Promise(requestAnimationFrame);
   }
  }finally{target.dispose();heroCached=false;idleCached=false;scrollShadowKey='';renderer.shadowMap.needsUpdate=true;}
 }
 function project(v){const a=root.localToWorld(v.clone()).project(camera),rect=renderer.domElement.getBoundingClientRect();return{x:rect.left+(a.x*.5+.5)*rect.width,y:rect.top+(-.5*a.y+.5)*rect.height,visible:a.z<1&&a.z>-1};}
 function actionPoint(index){const map={1:anchors.tank,2:portafilter.position,3:tamper.position,4:portafilter.position,5:cup.position,6:anchors.start};return project(map[index]||anchors.group)}
 const ray=new THREE.Raycaster();function hit(event,index){const rect=renderer.domElement.getBoundingClientRect(),pt=new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pt,camera);const choices={1:[tankLid,tank],2:[portafilter,spoon],3:[tamper],4:[portafilter],5:[cup],6:buttons};return ray.intersectObjects(choices[index]||[],true).length>0;}
 renderer.domElement.addEventListener('webglcontextrestored',()=>{heroCached=false;idleCached=false;frozenKey=null;renderer.shadowMap.needsUpdate=true;});
 addEventListener('resize',()=>{renderer.setPixelRatio(quality==='balanced'?Math.min(devicePixelRatio,1):highPixelRatio());composer.setPixelRatio(renderer.getPixelRatio());renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);viewWidth=innerWidth;viewHeight=innerHeight;camera.aspect=innerWidth/innerHeight;setCamera(currentCamera,pendingOrbit);camera.updateProjectionMatrix()});
 return{resetDiagnostics(){gpuProbe.reset();},setLens(value){lensAllowed=value;heroCached=false;idleCached=false;frozenKey=null;},reviewScene:()=>({scene,camera,root,traceCurves,exterior,sidewall:shell[1],tray:trayPlate,steam:steamTube,pump,heater,valve,tank,pitcher,pitcherBody,pitcherWater,waterSurface,meniscus,fascia,buttons,portafilter,cup,tamper,spoon,beansBowl,group,puckView,steamSprites,contact,propContactMaterial,polishedPanel,daylightOccluder}),syncOptics(){pitcherBody.updateWorldMatrix(true,false);jugCamera.value.copy(camera.position);pitcherBody.worldToLocal(jugCamera.value);},setQuality(value){heroCached=false;idleCached=false;quality=value;renderer.setPixelRatio(value==='balanced'?Math.min(devicePixelRatio,1):highPixelRatio());renderer.shadowMap.enabled=value!=='balanced';renderer.shadowMap.needsUpdate=true;renderer.setSize(viewWidth,viewHeight);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(viewWidth,viewHeight);},warmup,update,setCamera,actionPoint,project,anchors,hit,renderer,stats:()=>({batching,version:'puck-37',pixelRatio:renderer.getPixelRatio(),presentation:!!options.presentation,gpu:gpuProbe.stats(),traceGap:Math.max(...traceCurves.slice(1).map((curve,i)=>curve.getPoint(0).distanceTo(traceCurves[i].getPoint(1)))),fps:Math.round(fps),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures}),get free(){return free}};
}
