import test from 'node:test';
import assert from 'node:assert/strict';
import {espressoSample,espressoTime,espressoAmount,espressoCamera,espressoVertex,espressoDrop,espressoColumn,carafeStaging,surfaceHeight,cupStaging} from '../src/espresso-shot.js';
import {scrollFrame,SEGMENTS,TOTAL} from '../showcase/scroll-model.js';
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`);
test('espresso volume is monotone, reversible and continuous between extraction and cup',()=>{
 let previous=0;for(let i=0;i<=2000;i++){const u=i/2000,a=espressoAmount(u);assert.ok(a>=previous&&a<=1);previous=a;near(a,espressoAmount(u));}
 near(espressoAmount(0),0);near(espressoAmount(1),1);near(espressoTime(13,1),espressoTime(14,0));
 const a=espressoSample(13,1),b=espressoSample(14,0);assert.deepEqual(a,b);
});
test('espresso front falls before contact and the last column drains without crossing the cup surface',()=>{
 const early=espressoColumn(.07,.07);assert.ok(early.bottom>.423+.07&&early.top===1.55);
 const full=espressoColumn(.5,.18);near(full.top,1.55);near(full.bottom,.423+.18);
 let oldTop=1.55;for(let i=0;i<=1000;i++){const u=.96+i*.04/1000,c=espressoColumn(u,.285);assert.ok(c.top<=oldTop+1e-10);oldTop=c.top;assert.ok(c.top>=c.bottom&&c.bottom>=.423+.285);}
 assert.equal(espressoColumn(1,.285).visible,false);
});
test('streams keep exact nozzle/impact axes and all drops stop at the liquid surface',()=>{
 for(let side=0;side<2;side++)for(let i=0;i<=500;i++){
  const u=i/500,time=u*9.6,level=.065+espressoAmount(u)*.22;
  for(const y of [-.5,.5]){const v=espressoVertex(.01,y,0,time,side);near(v[0],.01);near(v[1],y);near(v[2],0);}
  for(let slot=0;slot<3;slot++){const drop=espressoDrop(u,side,slot,level);if(drop.visible){assert.ok(drop.y>=.423+level);assert.ok(drop.y<=1.55);assert.ok(Math.hypot(drop.x,drop.z-.66)<.216);}}
 }
});
test('espresso camera stays outside the machine and has settled endpoints for both formats',()=>{
 for(const mobile of [false,true]){
  for(let i=0;i<=1000;i++){const c=espressoCamera(i/1000,mobile);assert.ok(c.position[2]>3.5);assert.ok(c.position.every(Number.isFinite));assert.equal(c.fov,mobile?35:30);}
  for(const edge of [0,1]){const a=espressoCamera(edge,mobile),b=espressoCamera(edge?1-1e-5:1e-5,mobile);a.position.forEach((v,i)=>near(v,b.position[i],1e-9));}
 }
 const segment=SEGMENTS[14],start=scrollFrame((segment.start+segment.lead)/TOTAL);near(start.state.scrubCut,0);
});
test('surface disturbances stay within the liquid and decay at the cup wall',()=>{
 for(let i=0;i<200;i++){const angle=i*2.4,x=Math.sin(angle)*.236,z=Math.cos(angle)*.236;near(surfaceHeight(x,z,i/20,1),0);near(surfaceHeight(x*.5,z*.5,i/20,0),0);assert.ok(Math.abs(surfaceHeight(x*.5,z*.5,i/20,1))<.003);}
});
test('carafe staging joins original preparation path before pouring and returns continuously',()=>{
 near(carafeStaging(1,0,true),carafeStaging(1,0,false));near(carafeStaging(1,1,true),carafeStaging(2,0,true));
 for(let i=13;i<=93;i++)near(carafeStaging(1,i/100,true),0);
 for(const p of [0,.13,.93,1]){const h=1e-5;assert.ok(Math.abs(carafeStaging(1,Math.min(1,p+h),true)-carafeStaging(1,Math.max(0,p-h),true))<1e-7);}
});

test('finished espresso has no suspended drops or column',()=>{
 for(let side=0;side<2;side++)for(let slot=0;slot<3;slot++)assert.equal(espressoDrop(1,side,slot,.285).visible,false);
 assert.equal(espressoColumn(1,.285).visible,false);
});

test('narrow framing separates the cup without changing its fitted pose',()=>{
 near(cupStaging(1,0,true),-.4);near(cupStaging(5,0,true),-.4);near(cupStaging(5,.25,true),0);near(cupStaging(5,1,true),0);near(cupStaging(14,.5,true),0);
 for(let i=0;i<=100;i++){const offset=cupStaging(5,i/100,true);assert.ok(offset>=-.4&&offset<=0);near(cupStaging(5,i/100,false),0);}
});
