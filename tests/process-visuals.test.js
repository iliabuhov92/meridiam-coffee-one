import test from 'node:test';
import assert from 'node:assert/strict';
import {streamVertex,valveLift,pumpValveTravel,waterImpact,focusWeights} from '../src/process-visuals.js';
import {createSceneGestures} from '../showcase/scene-gestures.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test('water detail stays connected at both ends and its transverse motion remains bounded',()=>{
 for(let t=0;t<10;t+=.13)for(let i=0;i<=100;i++){
  const y=.5-i/100,q=streamVertex(.017,y,0,t);
  near(q[1],y);assert.ok(Math.abs(q[0]-.017)<.004);assert.ok(Math.abs(q[2])<.002);
  if(i===0||i===100){near(q[0],.017);near(q[2],0);}
  assert.deepEqual(q,streamVertex(.017,y,0,t));
 }
});
test('valve opens continuously, settles exactly, and pump check valves never teleport',()=>{
 near(valveLift(11,0,true),0);near(valveLift(11,1,true),.1);near(valveLift(12,0,true),.1);near(valveLift(10,1,false),0);
 let previous=0;for(let i=0;i<=1000;i++){const value=valveLift(11,i/1000,true);assert.ok(value>=previous&&value<=.1);previous=value;}
 for(let x=-1;x<1;x+=.001){const a=pumpValveTravel(x),b=pumpValveTravel(x+.001);a.forEach((v,i)=>{assert.ok(v>=0&&v<=.045);assert.ok(Math.abs(v-b[i])<.0002);});}
});
test('water impact stays within reservoir and becomes invisible when pouring stops',()=>{
 for(let i=0;i<3;i++)for(let t=0;t<10;t+=.1){const r=waterImpact(i,t,1);assert.ok(r.radius<=.082);assert.ok(r.opacity>=0&&r.opacity<=.24);near(waterImpact(i,t,0).opacity,0);}
});
test('node focus transfers continuously and reversing restores unhighlighted exterior',()=>{
 const p=createSceneGestures();p.navigate(8);for(let i=0;i<80;i++)p.tick(1/60);
 near(p.frame().state.scrubFocus.heater,1);p.navigate(9);
 near(p.frame().state.scrubFocus.heater,1);near(p.frame().state.scrubFocus.pump,0);
 for(let i=0;i<60;i++){p.tick(1/60);const w=p.frame().state.scrubFocus;near(w.heater+w.pump,1);}
 near(p.frame().state.scrubFocus.pump,1);
 p.navigate(0);for(let i=0;i<60;i++)p.tick(1/60);
 assert.deepEqual(p.frame().state.scrubFocus,focusWeights('hero'));
});
