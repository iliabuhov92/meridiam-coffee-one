// A held action can still have a moving presentation camera.
// Cache only when the entire explicit pose and cutaway are unchanged.
export function renderStateKey(s,quality,width,height,cameraKey){
 const parts=[s.index,s.progress,quality,width,height,cameraKey];
 if(s.scrollDriven){
  parts.push(s.time,s.scrubCut,...s.scrubCamera.position,...s.scrubCamera.target,s.scrubCamera.fov);
 }
 return parts.join(':');
}
