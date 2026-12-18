import {test} from 'node:test';
import assert from 'node:assert/strict';
import {soundActivity} from '../src/audio.js';
test('pause and exploration silence mechanisms',()=>{for(const extra of [{frozen:true},{explore:true}])assert.ok(Object.values(soundActivity({index:13,...extra})).every(v=>!v));});
test('pump exercise stops after demonstration',()=>{assert.ok(soundActivity({index:20,quizSolved:true,quizTime:2}).pump);assert.ok(!soundActivity({index:20,quizSolved:true,quizTime:6}).pump);});
test('preparation water waits for visible pour',()=>{assert.ok(!soundActivity({index:1,acting:false,progress:.5}).water);assert.ok(soundActivity({index:1,acting:true,progress:.5}).water);assert.ok(!soundActivity({index:1,acting:true,progress:.9}).water);});
