import {createSceneGestures,actionSeconds} from './scene-gestures.js?v=puck-37';
import {SEGMENTS,TOTAL,scrollFrame} from './scroll-model.js?v=puck-37';
import {actionTime} from '../src/sequence.js?v=sequence-35b';

// Inspection of the production timeline. Absent from the normal visitor page.
export function attachSequenceReview({pause,hero,draw,quiet,stats,resetStats}){
 if(new URLSearchParams(location.search).get('review')!=='sequence')return;
 const panel=document.createElement('div');panel.id='sequence-review';panel.setAttribute('aria-label','Просмотр всей истории');
 panel.style.cssText='position:fixed;z-index:60;bottom:14px;left:50%;transform:translateX(-50%);width:min(720px,94vw);padding:10px;background:#10181ef5;border:1px solid #c7e2f047;border-radius:22px;font-size:11px';
 const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center';panel.append(row);
 const select=document.createElement('select');select.setAttribute('aria-label','Сцена для просмотра');select.style.cssText='color:white;background:#18262b;border:1px solid #64767c;border-radius:16px;padding:9px;max-width:100%';
 SEGMENTS.forEach(s=>select.add(new Option(`${s.index}. ${s.title}`,String(s.index))));row.append(select);
 const button=label=>{const b=document.createElement('button');b.type='button';b.className='button';b.textContent=label;b.style.cssText='min-height:34px;padding:8px 12px;font-size:10px';row.append(b);return b;};
 const play=button('Повторить сцену'),all=button('Вся история'),stop=button('Пауза'),home=button('Общий кадр');stop.hidden=true;
 const range=document.createElement('input');range.type='range';range.min=0;range.max=1000;range.value=0;range.setAttribute('aria-label','Момент действия');range.style.width='100%';panel.append(range);
 const details=document.createElement('details');details.hidden=!new URLSearchParams(location.search).has('perf');details.innerHTML='<summary>Замеры сцен</summary><pre id="sequence-metrics" style="max-height:100px;overflow:auto;font-size:9px"></pre>';panel.append(details);
 document.body.append(panel);const oldPanel=document.getElementById('performance-panel');if(oldPanel)oldPanel.hidden=true;
 let ticket=0,playing=false,controller=null,full=false;const reports=[];
 const percentile=(a,p)=>[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*p))]||0;
 const freeze=()=>{ticket++;playing=false;quiet();stop.textContent='Продолжить';panel.dataset.playing='false';};
 const fixed=()=>{freeze();pause();stop.hidden=true;const index=Number(select.value),p=Number(range.value)/1000,s=SEGMENTS[index];
  const f=scrollFrame(index?(s.start+s.lead+p*(s.duration-1e-7))/TOTAL:0,innerWidth<701);f.state.progress=index?p:0;f.state.time=actionTime(index,p);draw({...f,phase:'settled',boundary:true},false);document.getElementById('action-reading').textContent='Остановленный кадр · можно повторить сцену';
 };
 select.onchange=()=>{range.value='0';fixed();};range.oninput=fixed;
 const run=async(whole,resume=false)=>{
  const id=++ticket;pause();playing=true;panel.dataset.playing='true';stop.hidden=false;stop.textContent='Пауза';full=whole;
  if(!resume){controller=createSceneGestures();controller.select(whole?0:Number(select.value),{instant:true});controller.navigate(whole?1:Number(select.value));}
  resetStats();let last=0,intervals=[],cpu=[],calls=[],stage=controller.index;
  const finishStage=()=>{reports.push({stage,viewport:[innerWidth,innerHeight],pixelRatio:stats().pixelRatio,frames:intervals.length,p50:percentile(intervals,.5),p95:percentile(intervals,.95),max:Math.max(0,...intervals),over50:intervals.filter(n=>n>50).length,cpuP95:percentile(cpu,.95),drawCalls:Math.round(calls.reduce((a,b)=>a+b,0)/Math.max(1,calls.length)),gpu:stats().gpu});details.querySelector('pre').textContent=JSON.stringify(reports,null,2);};
  while(id===ticket){
   const now=await new Promise(requestAnimationFrame);if(id!==ticket)return;
   const dt=last?(now-last)/1000:0;if(last)intervals.push(now-last);last=now;controller.tick(dt);
   const f=controller.frame(innerWidth<701),before=performance.now();draw(f,f.phase==='action');cpu.push(performance.now()-before);calls.push(stats().drawCalls);
   select.value=String(controller.index);range.value=String(Math.round(f.state.progress*1000));
   if(!controller.moving){finishStage();if(!whole||controller.index===15)break;controller.navigate(controller.index+1);stage=controller.index;intervals=[];cpu=[];calls=[];resetStats();}
  }
  if(id!==ticket)return;freeze();stop.hidden=true;panel.dataset.finished='true';
 };
 play.onclick=()=>void run(false);all.onclick=()=>{reports.length=0;panel.dataset.finished='false';void run(true);};
 stop.onclick=()=>{if(playing)freeze();else void run(full,true);};
 const leave=()=>{freeze();stop.hidden=true;hero();};home.onclick=()=>{select.value='0';range.value='0';leave();};
 addEventListener('wheel',event=>{if(!panel.contains(event.target))leave();},{capture:true,passive:true});
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',leave,{capture:true}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)freeze();});
}
