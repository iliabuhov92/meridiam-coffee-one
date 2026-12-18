import {FULL_VOLUME} from './carafe.js?v=perf-24b';
import {DURATIONS,pourPhase,ease,CUES} from './motion.js?v=sequence-35b';
import {espressoTime,espressoAmount,espressoFlow} from './espresso-shot.js?v=pilot-34a';

// Seconds of actual action, not scroll distance. A new deliberate gesture can leave early.
export const ACTION_SECONDS=Object.freeze([0,6.8,5.2,4.2,5.2,3.8,1.6,3.2,4.2,4.8,4.4,3.2,3.8,4.8,4.8,2.6]);
export const actionTime=(index,p)=>ACTION_SECONDS.slice(0,index).reduce((a,b)=>a+b,0)+(ACTION_SECONDS[index]||0)*Math.max(0,Math.min(1,p));
const clamp=x=>Math.max(0,Math.min(1,x));

export const TANK_VOLUME=.51*.42*1.2;
export const TANK_GAIN=.7*FULL_VOLUME/TANK_VOLUME;
export const TANK_READY=.03+TANK_GAIN;
const r0=.216+.065*.09,r1=.216+.285*.09;
export const BREW_DRAW=Math.PI*.22*(r0*r0+r0*r1+r1*r1)/3/TANK_VOLUME;

// The same transferred fraction drives both vessels and the spill-calibrated carafe pose.
const waterRate=x=>clamp(ease(x/.065)*(1-ease((x-.935)/.065)));
const discharge=new Float64Array(1025);
for(let i=1;i<discharge.length;i++)discharge[i]=discharge[i-1]+(waterRate((i-1)/1024)+waterRate(i/1024))/2048;
export function waterTransfer(p){
 const phase=pourPhase(p),x=clamp((phase-.3)/.35),n=x*1024,i=Math.min(1023,Math.floor(n));
 const fraction=(discharge[i]+(discharge[i+1]-discharge[i])*(n-i))/discharge[1024];
 const q=phase>=.3&&phase<=.65?.3+.35*fraction:phase;
 return {q,fraction,jugFraction:1-.7*fraction,tankFill:.03+TANK_GAIN*fraction,flow:waterRate(x)};
}
// Front/tail travel along the actual lip-to-impact segment, then drain into the tank.
export function waterColumn(p,distance){
 const seconds=p*DURATIONS[1],start=.33*DURATIONS[1],stop=.75*DURATIONS[1];
 const travel=age=>clamp(6*Math.max(0,age)**2/Math.max(.01,distance));
 const head=travel(seconds-start),tail=travel(seconds-stop);
 const flow=waterTransfer(p).flow;
 return {head,tail,visible:head-tail>.001&&seconds>start&&tail<1,
  width:Math.sqrt(Math.max(flow,seconds>stop&&tail<1?.12:0)),impact:head>=1?Math.max(flow,tail<1?.12:0):0};
}
export function waterDrop(p,slot,distance){
 const age=p*DURATIONS[1]-(.75*DURATIONS[1]+.06+slot*.10),fall=6*Math.max(0,age)**2;
 return {visible:age>=0&&fall<distance,travel:clamp(fall/Math.max(.01,distance)),stretch:1+Math.max(0,age)*1.2};
}
export function buttonPress(p){return .016*ease(p/CUES.start)*(1-ease((p-.14)/.16));}

// A continuous explanatory clock: pump movement survives camera changes between nodes.
export function mechanismSample(index,p,time){
 const u=espressoTime(index,p),active=index>=9&&index<=14;
 const power=active?(index===9?ease(p/.12):index===14?1-ease((u-.87)/.065):1):0;
 const phase=time*3,velocity=-Math.sin(phase),intake=ease((-velocity-.06)/.8),outlet=ease((velocity-.06)/.8);
 const valve=index>=11&&index<=14?(index===11?ease(p/.24):1):0;
 const heat=index===8?ease(p/.8):index>=9&&index<=14?1:0;
 const wet=index===12?ease(p):index>=13?1:0;
 return {power,piston:.02+Math.cos(phase)*.09*power,intake:.045*intake*power,outlet:.045*outlet*power,
  valve,heat,wet,flow:active?power:0,
  // Tank remains continuous through the boundary from water distribution to extraction.
  used:index<9?0:index<=12?.025*clamp((index-9+p)/4):index<=14?.025+BREW_DRAW*espressoAmount(u):.025+BREW_DRAW,
  brewing:active&&espressoFlow(u)>.001};
}

export function routeActivity(name,index,p,mechanism){
 if(index<9||index>14)return 0;
 const {power,valve}=mechanism;
 if(name==='intake'||name==='pump')return power;
 if(name==='heater')return index>=10?power:0;
 if(name==='hot')return index>=10?power*(index===10?ease((p-.45)/.3):1):0;
 if(name==='group')return index>=11?power*valve:0;
 return 0;
}

// Wetting advances from the top, never grows upward out of the puck.
export function wettingColumn(index,p,i){
 const spread=index===12?ease((p-.08-i*.017)/.65):index>=13?1:0;
 return {spread,height:.17*spread,center:1.885-.085*spread};
}

export function contactCues(previous,s){
 if(!previous||previous.index!==s.index||!s.acting||s.frozen||s.explore||s.progress<previous.progress)return [];
 const map={1:[[.14,'lid'],[.995,'lid']],3:[[CUES.tamp,'tamp'],[.99,'tool']],5:[[CUES.cup,'cup']],6:[[CUES.start,'button']],11:[[.12,'valve']]};
 return (map[s.index]||[]).filter(([p])=>previous.progress<p&&s.progress>=p).map(([,name])=>name);
}
