import test from 'node:test';
import assert from 'node:assert/strict';
import {SCROLL_PHASES,SCROLL_LENGTH,presentationFrame,readingStops,scrollDistance} from '../showcase/scroll-pacing.js';
const at=(phase,fraction,mobile=false)=>presentationFrame((phase.start+(phase.end-phase.start)*fraction)/SCROLL_LENGTH,mobile);
test('reading spans hold the complete camera, action, cutaway and clock in both directions',()=>{
 for(const phase of SCROLL_PHASES.filter(p=>p.from===p.to))for(const mobile of [false,true]){
  assert.deepEqual(at(phase,.15,mobile).state,at(phase,.85,mobile).state);
  assert.equal(at(phase,.5,mobile).held,true);
 }
});
test('every action has a readable start and fixed result; six internal scenes have an inspection hold',()=>{
 for(let segment=1;segment<=15;segment++){
  const phases=SCROLL_PHASES.filter(p=>p.segment===segment);
  assert.ok(phases.some(p=>p.kind==='read'));assert.ok(phases.some(p=>p.kind==='settled'));
  const distance=phases.filter(p=>p.kind==='action').reduce((s,p)=>s+p.end-p.start,0)*640;
  assert.ok(distance>=670);
 }
 assert.equal(SCROLL_PHASES.filter(p=>p.kind==='inspect').length,6);
 assert.equal(scrollDistance(720),Math.round(720*9.3*2));
 assert.ok(scrollDistance(400)>=scrollDistance(640));
});
test('chapter links land on a settled camera in the correct chapter',()=>{
 readingStops.forEach((p,i)=>{const frame=presentationFrame(p);assert.equal(frame.chapter,i);assert.equal(frame.held,true);});
});
test('phase boundaries preserve camera and action position, with no backward animation-clock jump',()=>{
 let last=-1;
 for(let i=0;i<=10000;i++){
  const f=presentationFrame(i/10000);assert.ok(f.state.time>=last);last=f.state.time;
 }
 for(const phase of SCROLL_PHASES.slice(1))for(const mobile of [false,true]){
  const p=phase.start/SCROLL_LENGTH,a=presentationFrame(p-1e-9,mobile).state,b=presentationFrame(p+1e-9,mobile).state;
  assert.ok(Math.hypot(...a.scrubCamera.position.map((v,i)=>v-b.scrubCamera.position[i]))<1e-5);
  assert.ok(Math.abs(a.scrubCut-b.scrubCut)<1e-5);
 }
 assert.equal(presentationFrame(1).state.index,15);assert.equal(presentationFrame(1).state.progress,1);
});
