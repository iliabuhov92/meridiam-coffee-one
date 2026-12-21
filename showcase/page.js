import './contacts.js';
import {MOBILE_CHAPTERS,MOBILE_ACTIONS} from './mobile-copy.js';
import {createScenePreparation,preparationStage} from './scene-preparation.js?v=startup-39';
import {espressoCamera,SHOT_SECONDS} from '../src/espresso-shot.js?v=pilot-34a';
import {createGestureLatch,createSceneGestures,chapterScenes} from './scene-gestures.js?v=puck-37';
import {scrollDistance} from './scroll-pacing.js?v=wheel-27a';
import {createScene} from '../src/scene.js?v=puck-37';
import {CoffeeAudio} from '../src/audio.js?v=puck-37';
import {loadAssets} from './load-assets.js?v=perf-24d';
import {scrollFrame,SEGMENTS,chapterStops,CHAPTERS,TOTAL,clamp} from './scroll-model.js?v=puck-37';

const $=id=>document.getElementById(id),presentation=$('demo'),dialog=$('manual-dialog');
const chapters=[...document.querySelectorAll('[data-chapter]')],anchors=[...document.querySelectorAll('[data-stop]')];
const detailsDialog=$('mobile-details');
const nav=[...document.querySelectorAll('.chapter-nav a')];
dispatchEvent(new Event('controller-ready'));
const startLabel=$('start-label');
let loaded=0;
const earlyGesture=createGestureLatch();
function queueStart(){
 document.body.dataset.startRequest='1';
 startLabel.textContent=loaded===13?'Запускаем…':loaded?'Загружено '+loaded+' из 13':'Загружаем сцену…';
}
function clearStart(){
 delete document.body.dataset.startRequest;
 startLabel.textContent='Посмотреть в действии';
}
let world=null,range=1,dirty=true,lastCamera='',lastSegment=-1,lastChapter=-1,failed=false;
let shown=0,lastScrollTime=-Infinity,forward=false,lastY=scrollY,contextLost=false;
let lastAudioProgress=0,wasAudioMoving=false,manualTrigger=null,resumeSound=false;
const audio=new CoffeeAudio(),player=createSceneGestures(earlyGesture);
let previousTick=0,nativeNavigation=false,touchY=null,freshTouch=false;
document.body.dataset.scrollMode='scenes-29a';
document.body.dataset.release='fade-50';
const parameters=new URLSearchParams(location.search);
const {performancePanel}=parameters.has('perf')||parameters.has('poster')?await import('./performance.js'):{performancePanel:()=>({mark(){},attach(){}})};
const perf=performancePanel();let benchmarking=false,preparing=true;
let preparation=null,lastPresented=null;
document.documentElement.classList.add('scroll-ready');
function layout(){
 const height=innerHeight;range=scrollDistance(height);
 presentation.style.setProperty('--story-height',(range+height)+'px');
 anchors.forEach((a,i)=>a.style.top=(chapterScenes[i]/(SEGMENTS.length-1)*range)+'px');
 dirty=true;
}
layout();
addEventListener('resize',()=>{const active=inControlledArea();layout();if(active)pin();},{passive:true});
addEventListener('scroll',()=>{forward=scrollY>=lastY;lastY=scrollY;lastScrollTime=performance.now();dirty=true;},{passive:true});
addEventListener('pageshow',()=>{dirty=true;},{passive:true});
document.addEventListener('visibilitychange',()=>{dirty=true;lastScrollTime=-Infinity;if(document.hidden){audio.update({index:0,progress:0,frozen:true,explore:true});}});

