import {scrollFrame,SEGMENTS,TOTAL,CHAPTERS,clamp} from './scroll-model.js?v=sequence-35b';

// Native scroll distance is separate from the animation clock. Reading spans
// map many scroll positions to exactly one frame, in either direction.
export const SCROLL_PHASES=[];
let cursor=0;
const add=(segment,kind,length,from,to=from)=>{
 const start=cursor;cursor+=length;
 SCROLL_PHASES.push({segment,kind,start,end:cursor,from,to});
};
add(0,'read',.7,0);
for(const s of SEGMENTS.slice(1)){
 const begin=s.start+s.lead,end=s.end-1e-7;
 add(s.index,'camera',.38,s.start,begin);
 add(s.index,'read',.45,begin);
 const length=Math.max(1.05,s.duration*.18);
 if(s.index>=8&&s.index<=13){
  const middle=begin+s.duration*.55;
  add(s.index,'action',length*.55,begin,middle);
  add(s.index,'inspect',.6,middle);
  add(s.index,'action',length*.45,middle,end);
 }else add(s.index,'action',length,begin,end);
 add(s.index,'settled',s.index===15?.85:.5,end);
}
export const SCROLL_LENGTH=cursor;
export const readingStops=CHAPTERS.map((_,chapter)=>{
 const segment=SEGMENTS.find(s=>s.chapter===chapter).index;
 const phase=SCROLL_PHASES.find(p=>p.segment===segment&&p.kind==='read');
 return (phase.start+(chapter?phase.end-phase.start:0)*.15)/SCROLL_LENGTH;
});
// Twice the original desktop scroll distance, without a minimum viewing time.
export const scrollDistance=height=>Math.round(18.6*Math.max(640,Math.min(900,height)));
export function presentationFrame(progress,mobile=false){
 const offset=clamp(progress)*SCROLL_LENGTH;
 const phase=SCROLL_PHASES.find(p=>offset<p.end)??SCROLL_PHASES.at(-1);
 const u=clamp((offset-phase.start)/(phase.end-phase.start));
 const time=phase.from+(phase.to-phase.from)*u;
 const frame=scrollFrame(progress>=1?1:time/TOTAL,mobile);
 return {...frame,scrollProgress:clamp(progress),phase:phase.kind,held:phase.from===phase.to};
}
