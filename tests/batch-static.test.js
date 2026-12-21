import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial,BufferAttribute} from '../vendor/three.module.js';
import {batchStaticSiblings} from '../src/batch-static.js';
const setup=()=>{const parent=new Group(),material=new MeshStandardMaterial();const meshes=Array.from({length:4},(_,i)=>{const mesh=new Mesh(new BoxGeometry(1,1,1),material);mesh.position.x=i*2;mesh.geometry.setAttribute('uv1',new BufferAttribute(mesh.geometry.attributes.uv.array.slice(),2));parent.add(mesh);return mesh;});return{parent,meshes};};
test('static batches preserve positions, normals, UV sets and material identity',()=>{
 const {parent,meshes}=setup();const expected=meshes.flatMap(m=>{m.updateMatrix();return [...m.geometry.toNonIndexed().applyMatrix4(m.matrix).attributes.position.array];});
 const result=batchStaticSiblings(parent);assert.deepEqual(result,{batches:1,removedDraws:3});const batch=parent.children.at(-1);
 assert.deepEqual([...batch.geometry.toNonIndexed().attributes.position.array],expected);assert.equal(batch.geometry.attributes.uv1.count,batch.geometry.attributes.position.count);assert.equal(batch.material,meshes[0].material);assert.ok(batch.geometry.attributes.position.count<expected.length/3);assert.ok(meshes.every(m=>!m.visible));
});
test('excluded animated object retains its identity and can move independently',()=>{
 const {parent,meshes}=setup(),moving=meshes[0],geometry=moving.geometry;batchStaticSiblings(parent,new Set([moving]));moving.position.y=4;
 assert.equal(moving.parent,parent);assert.equal(moving.geometry,geometry);assert.equal(moving.visible,true);assert.equal(parent.children.at(-1).position.y,0);
});
test('transparent and different shadow-state meshes are not folded into opaque batches',()=>{
 const {parent,meshes}=setup();meshes[0].material=meshes[0].material.clone();meshes[0].material.transparent=true;meshes[1].castShadow=true;
 assert.deepEqual(batchStaticSiblings(parent),{batches:1,removedDraws:1});
 assert.deepEqual(meshes.map(m=>m.visible),[true,true,false,false]);
 assert.equal(parent.children.at(-1).castShadow,false);
});

test('frozen batch local matrices still follow an animated parent without changing vertices',()=>{
 const {parent}=setup();batchStaticSiblings(parent);const batch=parent.children.at(-1);
 const vertices=[...batch.geometry.attributes.position.array];parent.position.set(4,2,1);parent.updateMatrixWorld(true);
 assert.equal(batch.matrixAutoUpdate,false);assert.equal(batch.matrixWorld.elements[12],4);assert.equal(batch.matrixWorld.elements[13],2);
 assert.deepEqual([...batch.geometry.attributes.position.array],vertices);
});
