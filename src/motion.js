import {installPose,INSTALL_DURATION,INSTALL_CUES} from './install-shot.js?v=install-22e';
// Authored choreography in machine-local coordinates. No frame-dependent physics.
export const clamp01=x=>Math.max(0,Math.min(1,x));
export const ease=x=>{const t=clamp01(x);return t*t*t*(10+t*(-15+6*t));};
export const DURATIONS={1:6.8,2:5.2,3:4.2,4:INSTALL_DURATION,5:3.8,6:1.6};
export const CUES={tamp:.43,lock:INSTALL_CUES.lock,cup:.94,start:.08};
export const HOMES={portafilter:[-1.7,.22,.85],pitcher:[1.75,.02,.4],tamper:[-1.4,0,1.4],spoon:[-1.95,.3,-.2],cup:[1.85,.02,1.1]};
export const FITTED=[0,1.77,.61],CUP_SEAT=[0,.423,.66];
// Six channels: translation and Euler rotation. Through-keys have continuous
// velocity; contact/hold keys have zero velocity. All keys have zero acceleration.
const k=(t,xyz,rot=[0,0,0],through=false)=>({t,v:[...xyz,...rot],through});
const paths={
 1:[k(0,HOMES.pitcher),k(.10,[2.03,1.9,.4],[0,.8,0],true),k(.20,[1.9,3.55,.5],[0,Math.PI,0],true),k(.26,[.51,3.55,.30],[0,Math.PI,0]),k(.84,[.51,3.55,.30],[0,Math.PI,0]),k(.90,[1.9,3.55,.5],[0,Math.PI,0],true),k(.94,[2.03,1.7,.4],[0,.8,0],true),k(1,HOMES.pitcher)],
 2:[k(0,HOMES.spoon),k(.12,[-1.95,.88,-.2],[0,0,0],true),k(.29,[-1.61,.89,.85]),k(.39,[-1.61,.89,.85],[0,0,1.18]),k(.69,[-1.61,.89,.85],[0,0,1.36]),k(.77,[-1.61,.89,.85]),k(.89,[-1.95,.88,-.2],[0,0,0],true),k(1,HOMES.spoon)],
 3:[k(0,HOMES.tamper),k(.16,[-1.4,.82,1.4],[0,0,0],true),k(.29,[-1.7,.82,.85]),k(CUES.tamp,[-1.7,.33,.85]),k(.59,[-1.7,.295,.85]),k(.68,[-1.7,.295,.85]),k(.80,[-1.7,.82,.85]),k(.9,[-1.4,.82,1.4],[0,0,0],true),k(1,HOMES.tamper)],
 5:[k(0,HOMES.cup),k(.25,[1.85,.56,1.60],[0,0,0],true),k(.58,[0,.56,1.60],[0,0,0],true),k(.81,[0,.56,.66]),k(CUES.cup,CUP_SEAT),k(1,CUP_SEAT)]
};
// Quintic Hermite interpolation: bounded authored positions with C2 joins.
function velocity(keys,i,c){const key=keys[i];if(!key.through||!i||i===keys.length-1)return 0;const a=keys[i-1],b=keys[i+1];return (b.v[c]-a.v[c])/(b.t-a.t)*.65;}
export function pose(stage,progress){
 if(stage===4)return installPose(progress);
 const keys=paths[stage];if(!keys)return null;const p=clamp01(progress);
 let i=1;while(i<keys.length-1&&p>keys[i].t)i++;
 const a=keys[i-1],b=keys[i],d=b.t-a.t,u=clamp01((p-a.t)/d);
 const h=ease(u),v0=u-6*u**3+8*u**4-3*u**5,v1=-4*u**3+7*u**4-3*u**5;
 const value=a.v.map((n,c)=>n+(b.v[c]-n)*h+d*(velocity(keys,i-1,c)*v0+velocity(keys,i,c)*v1));
 return {position:value.slice(0,3),rotation:value.slice(3)};
}
// Preserve the volume-calibrated carafe pose, with more time for transit.
export function pourPhase(p){
 const keys=[[0,0],[.26,.16],[.33,.3],[.75,.65],[.84,.83],[1,1]];
 let i=1;while(i<keys.length-1&&p>keys[i][0])i++;
 const [a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*clamp01((p-a)/(b-a));
}
export const lidOpen=p=>ease(p/.15)*(1-ease((p-.92)/.08));
export const tampCompression=p=>ease((p-CUES.tamp)/(.59-CUES.tamp));
export const GRAIN_COUNT=1024;
const random=(i,n)=>{const x=Math.sin(i*127.1+n*311.7)*43758.5453;return x-Math.floor(x);};
// Each grain is born exactly once. Start point follows the spoon lip at birth.
export const GRAINS=Array.from({length:GRAIN_COUNT},(_,i)=>{
 const birth=(.395+(.665-.395)*(Math.acos(1-2*(i+random(i,1))/GRAIN_COUNT)/Math.PI))*DURATIONS[2];
 const q=pose(2,birth/DURATIONS[2]),r=q.rotation[2],lip=[-.14,.035];
 const start=[q.position[0]+lip[0]*Math.cos(r)-lip[1]*Math.sin(r),q.position[1]+lip[0]*Math.sin(r)+lip[1]*Math.cos(r),q.position[2]+(random(i,2)-.5)*.09];
 const angle=random(i,3)*Math.PI*2,radius=Math.sqrt(random(i,4))*.185*Math.cbrt(.04+.96*i/GRAIN_COUNT);
 const end=[HOMES.portafilter[0]+Math.cos(angle)*radius,.15+.18*Math.cbrt((i+.5)/GRAIN_COUNT)*(.7+.3*(1-(radius/(.26*Math.cbrt(.04+.96*i/GRAIN_COUNT)))**2)),HOMES.portafilter[2]+Math.sin(angle)*radius];
 const gravity=12,vy=-.08,flight=(vy+Math.sqrt(vy*vy+2*gravity*(start[1]-end[1])))/gravity;
 return {birth,flight,settle:i%7===0?.10:0,start,end,gravity,velocity:[(end[0]-start[0])/flight,vy,(end[2]-start[2])/flight],size:.0022+random(i,5)**2*.0045,spin:random(i,6)*12};
});
export function grainAt(i,progress){
 const g=GRAINS[i],age=progress*DURATIONS[2]-g.birth,after=age-g.flight;
 const bouncing=g.settle>0&&after>=0&&after<g.settle;
 const position=age>=g.flight?[...g.end]:g.start.map((v,c)=>v+g.velocity[c]*age-(c===1?.5*g.gravity*age*age:0));
 if(bouncing){const u=after/g.settle;position[1]+=.008*Math.sin(Math.PI*u);}
 return {visible:age>=0&&age<g.flight+g.settle,landed:age>=g.flight+g.settle,emitted:age>=0,position,size:g.size,spin:g.spin*Math.max(0,age)};
}
export function doseAmounts(p){let emitted=0,landed=0;const t=p*DURATIONS[2];for(const g of GRAINS){if(t>=g.birth)emitted++;if(t>=g.birth+g.flight+g.settle)landed++;}return {remaining:1-emitted/GRAIN_COUNT,landed:landed/GRAIN_COUNT};}
export function brewFlow(index,p){return index===13?ease((p-.12)/.14):index===14?1-ease((p-.80)/.12):0;}
