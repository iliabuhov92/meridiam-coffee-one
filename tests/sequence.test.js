import test from 'node:test';
import assert from 'node:assert/strict';
import {TANK_GAIN,ACTION_SECONDS,actionTime,waterTransfer,waterColumn,waterDrop,mechanismSample,routeActivity,wettingColumn,buttonPress,contactCues} from '../src/sequence.js';
import {DURATIONS,lidOpen,pose,CUES,grainAt,GRAINS,doseAmounts} from '../src/motion.js';
import {createSceneGestures,CAMERA_SECONDS,OPENING_SECONDS} from '../showcase/scene-gestures.js';
import {soundActivity} from '../src/audio.js';
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('production actions use authored physical seconds and stay independent of wheel energy',()=>{
 for(const index of [1,2,3,5,6])near(ACTION_SECONDS[index],DURATIONS[index]);
 for(let i=1;i<15;i++)near(actionTime(i,1),actionTime(i+1,0));
 const player=createSceneGestures();player.navigate(2);for(let i=0;i<Math.round((CAMERA_SECONDS+2.6)*60);i++)player.tick(1/60);
 near(player.frame().state.progress,.5,1e-6);
 assert.ok(ACTION_SECONDS.reduce((a,b)=>a+b)+14*CAMERA_SECONDS+OPENING_SECONDS<80);
});
test('both vessels conserve the same transfer and lid stays open through the final drops',()=>{
 let last=0;
 for(let i=0;i<=2000;i++){
  const p=i/2000,s=waterTransfer(p);assert.ok(s.fraction>=last&&s.fraction<=1);last=s.fraction;
  near((1-s.jugFraction)/.7,(s.tankFill-.03)/TANK_GAIN);assert.ok(s.flow>=0&&s.flow<=1);
  if(s.flow>.001){near(lidOpen(p),1);assert.ok(pose(1,p).position[1]>=3.55-1e-7);}
  for(let slot=0;slot<3;slot++){const d=waterDrop(p,slot,1.7);if(d.visible){near(lidOpen(p),1);assert.ok(d.travel>=0&&d.travel<1);}}
 }
 near(waterTransfer(0).fraction,0);near(waterTransfer(1).fraction,1);
 // Derivative of volume follows flow, including smooth start/stop.
 const h=1e-5,derivative=p=>(waterTransfer(p+h).fraction-waterTransfer(p-h).fraction)/(2*h);
 assert.ok(derivative(.331)<derivative(.45)*.01);assert.ok(derivative(.749)<derivative(.55)*.01);
});
test('water has a falling front, draining tail and no suspended final column or drops',()=>{
 const a=waterColumn(.34,1.7),b=waterColumn(.36,1.7);assert.ok(a.head>0&&a.head<b.head&&b.head<1);
 assert.equal(waterColumn(.95,1.7).visible,false);
 for(let i=0;i<3;i++)assert.equal(waterDrop(1,i,1.7).visible,false);
});
test('pump phase and consumption are continuous across explanation cuts; only one check valve opens',()=>{
 for(let index=9;index<=13;index++){
  const a=mechanismSample(index,1,actionTime(index,1)),b=mechanismSample(index+1,0,actionTime(index+1,0));
  near(a.piston,b.piston);near(a.intake,b.intake);near(a.outlet,b.outlet);near(a.used,b.used);
 }
 for(let i=0;i<2000;i++){const s=mechanismSample(9,.5,i/100);assert.ok(!(s.intake>0&&s.outlet>0));}
 const end=mechanismSample(14,1,actionTime(14,1));near(end.power,0);near(end.used,mechanismSample(15,0,actionTime(15,0)).used);
});
test('brewing branch cannot pass flow before valve opening; unused branches remain inactive',()=>{
 for(let i=8;i<=15;i++)for(let n=0;n<=100;n++){
  const p=n/100,m=mechanismSample(i,p,actionTime(i,p));
  for(const name of ['steam','water'])near(routeActivity(name,i,p,m),0);
  if(i<11||i===11&&p===0)near(routeActivity('group',i,p,m),0);
 }
});
test('wetting advances downwards with a fixed top and stays inside the coffee cutaway',()=>{
 for(let i=0;i<11;i++){let h=0;for(let n=0;n<=100;n++){
  const w=wettingColumn(12,n/100,i);assert.ok(w.height>=h);h=w.height;near(w.center+w.height/2,1.885);assert.ok(w.center-w.height/2>=1.715-1e-8);
 }}
});
test('foley triggers only on forward physical contacts, never on seek or repeat selection',()=>{
 const s={index:6,acting:true,progress:CUES.start+.01};assert.deepEqual(contactCues({index:6,progress:0},s),['button']);
 for(const prev of [null,{index:5,progress:0},{index:6,progress:1}])assert.deepEqual(contactCues(prev,s),[]);
 for(const key of ['frozen','explore'])assert.deepEqual(contactCues({index:6,progress:0},{...s,[key]:true}),[]);
 near(buttonPress(0),0);near(buttonPress(1),0);near(buttonPress(CUES.start),.016);
 assert.equal(soundActivity({index:14,progress:1,scrollDriven:true}).pump,false);
 assert.equal(soundActivity({index:14,progress:1,scrollDriven:true}).coffee,false);
});
test('grains settle inside the basket without increasing the dose or freezing airborne at the end',()=>{
 for(let n=0;n<101;n++){const p=n/100,d=doseAmounts(p);assert.ok(d.remaining+d.landed<=1+1e-8);}
 for(let i=0;i<GRAINS.length;i++){const g=GRAINS[i];if(g.settle){const d=grainAt(i,(g.birth+g.flight+g.settle/2)/DURATIONS[2]);assert.ok(d.visible&&!d.landed);near(d.position[1]-g.end[1],.008);}assert.ok(!grainAt(i,1).visible);}
});
