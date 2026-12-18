import test from 'node:test';
import assert from 'node:assert/strict';
import {createScrollDirector,phaseSeconds} from '../showcase/scroll-director.js';
import {SCROLL_PHASES,SCROLL_LENGTH,readingStops} from '../showcase/scroll-pacing.js';
import {SEGMENTS} from '../showcase/scroll-model.js';
const finish=d=>{let n=0;while(d.busy&&n++<10000)d.tick(1/60);assert.ok(n<10000);};
test('a huge wheel gesture starts exactly one scene; continuous momentum never queues the next',()=>{
 const d=createScrollDirector();assert.ok(d.input(100000,0));
 let now=0;while(d.busy){now+=16.667;d.input(100000,now);d.tick(1/60);}
 assert.equal(d.frame().segment,1);
 const end=d.position;
 for(let i=0;i<100;i++){now+=16;d.input(10000,now);d.tick(.016);}
 assert.equal(d.position,end);assert.equal(d.busy,false);
 assert.ok(d.input(80,now+500));finish(d);assert.equal(d.frame().segment,2);
});
test('movements take twice source time and explanation holds take at least three seconds',()=>{
 for(const s of SEGMENTS.slice(1)){
  const phases=SCROLL_PHASES.filter(p=>p.segment===s.index);
  const actionSeconds=phases.filter(p=>p.kind==='action').reduce((n,p)=>n+phaseSeconds(p),0);
  assert.ok(Math.abs(actionSeconds-s.duration*2)<1e-5);
  for(const p of phases.filter(p=>p.kind==='read'||p.kind==='inspect'))assert.ok(phaseSeconds(p)>=3);
 }
 const d=createScrollDirector();d.seek(readingStops[1]);d.play(1);
 const before=d.frame().state;for(let i=0;i<120;i++)d.tick(1/60);
 assert.deepEqual(d.frame().state,before);
});
test('pause and long scheduling gaps cannot skip a scene or spend its reading time',()=>{
 const d=createScrollDirector();d.play(1);d.tick(.016);
 d.togglePause();const p=d.position;for(let i=0;i<100;i++)d.tick(100);
 assert.equal(d.position,p);assert.equal(d.input(99999,1000),false);
 d.togglePause();d.tick(3600);assert.ok(d.position-p<.001);assert.ok(d.busy);
});
test('explicit navigation cancels the old scene; reverse playback returns to its exact boundary',()=>{
 const d=createScrollDirector();d.play(1);d.tick(.05);d.seek(readingStops[3]);
 assert.equal(d.busy,false);assert.equal(d.frame().chapter,3);
 const p=d.position;d.tick(10);assert.equal(d.position,p);
 d.seek(0);d.play(1);finish(d);const end1=d.position;
 d.play(1);finish(d);assert.equal(d.frame().segment,2);
 d.play(-1);finish(d);assert.ok(Math.abs(d.position-end1)<1e-12);
 d.play(1);finish(d);assert.equal(d.frame().segment,2);
});
test('all fifteen scenes are reachable individually and the final boundary releases scrolling',()=>{
 const d=createScrollDirector();
 for(let i=1;i<=15;i++){assert.ok(d.play(1));finish(d);assert.equal(d.frame().segment,i);}
 assert.equal(d.position,1);assert.equal(d.play(1),false);
 for(let i=15;i>=1;i--){assert.ok(d.play(-1));finish(d);}
 d.play(-1);assert.equal(d.position,0);assert.equal(d.play(-1),false);
});
test('small trackpad deltas accumulate into one gesture and both camera vectors remain continuous',()=>{
 const d=createScrollDirector();assert.equal(d.input(10,0),false);assert.equal(d.input(10,10),false);assert.equal(d.input(20,20),true);
 d.seek(readingStops[2]);d.play(1);
 let before=d.frame().state.scrubCamera,maxJump=0;
 while(d.busy){d.tick(1/60);const after=d.frame().state.scrubCamera;
  for(const key of ['position','target'])maxJump=Math.max(maxJump,Math.hypot(...after[key].map((v,i)=>v-before[key][i])));
  before=after;
 }
 assert.ok(maxJump<.1,`maximum movement per frame ${maxJump}`);
});
