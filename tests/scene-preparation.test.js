import test from 'node:test';
import assert from 'node:assert/strict';
import {createScenePreparation,preparationStage,PREPARATION_STAGES} from '../showcase/scene-preparation.js';
test('all story scenes have a prepared material group',()=>{
 for(let i=0;i<16;i++)assert.ok(PREPARATION_STAGES.includes(preparationStage(i)));
 assert.equal(preparationStage(12),12);assert.equal(preparationStage(13),13);
});
test('a pending user selection replaces old priority without queuing actions',async()=>{
 const scheduled=[],seen=[];
 const q=createScenePreparation({prepare:async i=>seen.push(i),schedule:f=>scheduled.push(f)});
 q.mark(0);q.request(12);q.request(2);
 assert.equal(scheduled.length,1);await scheduled.shift()();assert.deepEqual(seen,[2]);
 assert.equal(q.has(3),true);assert.equal(q.has(12),false);q.stop();
});
test('renderer work is serialized even when a selection changes mid-compile',async()=>{
 const scheduled=[],seen=[];let release;
 const q=createScenePreparation({prepare:i=>{seen.push(i);return new Promise(r=>release=r);},schedule:f=>scheduled.push(f)});
 q.mark(0);q.request(1);const running=scheduled.shift()();
 assert.equal(q.busy,true);q.request(13);assert.equal(scheduled.length,0);
 release();await running;assert.equal(q.has(1),true);assert.equal(q.has(13),false);
 const second=scheduled.shift()();assert.deepEqual(seen,[1,13]);release();await second;q.stop();
});
test('background preparation waits for a settled frame and stops when complete',async()=>{
 const scheduled=[];let idle=false,calls=0;
 const q=createScenePreparation({prepare:async()=>calls++,canWork:()=>idle,schedule:f=>scheduled.push(f)});
 q.start();await scheduled.shift()();assert.equal(calls,0);idle=true;
 while(scheduled.length)await scheduled.shift()();
 assert.equal(q.complete,true);assert.equal(calls,PREPARATION_STAGES.length);
 q.request(12);assert.equal(scheduled.length,0);
});
test('failed preparation does not mark a scene ready or retry forever',async()=>{
 const scheduled=[];let error;
 const q=createScenePreparation({prepare:async()=>{throw Error('compile failed');},schedule:f=>scheduled.push(f),onError:e=>error=e});
 q.start();await scheduled.shift()();assert.equal(error.message,'compile failed');
 assert.equal(q.has(0),false);assert.equal(q.busy,false);assert.equal(scheduled.length,0);
});
