import * as THREE from 'three';

// One local room capture, including the visible shapes of the photographic lights.
// Never a flat replacement for the machine: the result is a material reflection map.
export function captureLocalReflection(renderer,scene,position,hidden,size=256,optical=true){
 const states=hidden.map(object=>[object,object.visible]);
 const cards=[];
 const lamps=[];scene.traverse(o=>{if(o.isRectAreaLight&&o.visible&&o.intensity>0)lamps.push(o);});
 for(const lamp of lamps){
  const scale=lamp.getWorldScale(new THREE.Vector3());
  const card=new THREE.Mesh(new THREE.PlaneGeometry(lamp.width*scale.x,lamp.height*scale.y),new THREE.MeshBasicMaterial({color:lamp.color.clone().multiplyScalar(lamp.intensity*2.5),side:THREE.DoubleSide}));
  card.position.copy(lamp.getWorldPosition(new THREE.Vector3()));card.quaternion.copy(lamp.getWorldQuaternion(new THREE.Quaternion()));
  cards.push(card);scene.add(card);
 }
 const target=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType});
 const camera=new THREE.CubeCamera(.03,40,target);camera.position.copy(position);
 const filter=new THREE.PMREMGenerator(renderer);
 try{
  hidden.forEach(o=>o.visible=false);camera.update(renderer,scene);
  if(!optical)return filter.fromCubemap(target.texture);
  const opticalRoom=new THREE.Scene();opticalRoom.background=target.texture;
  // Refraction through the back wall is approximated with tall diffusion cards.
  const opticalCards=[];
  for(const [offset,width,height,gain] of [[[-3,0,2],2.2,5,2.6],[[3,0,1],1.1,4,1.8]]){
   const card=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(gain,gain,gain),side:THREE.DoubleSide}));
   card.position.set(...offset);card.lookAt(0,0,0);opticalRoom.add(card);opticalCards.push(card);
  }
  const result=filter.fromScene(opticalRoom,.025);
  opticalCards.forEach(card=>{card.geometry.dispose();card.material.dispose();});
  return result;
 }finally{
  for(const [object,visible] of states)object.visible=visible;
  for(const card of cards){scene.remove(card);card.geometry.dispose();card.material.dispose();}
  target.dispose();filter.dispose();
 }
}

// Real shadow caster beyond the window. Its foliage texture is generated locally.
// It is invisible to the main camera, but blocks directional daylight.
export function addDaylightOccluder(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const context=canvas.getContext('2d');let seed=923;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 context.fillStyle='#17220f';
 for(let i=0;i<190;i++){
  const x=random()*512,y=random()*512,r=9+random()*23;
  context.save();context.translate(x,y);context.rotate(random()*Math.PI);
  context.beginPath();context.ellipse(0,0,r,r*.4,0,0,Math.PI*2);context.fill();context.restore();
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshStandardMaterial({map,alphaTest:.4,side:THREE.DoubleSide,colorWrite:false,depthWrite:false});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(5,5),material);
 mesh.position.set(-6.35,3.1,-.2);mesh.rotation.y=Math.PI/2;mesh.castShadow=true;
 mesh.userData.lightOccluder=true;scene.add(mesh);return mesh;
}
