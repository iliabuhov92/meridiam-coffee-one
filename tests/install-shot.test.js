import {gunzipSync} from 'node:zlib';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installPose,installCamera,installCuesBetween,INSTALL_CUES,INSTALL_DURATION} from '../src/install-shot.js';
import {Story} from '../src/story.js';
import * as THREE from '../vendor/three.module.js';

const near=(a,b,e=2e-6)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('browser Bezier channels reproduce 501 independently evaluated Blender poses',()=>{
 const frames=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/install-poses.json.gz',import.meta.url))));
 assert.equal(frames.length,501);
 for(const f of frames){
  const object=installPose(f.p),camera=installCamera(f.p),portrait=installCamera(f.p,true);
  const actual=[...object.position,object.rotation[1],...camera.position,...camera.target,...portrait.position,...portrait.target];
  const expected=[...f.position,f.yaw,...f.cameraPosition,...f.cameraTarget,...f.portraitPosition,...f.portraitTarget];
  actual.forEach((v,i)=>near(v,expected[i]));
 }
});
test('insertion is axial, rotation waits for seating, final pose is held',()=>{
 for(let i=660;i<=1000;i++){
  const p=i/1000,pose=installPose(p);
  near(pose.position[0],0);near(pose.position[2],.61);
  if(p<INSTALL_CUES.turn)near(pose.rotation[1],-.48);
  if(p>=INSTALL_CUES.lock){near(pose.position[1],1.77);near(pose.rotation[1],0);}
 }
});
test('camera is outside the machine and stops before the locking turn on both layouts',()=>{
 for(const mobile of [false,true])for(let i=0;i<=1000;i++){
  const c=installCamera(i/1000,mobile);
  assert.ok([...c.position,...c.target,c.fov].every(Number.isFinite));
  assert.ok(c.position[2]>3.5);
  if(i>=840){const end=installCamera(1,mobile);c.position.forEach((v,k)=>near(v,end.position[k]));c.target.forEach((v,k)=>near(v,end.target[k]));}
 }
});
test('pausing freezes object and camera; restarting produces the original shot',()=>{
 const s=new Story();s.go(4);s.act();s.tick(s.leadRemaining+INSTALL_DURATION*.6);
 const before=[installPose(s.progress),installCamera(s.progress)];s.paused=true;s.tick(10);
 assert.deepEqual([installPose(s.progress),installCamera(s.progress)],before);
 s.go(4);assert.equal(s.progress,0);assert.equal(s.acting,false);
 assert.deepEqual(installPose(s.progress),installPose(0));
});
test('recorded contact cues fire once per crossing, never on pause, seek-back or another stage',()=>{
 for(const [name,p] of Object.entries(INSTALL_CUES)){
  const prev={index:4,progress:p-.001},now={index:4,progress:p,acting:true};
  assert.deepEqual(installCuesBetween(prev,now),[name]);
  assert.deepEqual(installCuesBetween(now,now),[]);
  assert.deepEqual(installCuesBetween(prev,{...now,frozen:true}),[]);
  assert.deepEqual(installCuesBetween(prev,{...now,index:5}),[]);
  assert.deepEqual(installCuesBetween(now,{...now,progress:0}),[]);
 }
});
test('full basket and handle stay inside portrait frame throughout the shot',()=>{
 const points=[];
 for(const z of [.36,.6,.9,1.14])for(const x of [-.12,.12])for(const y of [-.135,.105])points.push([x,y,z]);
 for(let a=0;a<32;a++)for(const y of [-.22,.124])points.push([Math.sin(a/32*Math.PI*2)*.345,y,Math.cos(a/32*Math.PI*2)*.345]);
 const camera=new THREE.PerspectiveCamera(39,390/844,.05,80);camera.setViewOffset(390,844,0,844*.21,390,844);
 for(let i=0;i<=1000;i++){
  const p=i/1000,pose=installPose(p),shot=installCamera(p,true);
  camera.position.fromArray(shot.position);camera.lookAt(new THREE.Vector3(...shot.target));camera.updateMatrixWorld();
  for(const v of points){
   const projected=new THREE.Vector3(...v).applyEuler(new THREE.Euler(...pose.rotation)).add(new THREE.Vector3(...pose.position)).multiply(new THREE.Vector3(1.12,.94,1)).project(camera);
   assert.ok(projected.x>-.98&&projected.x<.98,`horizontal crop at ${p}: ${projected.x}`);
   assert.ok(projected.y>.05&&projected.y<.75,`overlap with caption/header at ${p}: ${projected.y}`);
  }
 }
});
