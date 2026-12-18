import test from 'node:test';
import assert from 'node:assert/strict';
import {Story,stages,readingSeconds,cameraKey} from '../src/story.js';
import {FRAMES,cameraFrame} from '../src/camera.js';
test('six preparation steps require input; action waits for camera lead-in',()=>{
 const s=new Story();s.go(1);
 for(let i=1;i<=6;i++){assert.equal(s.index,i);s.tick(100);assert.equal(s.index,i);assert.equal(s.act(),true);assert.equal(s.act(),false);s.tick(.4);assert.equal(s.progress,0);s.tick(s.leadRemaining+stages[i].duration+.01);}
 assert.equal(s.index,7);assert.equal(s.acting,true);
});
test('pause freezes narrative and mechanisms',()=>{const s=new Story();s.go(9);s.tick(2);const before=[s.time,s.progress,s.index];s.paused=true;s.tick(100);assert.deepEqual([s.time,s.progress,s.index],before);s.paused=false;s.tick(1);assert.ok(s.progress>before[1]);});
test('automatic story finishes and stops',()=>{const s=new Story();s.go(7);for(let i=7;i<=15;i++){assert.equal(s.index,i);s.tick(s.duration+.01);}assert.equal(s.index,16);s.tick(100);assert.equal(s.index,16);assert.equal(s.acting,false);});
test('alternate drinks return to ending and preserve americano amount',()=>{const s=new Story();s.go(17);s.tick(11);assert.equal(s.index,16);assert.equal(s.resultAmount,2);s.go(18);s.tick(11);assert.equal(s.resultAmount,2);s.go(1);assert.equal(s.resultAmount,1);});
test('restart clears pause, progress, choice and reading hold',()=>{const s=new Story();s.go(9);s.tick(3);s.moreTime();s.paused=true;s.go(3);assert.equal(s.progress,0);assert.equal(s.paused,false);assert.equal(s.holdRemaining,0);assert.equal(s.acting,false);});
test('long explanations get more reading time',()=>{assert.ok(readingSeconds({duration:5,text:'слово '.repeat(60)})>readingSeconds({duration:5,text:'Короткое пояснение'}));});
test('more time freezes current action and slows following stages without rewinding',()=>{
 const s=new Story();s.go(9);s.tick(3);const before=[s.time,s.progress],originalDuration=s.duration;s.moreTime();s.tick(4);assert.deepEqual([s.time,s.progress],before);assert.equal(s.holdRemaining,4);assert.equal(s.duration,originalDuration);s.tick(4);assert.equal(s.frozen,false);s.go(10);assert.ok(s.duration>readingSeconds(stages[10]));
});
test('reading hold can be released early',()=>{const s=new Story();s.go(8);s.moreTime();s.tick(2);s.moreTime();assert.equal(s.holdRemaining,0);s.tick(1);assert.ok(s.progress>0);});
test('water trace visits all six nodes continuously and returns to result',()=>{const s=new Story();s.go(19);const seen=new Set();for(let i=0;i<1000&&s.index===19;i++){seen.add(s.traceIndex);s.tick(.1);}assert.deepEqual([...seen],[0,1,2,3,4,5]);assert.equal(s.index,16);});
test('reading adaptation does not change current trace boundaries',()=>{const s=new Story();s.seekTrace(3);const before=s.traceIndex;s.moreTime();s.tick(8);s.tick(.01);assert.equal(s.traceIndex,before);assert.ok(s.traceLocal<.02);});
test('single-node exercise gives feedback and animates only correct answer',()=>{const s=new Story();s.go(20);assert.equal(s.answer('heater'),false);assert.equal(s.quizSolved,false);assert.equal(s.quizChoice,'heater');assert.equal(s.answer('pump'),true);assert.equal(cameraKey(s),'pump');s.tick(3);assert.equal(s.quizTime,3);assert.equal(s.answer('valve'),false);s.tick(20);assert.equal(s.quizTime,6);assert.equal(s.index,20);});
test('all narrative stages have valid finite camera frames on both layouts',()=>{const s=new Story();for(let i=0;i<=20;i++){s.go(i);assert.ok(FRAMES[cameraKey(s)]);for(const mobile of [false,true]){const f=cameraFrame(cameraKey(s),mobile);assert.ok([...f.target,...f.offset,f.fov].every(Number.isFinite));assert.ok(Math.hypot(...f.offset)>2);}}});
test('preparation camera frames are distinct and engineering views favour right side',()=>{assert.notDeepEqual(FRAMES.fill,FRAMES.dose);assert.notDeepEqual(FRAMES.dose,FRAMES.install);for(const key of ['pump','heater','valve'])assert.ok(FRAMES[key].offset[0]>FRAMES[key].offset[2]);});
test('invalid clock deltas never poison the scene',()=>{const s=new Story();s.go(9);for(const dt of [-1,NaN,Infinity,0])s.tick(dt);assert.equal(s.progress,0);assert.equal(s.time,0);});
