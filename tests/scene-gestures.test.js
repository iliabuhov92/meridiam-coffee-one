import test from 'node:test';
import assert from 'node:assert/strict';
import {createGestureLatch,createSceneGestures,actionSeconds,CAMERA_SECONDS,OPENING_SECONDS,chapterScenes} from '../showcase/scene-gestures.js';
const run=(p,seconds)=>{for(let i=0;i<Math.ceil(seconds*60);i++)p.tick(1/60);};
test('one short gesture performs water by itself and remains on the finished scene',()=>{
 const p=createSceneGestures();p.input(18,0);assert.equal(p.index,1);
 run(p,2);assert.ok(Math.abs(p.frame().state.progress-1.1/6.8)<1e-6);
 run(p,5.72);assert.equal(p.moving,false);assert.equal(p.index,1);assert.ok(p.frame().state.progress>.99999);
 const end=p.frame();run(p,30);assert.deepEqual(p.frame(),end);
});
test('strong and weak gestures use exactly the same timing; inertia never queues scenes',()=>{
 const a=createSceneGestures(),b=createSceneGestures();a.input(16,0);b.input(100000,0);
 for(let i=1;i<600;i++){
  b.input(100000*Math.exp(-i/50),i*1000/60);a.tick(1/60);b.tick(1/60);
  assert.deepEqual(b.frame(),a.frame());
 }
 assert.equal(b.index,1);
});
test('a new gesture interrupts water immediately, without waiting for its completion',()=>{
 const p=createSceneGestures();p.input(30,0);run(p,1.5);
 assert.ok(p.frame().state.progress<.2);
 const cameras=[p.frame(false).state.scrubCamera,p.frame(true).state.scrubCamera];
 p.input(20,1500);assert.equal(p.index,2);
 for(const [i,mobile] of [false,true].entries())assert.deepEqual(p.frame(mobile).state.scrubCamera,cameras[i]);
 run(p,7);assert.equal(p.index,2);assert.equal(p.moving,false);
 run(p,20);assert.equal(p.index,2);
});
test('a renewed deliberate burst after a decaying tail is recognized before a long idle gap',()=>{
 const latch=createGestureLatch();assert.equal(latch.push(100,0),1);
 for(const [i,delta] of [80,50,30,15,5].entries())assert.equal(latch.push(delta,50+i*50),0);
 assert.equal(latch.push(30,300),1);assert.equal(latch.push(25,316),0);
});
test('small deltas accumulate, direction can reverse, and touch contact rearms independently',()=>{
 const latch=createGestureLatch();assert.equal(latch.push(5,0),0);assert.equal(latch.push(5,16),0);assert.equal(latch.push(5,32),1);
 assert.equal(latch.push(-20,64),-1);assert.equal(latch.push(-20,80),0);
 assert.equal(latch.push(-20,96,{freshContact:true}),-1);
});
test('chapter jumps cancel the old action and each scene respects its individually authored duration',()=>{
 const p=createSceneGestures();p.input(20,0);run(p,1);
 chapterScenes.forEach((index,chapter)=>{p.navigate(index);run(p,(index===1?OPENING_SECONDS:CAMERA_SECONDS)+actionSeconds(index)+.1);assert.equal(p.frame().chapter,chapter);assert.equal(p.moving,false);});
 for(let i=1;i<=15;i++){assert.ok(CAMERA_SECONDS+actionSeconds(i)<8);p.navigate(i);run(p,CAMERA_SECONDS+actionSeconds(i)+.1);assert.equal(p.frame().phase,"settled");}
});
test('reverse to the hero preserves the live camera; page exit is available on a fresh gesture',()=>{
 const p=createSceneGestures();p.input(20,0);run(p,1);
 const camera=p.frame().state.scrubCamera;p.input(-20,1000);
 assert.equal(p.index,0);assert.deepEqual(p.frame().state.scrubCamera,camera);run(p,1);assert.equal(p.moving,false);
 assert.equal(p.input(-20,2000),false);
 p.navigate(15);assert.equal(p.input(20,3000),false);
});

