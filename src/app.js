import {FrameMeter} from './frame-meter.js';
import {loadCarafe} from './carafe.js?v=completion-19e';
import {TextureLoader} from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
import {loadBakedLighting} from './lighting.js?v=final11';
import {CoffeeAudio} from './audio.js?v=sequence-35b';
import {createScene} from './scene.js?v=puck-37';
import {Story,stages,TRACE_STEPS,currentCopy,cameraKey} from './story.js?v=install-22e';
const $=id=>document.getElementById(id);
const state=new Story();
if(new URLSearchParams(location.search).get('episode')==='install')state.go(4);
try{const raw=sessionStorage.getItem('coffee-one-recovery');sessionStorage.removeItem('coffee-one-recovery');if(raw){const saved=JSON.parse(raw);if(Date.now()-saved.savedAt<60000&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<=20&&saved.progress>=0&&saved.progress<=1){state.go(saved.index);for(const key of Object.keys(state)){const value=saved[key];if(value===null||typeof value===typeof state[key]){if(typeof value!=='number'||Number.isFinite(value))state[key]=value;}}state.paused=true;document.body.dataset.recovered='true';}}}catch(error){console.warn('Recovery state unavailable',error);}

const optional=(promise,label)=>promise.catch(error=>{console.warn(label+' unavailable; using local fallback',error);return null;});
const walnut=new Image();walnut.src='./assets/materials/wood-detail-diffuse.jpg';
const stoneAssets={},woodAssets={};
const [woodReady,studioHDR,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR]=await Promise.all([
 optional(walnut.decode().then(()=>true),'Wood'),
 optional(new RGBELoader().loadAsync('./assets/environment/studio_small_09_1k.hdr'),'Studio environment'),
 optional(new RGBELoader().loadAsync('./assets/lighting/machine-details-16.hdr'),'Kitchen reflections'),
 optional(new GLTFLoader().loadAsync('./assets/models/pachira.glb').then(gltf=>gltf.scene),'Plant'),
 optional(loadBakedLighting(),'Baked lighting'),
 optional(new TextureLoader().loadAsync('./assets/environment/window-garden-final.jpg'),'Window view'),
 loadCarafe(),
 optional(new RGBELoader().loadAsync('./assets/lighting/carafe-details-16.hdr'),'Carafe reflections'),
 Promise.all(['diffuse','roughness','normal'].map(async kind=>{stoneAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/rock-'+kind+'.jpg'),'Stone '+kind);})),
 Promise.all(['normal','roughness'].map(async kind=>{woodAssets[kind]=await optional(new TextureLoader().loadAsync('./assets/materials/wood-detail-'+kind+'.jpg'),'Wood '+kind);})),
 Promise.all([document.fonts.load('400 64px Meridiam','МЕРИДИАМ'),document.fonts.load('500 16px Meridiam','МЕРИДИАМ')])
]);
let world;
try {world=createScene($('scene'),{walnut:woodReady?walnut:null,studioHDR,stoneAssets,woodAssets,kitchenHDR,plant,contactLighting,windowView,carafe,carafeHDR});}
catch(error){$('loading').innerHTML='<span>Не удалось запустить 3D</span><p>Попробуйте браузер с поддержкой WebGL.</p>';console.error(error);throw error;}
const soundtrack=new CoffeeAudio();
$('sound').onclick=async()=>{try{await soundtrack.enable(!soundtrack.enabled);$('sound').setAttribute('aria-pressed',soundtrack.enabled);$('sound').lastElementChild.textContent=soundtrack.enabled?'Выключить звук':'Включить звук';}catch(error){console.warn('Audio unavailable',error);}};
let lastCamera='';
function updateCamera(){const key=cameraKey(state),signature=key+':'+state.explore;if(signature!==lastCamera){lastCamera=signature;world.setCamera(key,state.explore);}}
function enter(index){if(index===4)lastCamera='';state.go(index);renderUI();}
function action(){if(state.act())renderUI();}
function renderUI(){
 const copy=currentCopy(state),prep=state.index>=1&&state.index<=6,quiz=state.index===20;
 $('intro').hidden=state.index!==0||state.explore;
 $('story').hidden=state.index===0||state.index===16||quiz||state.explore;
 $('ending').hidden=state.index!==16||state.explore;
 $('quiz-panel').hidden=!quiz;
 $('explore-panel').hidden=!state.explore;
 $('transport').hidden=[0,16,20].includes(state.index)||state.explore;
 $('footer-note').hidden=state.index>0;
 document.body.classList.toggle('exploring',state.explore);
 document.body.classList.toggle('inside-view',state.explore||state.index>=7&&state.index<=13||state.index>=19);
 $('hotspot').hidden=!prep||state.acting;
 $('skip').hidden=!prep;
 $('legend').hidden=prep;
 $('action').hidden=!prep;
 $('action').disabled=state.acting;
 $('action').textContent=state.acting?'Выполняем действие…':copy.action||'';
 $('chapter').textContent=copy.chapter||'';
 $('count').textContent=prep?'0'+state.index:'';
 $('title').innerText=copy.title;
 $('explanation').textContent=copy.text||'';
 $('hint').textContent=copy.hint||'';
 $('hotspot').lastElementChild.textContent=copy.action||'';
 $('pause').textContent=state.paused?'Продолжить':'Пауза';
 $('pause').setAttribute('aria-pressed',state.paused);
 $('pause').disabled=prep&&!state.acting;
 $('more-time').hidden=prep;
 $('more-time').textContent=state.holdRemaining>0?'Продолжить сейчас':'Ещё время';
 $('previous').disabled=state.index<=1;
 $('time-label').textContent=state.holdRemaining>0?'ВРЕМЯ ДЛЯ ЧТЕНИЯ':prep?'ВАШЕ ДЕЙСТВИЕ':state.index===19?'ПУТЬ ВОДЫ':state.index<=15?`${state.index-6} / 9`:'ДРУГОЙ РЕЖИМ';
 $('node-note').hidden=!copy.note||state.explore||quiz;
 $('node-note').replaceChildren();
 if(copy.note){const small=document.createElement('small');small.textContent=copy.chapter;const message=document.createElement('span');message.textContent=copy.note;$('node-note').append(small,message);}
 $('timeline').replaceChildren();
 const trace=state.index===19;
 (trace?TRACE_STEPS:stages.slice(1,16)).forEach((part,i)=>{
  const button=document.createElement('button');button.setAttribute('aria-label',trace?`Путь воды: ${part.title}`:`Этап ${i+1}: ${part.title.replace('\n',' ')}`);
  const position=trace?state.traceIndex:state.index-1;button.className=i===position?'active':i<position?'done':'';
  button.onclick=()=>{if(trace){state.seekTrace(i);renderUI();}else enter(i+1);};$('timeline').append(button);
 });
 if(quiz){
  const solved=state.quizSolved;
  $('quiz-feedback').textContent=solved?'Верно. Помпа перемещает воду. Посмотрите, как движется рабочий элемент и меняется состояние обратных клапанов.':state.quizChoice==='heater'?'Нагреватель передаёт воде тепло. А какой узел обеспечивает её подачу?':state.quizChoice==='valve'?'Клапан управляет проходом воды. Какой узел приводит её в движение?':'Выберите узел — увидите результат прямо в машине.';
  document.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=solved;b.classList.toggle('correct',solved&&b.dataset.answer==='pump');b.classList.toggle('incorrect',!solved&&state.quizChoice===b.dataset.answer);});
 }
 updateCamera();
}
$('begin').onclick=()=>enter(1);$('action').onclick=action;$('hotspot').onclick=action;$('skip').onclick=()=>enter(7);
$('next').onclick=()=>{if(state.index===19&&state.traceIndex<5){state.seekTrace(state.traceIndex+1);renderUI();}else enter(state.index>=17?16:Math.min(16,state.index+1));};
$('previous').onclick=()=>{if(state.index===19){state.seekTrace(Math.max(0,state.traceIndex-1));renderUI();}else enter(Math.max(1,state.index-1));};
$('restart').onclick=()=>{if(state.index===19){state.seekTrace(state.traceIndex);renderUI();}else enter(state.index);};
$('pause').onclick=()=>{state.paused=!state.paused;renderUI();};
$('more-time').onclick=()=>{state.moreTime();renderUI();};
$('replay').onclick=()=>enter(1);$('americano').onclick=()=>enter(17);$('steam').onclick=()=>enter(18);$('trace').onclick=()=>enter(19);$('quiz').onclick=()=>enter(20);$('quiz-back').onclick=()=>enter(16);
for(const b of document.querySelectorAll('[data-answer]'))b.onclick=()=>{state.answer(b.dataset.answer);renderUI();};
world.renderer.domElement.addEventListener('pointerup',event=>{if(state.index<=6&&!state.acting&&world.hit(event,state.index))action();});
$('explore').onclick=()=>{$('exterior').textContent='Показать корпус';state.explore=true;state.acting=false;state.inside=true;renderUI();};
$('exit-explore').onclick=()=>enter(16);
$('exterior').onclick=()=>{state.inside=!state.inside;$('exterior').textContent=state.inside?'Показать корпус':'Посмотреть внутри';};
const info={tank:'Вода хранится в резервуаре и поступает к помпе.',pump:'Помпа перемещает воду по системе.',heater:'Нагревательный элемент передаёт тепло воде через блок.',valve:'Клапан открывает выбранный путь воды.',group:'Вода проходит через распределитель и кофейную таблетку.'};
for(const b of document.querySelectorAll('[data-node]'))b.onclick=()=>{state.selectedNode=b.dataset.node;updateCamera();$('node-note').hidden=false;$('node-note').textContent=info[state.selectedNode];};
const frameMeter=new FrameMeter();
const qa=new URLSearchParams(location.search).get('qa')==='1';
let qaPanel;if(qa){qaPanel=document.createElement('output');qaPanel.id='qa-profile';qaPanel.style.cssText='position:fixed;z-index:50;right:14px;top:82px;background:#111d;color:white;padding:8px;border-radius:8px;font:12px monospace;pointer-events:none';document.body.append(qaPanel);}
let last=performance.now(),telemetry=0;
function frame(now){
 const elapsed=now-last;frameMeter.push(elapsed,state.index);const dt=Math.max(0,Math.min(elapsed/1000,.05));last=now;
 if(state.tick(dt))renderUI();
 world.update(state,state.frozen?0:dt);
 $('play-progress').style.width=(state.progress*100).toFixed(2)+'%';
 if(!$('hotspot').hidden){const p=world.actionPoint(state.index);$('hotspot').style.left=Math.min(innerWidth-180,Math.max(25,p.x))+'px';$('hotspot').style.top=Math.min(innerHeight*(innerWidth<701?.46:.8),Math.max(110,p.y))+'px';}
 if(!$('node-note').hidden){const node=state.explore?state.selectedNode:currentCopy(state).node;if(node){const p=world.project(world.anchors[node]);$('node-note').style.left=(innerWidth-235)+'px';$('node-note').style.top=(Math.abs(p.y-158)>Math.abs(p.y-(innerHeight-200))?118:innerHeight-240)+'px';}}
 soundtrack.update(state);
 if(now-telemetry>500){telemetry=now;const timing=frameMeter.snapshot();if(qaPanel)qaPanel.textContent=`Этап ${state.index} · ${timing.frames} кадров · ${timing.fps} fps · p95 ${timing.p95} мс · max ${timing.max} мс · стык ${world.stats().traceGap.toExponential(1)}`;Object.assign(document.body.dataset,{frameP95:String(timing.p95),frameMax:String(timing.max)});Object.assign(document.body.dataset,{stage:String(state.index),progress:state.progress.toFixed(3),camera:cameraKey(state),traceStep:String(state.traceIndex),paused:String(state.frozen),fps:String(world.stats().fps),drawCalls:String(world.stats().drawCalls),triangles:String(world.stats().triangles)});}
 requestAnimationFrame(frame);
}
renderUI();if(document.body.dataset.recovered==='true')for(let i=0;i<24;i++)world.update(state,.1,false);requestAnimationFrame(frame);$('loading').hidden=true;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.acting){state.paused=true;renderUI();}});

world.renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();state.paused=true;try{sessionStorage.setItem('coffee-one-recovery',JSON.stringify({...state,savedAt:Date.now()}));}catch{}renderUI();$('loading').innerHTML='<span>Восстанавливаем изображение</span><p>Приготовление приостановлено. Если изображение не вернулось, перезагрузите страницу.</p>';$('loading').hidden=false;});
world.renderer.domElement.addEventListener('webglcontextrestored',()=>{location.reload();});

if(qa){
 const check=document.createElement('button');check.id='qa-context';check.textContent='QA: восстановить 3D';check.style.cssText='position:fixed;right:14px;top:105px;z-index:51;font:11px system-ui;background:#18232b;color:white;border:1px solid #789;border-radius:8px;padding:5px';
 check.onclick=()=>{const ext=world.renderer.getContext().getExtension('WEBGL_lose_context');if(!ext){check.textContent='Расширение недоступно';return;}check.disabled=true;ext.loseContext();setTimeout(()=>ext.restoreContext(),1200);};
 world.renderer.domElement.addEventListener('webglcontextrestored',()=>{check.disabled=false;check.textContent='QA: 3D восстановлено';});document.body.append(check);
}
