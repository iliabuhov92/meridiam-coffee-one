import {RectAreaLightUniformsLib} from '../vendor/lights/RectAreaLightUniformsLib.js';
import * as THREE from 'three';
import {materialMap,finishMap} from './materials.js?v=finish-09';
import {cameraFrame} from './camera.js?v=install-22e';
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {EffectComposer} from '../vendor/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/postprocessing/RenderPass.js';
import {BokehPass} from '../vendor/postprocessing/BokehPass.js';
import {OutputPass} from '../vendor/postprocessing/OutputPass.js';
export function createScene(container,assets={}){
 RectAreaLightUniformsLib.init();
 const mobile=()=>innerWidth<701;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.5:1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;container.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#201810');scene.fog=new THREE.Fog('#201810',18,45);
 const camera=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.05,80);
 const renderTarget=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});const composer=new EffectComposer(renderer,renderTarget);const basePass=new RenderPass(scene,camera);composer.addPass(basePass);const bokeh=new BokehPass(scene,camera,{focus:8,aperture:.0006,maxblur:.007});composer.addPass(bokeh);composer.addPass(new OutputPass());renderer.info.autoReset=false;
 const controls=new OrbitControls(camera,renderer.domElement);controls.enabled=false;controls.enableDamping=true;controls.enablePan=false;controls.minDistance=4.5;controls.maxDistance=12;controls.minPolarAngle=.35;controls.maxPolarAngle=1.5;controls.minAzimuthAngle=-1.1;controls.maxAzimuthAngle=1.15;
 // Large softboxes provide shaped reflections instead of a uniformly white metal surface.
 const studio=new THREE.Scene();studio.background=new THREE.Color('#525b65');
 const panel=(w,h,pos,color,intensity)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(intensity),side:THREE.DoubleSide}));m.position.set(...pos);m.lookAt(0,1,0);studio.add(m);};
 panel(4,7,[-5,4,3],'#e4efff',1.5);panel(4,6,[5,3,2],'#dce9f5',1.8);panel(5,2,[0,7,1],'#ffffff',1.4);panel(2,4,[1,2,7],'#d5e4f5',.45);
 const environment=new THREE.PMREMGenerator(renderer);const env=assets.studioHDR?environment.fromEquirectangular(assets.studioHDR).texture:environment.fromScene(studio,.045).texture;scene.environment=env;scene.environmentIntensity=.65;scene.environmentRotation.y=1.2;assets.studioHDR?.dispose();
 studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});environment.dispose();
 scene.add(new THREE.HemisphereLight('#cad9ea','#2b211b',.3));
 const sun=new THREE.DirectionalLight('#fff0dd',2.5);sun.position.set(-3.5,6,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:22});sun.shadow.normalBias=.004;sun.shadow.bias=-.00015;sun.shadow.radius=10;sun.shadow.blurSamples=16;scene.add(sun);
 const fill=new THREE.DirectionalLight('#c5dcf5',.3);fill.position.set(5,4,1);scene.add(fill);
 const stoneTex=assets.stoneAssets?.diffuse||materialMap('stone',renderer);stoneTex.colorSpace=THREE.SRGBColorSpace;stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat.set(10,2);stoneTex.anisotropy=8;
 for(const key of ['roughness','normal']){const map=assets.stoneAssets?.[key];if(map){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.copy(stoneTex.repeat);map.anisotropy=8;}}
 const woodTex=assets.walnut?new THREE.Texture(assets.walnut):materialMap('wood',renderer);woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;woodTex.colorSpace=THREE.SRGBColorSpace;woodTex.anisotropy=8;woodTex.needsUpdate=true;woodTex.repeat.set(1,1);
 const backsplashTex=woodTex.clone();backsplashTex.center.set(.5,.5);backsplashTex.rotation=0;backsplashTex.repeat.set(6,1.5);
 const steelTex=finishMap('brushed',renderer);steelTex.repeat.set(2,2);const coatingTex=finishMap('coating',renderer);coatingTex.repeat.set(3,3);
 const mats={steel:new THREE.MeshPhysicalMaterial({color:'#aab0b7',metalness:1,roughness:.5,roughnessMap:steelTex,anisotropy:.35,anisotropyRotation:Math.PI/2,bumpMap:steelTex,bumpScale:.00015}),dark:new THREE.MeshPhysicalMaterial({color:'#353b42',metalness:.18,roughness:.48,roughnessMap:coatingTex,bumpMap:coatingTex,bumpScale:.00035,clearcoat:.22,clearcoatRoughness:.26}),black:new THREE.MeshStandardMaterial({color:'#171b1b',roughness:.43}),chrome:new THREE.MeshStandardMaterial({color:'#aeb9c3',metalness:1,roughness:.3}),stone:new THREE.MeshPhysicalMaterial({color:'#51565b',map:stoneTex,roughness:.7,roughnessMap:assets.stoneAssets?.roughness,normalMap:assets.stoneAssets?.normal,normalScale:new THREE.Vector2(.1,.1),clearcoat:.05,clearcoatRoughness:.5}),wood:new THREE.MeshStandardMaterial({color:'#b9a087',map:woodTex,roughness:.4,bumpMap:woodTex,bumpScale:.002}),glass:new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.09,metalness:0,transmission:1,thickness:.018,ior:1.46,transparent:false,opacity:1,depthWrite:true}),water:new THREE.MeshPhysicalMaterial({color:'#edf8fa',roughness:.035,transmission:.96,thickness:.35,ior:1.333,transparent:true,opacity:.8,metalness:0,depthWrite:false}),coffee:new THREE.MeshStandardMaterial({color:'#4a2511',roughness:.24}),crema:new THREE.MeshStandardMaterial({color:'#bc8042',roughness:.45}),copper:new THREE.MeshStandardMaterial({color:'#ba7645',metalness:.8,roughness:.3}),white:new THREE.MeshStandardMaterial({color:'#e9e8dc',roughness:.48}),cold:new THREE.MeshStandardMaterial({color:'#499dbb',metalness:.35,roughness:.28,emissive:'#227391',emissiveIntensity:.12}),hot:new THREE.MeshStandardMaterial({color:'#d6994f',metalness:.5,roughness:.3,emissive:'#b76613',emissiveIntensity:.15})};
 const root=new THREE.Group();root.scale.set(1.12,.94,1);scene.add(root);const exterior=new THREE.Group();root.add(exterior);const internals=new THREE.Group();root.add(internals);
 function box(w,h,d,pos,mat,parent=scene,r=.04){const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function cyl(rt,rb,h,pos,mat,parent=root){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,48),mat);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function tube(points,r,mat,parent=root){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,64,r,10,false),mat);mesh.castShadow=true;parent.add(mesh);mesh.userData.curve=curve;return mesh}
 function span(a,b,r,mat,parent=root){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b);const mesh=cyl(r,r,va.distanceTo(vb),va.clone().add(vb).multiplyScalar(.5).toArray(),mat,parent);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.sub(va).normalize());return mesh}
 function label(text,size,pos,parent,materialColor='#6c736b'){const c=document.createElement('canvas');c.width=1024;c.height=128;const ctx=c.getContext('2d');ctx.font=text==='МЕРИДИАМ'?'400 65px Meridiam':'500 65px Arial';ctx.fillStyle=materialColor;ctx.textAlign='center';ctx.fillText(text,512,88);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size/8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(...pos);parent.add(m);return m}
 // Kitchen is real geometry: continuous stone, backsplash, cabinets, window, shelves.
 box(24,.24,4.5,[0,-.12,0],mats.stone,scene,.045);const backsplash=mats.wood.clone();backsplash.map=backsplashTex;backsplash.bumpMap=backsplashTex;backsplash.bumpScale=.002;for(let i=0;i<6;i++){const panelMat=backsplash.clone(),panelMap=woodTex.clone();panelMap.repeat.set(1,1.5);panelMap.offset.set((i*.337)%1,(i*.193)%1);panelMat.map=panelMat.bumpMap=panelMap;panelMat.color.multiplyScalar(.97+(i%3)*.025);box(3.985,6,.16,[-10+i*4,2.8,-2.2],panelMat,scene,.008);}
 for(let i=-5;i<6;i++){const doorMat=mats.wood.clone(),doorMap=woodTex.clone();doorMap.offset.set(((i+5)*.271)%1,((i+5)*.137)%1);doorMat.map=doorMat.bumpMap=doorMap;doorMat.color.multiplyScalar(.96+((i+5)%4)*.02);box(1.85,2.5,.14,[i*1.9,-1.55,2.16],doorMat,scene,.015);box(1.82,1.6,.85,[i*1.9,4.65,-1.75],doorMat,scene,.012)}
 box(24,.055,.84,[0,3.82,-1.76],mats.dark,scene,.01);const strip=box(20,.018,.025,[0,3.79,-1.31],new THREE.MeshBasicMaterial({color:'#ffedc7'}),scene,.005);
 box(.13,7,.25,[-5.7,3,0],mats.dark,scene);box(.13,7,.25,[-5.7,3,-1.9],mats.dark,scene);box(.13,.12,2,[-5.7,2.2,-.9],mats.dark,scene);
 const windowLight=new THREE.Mesh(new THREE.PlaneGeometry(4,6),new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(2.6,2.7,2.9)}));windowLight.position.set(-5.8,3,-.3);windowLight.rotation.y=Math.PI/2;scene.add(windowLight);
 const cabinetLight=new THREE.RectAreaLight('#ffd3a0',12,10,.14);cabinetLight.position.set(0,3.72,-1.4);cabinetLight.lookAt(0,1.5,-2.2);scene.add(cabinetLight);
 const windowFill=new THREE.RectAreaLight('#dde9f7',1.8,3,4);windowFill.position.set(4,3,1);windowFill.lookAt(0,1.5,0);scene.add(windowFill);
 // Soft contact occlusion anchors the feet to the stone without a hard baked silhouette.
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=256;const contactCtx=contactCanvas.getContext('2d');const contactGradient=contactCtx.createRadialGradient(128,128,30,128,128,128);contactGradient.addColorStop(0,'rgba(0,0,0,.48)');contactGradient.addColorStop(.65,'rgba(0,0,0,.22)');contactGradient.addColorStop(1,'rgba(0,0,0,0)');contactCtx.fillStyle=contactGradient;contactCtx.fillRect(0,0,256,256);
 const contact=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(contactCanvas),transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.set(0,.005,.05);scene.add(contact);
 const propContactMaterial=contact.material.clone();propContactMaterial.opacity=.7;
 function contactPatch(parent,x,y,z,w,d){const shadow=new THREE.Mesh(new THREE.PlaneGeometry(w,d),propContactMaterial);shadow.rotation.x=-Math.PI/2;shadow.position.set(x,y,z);parent.add(shadow);return shadow;}
 contactPatch(scene,-3.4,.009,-1.2,.9,.85);
 contactPatch(root,-1.8,.009,-.2,.7,.65);
 const toolContacts=new THREE.Group();root.add(toolContacts);
 contactPatch(toolContacts,-1.4,.009,1.4,.65,.6);
 contactPatch(toolContacts,1.75,.009,-.5,.75,.7);
 // restrained kitchen props, away from machine
 // Rounded ceramic planter, soil and curved leaves replace the placeholder cylinders/ellipsoids.
 const ceramic=new THREE.MeshPhysicalMaterial({color:'#b8b3a5',roughness:.55,clearcoat:.12});
 const potProfile=[[0,0],[.23,0],[.28,.035],[.32,.12],[.35,.64],[.34,.73],[.315,.75],[.29,.71],[.28,.14],[0,.14]].map(p=>new THREE.Vector2(...p));
 const pot=new THREE.Mesh(new THREE.LatheGeometry(potProfile,64),ceramic);pot.position.set(-3.4,.012,-1.2);pot.castShadow=pot.receiveShadow=true;scene.add(pot);
 cyl(.29,.29,.035,[-3.4,.65,-1.2],new THREE.MeshStandardMaterial({color:'#211a12',roughness:1}),scene);
 const leafMat=new THREE.MeshStandardMaterial({color:'#536047',roughness:.72,side:THREE.DoubleSide});
 const stemMat=new THREE.MeshStandardMaterial({color:'#685b3e',roughness:.85});
 for(let i=0;i<7;i++){
  const angle=i*2.4,end=[-3.4+Math.sin(angle)*.38,1.6+(i%3)*.16,-1.2+Math.cos(angle)*.27];
  const stem=tube([[-3.4,.66,-1.2],[-3.4+Math.sin(angle)*.1,1.2,-1.2],end],.008,stemMat,scene);
  for(let j=0;j<4;j++){
   const t=.35+j*.17,base=stem.userData.curve.getPoint(t);const leafGeo=new THREE.PlaneGeometry(.15,.36,8,12);const pos=leafGeo.attributes.position;
   for(let k=0;k<pos.count;k++){const x=pos.getX(k),y=pos.getY(k),u=(y+.18)/.36;pos.setXYZ(k,x*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.65),y,.045*Math.sin(Math.PI*u)+Math.abs(x)*.14);}
   leafGeo.computeVertexNormals();const leaf=new THREE.Mesh(leafGeo,leafMat);leaf.position.copy(base);leaf.rotation.set(.4+Math.sin(angle)*.5,angle,j%2?.95:-.95);leaf.castShadow=true;scene.add(leaf);
  }
 }
 box(.13,1.25,.85,[3.7,.65,-1.75],mats.wood,scene,.06);box(.12,1.5,.78,[3.85,.78,-1.8],mats.wood,scene,.06);
 // Outer machine. Side walls are separate so a clean cutaway leaves the silhouette readable.
 // Folded side panels have a chamfered silhouette rather than a padded box outline.
 function sidePanel(x){
  const outline=new THREE.Shape();
  const points=[[-.74,-1.40],[-.84,-1.29],[-.84,1.24],[-.68,1.40],[.70,1.40],[.84,1.25],[.84,-1.27],[.70,-1.40]];
  points.forEach(([u,v],i)=>i?outline.lineTo(u,v):outline.moveTo(u,v));outline.closePath();
  const geometry=new THREE.ExtrudeGeometry(outline,{depth:.07,steps:1,bevelEnabled:true,bevelThickness:.022,bevelSize:.022,bevelSegments:3,curveSegments:12});
  geometry.rotateY(Math.PI/2);geometry.translate(-.035,0,0);
  const panel=new THREE.Mesh(geometry,mats.dark.clone());panel.position.set(x,1.63,-.18);panel.castShadow=panel.receiveShadow=true;exterior.add(panel);return panel;
 }
 const shell=[sidePanel(-.94),sidePanel(.94)];
 shell.push(box(1.92,2.81,.09,[0,1.63,-1],mats.dark.clone(),exterior,.025));
 shell.push(box(2.02,.11,1.1,[0,3.055,.2],mats.dark.clone(),exterior,.035));
 box(1.33,.11,.65,[-.335,3.055,-.675],mats.dark,exterior,.035);
 const fascia=box(1.88,.75,.10,[0,2.62,.82],mats.steel.clone(),exterior,.035);shell.push(fascia);box(1.73,1.45,.09,[0,1.45,-.19],mats.steel.clone(),exterior,.025);const rearPlate=exterior.children.at(-1);shell.push(rearPlate);
 box(2.06,.15,2.28,[0,.14,.08],mats.dark,root,.045);box(1.98,.045,2.18,[0,.237,.08],mats.black,root,.018);box(2.01,.035,2.22,[0,.277,.08],mats.steel,root,.012);box(1.85,.07,1.9,[0,.34,.15],mats.chrome,root,.03);box(1.72,.04,1.75,[0,.385,.15],mats.black,root,.02);
 const grilleMetal=mats.steel.clone();grilleMetal.roughness=.46;grilleMetal.roughnessMap=null;grilleMetal.color.set('#858d94');
 // Removable stamped drip plate: rounded drain slots cut through a thin steel sheet.
 const trayShape=new THREE.Shape();trayShape.moveTo(-.82,-.86);trayShape.lineTo(.82,-.86);trayShape.quadraticCurveTo(.86,-.86,.86,-.82);trayShape.lineTo(.86,.82);trayShape.quadraticCurveTo(.86,.86,.82,.86);trayShape.lineTo(-.82,.86);trayShape.quadraticCurveTo(-.86,.86,-.86,.82);trayShape.lineTo(-.86,-.82);trayShape.quadraticCurveTo(-.86,-.86,-.82,-.86);
 for(let x=-.72;x<.75;x+=.12)for(const z of [-.55,0,.55]){
  const slot=new THREE.Path(),r=.025,h=.19;slot.moveTo(x-r,z-h);slot.lineTo(x-r,z+h);slot.absarc(x,z+h,r,Math.PI,0,true);slot.lineTo(x+r,z-h);slot.absarc(x,z-h,r,0,-Math.PI,true);trayShape.holes.push(slot);
 }
 const trayGeo=new THREE.ExtrudeGeometry(trayShape,{depth:.015,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:6});trayGeo.rotateX(Math.PI/2);
 const trayPlate=new THREE.Mesh(trayGeo,grilleMetal);trayPlate.position.set(0,.422,.16);trayPlate.castShadow=trayPlate.receiveShadow=true;root.add(trayPlate);

 for(const x of [-.78,.78])for(const z of [-.83,.97])cyl(.14,.15,.12,[x,.04,z],mats.black);
 const warmingPlate=new THREE.Mesh(trayGeo,grilleMetal);warmingPlate.scale.set(.92,1,.48);warmingPlate.position.set(0,3.119,.2);warmingPlate.castShadow=warmingPlate.receiveShadow=true;exterior.add(warmingPlate);
 label('МЕРИДИАМ',.94,[0,2.84,.876],exterior,'#29323a');label('C O F F E E   O N E',.62,[0,2.29,.881],exterior,'#737b79');
 // Recessed button bezels, engraved symbols and discrete indicator lenses.
 function buttonIcon(kind){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle='#e6edf2';x.lineWidth=6;x.lineCap='round';x.lineJoin='round';
  const mug=(ox,oy,scale=1)=>{x.save();x.translate(ox,oy);x.scale(scale,scale);x.beginPath();x.moveTo(30,42);x.lineTo(30,70);x.quadraticCurveTo(30,87,48,87);x.lineTo(61,87);x.quadraticCurveTo(76,87,76,70);x.lineTo(76,42);x.closePath();x.stroke();x.beginPath();x.moveTo(77,48);x.bezierCurveTo(105,42,105,76,77,72);x.moveTo(23,98);x.lineTo(86,98);x.stroke();x.restore();};
  if(kind===0)mug(0,-10);else if(kind===1){mug(-6,3,.78);mug(32,-18,.78);}else if(kind===2){for(const a of [38,64,90]){x.beginPath();x.moveTo(a,98);x.bezierCurveTo(a-24,77,a+24,57,a,32);x.stroke();}}else{x.beginPath();x.arc(64,67,34,-Math.PI*.3,Math.PI*1.3);x.stroke();x.beginPath();x.moveTo(64,20);x.lineTo(64,61);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});
 }
 box(1.57,.31,.018,[0,2.53,.879],new THREE.MeshPhysicalMaterial({color:'#10171d',metalness:.3,roughness:.26,clearcoat:.4}),exterior,.04);
 const buttons=[];const faceMat=new THREE.MeshPhysicalMaterial({color:'#172029',metalness:.55,roughness:.28,clearcoat:.4});
 for(let i=0;i<4;i++){
  const x=-.55+i*.37;
  const seat=cyl(.114,.114,.018,[x,2.53,.882],mats.black,exterior);seat.rotation.x=Math.PI/2;
  const b=cyl(.103,.108,.045,[x,2.53,.907],mats.chrome,exterior);b.rotation.x=Math.PI/2;b.userData.action='start';buttons.push(b);
  const face=cyl(.088,.088,.018,[x,2.53,.931],faceMat,exterior);face.rotation.x=Math.PI/2;face.userData.action='start';buttons.push(face);
  const icon=new THREE.Mesh(new THREE.PlaneGeometry(.125,.125),buttonIcon(i));icon.position.set(x,2.53,.942);icon.userData.action='start';exterior.add(icon);buttons.push(icon);
  cyl(.008,.008,.008,[x,2.38,.882],new THREE.MeshBasicMaterial({color:i===3?'#b8d9c8':'#8b9a9e'}),exterior).rotation.x=Math.PI/2;
 }
 // Panel seams and captive screws follow the parent shell through the cutaway.
 const screwGeometry=new THREE.CylinderGeometry(.023,.023,.009,20);const slotGeometry=new THREE.BoxGeometry(.025,.002,.003);
 function screw(parent,x,y,z,side=false){const assembly=new THREE.Group();assembly.position.set(x,y,z);if(side)assembly.rotation.y=Math.PI/2;parent.add(assembly);const head=new THREE.Mesh(screwGeometry,mats.chrome);head.rotation.x=Math.PI/2;assembly.add(head);const slot=new THREE.Mesh(slotGeometry,mats.black);slot.position.z=.006;assembly.add(slot);}
 for(const x of [-.82,.82])for(const y of [-.27,.27])screw(fascia,x,y,.055);
 for(const wall of [shell[0],shell[1]]){
  const side=wall===shell[1]?1:-1;
  for(const y of [-1.18,1.18])for(const z of [-.65,.65])screw(wall,side*.06,y,z,true);
  for(let i=0;i<7;i++)box(.002,.022,.24,[side*.058,.8-i*.065,-.45],mats.black,wall,.004);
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
 box(1.6,.028,.012,[0,.22,1.225],mats.steel,root,.006);
 // Recessed warm task light under the fascia, visible in the original reference.
 const taskLightDiffuser=box(1.22,.012,.035,[0,2.235,.83],new THREE.MeshBasicMaterial({color:'#ffe0ad'}),root,.004);taskLightDiffuser.castShadow=false;
 const taskLight=new THREE.RectAreaLight('#ffd19b',55,1.2,.035);taskLight.position.set(0,2.22,.82);taskLight.lookAt(0,.42,.64);root.add(taskLight);
 // Lowered perimeter gives the removable drip grate a visible lip.
 for(const x of [-.84,.84])box(.035,.06,1.78,[x,.4,.16],mats.chrome,root,.012);
 box(1.7,.06,.035,[0,.4,1.04],mats.chrome,root,.012);
 const groupNeck=cyl(.22,.25,.16,[0,2.22,.61],mats.steel,exterior);box(.85,.055,.56,[0,2.31,.59],mats.dark,exterior,.025);
 const group=new THREE.Mesh(new THREE.LatheGeometry([[0,-.145],[.27,-.145],[.30,-.13],[.30,-.09],[.32,-.075],[.32,.09],[.35,.105],[.35,.145],[0,.145]].map(p=>new THREE.Vector2(...p)),64),mats.chrome.clone());group.position.set(0,2.06,.61);group.castShadow=true;root.add(group);cyl(.37,.37,.08,[0,1.91,.61],mats.steel);const groupCut=new THREE.Group();internals.add(groupCut);cyl(.26,.28,.11,[0,2.04,.61],mats.hot,groupCut);for(let i=0;i<13;i++){const a=i*2.4;span([Math.sin(a)*.19,2.02,.61+Math.cos(a)*.19],[Math.sin(a)*.19,1.8,.61+Math.cos(a)*.19],.008,mats.cold,groupCut)}
 const portafilter=new THREE.Group();root.add(portafilter);const basket=new THREE.Mesh(new THREE.LatheGeometry([[0,-.1],[.24,-.1],[.3,.1],[.275,.1],[.23,-.07],[0,-.07]].map(p=>new THREE.Vector2(...p)),48),mats.chrome.clone());portafilter.add(basket);const rim=new THREE.Mesh(new THREE.TorusGeometry(.295,.019,12,48),mats.steel);rim.rotation.x=Math.PI/2;rim.position.y=.105;portafilter.add(rim);const grounds=cyl(.26,.23,.055,[0,.085,0],mats.coffee,portafilter);grounds.visible=false;
 const handleProfile=[[0,0],[.074,0],[.085,.1],[.10,.22],[.115,.62],[.11,.72],[.085,.76],[0,.76]].map(p=>new THREE.Vector2(...p));
 const handle=new THREE.Mesh(new THREE.LatheGeometry(handleProfile,48),mats.black);handle.rotation.x=Math.PI/2;handle.position.set(0,-.015,.36);handle.castShadow=true;portafilter.add(handle);
 span([0,0,.19],[0,-.015,.48],.075,mats.chrome,portafilter);
 const handleCollar=cyl(.089,.089,.035,[0,-.015,.49],mats.steel,portafilter);handleCollar.rotation.x=Math.PI/2;
 for(const x of [-.29,.29])box(.095,.065,.12,[x,.035,0],mats.steel,portafilter,.014);
 const spouts=[[-.13,-.22,.03],[.13,-.22,.03]];tube([[-.13,-.22,.03],[-.13,-.15,.03],[0,-.12,0],[.13,-.15,.03],[.13,-.22,.03]],.035,mats.chrome,portafilter);
 const puckCut=box(.52,.15,.03,[0,1.77,.91],mats.coffee,internals,.01);const infuse=[];for(let i=0;i<11;i++)infuse.push(box(.012,.17,.015,[-.22+i*.044,1.8,.934],mats.hot.clone(),internals,.003));
 // Steam and independent hot-water outlets.
 tube([[.83,2.21,.65],[1.02,2.13,.78],[1.13,1.62,1.02],[1.12,1.02,1.12]],.036,mats.chrome);cyl(.065,.065,.29,[1.1,1.62,1.01],mats.black);cyl(.052,.04,.14,[1.12,.95,1.12],mats.chrome);cyl(.11,.11,.12,[.84,2.2,.68],mats.steel).rotation.z=Math.PI/2;
 tube([[.55,2.12,.7],[.55,1.95,.84],[.38,1.81,.9]],.028,mats.chrome);const waterOutlet=new THREE.Vector3(.38,1.81,.9);
 // Glazed porcelain espresso cup, matching the original presentation reference.
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#e9e7e1',roughness:.22,metalness:0,clearcoat:.36,clearcoatRoughness:.18});
 const cup=new THREE.Group();root.add(cup);
 const profile=[[0,0],[.15,0],[.22,.018],[.25,.055],[.282,.38],[.281,.425],[.261,.43],[.252,.39],[.228,.09],[.19,.065],[0,.065]].map(p=>new THREE.Vector2(...p));
 const cupMesh=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(96).map(p=>new THREE.Vector2(Math.max(0,p.x),Math.max(0,p.y))),96),porcelain);cup.add(cupMesh);cupMesh.castShadow=cupMesh.receiveShadow=true;
 const cupHandle=tube([[.269,.35,0],[.40,.365,0],[.46,.285,0],[.44,.17,0],[.37,.115,0],[.245,.13,0]],.029,porcelain,cup);
 const coffee=cyl(.24,.21,.01,[0,.075,0],mats.coffee,cup);const crema=cyl(.24,.24,.008,[0,.082,0],mats.crema,cup);
 const cupFoot=new THREE.Mesh(new THREE.TorusGeometry(.184,.012,10,64),porcelain);cupFoot.rotation.x=Math.PI/2;cupFoot.position.y=.008;cup.add(cupFoot);
 const cupMark=label('МЕРИДИАМ',.28,[0,.225,.268],cup,'#b7b5ad');cupMark.rotation.x=-.08;
 // Fine crema mottling, attached to the liquid surface and following the fill level.
 const cremaCanvas=document.createElement('canvas');cremaCanvas.width=cremaCanvas.height=256;const cremaCtx=cremaCanvas.getContext('2d');cremaCtx.fillStyle='#b77d3d';cremaCtx.fillRect(0,0,256,256);let cremaSeed=49;const rand=()=>{cremaSeed=(Math.imul(cremaSeed,1664525)+1013904223)>>>0;return cremaSeed/4294967296;};
 for(let i=0;i<1800;i++){const x=rand()*256,y=rand()*256;cremaCtx.fillStyle=i%4?'rgba(236,191,113,.23)':'rgba(82,43,17,.15)';cremaCtx.beginPath();cremaCtx.arc(x,y,.4+rand()*2.6,0,Math.PI*2);cremaCtx.fill();}
 const cremaMap=new THREE.CanvasTexture(cremaCanvas);cremaMap.colorSpace=THREE.SRGBColorSpace;mats.crema.map=cremaMap;mats.crema.color.set('#ffffff');mats.crema.roughness=.6;
 // Tools start on countertop, never attached to invisible hands.
 // Open glass pitcher with a formed pouring lip, attached handle and visible water meniscus.
 const pitcher=new THREE.Group();root.add(pitcher);
 const pitcherProfile=[[0,0],[.20,0],[.25,.022],[.27,.065],[.275,.55],[.285,.65],[.277,.675],[.261,.665],[.255,.55],[.25,.075],[.20,.055],[0,.055]].map(p=>new THREE.Vector2(...p));
 const pitcherGeometry=new THREE.LatheGeometry(new THREE.SplineCurve(pitcherProfile).getPoints(80).map(p=>new THREE.Vector2(Math.max(0,p.x),Math.max(0,p.y))),80);
 const jugVertices=pitcherGeometry.attributes.position;
 for(let i=0;i<jugVertices.count;i++){const x=jugVertices.getX(i),y=jugVertices.getY(i),z=jugVertices.getZ(i),radius=Math.hypot(x,z);const lip=Math.max(0,Math.min(1,(y-.50)/.17))*Math.pow(Math.max(0,z/(radius||1)),16);jugVertices.setXYZ(i,x,y+lip*.018,z+lip*.095);}
 pitcherGeometry.computeVertexNormals();const jugGlass=mats.glass.clone();jugGlass.depthWrite=false;const pitcherBody=new THREE.Mesh(pitcherGeometry,jugGlass);pitcher.add(pitcherBody);
 tube([[.265,.55,0],[.40,.55,0],[.47,.46,0],[.47,.21,0],[.39,.13,0],[.265,.15,0]],.022,mats.chrome,pitcher);
 const jugWaterMaterial=new THREE.MeshPhysicalMaterial({color:'#bfd5dc',roughness:.12,metalness:0,transparent:true,opacity:.055,depthWrite:false});
 const pitcherWater=new THREE.Mesh(new THREE.CylinderGeometry(.25,.245,.4,64,1,true),jugWaterMaterial);pitcherWater.position.y=.255;pitcher.add(pitcherWater);
 const waterSurface=new THREE.Mesh(new THREE.CircleGeometry(.249,64),new THREE.MeshPhysicalMaterial({color:'#c5e2e7',roughness:.06,metalness:.12,transparent:true,opacity:.10,depthWrite:false,side:THREE.DoubleSide}));waterSurface.rotation.x=-Math.PI/2;waterSurface.position.y=.201;pitcher.add(waterSurface);
 const meniscus=new THREE.Mesh(new THREE.TorusGeometry(.247,.0025,6,64),waterSurface.material.clone());meniscus.material.opacity=.28;meniscus.rotation.x=Math.PI/2;meniscus.position.y=.201;pitcher.add(meniscus);
 const tamper=new THREE.Group();root.add(tamper);cyl(.25,.25,.08,[0,.04,0],mats.chrome,tamper);const grip=new THREE.Mesh(new THREE.LatheGeometry([[0,.08],[.085,.08],[.075,.16],[.10,.25],[.145,.32],[.15,.38],[.12,.43],[.06,.455],[0,.46]].map(p=>new THREE.Vector2(...p)),48),mats.wood);grip.castShadow=true;tamper.add(grip);cyl(.105,.105,.025,[0,.09,0],mats.chrome,tamper);
 const spoon=new THREE.Group();root.add(spoon);cyl(.16,.12,.1,[0,0,0],mats.chrome,spoon);span([0,0,0],[.65,0,0],.025,mats.chrome,spoon);const spoonCoffee=cyl(.14,.1,.04,[0,.06,0],mats.coffee,spoon);
 const bowlProfile=[[0,0],[.17,0],[.23,.04],[.28,.16],[.275,.19],[.255,.18],[.21,.07],[0,.055]].map(p=>new THREE.Vector2(...p));const beansBowl=new THREE.Mesh(new THREE.LatheGeometry(bowlProfile,48),ceramic);beansBowl.position.set(-1.8,.025,-.2);beansBowl.castShadow=true;root.add(beansBowl);cyl(.25,.23,.025,[-1.8,.185,-.2],mats.coffee);
 // Engineering arrangement: reservoir -> pump -> thermoblock -> distribution -> group.
 const tank=new THREE.Group();root.add(tank);tank.position.set(.51,2.26,-.6);box(.58,1.48,.49,[0,0,0],mats.glass,tank,.04);const tankWater=box(.51,1.2,.42,[0,-.1,0],mats.water,tank,.02);const tankLid=box(.62,.06,.53,[.51,3.135,-.6],mats.dark,root,.02);
 const pump=new THREE.Group();internals.add(pump);pump.position.set(.48,.72,-.3);const pumpBody=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.58,40,1,false,Math.PI/2,Math.PI),mats.copper);pump.add(pumpBody);pumpBody.rotation.z=Math.PI/2;span([-.4,0,0],[-.3,0,0],.07,mats.chrome,pump);span([.3,0,0],[.4,0,0],.07,mats.chrome,pump);const piston=cyl(.105,.105,.12,[.02,0,0],mats.steel,pump);piston.rotation.z=Math.PI/2;const pumpSpring=[];for(let i=0;i<9;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.208,.009,8,32),mats.copper);ring.rotation.y=Math.PI/2;ring.position.x=-.22+i*.055;pump.add(ring);pumpSpring.push(ring)}
 const chamberMat=mats.cold.clone();chamberMat.transparent=true;chamberMat.opacity=.3;chamberMat.depthWrite=false;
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
 hexFitting([-.23,-.3,.22],[0,1,0],heater);hexFitting([.23,.3,.22],[0,1,0],heater);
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
  const materials=[];node.traverse(mesh=>{if(!mesh.isMesh)return;mesh.material=mesh.material.clone();if(mesh.material.emissive)materials.push({material:mesh.material,color:mesh.material.emissive.clone(),intensity:mesh.material.emissiveIntensity});});
  return {name,materials,amount:0,color:new THREE.Color(name==='heater'?'#d98a37':name==='group'?'#cda368':'#65b5cb')};
 });
 const routes={intake:tube([[.51,1.55,-.6],[.63,.9,-.55],[.85,.72,-.3],[.75,.72,-.3]],.025,mats.cold,internals),pump:tube([[.2,.72,-.3],[.11,.87,.15],[.27,1.23,.3]],.025,mats.cold,internals),hot:tube([[.73,1.83,.3],[.75,2,.3],[.5,2.15,.3]],.025,mats.hot,internals),group:tube([[.5,2.15,.3],[.22,2.2,.42],[0,2.15,.61]],.025,mats.hot,internals),water:tube([[.5,2.15,.3],[.65,2.12,.5],[.55,2.12,.7]],.021,mats.hot,internals),steam:tube([[.5,2.15,.3],[.8,2.28,.35],[.83,2.21,.65]],.021,mats.hot,internals)};
 for(const pipe of Object.values(routes)){const curve=pipe.userData.curve;for(const t of [0,1])hexFitting(curve.getPoint(t).toArray(),curve.getTangent(t).toArray());}
 for(const pipe of Object.values(routes)){pipe.material=pipe.material.clone();pipe.material.transparent=true;pipe.material.depthWrite=false;}
 const tracePoints=[
 [[.51,2.65,-.6],[.51,1.55,-.6],[.63,.9,-.55],[.85,.72,-.3]],
 [[.85,.72,-.3],[.48,.72,-.3],[.2,.72,-.3],[.11,.87,.15],[.27,1.23,.3]],
 [[.27,1.23,.3],[.7,1.31,.3],[.3,1.43,.3],[.7,1.55,.3],[.3,1.67,.3],[.73,1.83,.3]],
 [[.73,1.83,.3],[.75,2,.3],[.5,2.15,.3]],
 [[.5,2.15,.3],[.22,2.2,.42],[0,2.15,.61],[0,1.82,.61],[0,1.66,.64],[-.13,1.55,.64]],
 [[-.13,1.55,.64],[-.13,1.1,.64],[-.13,.72,.64]]
 ];
 const traceCurves=tracePoints.map(points=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))));
 const traceBeacon=new THREE.Mesh(new THREE.SphereGeometry(.045,20,12),new THREE.MeshBasicMaterial({color:'#c9f2fc'}));internals.add(traceBeacon);
 const traceTrail=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),new THREE.MeshBasicMaterial({color:'#9bdbe9',transparent:true,opacity:1-i/12}));internals.add(m);traceTrail.push(m);}
 const routeNames=['intake','pump','hot','hot','group',null];
 const markers=[];for(const [name,pipe] of Object.entries(routes)){for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.07,8),new THREE.MeshBasicMaterial({color:name==='intake'||name==='pump'?'#c5ecf1':'#ffe0a2'}));internals.add(m);markers.push({m,pipe,i,name})}}
 const liquidStreams=[];for(const x of [-.13,.13]){const stream=cyl(.012,.015,1,[x,1,.64],mats.coffee);stream.visible=false;liquidStreams.push(stream)}const drops=[-.13,.13].map(x=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.013,12,8),mats.coffee);m.scale.y=1.5;root.add(m);return m;});const waterStream=cyl(.009,.009,1,[.38,1,.9],mats.water);waterStream.visible=false;
 const pouringWater=cyl(.017,.017,1,[0,1,0],mats.water);pouringWater.visible=false;const groundsFall=cyl(.04,.04,.4,[0,1,0],mats.coffee);groundsFall.visible=false;const grains=new THREE.InstancedMesh(new THREE.SphereGeometry(.012,6,4),mats.coffee,48);grains.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(grains);const grainDummy=new THREE.Object3D();
 const steamTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();const steamSprites=[];for(let i=0;i<12;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTexture,color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));root.add(m);steamSprites.push(m)}
 const anchors={tank:new THREE.Vector3(.51,3.08,-.6),pump:new THREE.Vector3(.5,.72,-.05),heater:new THREE.Vector3(.5,1.55,.32),valve:new THREE.Vector3(.5,2.25,.3),group:new THREE.Vector3(0,1.9,.83),cup:new THREE.Vector3(0,.9,.7),start:new THREE.Vector3(.55,2.53,.95)};
 const homes={portafilter:new THREE.Vector3(-1.7,.22,.85),pitcher:new THREE.Vector3(1.75,.02,-.5),tamper:new THREE.Vector3(-1.4,0,1.4),spoon:new THREE.Vector3(-1.95,.3,-.2),cup:new THREE.Vector3(1.85,.02,1.1)};
 const fitted=new THREE.Vector3(0,1.77,.61),cupHome=new THREE.Vector3(0,.423,.66);const smooth=t=>t*t*(3-2*t);const lerp=(a,b,t)=>a.clone().lerp(b,smooth(Math.max(0,Math.min(1,t))));
 let quality='high',currentCamera='hero',pendingOrbit=false,heroCached=false;
 let camTarget=new THREE.Vector3(),camPos=new THREE.Vector3(),cutAmount=0,free=false,lastFrame=0,frames=0,fps=0;
 const look=new THREE.Vector3(),focusPoint=new THREE.Vector3();
 function setCamera(key='hero',explore=false){
  heroCached=false;currentCamera=key||'hero';free=false;pendingOrbit=explore;controls.enabled=false;
  const frame=cameraFrame(currentCamera,mobile());
  const center=root.localToWorld(new THREE.Vector3(...frame.target));
  focusPoint.copy(center);camTarget.copy(center);camPos.copy(center).add(new THREE.Vector3(...frame.offset));
  camera.fov=frame.fov;camera.clearViewOffset();
  camera.setViewOffset(innerWidth,innerHeight,mobile()?0:-innerWidth*.19,mobile()?innerHeight*.21:0,innerWidth,innerHeight);
  camera.updateProjectionMatrix();
 }
 scene.traverse(mesh=>{if(mesh.isMesh&&(mesh.material?.transmission>0||mesh.material?.transparent&&mesh.material.opacity<.5))mesh.castShadow=false;});
 // Capture the actual kitchen once for nearby metal and glass reflections.
 // The machine is excluded to avoid self-reflection feedback; animation keeps this probe static.
 const reflectionTarget=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType});
 const reflectionCamera=new THREE.CubeCamera(.1,40,reflectionTarget);reflectionCamera.position.set(0,1.6,0);
 const backgroundBeforeProbe=scene.background;scene.background=env;scene.backgroundRotation.copy(scene.environmentRotation);root.visible=false;
 reflectionCamera.update(renderer,scene);root.visible=true;scene.background=backgroundBeforeProbe;
 const reflectionFilter=new THREE.PMREMGenerator(renderer);const kitchenReflection=reflectionFilter.fromCubemap(reflectionTarget.texture);
 const reflectedMaterials=new Set();root.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.isMeshStandardMaterial&&!reflectedMaterials.has(m)){m.envMap=kitchenReflection.texture;m.envMapIntensity=m.transmission>0?.45:1.15;m.envMapRotation.set(0,0,0);m.needsUpdate=true;reflectedMaterials.add(m);}}}});
 reflectionTarget.dispose();reflectionFilter.dispose();

 setCamera();camera.position.copy(camPos);look.copy(camTarget);camera.lookAt(look);
 function update(s,dt){if(s.index===0&&!s.explore&&heroCached)return;const index=s.index,p=s.progress,t=s.time;const isTrace=index===19,isQuiz=index===20;const prep=index<=6;const inside=s.explore?s.inside:(index>=7&&index<=13||[17,18].includes(index)&&p<.45||isTrace||isQuiz);cutAmount=THREE.MathUtils.damp(cutAmount,inside?1:0,4,dt);
 shell.forEach((m,i)=>{m.material.transparent=cutAmount>.01;m.material.opacity=1-cutAmount*([0,3].includes(i)?.35:i===4?.55:.9);m.material.depthWrite=m.material.opacity>.95;m.visible=!(i===1&&cutAmount>.94);m.castShadow=cutAmount<.1});internals.visible=cutAmount>.02;group.material.transparent=cutAmount>.01;group.material.opacity=1-cutAmount*.85;group.material.depthWrite=cutAmount<.1;basket.material.transparent=cutAmount>.01;basket.material.opacity=1-cutAmount*.8;
 for(const [name,obj] of Object.entries({portafilter,pitcher,tamper,spoon,cup}))obj.position.copy(homes[name]);pitcher.rotation.set(0,0,0);portafilter.rotation.set(0,0,0);tamper.rotation.set(0,0,0);spoon.rotation.set(0,0,0);tankLid.position.set(.51,3.135,-.6);pouringWater.visible=false;groundsFall.visible=false;grains.visible=false;
 const completed=n=>index>n||(index===n&&p>=1);const running=n=>index===n&&s.acting;
 const ready= index===0||index>=7||s.explore;const lightOn=index===0||index>6||index===6&&s.acting||s.explore;taskLightDiffuser.visible=lightOn;taskLight.intensity=lightOn?55:0;toolContacts.visible=index===0;
 if(ready||completed(4))portafilter.position.copy(fitted);if(ready||completed(5))cup.position.copy(cupHome);
 grounds.visible=ready||completed(2)||running(2)&&p>.45;const groundHeight=index===2?.09*Math.min(1,Math.max(0,(p-.35)/.35)):index===3?.09-.03*p:completed(3)? .06:.09;grounds.scale.y=Math.max(.01,groundHeight/.055);grounds.position.y=.02+groundHeight/2;spoonCoffee.visible=!completed(2);
 const waterLevel=ready?.8:completed(1)?.8:running(1)?Math.min(.8,Math.max(.03,(p-.25)*1.5)):.03;tankWater.scale.y=Math.max(.02,waterLevel-(index>=9?Math.min(.16,(index-9+p)*.022):0));tankWater.position.y=-.7+.6*tankWater.scale.y;
 if(running(1)){const q=Math.min(p*3,1);pitcher.position.copy(lerp(homes.pitcher,new THREE.Vector3(.51,3.2,-1.35),p<.7?q:1-(p-.7)/.3));pitcher.rotation.x=p>.2&&p<.75?.7*Math.sin((p-.2)/.55*Math.PI):0;tankLid.position.x+=Math.sin(Math.PI*p)*.85;pouringWater.visible=p>.3&&p<.65;pitcher.updateMatrixWorld(true);const pourStart=pitcher.localToWorld(new THREE.Vector3(0,.688,.37)),pourEnd=new THREE.Vector3(.51,3.02,-.6);root.worldToLocal(pourStart);const pourDirection=pourStart.clone().sub(pourEnd);pouringWater.position.copy(pourStart).add(pourEnd).multiplyScalar(.5);pouringWater.scale.y=pourDirection.length();pouringWater.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),pourDirection.normalize());}
 if(running(2)){spoon.position.copy(lerp(homes.spoon,new THREE.Vector3(-1.7,1,.85),p<.7?Math.min(p*3,1):1-(p-.7)/.3));spoon.rotation.z=Math.sin(Math.PI*p)*-.6;grains.visible=p>.35&&p<.7;spoon.updateMatrixWorld(true);const source=root.worldToLocal(spoon.localToWorld(new THREE.Vector3(0,-.02,0))),destination=portafilter.position.clone().add(new THREE.Vector3(0,.08,0));for(let i=0;i<48;i++){const u=(t*1.8+i/48)%1;grainDummy.position.copy(source).lerp(destination,u);grainDummy.position.x+=Math.sin(i*17)*.055;grainDummy.position.z+=Math.cos(i*11)*.055;grainDummy.scale.set(1,.7,1);grainDummy.updateMatrix();grains.setMatrixAt(i,grainDummy.matrix);}grains.instanceMatrix.needsUpdate=true;spoonCoffee.visible=p<.5;}
 if(running(3)){const target=homes.portafilter.clone().add(new THREE.Vector3(0,.11,0));const q=p<.35?p/.35:p>.7?(1-p)/.3:1;tamper.position.copy(lerp(homes.tamper,target,q));tamper.position.y+=Math.sin(Math.PI*q)*.65;}
 if(running(4)){portafilter.position.copy(lerp(homes.portafilter,fitted,Math.min(p*1.4,1)));portafilter.rotation.y=(1-smooth(p))*.55;}
 if(running(5)){cup.position.copy(lerp(homes.cup,cupHome,p));cup.position.y+=Math.sin(p*Math.PI)*.35;}
 pitcherWater.scale.y=running(1)?1-.7*Math.min(1,Math.max(0,(p-.3)/.35)):index===0||!completed(1)?1:.3;pitcherWater.position.y=.055+.2*pitcherWater.scale.y;waterSurface.position.y=meniscus.position.y=.056+.4*pitcherWater.scale.y;waterSurface.rotation.x=-Math.PI/2-pitcher.rotation.x;meniscus.rotation.x=Math.PI/2-pitcher.rotation.x;
 const pumping=index>=9&&index<=14||[17,18].includes(index)||isTrace&&s.traceIndex>=1||isQuiz&&s.quizSolved&&s.quizTime<6;
 const cycle=Math.sin(t*3),delivery=cycle>0;
 piston.position.x=.02+(pumping?Math.cos(t*3)*.09:0);
 pumpSpring.forEach((ring,i)=>{ring.position.x=-.22+i*(.055+(pumping?Math.cos(t*3)*.005:0));});
 checkValves[0].position.x=-.26-(pumping&&delivery?.045:0);checkValves[1].position.x=.26+(pumping&&!delivery?.045:0);
 const valveOpen=index>=11&&index<=14||[17,18].includes(index)||isTrace&&s.traceIndex>=3;
 const lift=valveOpen?.1:0;valveRod.position.y=.13+lift;valveSeal.position.y=-.05+lift;
 mats.hot.emissiveIntensity=(index>=8&&index<=14||[17,18].includes(index)||isTrace)?.35:.05;heatWire.material.emissive.set('#d96619');heatWire.material.emissiveIntensity=(index>=8&&index<=14||[17,18].includes(index)||isTrace)?.7:.02;
 for(const [name,pipe] of Object.entries(routes)){
  const active=isTrace?name===routeNames[s.traceIndex]:isQuiz?pumping&&['intake','pump'].includes(name):pumping&&(name==='intake'||name==='pump'&&(index>=10||isQuiz)||name==='hot'&&index>=10||name==='group'&&index>=11&&index<=14||name==='water'&&index===17||name==='steam'&&index===18);
  pipe.material.opacity=active?.95:.22;pipe.material.emissiveIntensity=active?.4:.03;
 }
 for(const marker of markers){
  const active=routes[marker.name].material.opacity>.9;
  marker.m.visible=active&&internals.visible&&!isTrace;
  const u=(t*.16+marker.i/5)%1;marker.m.position.copy(marker.pipe.userData.curve.getPoint(u));marker.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),marker.pipe.userData.curve.getTangent(u).normalize());
 }
 traceBeacon.visible=isTrace;traceTrail.forEach(m=>m.visible=isTrace);
 if(isTrace){
  const curve=traceCurves[s.traceIndex],u=s.traceLocal;
  traceBeacon.position.copy(curve.getPoint(u));
  const color=s.traceIndex<2?'#b8e6ef':s.traceIndex<4||s.traceIndex===4&&traceBeacon.position.y>1.77?'#f3c17a':'#bf8b54';
  traceBeacon.material.color.set(color);
  traceTrail.forEach((m,i)=>{m.position.copy(curve.getPoint(Math.max(0,u-i*.023)));m.material.color.set(color);});
 }
 const extraction=index===13||index===14;const brew=index<13?0:index===13?p*.32:index===14?.32+p*.68:1;let amount=(index>=13&&index!==18||s.explore)?brew:0;if(index===0)amount=1;if(index===17)amount=1+p;if(index===16||index===18||isTrace||isQuiz||s.explore)amount=s.resultAmount;
 const level=.065+Math.min(amount,1)*.22+Math.max(0,Math.min(amount,2)-1)*.1;coffee.visible=amount>0;crema.visible=amount>0;coffee.scale.y=Math.max(.01,(level-.07)/.01);coffee.position.y=.07+(level-.07)/2;crema.position.y=level;const radius=.216+level*.09;coffee.scale.x=coffee.scale.z=radius/.24;crema.scale.x=crema.scale.z=radius/.24;
 liquidStreams.forEach((stream,i)=>{stream.visible=extraction&&(index===14?p<.92:p>.12);const top=1.55,bottom=cupHome.y+level;stream.position.set(i? .13:-.13,(top+bottom)/2,.64);stream.scale.set(.9+Math.sin(t*11+i)*.08,top-bottom,.9+Math.sin(t*9+i)*.06);});
 drops.forEach((drop,i)=>{drop.visible=index===13&&p<.15;const u=(t*2+i*.45)%1;drop.position.set(i?.13:-.13,1.55-u*(1.55-cupHome.y-level),.64);});
 infuse.forEach((m,i)=>{m.visible=index===12||index===13||s.explore||isTrace&&s.traceIndex===4;m.scale.y=index===13?Math.max(.1,p):.2;m.material.opacity=.8;});
 waterStream.visible=index===17&&p>.12&&p<.9;const wt=waterOutlet.y,wb=cupHome.y+level;const waterEnd=new THREE.Vector3(.12,wb,.66),waterDelta=waterOutlet.clone().sub(waterEnd);waterStream.position.copy(waterOutlet).add(waterEnd).multiplyScalar(.5);waterStream.scale.y=waterDelta.length();waterStream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),waterDelta.normalize());
 steamSprites.forEach((m,i)=>{m.visible=index===18;const u=(t*.35+i/12)%1;m.position.set(1.12+Math.sin(u*5+i)*.08,.88+u*.75,1.12+u*.35);m.scale.setScalar(.08+u*.35);m.material.opacity=index===18?.2*(1-u):0;});
 // Gentle, continuous handoff of attention between physical mechanisms.
 const glowNode=inside?(currentCamera==='extraction'?'group':currentCamera):null;
 for(const node of nodeGlow){
  node.amount=THREE.MathUtils.damp(node.amount,node.name===glowNode?1:0,4,dt);
  for(const entry of node.materials){
   entry.material.emissive.copy(entry.color).lerp(node.color,node.amount);
   entry.material.emissiveIntensity=entry.intensity+node.amount*.28;
  }
 }
 // highlight action meshes without adding game-like neon
 for(const b of buttons)b.position.z=b.userData.baseZ??(b.userData.baseZ=b.position.z);if(index===6&&s.acting)for(const b of buttons)b.position.z-=.018;
 if(!free){camera.position.lerp(camPos,1-Math.exp(-dt*2.5));look.lerp(camTarget,1-Math.exp(-dt*2.5));camera.lookAt(look);}else controls.update();if(pendingOrbit&&!free&&camera.position.distanceTo(camPos)<.03){free=true;controls.enabled=true;controls.target.copy(camTarget);}
 heroCached=index===0&&!s.explore&&cutAmount<.001&&camera.position.distanceTo(camPos)<.001&&look.distanceTo(camTarget)<.001;renderer.info.reset();bokeh.enabled=index!==0;bokeh.uniforms.focus.value=camera.position.distanceTo(focusPoint);bokeh.uniforms.aperture.value=inside?.0011:.00045;if(index===0||mobile()||quality==='balanced')renderer.render(scene,camera);else composer.render();frames++;if(performance.now()-lastFrame>1000){fps=frames*1000/(performance.now()-lastFrame);frames=0;lastFrame=performance.now();}
 }
 function project(v){const a=root.localToWorld(v.clone()).project(camera);return{x:(a.x*.5+.5)*innerWidth,y:(-.5*a.y+.5)*innerHeight,visible:a.z<1&&a.z>-1};}
 function actionPoint(index){const map={1:anchors.tank,2:portafilter.position,3:tamper.position,4:portafilter.position,5:cup.position,6:anchors.start};return project(map[index]||anchors.group)}
 const ray=new THREE.Raycaster();function hit(event,index){const pt=new THREE.Vector2(event.clientX/innerWidth*2-1,-event.clientY/innerHeight*2+1);ray.setFromCamera(pt,camera);const choices={1:[tankLid,tank],2:[portafilter,spoon],3:[tamper],4:[portafilter],5:[cup],6:buttons};return ray.intersectObjects(choices[index]||[],true).length>0;}
 renderer.domElement.addEventListener('webglcontextrestored',()=>{heroCached=false;});
 addEventListener('resize',()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='balanced'?1:mobile()?1.5:1.8));composer.setPixelRatio(renderer.getPixelRatio());renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;setCamera(currentCamera,pendingOrbit);camera.updateProjectionMatrix()});
 return{renderStudy:()=>({scene,camera,root,mats,pitcherWater,pitcherBody,waterSurface,meniscus,contact,propContactMaterial}),setQuality(value){heroCached=false;quality=value;renderer.setPixelRatio(Math.min(devicePixelRatio,value==='balanced'?1:mobile()?1.5:1.8));renderer.shadowMap.enabled=value!=='balanced';renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);},update,setCamera,actionPoint,project,anchors,hit,renderer,stats:()=>({fps:Math.round(fps),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures}),get free(){return free}};
}
