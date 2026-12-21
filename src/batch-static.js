import {BufferGeometry,BufferAttribute,Mesh} from '../vendor/three.module.js';

// Merge only opaque, stationary siblings using the same material and render state.
// Animated parents remain intact. Excluded meshes keep their identity and geometry.
export function batchStaticSiblings(scene,excluded=new Set()){
 const parents=[];scene.traverse(o=>{if(o.children.length)parents.push(o);});
 let removedDraws=0,batches=0;
 for(const parent of parents){
  const groups=new Map();
  for(const mesh of parent.children){
   const m=mesh.material,g=mesh.geometry;
   if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||!mesh.visible||mesh.children.length||excluded.has(mesh)||!g||!m||Array.isArray(m)||m.transparent||m.transmission>0||Object.keys(g.morphAttributes).length||g.drawRange.start!==0||g.drawRange.count!==Infinity)continue;
   const signature=Object.entries(g.attributes).map(([k,a])=>`${k}:${a.itemSize}:${a.normalized}:${a.array.constructor.name}`).sort().join(',');
   if(Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute))continue;
   const key=[m.uuid,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder,mesh.layers.mask,signature].join('|');
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);
  }
  for(const meshes of groups.values()){
   if(meshes.length<2)continue;
   const geometries=meshes.map(m=>{m.updateMatrix();const g=m.geometry.clone();return g.applyMatrix4(m.matrix);});
   const geometry=new BufferGeometry();
   for(const key of Object.keys(geometries[0].attributes)){
    const first=geometries[0].attributes[key];const values=new first.array.constructor(geometries.reduce((sum,g)=>sum+g.attributes[key].array.length,0));let offset=0;
    for(const g of geometries){values.set(g.attributes[key].array,offset);offset+=g.attributes[key].array.length;}
    geometry.setAttribute(key,new BufferAttribute(values,first.itemSize,first.normalized));
   }
   // Keep shared vertices indexed. Triangle order and all attribute values stay identical.
   const indices=[];let vertexOffset=0;
   for(const g of geometries){const n=g.index?g.index.count:g.attributes.position.count;for(let i=0;i<n;i++)indices.push(vertexOffset+(g.index?g.index.getX(i):i));vertexOffset+=g.attributes.position.count;}
   geometry.setIndex(indices);
   geometry.computeBoundingSphere();geometry.computeBoundingBox();geometries.forEach(g=>g.dispose());
   const original=meshes[0],batch=new Mesh(geometry,original.material);batch.name='static_batch';batch.updateMatrix();batch.matrixAutoUpdate=false;batch.castShadow=original.castShadow;batch.receiveShadow=original.receiveShadow;batch.renderOrder=original.renderOrder;batch.layers.mask=original.layers.mask;
   parent.add(batch);meshes.forEach(m=>{m.visible=false;m.matrixAutoUpdate=false;});batches++;removedDraws+=meshes.length-1;
  }
 }
 return {batches,removedDraws};
}
