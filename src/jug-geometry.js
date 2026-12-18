import * as THREE from '../vendor/three.module.js';

// Local scene units; shared by the interactive scene and Cycles export.
export const JUG_INNER_RADIUS=.26;
export function createJugGeometry(level=.456){
 const p=new THREE.Path();p.moveTo(0,.008);p.lineTo(.205,.008);
 p.bezierCurveTo(.25,.008,.274,.03,.274,.075);
 p.bezierCurveTo(.274,.23,.278,.48,.282,.643);
 p.bezierCurveTo(.283,.665,.282,.675,.274,.675);
 p.bezierCurveTo(.266,.675,.26,.661,.26,.643);
 p.lineTo(.26,.079);p.bezierCurveTo(.26,.058,.243,.048,.205,.048);p.lineTo(0,.048);
 const body=new THREE.LatheGeometry(p.getPoints(64),128),v=body.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i),r=Math.hypot(x,z);
  const lip=THREE.MathUtils.smoothstep(y,.50,.67)*Math.pow(Math.max(0,z/(r||1)),16);
  v.setXYZ(i,x,y+lip*.018,z+lip*.095);
 }
 body.computeVertexNormals();
 const curve=new THREE.CatmullRomCurve3([[.267,.56,0],[.37,.565,0],[.465,.49,0],[.475,.27,0],[.405,.165,0],[.267,.15,0]].map(p=>new THREE.Vector3(...p)));
 const handle=new THREE.TubeGeometry(curve,96,.038,24,false);
 const hp=Array.from(handle.attributes.position.array),hi=Array.from(handle.index.array);
 for(const [ring,t,reverse] of [[0,0,true],[96,1,false]]){
  const c=curve.getPointAt(t),center=hp.length/3;hp.push(c.x,c.y,c.z);
  for(let j=0;j<24;j++){const a=ring*25+j,b=a+1;hi.push(center,reverse?b:a,reverse?a:b);}
 }
 handle.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));handle.setIndex(hi);
 handle.deleteAttribute('normal');handle.deleteAttribute('uv');handle.computeVertexNormals();
 // Slight overlap with the inner wall avoids an artificial air film in nested dielectrics.
 const w=new THREE.Path();w.moveTo(0,.0478);w.lineTo(.205,.0478);
 w.bezierCurveTo(.243,.0478,.2602,.058,.2602,.079);
 w.lineTo(.2602,level+.002);w.bezierCurveTo(.258,level+.001,.254,level-.001,.250,level-.0015);
 w.lineTo(0,level-.0015);
 const water=new THREE.LatheGeometry(w.getPoints(48),128);
 return {body,handle,water};
}
