import {ACTION_SECONDS} from '../src/sequence.js?v=sequence-35b';
import {focusWeights} from '../src/process-visuals.js?v=sequence-35b';
import {scrollFrame,SEGMENTS,TOTAL,CHAPTERS,clamp} from './scroll-model.js?v=puck-37';

export const CAMERA_SECONDS=.85;
export const actionSeconds=index=>ACTION_SECONDS[index]??0;
export const chapterScenes=CHAPTERS.map((_,i)=>SEGMENTS.find(s=>s.chapter===i).index);
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const blend=(a,b,t)=>({position:a.position.map((v,i)=>v+(b.position[i]-v)*t),
 target:a.target.map((v,i)=>v+(b.target[i]-v)*t),fov:a.fov+(b.fov-a.fov)*t});

// Browser wheel events do not expose a reliable finger-up/momentum flag.
// Accept a fresh burst, not each pixel; ignore its decaying tail.
export function createGestureLatch(){
 let last=-Infinity,accepted=-Infinity,sign=0,sum=0,fired=false,peak=0,previous=0,decays=0;
 function reset(){last=accepted=-Infinity;sign=0;sum=peak=previous=decays=0;fired=false;}
 function push(delta,now,{freshContact=false}={}){
  if(!Number.isFinite(delta)||!Number.isFinite(now)||!delta||now<last)return 0;
  const magnitude=Math.abs(delta),direction=Math.sign(delta),gap=now-last;last=now;
  if(magnitude<.5)return 0;
  const renewed=fired&&now-accepted>240&&decays>=4&&previous<peak*.4&&magnitude>=18&&magnitude>previous*2.8;
  const reverse=direction!==sign&&magnitude>=8;
  // A delayed, already decaying tail is still the same gesture. A stronger
  // renewed impulse or a genuinely quiet interval remains immediately usable.
  const tailGap=fired&&direction===sign&&gap<650&&decays>=2&&magnitude<peak*.4&&magnitude<=previous*1.25;
  if(freshContact||(gap>220&&!tailGap)||reverse||renewed){sum=0;fired=false;peak=0;decays=0;sign=direction;}
  if(direction!==sign)return 0;
  decays=magnitude<previous*.97?decays+1:(magnitude>previous*1.15?0:decays);peak=Math.max(peak,magnitude);previous=magnitude;
  if(fired)return 0;
  sum+=magnitude;
  if(sum<14)return 0;
  fired=true;accepted=now;return direction;
 }
 return {push,reset};
}

export function createSceneGestures(gestures=createGestureLatch()){
 let index=0,elapsed=0,playing=false,departure=null,fadeOut=false,fadeFromOpacity=1;
 const lastIndex=SEGMENTS.length-1;
 const duration=()=>index?CAMERA_SECONDS+actionSeconds(index):CAMERA_SECONDS;
 function frame(mobile=false){
  const s=SEGMENTS[index],p=index?(elapsed>=duration()?1:clamp((elapsed-CAMERA_SECONDS)/actionSeconds(index))):0;
  const f=scrollFrame(index?(s.start+s.lead+p*(s.duration-1e-7))/TOTAL:0,mobile);
  const from=departure?.[mobile?1:0];
  const transition=smooth(elapsed/CAMERA_SECONDS);
  if(from&&elapsed<CAMERA_SECONDS){
   const camera=blend(from.state.scrubCamera,f.state.scrubCamera,transition);
   // On an early scene change, hide the prepared-prop state change in a brief
   // fade between shots. Keep the live camera position and look direction.
   const oldShot=fadeOut&&elapsed<.14;
   f.state={...(oldShot?from.state:f.state),scrubCamera:camera,
    scrubCut:from.state.scrubCut+(f.state.scrubCut-from.state.scrubCut)*transition};
  }
  const focus=focusWeights(f.cameraKey),previous=from?.state.scrubFocus;
  f.state.scrubFocus=Object.fromEntries(Object.entries(focus).map(([key,value])=>[key,previous?(previous[key]??0)+(value-(previous[key]??0))*transition:value]));
  const visualOpacity=fadeOut&&elapsed<.34?(elapsed<.14?fadeFromOpacity*(1-elapsed/.14):(elapsed-.14)/.2):1;
  return {...f,phase:playing&&elapsed<CAMERA_SECONDS?'camera':index&&p<1?'action':'settled',held:!playing,
   boundary:!playing,scrollProgress:index/lastIndex,visualOpacity};
 }
 function select(next,{instant=false}={}){
  const captured=[frame(false),frame(true)],previousIndex=index;
  fadeOut=index>0&&((playing&&captured[0].state.progress<.999)||next<index||Math.abs(next-index)>1);
  fadeFromOpacity=captured[0].visualOpacity;
  index=Math.round(clamp(next,0,lastIndex));departure=captured;
  elapsed=instant?duration():0;playing=!instant&&(index>0||previousIndex>0);
 }
 function input(delta,now,options){
  // Native touch scrolling must own the first movement and the entire swipe.
  // Once the final shot settles there is no next scene to debounce.
  if(index===lastIndex&&!playing&&delta>0){
   gestures.reset();
   return false;
  }
  const step=gestures.push(delta,now,options);
  if(!step)return true;
  if(index===0&&step<0||index===lastIndex&&step>0)return false;
  select(index+step);return true;
 }
 function tick(dt){
  if(!playing)return false;
  elapsed=Math.min(duration(),elapsed+Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0)));
  if(elapsed>=duration())playing=false;
  return true;
 }
 return {input,tick,frame,select,
  navigate(next){gestures.reset();select(next);},
  stop(){playing=false;},
  get index(){return index;},get value(){return index/lastIndex;},get moving(){return playing;}};
}
