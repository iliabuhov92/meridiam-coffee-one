import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {hollowTube,perforatedDisc,groundsGeometry,variableHandle} from '../src/detail-geometry.js';
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
function cast(geometry,origin,direction){const mesh=new THREE.Mesh(geometry,material);mesh.updateMatrixWorld();return new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...direction)).intersectObject(mesh);}
test('nozzle has an unobstructed bore and a solid annular wall',()=>{
 const g=hollowTube([[0,0,0],[0,.5,0],[0,1,0]],.035,.025);
 assert.equal(cast(g,[0,2,0],[0,-1,0]).length,0);
 assert.ok(cast(g,[.03,2,0],[0,-1,0]).length>0);
 assert.ok(cast(g,[.2,.5,0],[-1,0,0]).length>0);
});
test('filter perforations are physical openings, with solid metal between them',()=>{
 const g=perforatedDisc(.14,[[0,0,.01],[.05,0,.008]],.004);
 assert.equal(cast(g,[0,.5,0],[0,-1,0]).length,0);
 assert.equal(cast(g,[.05,.5,0],[0,-1,0]).length,0);
 assert.ok(cast(g,[.025,.5,0],[0,-1,0]).length>0);
});
test('grounds form a shallow mound and generated handle normals stay finite',()=>{
 const g=groundsGeometry(.25,.025),center=cast(g,[0,1,0],[0,-1,0])[0],edge=cast(g,[.24,1,0],[0,-1,0])[0];
 assert.ok(center.point.y>edge.point.y);assert.ok(center.point.y-edge.point.y<.006);
 const h=variableHandle([[.26,.35,0],[.4,.36,0],[.46,.28,0],[.37,.115,0],[.24,.13,0]],.029);
 for(const attribute of Object.values(h.attributes))assert.ok(Array.from(attribute.array).every(Number.isFinite));
});
