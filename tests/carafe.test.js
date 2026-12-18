import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {INNER_FLOOR,FULL_VOLUME,liquidVolume,pouringPose,LIP,updateSurface,updateMeniscus,radiusAt} from '../src/carafe.js';
test('tapered carafe conserves volume during lift and reaches the lip while pouring',()=>{
 for(const f of [1,.7,.3])for(const mix of [0,.5,1]){
  const {angle,level}=pouringPose(f,mix),tilt=Math.tan(angle);
  assert.ok(Math.abs(liquidVolume(level,tilt)/FULL_VOLUME-f)<.012);
  if(mix===1)assert.ok(Math.abs(level+LIP.z*tilt-LIP.y)<.00001);
 }
});
test('water surface remains inside tapered walls even when axis intercept is below the floor',()=>{
 for(const f of [1,.7,.3]){
  const {angle,level}=pouringPose(f,1),tilt=Math.tan(angle),g=new THREE.CircleGeometry(.3,96);
  updateSurface(g,level,tilt);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=-p.getY(i),y=level+z*tilt;
   assert.ok(Number.isFinite(x+y+z));
   assert.ok(y>=INNER_FLOOR-1e-5&&y<=.835+1e-5);
   assert.ok(Math.hypot(x,z)<=radiusAt(Math.max(INNER_FLOOR,Math.min(.835,y)))+1e-5);
  }
 }
});

test('cached presentation trajectory preserves liquid volume and keeps pour attached to lip',async()=>{
 const {preparationPose}=await import('../src/carafe.js');
 for(let i=0;i<=100;i++){
  const p=i/100,pose=preparationPose(p),f=1-.7*Math.max(0,Math.min(1,(p-.3)/.35));
  assert.ok(Math.abs(liquidVolume(pose.level,Math.tan(pose.angle))/FULL_VOLUME-f)<.012);
  if(p>=.31&&p<=.64)assert.ok(Math.abs(pose.level+LIP.z*Math.tan(pose.angle)-LIP.y)<.002);
 }
});

test('meniscus follows the water edge without leaving a disconnected circular ring',()=>{
 const surface=new THREE.CircleGeometry(.3,96),ring=new THREE.TorusGeometry(.3,.002,16,96);
 for(const fraction of [1,.7,.3])for(const mix of [0,.5,1]){
  const {angle,level}=pouringPose(fraction,mix);
  updateSurface(surface,level,Math.tan(angle));updateMeniscus(ring,surface);
  const p=ring.attributes.position,edge=surface.attributes.position;
  for(let j=0;j<=16;j++)for(let i=0;i<=96;i++){
   const k=j*97+i,dx=p.getX(k)-edge.getX(i+1),dy=p.getY(k)-edge.getY(i+1);
   assert.ok(Math.hypot(dx,dy)<=.003601);
   assert.ok(Math.abs(p.getZ(k))<=.001801);
   assert.ok(Number.isFinite(ring.attributes.normal.getX(k)));
  }
 }
});
