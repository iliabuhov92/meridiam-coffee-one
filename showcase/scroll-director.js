import {SCROLL_PHASES,SCROLL_LENGTH,presentationFrame} from './scroll-pacing.js?v=pacing-25a';
import {SEGMENTS,clamp} from './scroll-model.js?v=sequence-35b';

// Input requests a scene, never its speed. No queued wheel/touch momentum.
export function phaseSeconds(phase){
 if(phase.kind==='camera')return 3;
 if(phase.kind==='read'){
  const words=SEGMENTS[phase.segment].description.trim().split(/\s+/).length;
  return Math.min(5,Math.max(3,words/3+.5));
 }
 if(phase.kind==='inspect')return 3;
 if(phase.kind==='settled')return 1.5;
 return (phase.to-phase.from)*2;
}
const smooth=t=>t*t*t*(t*(t*6-15)+10);
export function createScrollDirector(){
 let position=0,route=[],elapsed=0,paused=false,direction=1;
 let lastInput=-Infinity,sum=0,inputDirection=0;
 const phaseAt=p=>SCROLL_PHASES.find(s=>p*SCROLL_LENGTH<s.end-1e-8)??SCROLL_PHASES.at(-1);
 const seek=p=>{position=clamp(p);route=[];elapsed=0;sum=0;paused=false;lastInput=-Infinity;};
 function play(sign){
  if(route.length||paused)return false;
  direction=sign>0?1:-1;
  const x=position*SCROLL_LENGTH;
  if(direction>0&&position>=1-1e-8||direction<0&&position<=1e-8)return false;
  let segment=phaseAt(position).segment;
  if(direction>0&&segment===0)segment=1;
  if(direction<0){
   const before=phaseAt(Math.max(0,position-1e-7));segment=before.segment;
   if(segment===0){seek(0);return true;}
  }
  const phases=SCROLL_PHASES.filter(p=>p.segment===segment);
  const target=direction>0?phases.at(-1).end:phases[0].start;
  const low=Math.min(x,target),high=Math.max(x,target);
  route=SCROLL_PHASES.filter(p=>p.end>low+1e-8&&p.start<high-1e-8).map(p=>{
   const a=Math.max(low,p.start),b=Math.min(high,p.end);
   return {from:(direction>0?a:b)/SCROLL_LENGTH,to:(direction>0?b:a)/SCROLL_LENGTH,
    kind:p.kind,seconds:phaseSeconds(p)*(p.from===p.to?1:(b-a)/(p.end-p.start))};
  });
  if(direction<0)route.reverse();
  elapsed=0;return !!route.length;
 }
 function input(delta,now){
  const gap=now-lastInput;lastInput=now;
  // A held key or an inertial gesture must become quiet before a new scene.
  if(route.length||paused){sum=0;return false;}
  const sign=Math.sign(delta);
  if(gap>300||sign!==inputDirection){sum=0;inputDirection=sign;}
  if(gap<=300&&sum===0)return false;
  sum+=Math.abs(delta);
  if(sum<35)return false;
  sum=0;return play(sign);
 }
 function tick(dt){
  if(!route.length||paused)return false;
  // Background tabs and long frames cannot consume unobserved reading time.
  elapsed+=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
  const step=route[0],t=clamp(elapsed/step.seconds);
  position=step.from+(step.to-step.from)*(step.kind==='action'?smooth(t):t);
  if(t===1){route.shift();elapsed=0;}
  return true;
 }
 function frame(mobile=false){
  const f=presentationFrame(position,mobile);
  // A boundary belongs to the scene just completed until another gesture.
  const result=!route.length&&position>0?presentationFrame(Math.max(0,position-1e-9),mobile):f;
  return {...result,scrollProgress:position,locked:!!route.length,paused,
   direction,remaining:route.length?Math.max(0,route[0].seconds-elapsed):0};
 }
 return {seek,play,input,tick,frame,get position(){return position;},get busy(){return !!route.length;},
  get paused(){return paused;},togglePause(){paused=!paused;return paused;},
  get moving(){return !!route.length&&!paused;}};
}