// Only the pinned demonstration normalizes gestures; the rest of the page is native.
const storyTop=()=>presentation.getBoundingClientRect().top+scrollY;
const inControlledArea=()=>!failed&&!dialog.open&&!detailsDialog.open&&!contextLost&&scrollY>=storyTop()-1&&scrollY<=storyTop()+range+1;
const pin=()=>{const y=storyTop()+player.value*range;if(Math.abs(scrollY-y)>.5)scrollTo({top:y,behavior:'instant'});};
function gesture(delta,options={},timestamp=performance.now()){
 if(!inControlledArea())return false;
 if(!world||preparing){
  if(nativeNavigation)return false;
  const step=earlyGesture.push(delta,timestamp,options);
  if(!player.index&&step>0)queueStart();
  if(step<0)clearStart();
  return true;
 }
 const consumed=player.input(delta,timestamp,options);
 preparation?.request(player.index);
 nativeNavigation=!consumed;if(consumed)pin();dirty=true;return consumed;
}
addEventListener('wheel',event=>{
 if(event.ctrlKey||event.metaKey||!event.cancelable||event.target.closest('input,textarea,select,[contenteditable],dialog')||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
 if(gesture(delta,{},event.timeStamp))event.preventDefault();
},{passive:false});
addEventListener('touchstart',event=>{touchY=event.touches.length===1?event.touches[0].clientY:null;freshTouch=true;},{passive:true});
addEventListener('touchmove',event=>{
 if(detailsDialog.open||dialog.open||touchY===null||event.touches.length!==1)return;
 const y=event.touches[0].clientY,delta=touchY-y;touchY=y;
 if(delta===0)return;
 if(gesture(delta,{freshContact:freshTouch},event.timeStamp))event.preventDefault();if(Math.abs(delta)>=.5)freshTouch=false;
},{passive:false});
for(const name of ['touchend','touchcancel'])addEventListener(name,()=>{touchY=null;},{passive:true});
addEventListener('keydown',event=>{
 if(event.target.closest('input,textarea,select,[contenteditable]')||event.altKey||event.metaKey||event.ctrlKey)return;
 if(event.key===' '&&event.target.closest('button,a'))return;
 const delta={ArrowDown:60,ArrowUp:-60,PageDown:720,PageUp:-720,' ':event.shiftKey?-720:720,Home:-720,End:720}[event.key];
 if(delta&&gesture(delta))event.preventDefault();
});
addEventListener('scroll',()=>{
 if(!inControlledArea()||preparing)return;
 if(nativeNavigation){
  // Native momentum on the way back can overshoot the sticky boundary.
  // Stop on the last shot, without mapping the overshoot to an earlier scene.
  if(!forward&&player.index===SEGMENTS.length-1&&scrollY<storyTop()+range-1){
   nativeNavigation=false;pin();
  }
  return;
 }
 const delta=scrollY-(storyTop()+player.value*range);
 // Small browser anchoring corrections and the inertia of a touch are not gestures.
 if(Math.abs(delta)>Math.max(80,range/(SEGMENTS.length-1)*.45)&&!player.moving){
  const next=Math.round(clamp((scrollY-storyTop())/range)*(SEGMENTS.length-1));
  if(next!==player.index){player.navigate(next);dirty=true;}
 }
 pin();
},{passive:true});
function navigate(hash){
 clearStart();
 const chapter=CHAPTERS.findIndex(c=>'#'+c.id===hash);
 nativeNavigation=chapter<0&&hash!=='#demo'&&hash!=='';
 if(!nativeNavigation){player.navigate(chapter>=0?chapterScenes[chapter]:0);preparation?.request(player.index);shown=player.value;pin();}
 else {player.stop();document.querySelector(hash)?.scrollIntoView({behavior:'instant'});}
 dirty=true;
}
for(const link of document.querySelectorAll('a[href^="#"]'))link.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey)return;
 event.preventDefault();const hash=link.getAttribute('href');
 if(preparing&&hash==='#prepare'){nativeNavigation=false;queueStart();return;}
 if(preparing&&CHAPTERS.slice(1).some(c=>'#'+c.id===hash))return;
 history.pushState(null,'',hash);navigate(hash);
});
addEventListener('popstate',()=>navigate(location.hash));
addEventListener('hashchange',()=>navigate(location.hash));
if(location.hash&&!(['#demo','#intro'].includes(location.hash)&&document.body.dataset.startRequest))navigate(location.hash);
const setStatus=(message,error=false)=>{
 const status=$('scene-status');status.hidden=false;status.classList.toggle('error',error);status.replaceChildren(document.createTextNode(message));
 if(error){const retry=document.createElement('button');retry.textContent='Повторить загрузку';retry.onclick=()=>location.reload();status.append(retry);}
};
function copy(frame){
 document.body.dataset.presentationDetail=String(frame.segment>0);
 const current=frame.chapter;
 if(current!==lastChapter){
  lastChapter=current;
  const summary=MOBILE_CHAPTERS[current];
  if(summary){$('mobile-story-title').textContent=summary.title;$('mobile-story-summary').textContent=summary.text;}
  chapters.forEach((article,i)=>{const active=i===current;article.classList.toggle('active',active);article.inert=!active;article.setAttribute('aria-hidden',String(!active));});
  nav.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
 }
 const start=chapterStops[current],end=chapterStops[current+1]??1,u=(frame.normalized-start)/(end-start);
 const opacity=Math.min(current===0?1:clamp(u/.06),current===CHAPTERS.length-1?1:clamp((1-u)/.06));
 chapters[current].style.opacity=String(frame.phase==='camera'?opacity:1);
 if(frame.segment!==lastSegment){
  lastSegment=frame.segment;
  const note=$('process-note');note.classList.remove('caption-enter');void note.offsetWidth;note.classList.add('caption-enter');
  $('action-number').textContent='МЕРИДИАМ / '+String(frame.segment).padStart(2,'0');
  $('action-title').textContent=frame.title;$('action-description').textContent=frame.description;
  $('action-description-short').textContent=MOBILE_ACTIONS[frame.segment]||frame.description;
 }
 $('process-note').hidden=frame.segment===0;
 $('story-progress').style.transform=`scaleX(${frame.scrollProgress??frame.normalized})`;
 document.body.dataset.chapter=String(frame.chapter);
 document.body.dataset.stage=String(frame.state.index);
 document.body.dataset.progress=frame.state.progress.toFixed(4);
 document.body.dataset.scrollProgress=(frame.scrollProgress??frame.normalized).toFixed(5);
 document.body.dataset.phase=frame.phase;
 const reading=frame.boundary?'Сцена завершена · листайте дальше':'Действие выполняется · новый жест переключит сцену';
 if($('action-reading').textContent!==reading)$('action-reading').textContent=reading;
 document.body.dataset.selectedScene=String(player.index);
 document.body.dataset.scenePlaying=String(player.moving);
 document.body.dataset.sceneBoundary=String(frame.boundary);
 document.body.dataset.camera=frame.cameraKey;
}
$('mobile-more').onclick=()=>{
 const chapter=chapters[lastChapter];
 $('mobile-details-title').textContent=chapter.querySelector('h2').textContent;
 const content=$('mobile-details-content');content.replaceChildren();
 for(const selector of ['.chapter-lead','.chapter-description','.use-note p']){
  const source=chapter.querySelector(selector);if(source){const p=document.createElement('p');p.textContent=source.textContent;content.append(p);}
 }
 const title=document.createElement('h3');title.textContent=$('action-title').textContent;
 const explanation=document.createElement('p');explanation.textContent=$('action-description').textContent;content.append(title,explanation);
 const link=document.createElement('a');link.href='#value';link.className='text-link';link.textContent='Что это даст бизнесу ↓';
 link.onclick=event=>{event.preventDefault();detailsDialog.close();history.pushState(null,'','#value');navigate('#value');};content.append(link);
 detailsDialog.showModal();document.body.classList.add('modal-open');dirty=true;
};
$('mobile-details-close').onclick=()=>detailsDialog.close();
detailsDialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');previousTick=performance.now();dirty=true;touchY=null;freshTouch=false;$('mobile-more').focus({preventScroll:true});});
addEventListener('resize',()=>{if(innerWidth>700&&detailsDialog.open)detailsDialog.close();});
// Throttle only moving shadows on sustained slow frames. A settled shot always gets a fresh shadow.
let slowFrames=0,fastFrames=0,paceShadows=false;
function render(){
 requestAnimationFrame(render);
 const now=performance.now(),dt=previousTick?(now-previousTick)/1000:0;previousTick=now;
 if(document.hidden||failed||benchmarking)return;
 // Compilation owns the scene temporarily. Keep the last complete frame visible
 // and pause the action clock; a selected action never runs while unprepared.
 if(preparation?.busy)return;
 if(world&&!preparing&&preparation&&!preparation.has(player.index)){
  preparation.request(player.index);return;
 }
 if(!dirty&&!player.moving&&!audio.enabled)return;
 const rect=presentation.getBoundingClientRect();
 if(!dialog.open&&!detailsDialog.open&&!contextLost){
  if(world&&!preparing&&player.tick(dt)){dirty=true;}
 }
 const inStory=rect.bottom>0&&rect.top<innerHeight;
 let current=player.frame(innerWidth<701);
 if(dirty&&!dialog.open&&!detailsDialog.open&&!contextLost){
  const before=shown;shown=player.value;forward=shown>before;current=player.frame(innerWidth<701);copy(current);
  document.body.dataset.scrollTarget=player.value.toFixed(5);
  if(world&&inStory&&!preparing){
   if(current.cameraKey!==lastCamera){lastCamera=current.cameraKey;world.setCamera(lastCamera);}
   if(player.moving&&dt>0&&dt<.15){
    slowFrames=dt>.036?slowFrames+1:0;
    fastFrames=dt<.026?fastFrames+1:0;
    if(slowFrames>=8)paceShadows=true;
    if(fastFrames>=45)paceShadows=false;
   }
   current.state.paceShadows=paceShadows&&player.moving;
   world.update(current.state,0);
   // Cover the poster and live scene together, below the text and controls.
   if(current.openingFade||lastPresented?.openingFade)$('opening-fade').style.opacity=String(current.openingFade?1-current.visualOpacity:0);
   world.renderer.domElement.style.opacity=String(current.openingFade?1:current.visualOpacity);
   lastPresented=current;
   document.body.dataset.renderedScrollProgress=shown.toFixed(5);
  }
  dirty=false;
 }
 // Sound follows the selected scene action even after the fingers leave the trackpad.
 const moving=current.phase==='action'&&player.moving&&world&&inStory&&!dialog.open&&!detailsDialog.open&&!contextLost;
 if(audio.enabled){
  if(!wasAudioMoving||Math.abs(shown-lastAudioProgress)>.035)audio.previous=null;
  audio.update({...current.state,frozen:!moving,explore:dialog.open});
 }
 wasAudioMoving=moving;lastAudioProgress=shown;
}
requestAnimationFrame(render);
$('sound').onclick=async()=>{try{await audio.enable(!audio.enabled);$('sound').setAttribute('aria-pressed',String(audio.enabled));$('sound').querySelector('span').textContent=audio.enabled?'Выключить звук':'Включить звук';}catch(error){setStatus('Звук недоступен в этом браузере. Демонстрация продолжает работать.');console.warn(error);}};

