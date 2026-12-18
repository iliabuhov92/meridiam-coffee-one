import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {sourceHDR} from '../scripts/build/source-hdr.mjs';import {decodeHDRBytes} from '../src/packed-hdr.js';import {lighting} from '../showcase/packed-assets.js';
import {preparationPose,pouringPose} from '../src/carafe.js';
test('packed lighting restores every original GPU half-float at full resolution',async()=>{
 const Original=await sourceHDR();const source={studio:'environment/studio_small_09_1k.hdr',machine:'lighting/machine-details-16.hdr',glass:'lighting/carafe-details-16.hdr',counter:'lighting/counter-final.hdr'};
 for(const key of Object.keys(source)){
  const original=readFileSync(new URL('../assets/'+source[key],import.meta.url)),decoded=new Original().parse(original.buffer.slice(original.byteOffset,original.byteOffset+original.length));
  const raw=gunzipSync(readFileSync(new URL('../assets/'+lighting[key],import.meta.url))),restored=decodeHDRBytes(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
  assert.equal(restored.width,decoded.width);assert.equal(restored.height,decoded.height);assert.deepEqual(restored.data,decoded.data);
 }
});
test('damaged lighting packs are rejected before use',()=>{assert.throws(()=>decodeHDRBytes(new ArrayBuffer(16)),/Invalid lighting/);});
test('offline water trajectory is numerically identical to the original calculation',()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
 for(let i=0;i<=256;i++){const p=i/256,f=1-.7*clamp((p-.3)/.35),mix=p<.3?ease(clamp((p-.16)/.14)):p<.65?1:1-ease(clamp((p-.65)/.18));assert.deepEqual(preparationPose(p),pouringPose(f,mix));}
});
