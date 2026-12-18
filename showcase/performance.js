import {SHOT_SECONDS} from '../src/espresso-shot.js?v=pilot-34a';
import {SEGMENTS,TOTAL} from './scroll-model.js?v=puck-37';
// Local diagnostic UI, enabled only by ?perf=1. No analytics or external requests.
export function performancePanel(){
 const params=new URLSearchParams(location.search);if(params.has('poster'))document.documentElement.classList.add('poster-export');
 const enabled=params.has('perf');
 if(!enabled)return {mark(){},attach(){}};
 const panel=document.createElement('details');panel.open=true;panel.id='performance-panel';panel.style.cssText='position:fixed;z-index:1000;bottom:5px;left:5px;width:330px;max-width:95vw;max-height:45vh;overflow:auto;background:#06111ff2;color:white;padding:12px;border:1px solid #65818e;border-radius:10px;font:11px monospace';
 panel.innerHTML='<summary>Диагностика производительности</summary><button type="button" id="run-performance">Проверить 240 кадров</button><button type="button" id="save-poster">Сохранить кадр</button><pre id="performance-output" style="white-space:pre-wrap"></pre>';
 document.body.append(panel);const output=panel.querySelector('pre'),button=panel.querySelector('button');button.disabled=true;
 const report={viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,timing:{},runs:[]};
 const show=()=>output.textContent=JSON.stringify(report,null,2);
 const mark=(key,value=performance.now())=>{report.timing[key]=Math.round(value);if(key==='interactive'||key==='allScenesPrepared'){const resources=performance.getEntriesByType('resource');report.startupResources={encodedBytes:resources.reduce((n,r)=>n+r.encodedBodySize,0),decodedBytes:resources.reduce((n,r)=>n+r.decodedBodySize,0),transferBytes:resources.reduce((n,r)=>n+r.transferSize,0),count:resources.length};}show();};
 const quant=(a,p)=>[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*p))]||0;
 mark('module');const poster=document.querySelector('#scene-poster img');if(poster){const loaded=()=>{const entry=performance.getEntriesByName(poster.currentSrc)[0];mark('posterDownloaded',entry?.responseEnd??performance.now());};if(poster.complete)loaded();else poster.addEventListener('load',loaded,{once:true});}
 return {mark,attach({draw,pause,resume,stats,canvas,review,drawEpisode,setLens,resetStats}){
  panel.querySelector('#save-poster').onclick=()=>{pause();draw(0);canvas().toBlob(blob=>{const link=document.createElement('a');const url=URL.createObjectURL(blob);link.href=url;link.download=innerWidth<701?'coffee-poster-mobile.jpg':'coffee-poster-desktop.jpg';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);resume();},'image/jpeg',.88);};
  let ticket=0;
  const episode=document.createElement('button');episode.type='button';episode.textContent='Проиграть пролив · 9,6 с';episode.id='play-espresso';
  const stills=document.createElement('div');
  const range=document.createElement('input');range.type='range';range.min='0';range.max='1000';range.value='0';range.setAttribute('aria-label','Момент пролива');range.style.width='100%';
  const held=u=>{ticket++;pause();drawEpisode?.(u);range.value=String(Math.round(u*1000));panel.dataset.episodePlaying='false';};
  range.oninput=()=>held(Number(range.value)/1000);
  for(const [label,u] of [['Первые капли',.07],['Середина пролива',.5],['Последние капли',.974],['Чашка готова',1]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>held(u);stills.append(b);}
  episode.onclick=async()=>{
   const id=++ticket;pause();resetStats?.();panel.dataset.episodePlaying='true';const intervals=[],cpu=[],calls=[];let start=0,last=0;
   while(id===ticket){
    const now=await new Promise(requestAnimationFrame);if(!start)start=now;if(last)intervals.push(now-last);last=now;
    const u=Math.min(1,(now-start)/(SHOT_SECONDS*1000)),before=performance.now();drawEpisode?.(u);cpu.push(performance.now()-before);calls.push(stats().drawCalls);range.value=String(Math.round(u*1000));
    if(u>=1)break;
   }
   if(id!==ticket)return;
   panel.dataset.episodePlaying='false';report.episode={gpu:stats().gpu,lens:lensOn,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,frames:intervals.length+1,seconds:SHOT_SECONDS,frameP50:quant(intervals,.5),frameP95:quant(intervals,.95),frameMax:Math.max(...intervals),over50ms:intervals.filter(x=>x>50).length,cpuP50:quant(cpu,.5),cpuP95:quant(cpu,.95),callsMean:Math.round(calls.reduce((a,b)=>a+b,0)/calls.length)};show();
  };
  const lens=document.createElement('button');lens.textContent='Оптика: включена';let lensOn=true;lens.onclick=()=>{lensOn=!lensOn;setLens?.(lensOn);lens.textContent='Оптика: '+(lensOn?'включена':'выключена');};panel.insertBefore(lens,output);
  panel.insertBefore(episode,output);panel.insertBefore(range,output);panel.insertBefore(stills,output);
  const shots=document.createElement('div');shots.id='review-shots';
  for(const [label,index,p] of [['Общий вид',0,0],['Налив воды',1,.57],['Внутренний процесс',9,.5],['Эспрессо',14,.55]]){
   const shot=document.createElement('button');shot.textContent=label;shot.type='button';
   shot.onclick=()=>{ticket++;panel.dataset.episodePlaying='false';pause();const segment=SEGMENTS[index];const position=(segment.start+segment.lead+segment.duration*p)/TOTAL;draw(position);review?.(position);};shots.append(shot);
  }
  panel.insertBefore(shots,output);
  button.disabled=false;button.onclick=async()=>{
   ticket++;button.disabled=true;pause();resetStats?.();report.viewport=[innerWidth,innerHeight];report.dpr=devicePixelRatio;const intervals=[],cpu=[],calls=[],stages={};let last=0;
   for(let i=0;i<240;i++){
    const timestamp=await new Promise(requestAnimationFrame);if(last)intervals.push(timestamp-last);last=timestamp;
    const start=performance.now();const state=draw(i/239);const duration=performance.now()-start;
    cpu.push(duration);const info=stats();calls.push(info.drawCalls);(stages[state]??=[]).push(duration);
    if(i%30===0){button.textContent=`Проверка ${i}/240`;}
   }
   report.runs.push({scene:stats(),frames:240,frameP50:Math.round(quant(intervals,.5)*10)/10,frameP95:Math.round(quant(intervals,.95)*10)/10,frameMax:Math.round(Math.max(...intervals)),framesOver50ms:intervals.filter(t=>t>50).length,drawP50:Math.round(quant(cpu,.5)*10)/10,drawP95:Math.round(quant(cpu,.95)*10)/10,drawMax:Math.round(Math.max(...cpu)),callsMean:Math.round(calls.reduce((a,b)=>a+b,0)/calls.length),stages:Object.fromEntries(Object.entries(stages).map(([k,v])=>[k,Math.round(quant(v,.95)*10)/10]))});
   const resources=performance.getEntriesByType('resource');report.resources={encodedBytes:resources.reduce((sum,r)=>sum+r.encodedBodySize,0),transferBytes:resources.reduce((sum,r)=>sum+r.transferSize,0),count:resources.length};
   show();resume();button.textContent='Готово — повторить 240 кадров';button.disabled=false;
  };
 }};
}
