// One reversible clock for the exterior espresso shot. No accumulated physics state.
export const SHOT_SECONDS=9.6;
export const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export const smooth=x=>{const t=clamp(x);return t*t*t*(10+t*(-15+6*t));};
export const espressoTime=(index,p)=>index<13?0:index===13?clamp(p)*.5:index===14?.5+clamp(p)*.5:1;
export const espressoFlow=u=>smooth((u-.06)/.075)*(1-smooth((u-.9)/.06));
// Integrated discharge gives an increasing volume, including a small first-drop dose.
const fill=new Float64Array(1025);for(let i=1;i<fill.length;i++)fill[i]=fill[i-1]+(espressoFlow((i-1)/1024)+espressoFlow(i/1024))/2048;
export function espressoAmount(u){const x=clamp(u)*1024,i=Math.min(1023,Math.floor(x));return (fill[i]+(fill[i+1]-fill[i])*(x-i))/fill[1024];}
export function espressoSample(index,p){
 const u=espressoTime(index,p),flow=espressoFlow(u),amount=espressoAmount(u);
 return {u,time:u*SHOT_SECONDS,flow,amount,level:.065+amount*.22,settle:smooth((u-.96)/.04)};
}
export function espressoCamera(p,mobile=false){
 const travel=smooth(p),target=[.26,1.04,.66],zoom=mobile?1.55:1;
 const offset=[1.9-.16*travel,1.8-.08*travel,3.6-.22*travel];
 return {target,position:target.map((v,i)=>v+offset[i]*zoom),fov:mobile?35:30};
}
export function espressoVertex(x,y,z,time,side=0){
 const u=.5-y,envelope=Math.sin(Math.PI*u);
 const pulse=1+.055*Math.sin(time*13-u*18+side*.7)*envelope;
 return [x*pulse+.0018*envelope*Math.sin(time*9-u*12+side),y,z*pulse+.0012*envelope*Math.sin(time*11-u*16+side)];
}
export function espressoDrop(u,side,slot,level){
 const time=clamp(u)*SHOT_SECONDS,starts=[.16,.44,.74],ends=[9.02,9.12,9.20];
 const births=[starts[slot]+side*.055,ends[slot]+side*.025];
 const flight=Math.sqrt(2*Math.max(0,1.55-.423-level)/12);
 let age=-1;for(const birth of births)if(time>=birth&&time-birth<flight)age=time-birth;
 return {visible:age>=0,x:side?.13:-.13,y:1.55-6*Math.max(0,age)**2,z:.64,stretch:1+Math.max(0,age)*1.3};
}
export function surfaceHeight(x,z,time,flow){
 const edge=1-smooth((Math.hypot(x,z)-.19)/.045);let displacement=0;
 for(const cx of [-.13,.13]){const r=Math.hypot(x-cx,z+.02);displacement+=Math.sin(r*115-time*17)*Math.exp(-r*18)*.0015;}
 return displacement*edge*flow;
}
// A front takes time to fall; at shutoff the remaining column drains downwards.
export function espressoColumn(u,level){
 const time=clamp(u)*SHOT_SECONDS,start=.06*SHOT_SECONDS,stop=.96*SHOT_SECONDS;
 const bottom=.423+level,nozzle=1.55;
 const head=nozzle-6*Math.max(0,time-start)**2;
 const tail=nozzle-6*Math.max(0,time-stop)**2;
 const lo=Math.max(bottom,head),hi=Math.max(bottom,tail);
 const flight=Math.sqrt(2*(nozzle-bottom)/12);
 const flow=espressoFlow(clamp((time-flight*.45)/SHOT_SECONDS));
 return {top:hi,bottom:lo,height:Math.max(0,hi-lo),width:Math.sqrt(flow),visible:time>start&&hi-lo>.001&&flow>.0001};
}
// Keep the stationary carafe separate from the foreground cup. The preparation
// path joins the original authored lift/return continuously, before any pouring.
export function carafeStaging(index,p,acting){
 return index===1&&acting?.42*(1-smooth(p/.13)+smooth((p-.93)/.07)):.42;
}

export function cupStaging(index,p,mobile){return mobile&&index<=5?-.4*(index===5?1-smooth(p/.25):1):0;}
