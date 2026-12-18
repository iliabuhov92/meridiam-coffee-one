import {DURATIONS} from '../src/motion.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrackpadControl} from '../showcase/trackpad-control.js';
import {SCROLL_PHASES,SCROLL_LENGTH,readingStops} from '../showcase/scroll-pacing.js';
const endOf=i=>SCROLL_PHASES.filter(p=>p.segment===i).at(-1).end/SCROLL_LENGTH;
const stream=(c,seconds,start=0,delta=10000)=>{
 const count=Math.ceil(seconds*60);
 for(let i=0;i<count;i++){c.input(delta,start+i*1000/60);c.tick(1/60,start+i*1000/60);}
 return start+count*1000/60;
};
test('a half-second trackpad flood cannot finish the water action',()=>{
 const c=createTrackpadControl();c.seek(readingStops[1]);stream(c,.5);
 assert.equal(c.frame().segment,1);assert.ok(c.frame().state.progress<.15);
});
test('one continuous gesture stops on one scene boundary, regardless of delta size or duration',()=>{
 const c=createTrackpadControl();let now=stream(c,20);
 assert.equal(c.frame().segment,1);assert.ok(c.frame().boundary);
 assert.ok(Math.abs(c.value-endOf(1))<1e-8);
 now=stream(c,5,now,2);assert.equal(c.frame().segment,1);
 stream(c,20,now+300);assert.equal(c.frame().segment,2);
});
test('source action speed is bounded at 60 Hz and low FPS; a camera and hold cannot bypass the cap',()=>{
 for(const dt of [1/60,1/20,.2]){
  const c=createTrackpadControl();c.seek(readingStops[1]);let elapsed=0,actionStart=null,actionEnd=null;
  for(let i=0;i<5000&&!c.frame().boundary;i++){
   const before=c.frame(),now=i*dt*1000;c.input(50000,now);c.tick(dt,now);elapsed+=dt;
   const after=c.frame();
   if(after.state.progress>0&&actionStart===null)actionStart=elapsed;
   if(after.state.progress>.99999&&actionEnd===null)actionEnd=elapsed;
   if(before.phase==='action'&&after.phase==='action')assert.ok(after.state.progress-before.state.progress<=dt/(DURATIONS[1]*.65)+1e-7);
  }
  assert.ok(actionEnd-actionStart>=DURATIONS[1]*.65-.15,`${dt}: ${actionEnd-actionStart}`);
 }
});
test('a stopped or decaying gesture cannot leave a backlog that later advances the presentation',()=>{
 const c=createTrackpadControl();c.seek(readingStops[1]);let now=stream(c,1);
 for(let i=0;i<30;i++){now+=16;c.input(.1,now);c.tick(.016,now);}
 const stopped=c.value;c.tick(10,now+10000);assert.equal(c.value,stopped);assert.equal(c.moving,false);
 c.input(80,now+11000);c.tick(.016,now+11000);assert.ok(c.value>stopped);
});
test('reverse input, explicit chapter navigation and the page exit stay available',()=>{
 const c=createTrackpadControl();c.seek(endOf(2));stream(c,20,0,-1000);
 assert.ok(Math.abs(c.value-SCROLL_PHASES.find(p=>p.segment===2).start/SCROLL_LENGTH)<1e-8);
 c.seek(readingStops[3]);assert.equal(c.frame().chapter,3);assert.equal(c.moving,false);
 c.seek(1);assert.equal(c.input(100,100000),false);
 c.seek(0);assert.equal(c.input(-100,101000),false);
});