for(const link of document.querySelectorAll('[data-manual]'))link.addEventListener('click',event=>{
 if(!dialog.showModal)return;
 event.preventDefault();manualTrigger=link;dialog.showModal();document.body.classList.add('modal-open');
 const iframe=document.createElement('iframe');iframe.src=link.href;iframe.title='Кофемашина Меридиам: исследование и приготовление';iframe.allow='autoplay; fullscreen';$('manual-host').replaceChildren(iframe);
 resumeSound=audio.enabled;audio.update({index:0,progress:0,frozen:true,explore:true});void audio.enable(false);audio.previous=null;lastScrollTime=-Infinity;
});
$('close-manual').onclick=()=>dialog.close();
dialog.addEventListener('close',async()=>{$('manual-host').replaceChildren();document.body.classList.remove('modal-open');lastScrollTime=-Infinity;dirty=true;manualTrigger?.focus({preventScroll:true});if(resumeSound){try{await audio.enable(true);}catch{audio.enabled=false;$('sound').setAttribute('aria-pressed','false');$('sound').querySelector('span').textContent='Включить звук';}}resumeSound=false;});

try{
 perf.mark('assetsStart');const assets=await loadAssets((done,total)=>{
  loaded=done;document.body.style.setProperty('--loaded',100*done/total+'%');
  if(document.body.dataset.startRequest)queueStart();
 });perf.mark('assetsReady');world=createScene($('scene'),assets,{presentation:true});perf.mark('sceneBuilt');
 await new Promise(requestAnimationFrame);
 const warmState=index=>{const segment=SEGMENTS[index];return scrollFrame(index?(segment.start+segment.lead+segment.duration*.55)/TOTAL:0,innerWidth<701).state;};
 // The hero no longer waits for every later shader variant.
 const initialStage=preparationStage(player.index);
 await world.warmup([warmState(initialStage)]);perf.mark('initialPrepared');
 await Promise.all([document.fonts.load('600 40px Onest'),document.fonts.load('400 16px Onest')]);
 // Warmup changes the working state. Restore the selected initial pose while hidden.
 const paintInitial=()=>{const frame=player.frame(innerWidth<701);world.setCamera(frame.cameraKey);world.update(frame.state,0);world.renderer.domElement.style.opacity='1';lastPresented=frame;};
 paintInitial();
 await new Promise(requestAnimationFrame);
 paintInitial();
 document.body.dataset.firstFrame='true';perf.mark('firstFrame');
 $('scene').setAttribute('aria-busy','false');
 // Reveal the live scene independently of input. Keep the still under it until opaque.
 document.body.dataset.sceneArrival='revealing';
 const finishReveal=()=>{if(document.body.dataset.sceneArrival==='revealing')document.body.dataset.sceneArrival='ready';};
 $('scene').addEventListener('transitionend',finishReveal,{once:true});
 setTimeout(finishReveal,420);
 if(document.body.dataset.startRequest&&inControlledArea()){
  nativeNavigation=false;history.pushState(null,'','#prepare');player.select(1);pin();
 }
 clearStart();
 preparing=false;previousTick=performance.now();document.body.dataset.interactiveMs=String(Math.round(performance.now()));perf.mark('interactive');$('scene-status').hidden=true;lastCamera='';dirty=true;
 document.body.dataset.sceneReady='true';$('sound').disabled=false;
 let preparationDone,preparationError;
 const allPrepared=new Promise((resolve,reject)=>{preparationDone=resolve;preparationError=reject;});
 preparation=createScenePreparation({
  canWork:()=>!document.hidden&&!dialog.open&&!detailsDialog.open&&!contextLost&&!benchmarking&&(!player.moving||!preparation.has(player.index)),
  schedule:run=>{
   // Start the reservoir offscreen immediately after the hero is painted.
   if(player.index===0&&!preparation.has(1)&&!document.hidden&&!dialog.open&&!detailsDialog.open&&!contextLost&&!benchmarking){
    requestAnimationFrame(run);return;
   }
   setTimeout(()=>{if(!preparation.has(player.index))run();else if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:250});else run();},preparation.has(player.index)?80:0);
  },
  async prepare(index){
   const restore=lastPresented;
   try{await world.warmup([warmState(index)]);}
   finally{if(restore){world.setCamera(restore.cameraKey);world.update(restore.state,0);}previousTick=performance.now();dirty=true;}
  },
  onChange(){
   document.body.dataset.preparedScenes=preparation.prepared.join(',');
   document.body.dataset.scenePreparing=String(preparation.busy);
   if(!preparation.busy&&preparation.has(player.index))$('scene-status').hidden=true;
   if(preparation.complete){perf.mark('allScenesPrepared');preparationDone();}
  },onError:preparationError
 });
 preparation.mark(initialStage);preparation.request(player.index);preparation.start();
 // Diagnostic scene scrubbing gets the same preparation safety as normal playback.
 await allPrepared;
 // Keep network/cache work off the first-frame path. Updates never reload an ongoing action.
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{updateViaCache:'none'})
   .then(()=>navigator.serviceWorker.ready).then(()=>{document.body.dataset.offlineCache='ready';})
   .catch(error=>console.warn('Offline cache unavailable; normal loading remains active',error));
 }

 const drawEpisode=(u,withAudio=false)=>{const index=u<.5?13:14,segment=SEGMENTS[index],p=u<.5?u*2:(u-.5)*2;const frame=scrollFrame((segment.start+segment.lead+Math.min(.999999,p)*segment.duration)/TOTAL,innerWidth<701);frame.state.scrubCut=0;frame.state.scrubCamera=espressoCamera(u,innerWidth<701);frame.state.progress=p;frame.state.time=u*SHOT_SECONDS;copy({...frame,cameraKey:'cup',phase:u<1?'action':'settled',boundary:u>=1});world.setCamera('cup');world.update(frame.state,0);if(withAudio)audio.update({...frame.state,frozen:u>=1});return index;};
 perf.attach({pause(){benchmarking=true;},resume(){benchmarking=false;dirty=true;lastCamera='';},draw(p){const frame=scrollFrame(p,innerWidth<701);copy(frame);world.setCamera(frame.cameraKey);world.update(frame.state,0);return frame.state.index;},resetStats(){world.resetDiagnostics();},setLens(value){world.setLens(value);},drawEpisode,canvas:()=>world.renderer.domElement,stats:()=>world.stats(),review(p){copy({...scrollFrame(p,innerWidth<701),phase:'settled',boundary:true});}});
 if(parameters.get('review')==='espresso'){const {attachShotReview}=await import('./shot-review.js');attachShotReview({pause(){benchmarking=true;},quiet(){audio.update({index:0,progress:0,frozen:true,explore:true});},draw:drawEpisode,hero(){benchmarking=false;player.navigate(0);shown=0;pin();lastCamera='';dirty=true;}});}
 if(parameters.get('review')==='sequence'){const {attachSequenceReview}=await import('./sequence-review.js');attachSequenceReview({pause(){benchmarking=true;},quiet(){audio.update({index:0,progress:0,frozen:true,explore:true});},stats:()=>world.stats(),resetStats:()=>world.resetDiagnostics(),draw(frame,sound){copy(frame);if(lastCamera!==frame.cameraKey){world.setCamera(frame.cameraKey);lastCamera=frame.cameraKey;}world.update(frame.state,0);world.renderer.domElement.style.opacity=String(frame.visualOpacity??1);audio.update({...frame.state,frozen:!sound});},hero(){benchmarking=false;player.navigate(0);shown=0;pin();lastCamera='';dirty=true;}});}
 document.body.dataset.sceneReady='true';$('sound').disabled=false;
 world.renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;setStatus('Изображение приостановлено. Описание страницы остаётся доступным.',true);});
 world.renderer.domElement.addEventListener('webglcontextrestored',()=>{location.reload();});
}catch(error){
 clearStart();failed=true;document.body.dataset.sceneArrival='error';$('scene').setAttribute('aria-busy','false');console.error('Coffee One scene unavailable',error);document.documentElement.classList.add('no-webgl');
 chapters.forEach(a=>{a.inert=false;a.removeAttribute('aria-hidden');a.style.opacity='1';});
 setStatus('Не удалось загрузить 3D. Ниже можно прочитать о решении и этапах работы.',true);
}
