import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScrollFollower} from '../showcase/scroll-follower.js';
import {presentationFrame} from '../showcase/scroll-pacing.js';
test('a wheel step is smoothed, reaches only its requested position and never autoplays',()=>{
 const f=createScrollFollower();f.setTarget(.13);f.tick(1/60);
 assert.ok(f.value>0&&f.value<.13);
 for(let i=0;i<11;i++)f.tick(1/60);
 assert.equal(f.value,.13);assert.equal(f.moving,false);
 const held=presentationFrame(f.value).state;
 for(let i=0;i<100;i++)f.tick(60);
 assert.deepEqual(presentationFrame(f.value).state,held);
});
test('continuous scrolling advances without waiting for a scene or reading timer',()=>{
 const f=createScrollFollower();let before=0;
 for(let i=1;i<=120;i++){
  f.setTarget(i/120);f.tick(1/60);assert.ok(f.value>before);before=f.value;
 }
 f.tick(.18);assert.equal(f.value,1);
});
test('reversing the wheel changes direction immediately without queued scenes or overshoot',()=>{
 const f=createScrollFollower();f.setTarget(.7,{snap:true});f.setTarget(.9);f.tick(.016);
 const before=f.value;f.setTarget(.4);f.tick(.016);assert.ok(f.value<before&&f.value>.4);
 f.tick(.18);assert.equal(f.value,.4);
 f.setTarget(.1,{snap:true});assert.equal(f.value,.1);assert.equal(f.moving,false);
});
test('the page uses scene gestures without the retired blocking playback controls',()=>{
 const js=readFileSync(new URL('../showcase/page.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../showcase/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(js,/scroll-director|director\./);
 assert.doesNotMatch(html,/id="motion-pause"/);
 assert.match(js,/scene-gestures/);
});