test('a delayed low-amplitude momentum tail does not masquerade as a fresh gesture',()=>{
 const latch=createGestureLatch();assert.equal(latch.push(100,0),1);
 for(const [delta,t] of [[70,16],[40,32],[20,48],[8,64],[5,350],[3,640]])assert.equal(latch.push(delta,t),0);
 assert.equal(latch.push(24,690),1,'fresh strong impulse after the tail');
 assert.equal(latch.push(15,1600),1,'new gentle gesture after a quiet interval');
});
test('small rebound noise does not accumulate unrelated decay history',()=>{
 const latch=createGestureLatch();latch.push(100,0);
 for(const [delta,t] of [[70,40],[40,80],[20,120],[5,160],[10,200],[4,260],[20,300]])assert.equal(latch.push(delta,t),0);
});
test('queued event timestamps preserve gesture spacing during a blocked render',()=>{
 const latch=createGestureLatch();assert.equal(latch.push(30,1000),1);
 for(const t of [1016,1032,1048,1064])assert.equal(latch.push(20,t),0);
 assert.equal(latch.push(30,1400),1);assert.equal(latch.push(40,1300),0,'stale event');
});

test('the entire forward swipe belongs to the page after the last shot, including subpixel deltas',()=>{
 for(const touch of [false,true]){
  const p=createSceneGestures();
  p.select(14,{instant:true});
  p.input(24,0,{freshContact:touch});
  assert.equal(p.index,15);
  assert.equal(p.input(6,16),true,'inertia cannot skip the last shot');
  run(p,CAMERA_SECONDS+actionSeconds(15)+.1);
  assert.equal(p.moving,false);
  for(const [i,d] of [0.1,3,5,7,11,16,4,1].entries()){
   assert.equal(p.input(d,8000+i*16,{freshContact:touch&&i===0}),false);
  }
  assert.equal(p.index,15);
  assert.equal(p.input(-18,8300,{freshContact:touch}),true);
  assert.equal(p.index,14);
  p.input(-18,8316);
  assert.equal(p.index,14);
 }
});
for(const mobile of [false,true])for(const method of ['gesture','link']){
 test('opening cuts between still views under black, '+method+' mobile='+mobile,()=>{
  const p=createSceneGestures(),frame=()=>p.frame(mobile);
  const hero=frame().state.scrubCamera;
  const start=()=>method==='gesture'?p.input(30,0,{freshContact:true}):p.navigate(1);
  start();
  const frames=[frame()];
  for(let i=1;i<=54;i++){p.tick(1/60);frames.push(frame());}
  const fill=frames.at(-1).state.scrubCamera;
  assert.notDeepEqual(hero,fill);
  frames.forEach((f,i)=>{
   assert.deepEqual(f.state.scrubCamera,f.cameraKey==='hero'?hero:fill);
   if(i<26)assert.equal(f.cameraKey,'hero');
   if(i>28)assert.equal(f.cameraKey,'fill');
   if(i>=26&&i<=28)assert.equal(f.visualOpacity,0);
   if(i>0){
    const step=f.visualOpacity-frames[i-1].visualOpacity;
    assert.ok(Math.abs(step)<.061);
    assert.ok(i<=27?step<=0:step>=0);
   }
   assert.ok(f.state.progress<1e-7);
  });
  assert.equal(frames[0].visualOpacity,1);
  assert.equal(frames.at(-1).visualOpacity,1);
  p.tick(1/60);assert.equal(frame().phase,'action');
  assert.deepEqual(frame().state.scrubCamera,fill);
  p.navigate(0);run(p,1);assert.deepEqual(frame().state.scrubCamera,hero);
  start();run(p,.25);assert.deepEqual(frame().state.scrubCamera,hero);
 });
}
test('opening retains brightness when interrupted and covers cut at low FPS',()=>{
 for(const next of [0,2])for(const time of [.2,.45,.7]){
  const p=createSceneGestures();p.navigate(1);run(p,time);
  const dim=p.frame().visualOpacity;
  p.navigate(next);assert.equal(p.frame().visualOpacity,dim);
  run(p,1);assert.equal(p.frame().visualOpacity,1);
 }
 const p=createSceneGestures();p.navigate(1);p.tick(.023);
 let min=1;
 for(let i=0;i<18;i++){p.tick(.05);min=Math.min(min,p.frame().visualOpacity);}
 assert.equal(min,0);
});
