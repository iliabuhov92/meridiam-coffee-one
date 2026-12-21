import test from 'node:test';
import assert from 'node:assert/strict';
import {scrollFrame,SEGMENTS,TOTAL,chapterStops} from '../showcase/scroll-model.js';
import {pose,HOMES,FITTED,CUP_SEAT} from '../src/motion.js';
import {readFileSync,existsSync} from 'node:fs';
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('all scroll frames are finite and repeat exactly when approached from either direction',()=>{
 for(const mobile of [false,true]){
  const saved=Array.from({length:2001},(_,i)=>scrollFrame(i/2000,mobile));
  for(let i=2000;i>=0;i--){const f=scrollFrame(i/2000,mobile);assert.deepEqual(f,saved[i]);assert.ok([...f.state.scrubCamera.position,...f.state.scrubCamera.target,f.state.scrubCut,f.state.progress].every(Number.isFinite));assert.ok(f.state.progress>=0&&f.state.progress<=1);assert.ok(f.state.scrubCut>=0&&f.state.scrubCut<=1);}
 }
});
test('camera and cutaway are continuous across every scene boundary, including Blender installation',()=>{
 for(const mobile of [false,true])for(const seg of SEGMENTS.slice(1)){
  const p=seg.start/TOTAL,a=scrollFrame(p-1e-8,mobile).state,b=scrollFrame(p+1e-8,mobile).state;
  assert.ok(distance(a.scrubCamera.position,b.scrubCamera.position)<.00001,`camera at ${seg.index}`);
  assert.ok(distance(a.scrubCamera.target,b.scrubCamera.target)<.00001,`look at ${seg.index}`);
  assert.ok(Math.abs(a.scrubCut-b.scrubCut)<.00001,`cutaway at ${seg.index}`);
 }
});
test('preparation leaves each prop in the same pose as the following scene',()=>{
 for(let index=1;index<=5;index++){
  const end=pose(index,1);const home=HOMES[['','pitcher','spoon','tamper','portafilter','cup'][index]];
  assert.ok(distance(end.position,index===4?FITTED:index===5?CUP_SEAT:home)<1e-6);
 }
 const initial=scrollFrame(0).state,final=scrollFrame(1).state;
 assert.equal(initial.index,1);assert.equal(initial.progress,0);assert.equal(initial.acting,false);
 assert.equal(final.index,15);assert.equal(final.progress,1);assert.equal(final.scrubCut,0);
});
test('business chapters are ordered and jump links land in their own chapter',()=>{
 assert.equal(chapterStops.length,5);
 for(let i=0;i<chapterStops.length;i++){
  const end=chapterStops[i+1]??1;assert.ok(end>chapterStops[i]);assert.equal(scrollFrame(chapterStops[i]+(end-chapterStops[i])*.08).chapter,i);
 }
});
test('page offers the four studio channels and manual exploration points at the existing project',()=>{
 const html=readFileSync(new URL('../showcase/index.html',import.meta.url),'utf8');
 assert.match(html,/id="contactProject" aria-controls="contactRail"/);
 assert.deepEqual([...html.matchAll(/data-channel="([^"]+)"/g)].map(m=>m[1]).sort(),['email','max','phone','telegram']);
 assert.match(html,/href="\.\.\/manual\.html" data-manual/);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 assert.ok(existsSync(new URL('../showcase/page.js',import.meta.url)));
});
