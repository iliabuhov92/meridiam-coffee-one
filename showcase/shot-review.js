import {SHOT_SECONDS} from '../src/espresso-shot.js?v=pilot-34a';
// A focused review of the real project, enabled only by ?review=espresso.
export function attachShotReview({pause,hero,draw,quiet}){
 if(new URLSearchParams(location.search).get('review')!=='espresso')return;
 const panel=document.createElement('div');panel.id='shot-review';panel.setAttribute('aria-label','Общий кадр и пролив эспрессо');
 panel.style.cssText='position:fixed;z-index:50;bottom:18px;left:50%;transform:translateX(-50%);display:flex;gap:7px;padding:8px;background:#10181eea;border:1px solid #c7e2f047;border-radius:28px;max-width:96vw;backdrop-filter:blur(16px)';
 const button=(label)=>{const b=document.createElement('button');b.type='button';b.className='button';b.textContent=label;b.style.cssText='font-size:11px;min-height:38px;padding:9px 14px;white-space:nowrap';panel.append(b);return b;};
 const home=button('Общий кадр'),play=button('Смотреть пролив'),stop=button('Пауза');stop.hidden=true;
 document.body.append(panel);document.body.dataset.shotReview='hero';
 let ticket=0,position=0,playing=false;
 const freeze=()=>{ticket++;playing=false;stop.textContent='Продолжить';quiet();document.getElementById('action-reading').textContent='Пауза · можно продолжить или повторить';};
 const run=async(reset)=>{
  const id=++ticket;if(reset)position=0;pause();playing=true;stop.hidden=false;stop.textContent='Пауза';play.textContent='Повторить пролив';
  document.body.dataset.shotReview='playing';const from=position;let start=0;
  while(id===ticket){const now=await new Promise(requestAnimationFrame);if(id!==ticket)return;if(!start)start=now;position=Math.min(1,from+(now-start)/1000/SHOT_SECONDS);draw(position,true);if(position>=1)break;}
  if(id!==ticket)return;playing=false;stop.hidden=true;quiet();document.body.dataset.shotReview='finished';document.getElementById('action-reading').textContent='Пролив завершён · можно повторить';
 };
 home.onclick=()=>{freeze();position=0;stop.hidden=true;play.textContent='Смотреть пролив';hero();document.body.dataset.shotReview='hero';};
 play.onclick=()=>void run(true);
 stop.onclick=()=>{if(playing){freeze();document.body.dataset.shotReview='paused';}else void run(false);};
 // A navigation gesture cancels this independent review before the normal player takes over.
 const leave=()=>{if(document.body.dataset.shotReview==='hero')return;freeze();stop.hidden=true;document.body.dataset.shotReview='hero';hero();};
 addEventListener('wheel',leave,{capture:true,passive:true});
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',leave,{capture:true}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){freeze();document.body.dataset.shotReview='paused';}});
}
