import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,CylinderGeometry,MeshStandardMaterial} from '../vendor/three.module.js';
import {PUCK,puckRadius,puckSectionGeometry,puckCutawayState,createPuckCutaway} from '../src/puck-cutaway.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('coffee section stays inside the basket volume and on its internal cut plane',()=>{
 const geometry=puckSectionGeometry(),v=geometry.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
  assert.ok(y>=PUCK.bottom-1e-7&&y<=PUCK.top+1e-7);
  assert.ok(Math.hypot(x,z)<=puckRadius(y)+1e-7);
  near(x*PUCK.nx+z*PUCK.nz,PUCK.section);
 }
 assert.ok(PUCK.top<.105,'coffee is below the retained metal lip');
 assert.ok(PUCK.bottom>-.077,'coffee is above the filter floor');
 geometry.dispose();
});
test('wetting is monotone, complete before extraction, and independent of playback direction',()=>{
 let wet=0;const states=[];
 for(let i=0;i<=1000;i++){const s=puckCutawayState(12,i/1000);assert.ok(s.wet>=wet);wet=s.wet;states.push(s);}
 near(states[0].wet,0);near(states[1000].wet,1);
 for(let i=1000;i>=0;i--)assert.deepEqual(puckCutawayState(12,i/1000),states[i]);
 near(puckCutawayState(13,0).wet,1);
});
test('window closes with the existing camera cut transition, never reopens on an exterior shot',()=>{
 near(puckCutawayState(13,1).open,puckCutawayState(14,0,1).open);
 for(let i=0;i<=100;i++)near(puckCutawayState(14,0,1-i/100).open,1-i/100);
 for(const index of [0,1,2,3,4,5,6,7,8,9,10,11,15])assert.equal(puckCutawayState(index,.5).open,0);
 assert.equal(puckCutawayState(14,.5,0).water,0);
});
test('cutaway belongs to the real portafilter and restores its hidden state on backward navigation',()=>{
 const parent=new Group(),mat=new MeshStandardMaterial(),mesh=()=>new Mesh(new CylinderGeometry(.3,.3,.2),mat);
 const basket=mesh(),group=mesh(),groupCollar=mesh();parent.add(basket);
 const cut=createPuckCutaway({portafilter:parent,basket,group,groupCollar,coffeeMaterial:mat,metalMaterial:mat});
 assert.equal(cut.view.parent,parent);assert.notEqual(basket.material,mat,'other metal parts keep their own material');
 cut.update(12,.6,1);assert.equal(cut.view.visible,true);assert.equal(cut.film.visible,true);
 cut.update(14,0,0);assert.equal(cut.view.visible,false);assert.equal(cut.jets.visible,false);
 cut.update(12,.6,1);assert.equal(cut.view.visible,true);
 cut.update(3,.8,0);assert.equal(cut.view.visible,false);
 for(const jet of cut.jets.children){assert.ok(Math.hypot(jet.position.x,jet.position.z)<.26);assert.ok(jet.position.y>.076&&jet.position.y<.123);}
});
