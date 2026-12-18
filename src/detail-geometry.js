import * as THREE from '../vendor/three.module.js';
export function lathe(points,segments=96){return new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),segments);}
export function combine(geometries){
 const positions=[],normals=[],uvs=[],indices=[];let offset=0;
 for(const g of geometries){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;positions.push(...p.array);normals.push(...n.array);uvs.push(...(uv?.array||new Float32Array(p.count*2)));const ids=g.index?.array||Array.from({length:p.count},(_,i)=>i);for(const i of ids)indices.push(i+offset);offset+=p.count;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeBoundingSphere();return g;
}
export function hollowTube(points,outer,inner,segments=40,sides=24){
 if(!(outer>inner&&inner>0))throw Error('Tube wall must have positive thickness');
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const outside=new THREE.TubeGeometry(curve,segments,outer,sides,false),inside=new THREE.TubeGeometry(curve,segments,inner,sides,false);
 const n=inside.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));const ids=inside.index.array;for(let i=0;i<ids.length;i+=3)[ids[i+1],ids[i+2]]=[ids[i+2],ids[i+1]];
 const pieces=[outside,inside];
 for(const t of [0,1]){const ring=new THREE.RingGeometry(inner,outer,sides),dir=curve.getTangentAt(t).multiplyScalar(t===0?-1:1);ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),dir));const p=curve.getPointAt(t);ring.translate(p.x,p.y,p.z);pieces.push(ring);}
 return combine(pieces);
}
export function perforatedDisc(radius,holes,depth=.004){
 const shape=new THREE.Shape();shape.absarc(0,0,radius,0,Math.PI*2,false);
 for(const [x,y,r] of holes){const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);shape.holes.push(h);}
 const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10});g.rotateX(Math.PI/2);return g;
}
export function variableHandle(points,radius,segments=72,sides=24){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(curve,segments,radius,sides,false),p=g.attributes.position;
 for(let i=0;i<=segments;i++){const t=i/segments,c=curve.getPointAt(t),gain=1+.38*Math.exp(-t*18)+.38*Math.exp(-(1-t)*18)-.1*Math.sin(Math.PI*t);for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*gain,c.y+(p.getY(k)-c.y)*gain,c.z+(p.getZ(k)-c.z)*gain*.88);}}
 g.computeVertexNormals();return g;
}

export function groundsGeometry(radius,depth){
 const g=new THREE.CircleGeometry(radius,96);g.rotateX(-Math.PI/2);g.translate(0,depth/2,0);
 const p=g.attributes.position,uv=g.attributes.uv;
 // A shallow dome with no random motion or changing topology.
 for(let i=0;i<p.count;i++){const r=Math.min(1,Math.hypot(p.getX(i),p.getZ(i))/radius);p.setY(i,depth/2+.005*(1-r*r));uv.setXY(i,p.getX(i)/(radius*2)+.5,p.getZ(i)/(radius*2)+.5);}
 g.computeVertexNormals();const wall=new THREE.CylinderGeometry(radius,radius*.9,depth,96,1,true);return combine([g,wall]);
}

// Filled mound with a rough multi-ring surface and a closed side down to the basket floor.
export function puckGeometry(segments=80,rings=12){
 const positions=[],uv=[],indices=[];
 for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){const r=j/rings,a=i/segments*Math.PI*2,x=r*Math.cos(a),z=r*Math.sin(a),noise=.006*Math.sin(x*87+z*53)*Math.sin(z*91-x*37);positions.push(x,.7+.3*(1-r*r)+noise*r*(1-r),z);uv.push(x*.5+.5,z*.5+.5);}
 for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+segments+1;indices.push(a,a+1,b,a+1,b+1,b);}
 const bottom=positions.length/3;for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2;positions.push(Math.cos(a),0,Math.sin(a));uv.push(i/segments,0);}
 for(let i=0;i<segments;i++){const a=rings*(segments+1)+i,b=bottom+i;indices.push(a,b,a+1,a+1,b,b+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();for(let i=0;i<=segments;i++)g.attributes.normal.setXYZ(i,0,1,0);return g;
}
