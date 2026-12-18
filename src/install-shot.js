import clip from './install-shot-data.js?v=install-22e';

export const INSTALL_DURATION=clip.duration;
export const INSTALL_CUES=Object.freeze({...clip.cues});
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
// Blender handles are spaced at one third of each time interval: x(u) is linear.
// This reproduces the original Bezier curve, without frame-by-frame integration.
export function sampleChannel(keys,progress){
 const p=clamp(progress);let i=1;
 while(i<keys.length-1&&p>keys[i][0])i++;
 const a=keys[i-1],b=keys[i],u=clamp((p-a[0])/(b[0]-a[0])),v=1-u;
 return v*v*v*a[1]+3*v*v*u*a[3]+3*v*u*u*b[2]+u*u*u*b[1];
}
const vector=(channels,p)=>channels.map(c=>sampleChannel(c,p));
export function installPose(p){return {position:vector(clip.position,p),rotation:[0,sampleChannel(clip.yaw,p),0]};}
export function installCamera(p,mobile=false){
 const target=vector(mobile?clip.portraitTarget:clip.cameraTarget,p),position=vector(mobile?clip.portraitPosition:clip.cameraPosition,p);
 return {position,target,fov:mobile?39:clip.fov};
}
export function installCuesBetween(previous,current){
 if(!previous||previous.index!==4||current.index!==4||!current.acting||current.frozen||current.explore||current.progress<previous.progress)return [];
 return Object.entries(INSTALL_CUES).filter(([,p])=>previous.progress<p&&current.progress>=p).map(([name])=>name);
}
