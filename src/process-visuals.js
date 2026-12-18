// Deterministic visual detail: reversible, driven by the existing action clock.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*t*(10+t*(-15+6*t));};
export function streamVertex(x,y,z,time,seed=0){
 const u=clamp(.5-y),envelope=Math.sin(Math.PI*u);
 const radius=1+.045*envelope*Math.sin(time*11-u*19+seed);
 return [x*radius+.0025*envelope*Math.sin(time*7-u*10+seed),y,
  z*radius+.0018*envelope*Math.sin(time*9-u*14+seed)];
}
export function valveLift(index,p,open){return open?.1*(index===11?smooth(p/.24):1):0;}
export function pumpValveTravel(cycle){return [.045*smooth((cycle+.12)/.9),.045*smooth((-cycle+.12)/.9)];}
export function waterImpact(i,time,flow){
 const age=(time*1.6+i/3)%1;
 return {radius:.012+.07*age,opacity:.24*clamp(flow)*(1-age)**2};
}
export function focusWeights(key){
 const node=key==='inside'?'tank':key==='extraction'?'group':key;
 return Object.fromEntries(['tank','pump','heater','valve','group'].map(name=>[name,name===node?1:0]));
}
