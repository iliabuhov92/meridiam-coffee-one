import test from 'node:test';
import assert from 'node:assert/strict';
import {createSceneGestures} from '../showcase/scene-gestures.js';
import {renderStateKey} from '../src/render-state-key.js';
const tick=(p,seconds)=>{for(let i=0;i<Math.ceil(seconds*60);i++)p.tick(1/60);};
for(const mobile of [false,true])for(const after of [1.5,7]){
 test(`return camera renders every changed pose and reaches the initial frame: mobile=${mobile}, after=${after}`,()=>{
  const player=createSceneGestures();const initial=player.frame(mobile).state;
  player.input(30,0);tick(player,after);player.input(-30,after*1000);
  let previousKey=null,rendered,changed=0;
  for(let n=0;n<65;n++){
   player.tick(1/60);const state=player.frame(mobile).state;
   const key=renderStateKey(state,'high',mobile?390:1280,mobile?844:720,'hero');
   if(key!==previousKey){rendered=state.scrubCamera;changed++;}previousKey=key;
  }
  assert.ok(changed>40,'A static action must not freeze a moving return camera');
  assert.deepEqual(rendered,initial.scrubCamera);
  assert.equal(player.moving,false);assert.equal(player.index,0);
  assert.equal(renderStateKey(player.frame(mobile).state,'high',1280,720,'hero'),renderStateKey(initial,'high',1280,720,'hero'));
 });
}
test('static presentation frames retain caching; manual key stays compatible',()=>{
 const s=createSceneGestures().frame().state;
 assert.equal(renderStateKey(s,'high',1280,720,'hero'),renderStateKey(structuredClone(s),'high',1280,720,'hero'));
 assert.equal(renderStateKey({...s,scrollDriven:false},'high',1280,720,'hero'),'1:0:high:1280:720:hero');
});
