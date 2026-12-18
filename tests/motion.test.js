import test from 'node:test';
import assert from 'node:assert/strict';
import {pose,HOMES,FITTED,CUP_SEAT,GRAINS,GRAIN_COUNT,grainAt,doseAmounts,DURATIONS,CUES,tampCompression,pourPhase,lidOpen,brewFlow} from '../src/motion.js';
import {soundActivity} from '../src/audio.js';
import {readFileSync} from 'node:fs';
import {preparationPose} from '../src/carafe.js';
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
const vectorNear=(a,b,e)=>a.forEach((v,i)=>near(v,b[i],e));
const distBox=(p,lo,hi)=>Math.hypot(...p.map((v,i)=>Math.max(lo[i]-v,0,v-hi[i])));
const rotate=(p,a)=>[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];
test('preparation endpoints agree with adjacent resting states, including rotations',()=>{
 const names=['','pitcher','spoon','tamper','portafilter','cup'];
 for(let stage=1;stage<=5;stage++){
  vectorNear(pose(stage,0).position,HOMES[names[stage]]);vectorNear(pose(stage,0).rotation,[0,0,0]);
  vectorNear(pose(stage,1).position,stage===4?FITTED:stage===5?CUP_SEAT:HOMES[names[stage]]);vectorNear(pose(stage,1).rotation,[0,0,0]);
  const d=1e-5;assert.ok(Math.hypot(...pose(stage,d).position.map((v,i)=>(v-pose(stage,0).position[i])/d))<.01);
  assert.ok(Math.hypot(...pose(stage,1-d).position.map((v,i)=>(v-pose(stage,1).position[i])/d))<.01);
 }
});
test('whole cup and portafilter proxies clear both side walls and the steam tip throughout transit',()=>{
 const walls=[[-1.0,-.89],[.89,1.0]];
 for(const stage of [4,5])for(let step=0;step<=2000;step++){
  const p=step/2000,q=pose(stage,p);
  // Basket + locking ears + full handle; cup body + outer handle.
  const samples=stage===4?[[[0,0,0],.345],[[0,-.015,.55],.115],[[0,-.015,.85],.12],[[0,-.015,1.08],.12]]:[[[0,.22,0],.29],[[.40,.25,0],.09]];
  for(const [offset,r] of samples){const rotated=rotate(offset,q.rotation[1]),center=q.position.map((v,i)=>v+rotated[i]);
   for(const [left,right] of walls){const distance=distBox(center,[left,.24,-1.03],[right,3.05,.67]);assert.ok(distance>r+.008,`stage ${stage}, p=${p}, wall clearance ${distance-r}`);}
   if(stage===5){const distance=distBox(center,[1.065,.88,1.065],[1.175,1.1,1.175]);assert.ok(distance>r+.008,`cup hits steam tip at ${p}: ${distance-r}`);}
  }
 }
});
test('tamper descends along the basket axis, compresses only during pressure and lifts vertically',()=>{
 for(let i=0;i<=1000;i++){const p=i/1000,q=pose(3,p);if(q.position[1]<.5&&p>.2&&p<.85){near(q.position[0],HOMES.portafilter[0]);near(q.position[2],HOMES.portafilter[2]);}
  if(p<CUES.tamp)near(tampCompression(p),0);
 }
 near(pose(3,CUES.tamp).position[1],HOMES.portafilter[1]+.11);
 near(pose(3,.59).position[1],HOMES.portafilter[1]+.075);
});
test('coffee accelerates downward and lands inside basket once, with conserved dose',()=>{
 for(let i=0;i<GRAIN_COUNT;i++){
  const g=GRAINS[i],land=(g.birth+g.flight)/DURATIONS[2];
  vectorNear(grainAt(i,land).position,g.end,1e-7);
  assert.ok(Math.hypot(g.end[0]-HOMES.portafilter[0],g.end[2]-HOMES.portafilter[2])<.20);
  const positions=[.1,.2,.3].map(f=>grainAt(i,(g.birth+g.flight*f)/DURATIONS[2]).position[1]);assert.ok(positions[0]-positions[1]<positions[1]-positions[2]);
  assert.equal(grainAt(i,1).visible,false);assert.equal(grainAt(i,1).landed,true);
 }
 let previous=0;for(let i=0;i<=100;i++){const d=doseAmounts(i/100);assert.ok(d.landed>=previous);assert.ok(d.remaining+d.landed<=1+1e-10);previous=d.landed;}
 assert.deepEqual(doseAmounts(0),{remaining:1,landed:0});assert.deepEqual(doseAmounts(1),{remaining:0,landed:1});
});
test('pour remains above machine, with lid open and water recording only during visible transfer',()=>{
 for(let i=0;i<=1000;i++){const p=i/1000,q=pourPhase(p),position=pose(1,p).position;
  if(q>.3&&q<.65){assert.ok(position[1]>3.5);near(lidOpen(p),1);assert.ok(soundActivity({index:1,acting:true,progress:p}).water);}
  if(position[0]<1.4&&p>.02)assert.ok(position[1]>3.45);
 }
});
test('espresso flows continuously through the stage boundary and fades before stopping',()=>{
 near(brewFlow(13,1),brewFlow(14,0));near(brewFlow(13,0),0);near(brewFlow(14,1),0);
 assert.ok(brewFlow(14,.85)>brewFlow(14,.9));
});
test('actual carafe vertices clear upper cabinets and closed machine during lift, pour and return',()=>{
 const data=readFileSync(new URL('../assets/models/carafe.bin',import.meta.url));
 const count=data.readUInt32LE(0),vertices=Array.from({length:count},(_,i)=>[0,1,2].map(c=>data.readFloatLE(8+(i*3+c)*4)));
 for(let step=0;step<=500;step++){
  const p=step/500,q=pose(1,p),a=preparationPose(pourPhase(p)).angle,b=q.rotation[1];
  for(const v of vertices){const y=v[1]*Math.cos(a)-v[2]*Math.sin(a),z=v[1]*Math.sin(a)+v[2]*Math.cos(a),x=v[0]*Math.cos(b)+z*Math.sin(b);
   const world=[x+q.position[0],y+q.position[1],-v[0]*Math.sin(b)+z*Math.cos(b)+q.position[2]];
   assert.ok(!(world[1]>3.75&&world[2]<-1.31),'carafe enters upper shelf');
   assert.ok(!(world[0]>-1&&world[0]<1&&world[1]<3.15&&world[2]>-1.04&&world[2]<.88),'carafe enters machine');
  }
 }
});
