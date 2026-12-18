import {SCROLL_PHASES,SCROLL_LENGTH,presentationFrame} from './scroll-pacing.js?v=wheel-27a';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const EPS=1e-8;
const phaseAt=(x,direction=1)=>SCROLL_PHASES.find(p=>x+direction*EPS<p.end)??SCROLL_PHASES.at(-1);
// Limits movement in animation time, not just pixels. Water cannot finish in a flick.
export function phaseSpeed(p){
 const seconds=p.kind==='action'?(p.to-p.from)*.65:p.kind==='camera'?.85:.16;
 return (p.end-p.start)/Math.max(.12,seconds);
}
export function createTrackpadControl(){
 let x=0,target=0,bound=0,direction=1,lastEvent=-Infinity,lastAccepted=-Infinity,range=14000;
 let boundary=false;
 function seek(progress){x=target=clamp(progress)*SCROLL_LENGTH;bound=x;boundary=false;lastEvent=lastAccepted=-Infinity;}
 function input(delta,now){
  if(!Number.isFinite(delta)||!delta)return true;
  const sign=Math.sign(delta),fresh=now-lastEvent>240||sign!==direction;
  lastEvent=now;
  // Sub-pixel tail noise must not change direction or re-arm a finished scene.
  if(Math.abs(delta)<.5)return true;
  if(fresh){
   direction=sign;boundary=false;
   if(sign>0&&x>=SCROLL_LENGTH-EPS||sign<0&&x<=EPS)return false;
   let segment=phaseAt(x,sign).segment;
   if(sign>0&&segment===0)segment=1;
   const phases=SCROLL_PHASES.filter(p=>p.segment===segment);
   bound=sign>0?phases.at(-1).end:phases[0].start;
   target=x;
  }
  if(Math.abs(x-bound)<EPS){boundary=true;target=x;return true;}
  // Tiny decaying events do not keep an unfinished movement alive, but still
  // belong to the same gesture and therefore cannot re-arm the scene boundary.
  lastAccepted=now;
  const speed=phaseSpeed(phaseAt(x,direction));
  const distance=Math.min(120,Math.abs(delta))/range*SCROLL_LENGTH;
  const wanted=target+direction*distance;
  target=direction>0?Math.min(bound,x+speed*.16,wanted):Math.max(bound,x-speed*.16,wanted);
  return true;
 }
 function tick(dt,now){
  if(now-lastAccepted>180){const changed=target!==x;target=x;return changed;}
  dt=clamp(dt,0,.05);
  if(!dt||Math.abs(target-x)<EPS)return false;
  const before=x,speedHere=phaseSpeed(phaseAt(x,direction));
  const desired=Math.abs(target-x)<=speedHere*dt?target:x+(target-x)*(-Math.expm1(-dt/.035));
  let budget=dt;
  for(let i=0;i<8&&budget>EPS&&Math.abs(desired-x)>EPS;i++){
   const p=phaseAt(x,direction),speed=phaseSpeed(p);
   const edge=direction>0?p.end:p.start;
   const travel=Math.min(Math.abs(desired-x),Math.abs(edge-x),speed*budget);
   x+=direction*travel;budget-=travel/speed;
   if(travel<EPS)break;
  }
  if(Math.abs(x-target)<EPS)x=target;
  boundary=Math.abs(x-bound)<EPS;
  return x!==before;
 }
 function frame(mobile=false){
  const p=clamp(x/SCROLL_LENGTH),sample=boundary&&direction>0?Math.max(0,p-1e-9):p;
  return {...presentationFrame(sample,mobile),scrollProgress:p,boundary};
 }
 return {seek,input,tick,frame,setRange(pixels){range=Math.max(1,pixels);},
  stop(){target=x;lastAccepted=-Infinity;},get value(){return x/SCROLL_LENGTH;},
  get target(){return target/SCROLL_LENGTH;},get moving(){return Math.abs(target-x)>EPS;}};
}
