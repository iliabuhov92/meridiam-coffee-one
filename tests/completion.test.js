import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameMeter} from '../src/frame-meter.js';
import {puckGeometry} from '../src/detail-geometry.js';
import {GRAINS,DURATIONS} from '../src/motion.js';
test('frame profiling preserves slow frames and resets when the stage changes',()=>{const f=new FrameMeter(5);for(const v of [16,17,18,19,90])f.push(v,2);assert.equal(f.snapshot().max,90);f.push(20,2);assert.equal(f.snapshot().frames,5);f.push(16,3);assert.equal(f.snapshot().frames,1);for(const v of [NaN,-1,0,Infinity])f.push(v,3);assert.equal(f.snapshot().frames,1);});
test('coffee mound has upward-facing relief and reaches its floor without a floating underside',()=>{const g=puckGeometry(),p=g.attributes.position,n=g.attributes.normal;assert.ok(p.count>900);let min=Infinity,max=-Infinity;for(let i=0;i<p.count;i++){min=Math.min(min,p.getY(i));max=Math.max(max,p.getY(i));if(Math.hypot(p.getX(i),p.getZ(i))<.8&&p.getY(i)>0)assert.ok(n.getY(i)>.5);}assert.equal(min,0);assert.ok(max>=1);});
test('grounds begin and finish softly with denser emission in the middle',()=>{const bins=[0,0,0];for(const g of GRAINS){const u=(g.birth/DURATIONS[2]-.395)/.27;bins[Math.min(2,Math.floor(u*3))]++;}assert.ok(bins[1]>bins[0]);assert.ok(bins[1]>bins[2]);});
