const clamp=v=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
// Only follows a scroll position. No scene queue, playback clock or timed locks.
// The small visual tail is finite: at most 180 ms after the last scroll change.
export function createScrollFollower(){
 let value=0,target=0,age=0;
 function setTarget(next,{snap=false}={}){
  next=clamp(next);
  if(next!==target){target=next;age=0;}
  if(snap){value=target;age=.18;}
 }
 function tick(dt){
  if(value===target)return false;
  dt=Math.max(0,Number.isFinite(dt)?dt:0);age+=dt;
  value=age>=.18?target:value+(target-value)*(-Math.expm1(-dt/.045));
  return true;
 }
 return {setTarget,tick,get value(){return value;},get target(){return target;},get moving(){return value!==target;}};
}
