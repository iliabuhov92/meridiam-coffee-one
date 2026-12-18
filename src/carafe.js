import * as THREE from '../vendor/three.module.js';
export async function loadCarafe(){
 const r=await fetch(new URL('../assets/models/carafe.bin?v=details-04',import.meta.url));if(!r.ok)throw Error('Carafe mesh unavailable');
 const b=await r.arrayBuffer(),h=new Uint32Array(b,0,2),v=h[0],i=h[1];
 if(b.byteLength!==8+v*24+i*4)throw Error('Invalid carafe mesh');
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b,8,v*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(b,8+v*12,v*3),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b,8+v*24,i),1));g.computeBoundingSphere();return g;
}
export const INNER_FLOOR=.046;
export const LIP={y:.86,z:.30};
const profile=[[.046,.22],[.05,.28],[.058,.289],[.085,.289],[.13,.280],[.21,.263],[.32,.239],[.43,.215],[.54,.194],[.64,.178],[.71,.177],[.78,.184],[.835,.193]];
export function radiusAt(y){if(y<.046||y>.835)return 0;for(let i=1;i<profile.length;i++){const [h,r]=profile[i], [a,b]=profile[i-1];if(y<=h)return b+(r-b)*(y-a)/(h-a);}return .193;}
export function liquidVolume(level,tilt=0){
 if(Math.abs(tilt)<1e-7){
  let volume=0;
  for(let i=1;i<profile.length;i++){
   const [a,r0]=profile[i-1],[b,r1]=profile[i],end=Math.min(level,b);
   if(end<=a)break;
   const h=end-a,k=(r1-r0)/(b-a);
   volume+=Math.PI*(r0*r0*h+r0*k*h*h+k*k*h*h*h/3);
  }
  return volume;
 }
 let sum=0;const dy=(.835-.046)/128;
 for(let i=0;i<128;i++){const y=.046+(i+.5)*dy,r=radiusAt(y);let area;
  if(Math.abs(tilt)<1e-7)area=y<=level?Math.PI*r*r:0;
  else{const z=(y-level)/Math.abs(tilt);area=z>=r?0:z<=-r?Math.PI*r*r:r*r*Math.acos(z/r)-z*Math.sqrt(r*r-z*z);}
  sum+=area*dy;
 }return sum;
}
export const FULL_VOLUME=liquidVolume(.43);
export function levelForVolume(volume,tilt){let a=-2,b=2;for(let i=0;i<24;i++){const m=(a+b)/2;if(liquidVolume(m,tilt)<volume)a=m;else b=m;}return(a+b)/2;}
export function pouringPose(fraction,mix){const volume=FULL_VOLUME*fraction;let a=0,b=1.4;for(let i=0;i<22;i++){const angle=(a+b)/2,t=Math.tan(angle);if(liquidVolume(LIP.y-LIP.z*t,t)>volume)a=angle;else b=angle;}const angle=(a+b)*.5*mix;return {angle,level:levelForVolume(volume,Math.tan(angle))};}
export function surfaceCenter(level,tilt){let lo=1,hi=-1;for(let i=0;i<=256;i++){const z=-.31+i*.62/256;if(Math.abs(z)<radiusAt(level+z*tilt)){lo=Math.min(lo,z);hi=Math.max(hi,z);}}return hi>=lo?(lo+hi)/2:0;}
export function surfaceRadius(angle,level,tilt,centerZ=0){let a=0,b=.65;for(let i=0;i<22;i++){const m=(a+b)/2,x=m*Math.cos(angle),z=centerZ+m*Math.sin(angle),y=level+z*tilt;if(Math.hypot(x,z)<=radiusAt(y)&&y>=.046&&y<=.835)a=m;else b=m;}return (a+b)/2;}
export function updateSurface(geometry,level,tilt){const p=geometry.attributes.position,centerZ=surfaceCenter(level,tilt);p.setXYZ(0,0,-centerZ,0);const n=p.count-2;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=surfaceRadius(-a,level,tilt,centerZ);p.setXYZ(i+1,r*Math.cos(a),-centerZ+r*Math.sin(a),0);}p.needsUpdate=true;geometry.computeBoundingSphere();}

// Precompute the fixed presentation path once; avoid nested volume solves every frame.
const clamp01=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);
const path=Array.from({length:257},(_,i)=>{
 const p=i/256,f=1-.7*clamp01((p-.3)/.35);
 const mix=p<.3?ease(clamp01((p-.16)/.14)):p<.65?1:1-ease(clamp01((p-.65)/.18));
 return pouringPose(f,mix);
});
export function preparationPose(progress){const x=clamp01(progress)*256,i=Math.min(255,Math.floor(x)),t=x-i;return{angle:path[i].angle*(1-t)+path[i+1].angle*t,level:path[i].level*(1-t)+path[i+1].level*t};}

// A narrow curved lip follows the real water/wall intersection, including tilt.
export function updateMeniscus(geometry,surface,radius=.0018){
 const p=geometry.attributes.position,edge=surface.attributes.position;
 const segments=edge.count-2,rings=geometry.parameters.radialSegments;
 for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){
  const a=j/rings*Math.PI*2,x=edge.getX(i+1),y=edge.getY(i+1);
  const dx=x-edge.getX(0),dy=y-edge.getY(0),length=Math.hypot(dx,dy)||1;
  const inset=radius*(1+Math.cos(a));
  p.setXYZ(j*(segments+1)+i,x-dx/length*inset,y-dy/length*inset,radius*Math.sin(a));
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
}
