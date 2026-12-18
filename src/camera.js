import {installCamera} from './install-shot.js?v=install-22e';
// Positions are machine-local metres; all frames share the same kitchen axes.
export const FRAMES = {
 hero:{target:[0,1.5,0],offset:[5.1,1.9,8.0]},
 fill:{target:[.5,2.9,-.5],offset:[3.3,3.4,4.8]},
 dose:{target:[-1.7,.4,.85],offset:[2.5,3.8,3.8]},
 tamp:{target:[-1.7,.4,.85],offset:[2.35,3.4,3.65]},
 install:{target:[-.1,1.65,.7],offset:[3.3,1.7,4.7]},
 place:{target:[.35,.8,.75],offset:[3.6,1.6,5.1]},
 start:{target:[0,2.45,.8],offset:[3.1,1.6,5]},
 inside:{target:[.2,1.55,-.05],offset:[6,2.0,4.8]},
 tank:{target:[.5,2.0,-.55],offset:[4.2,2.1,3.1]},
 pump:{target:[.47,.8,-.2],offset:[3.6,1.65,2.5]},
 heater:{target:[.5,1.6,.2],offset:[3.7,1.5,2.5]},
 valve:{target:[.5,2.18,.25],offset:[3.5,1.6,2.6]},
 group:{target:[0,1.79,.64],offset:[1.65,.22,2.35]},
 extraction:{target:[0,1.52,.66],offset:[2.4,1.2,3.4]},
 cup:{target:[0,.95,.66],offset:[3.1,1.55,4.4]},
 water:{target:[.2,1.1,.75],offset:[3.6,1.7,4.5]},
 steam:{target:[1.05,1.4,1],offset:[3.5,1.6,4.4]}
};
export function cameraFrame(key,mobile=false){
 if(key==='install'){
  const shot=installCamera(0,mobile);
  return {target:shot.target.map((v,i)=>v/[1.12,.94,1][i]),offset:shot.position.map((v,i)=>v-shot.target[i]),fov:shot.fov};
 }
 const frame=FRAMES[key]||FRAMES.hero;
 return {target:[...frame.target],offset:frame.offset.map(v=>v*(mobile?1.42:1)),fov:mobile?39:35};
}
