const contacts = {
 phone: {title:'Телефон студии', value:'+7 (906) 489-19-49', copy:'+79064891949', href:'tel:+79064891949', action:'Позвонить'},
 telegram: {title:'Telegram', value:'@Meridiam_st', href:'https://t.me/Meridiam_st', action:'Открыть Telegram'},
 email: {title:'Электронная почта', value:'meridiamstudio@mail.ru', href:'mailto:meridiamstudio@mail.ru', action:'Написать письмо'},
 max: {title:'Профиль в MAX', value:'web.max.ru/154154235', href:'https://web.max.ru/154154235', action:'Открыть MAX'}
};

const byId=id=>document.getElementById(id);
const toggle=byId('contactToggle'), project=byId('contactProject');
const box=toggle.closest('aside'), rail=byId('contactRail'), panel=byId('contactPanel');
const channels=[...rail.querySelectorAll('[data-channel]')];
const status=byId('copyStatus'), value=byId('contactValue'), link=byId('contactLink');
let opener,selected;
function select(button){
 selected=button;
 panel.hidden=!button;
 status.textContent='';
 for(const channel of channels)channel.setAttribute('aria-expanded',String(channel===button));
 if(!button)return;
 const item=contacts[button.dataset.channel];
 byId('contactTitle').textContent=item.title;
 value.textContent=item.value;
 link.href=item.href;
 link.textContent=item.action;
 link.target=item.href.startsWith('https:')?'_blank':'_self';
 link.rel='noopener noreferrer';
}
function close(){
 rail.hidden=true;
 select(null);
 for(const trigger of [toggle,project])trigger.setAttribute('aria-expanded','false');
 toggle.setAttribute('aria-label','Показать способы связи');
}
for(const trigger of [toggle,project])trigger.addEventListener('click',()=>{
 if(!rail.hidden){close();return;}
 opener=trigger;
 rail.hidden=false;
 for(const button of [toggle,project])button.setAttribute('aria-expanded','true');
 toggle.setAttribute('aria-label','Скрыть способы связи');
 channels[0].focus({preventScroll:true});
});
for(const button of channels)button.addEventListener('click',()=>select(selected===button?null:button));
function outside(e){
 if(!rail.hidden&&!box.contains(e.target)&&!project.contains(e.target))close();
}
document.addEventListener('pointerdown',outside);
document.addEventListener('focusin',outside);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!rail.hidden){close();opener.focus({preventScroll:true});}
});
byId('copyContact').addEventListener('click',async()=>{
 const button=selected,item=contacts[button.dataset.channel];
 try{
  await navigator.clipboard.writeText(item.copy||item.value);
  if(selected===button)status.textContent='Скопировано';
 }catch{
  if(selected!==button)return;
  const range=document.createRange();range.selectNodeContents(value);
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  status.textContent='Текст выделен. Скопируйте его вручную.';
 }
});
