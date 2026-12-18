import {DURATIONS} from './motion.js?v=sequence-35b';
export const stages=[
 {title:'Знакомство',duration:0},
 {title:'Всё начинается\nс воды.',chapter:'01 / ПОДГОТОВКА',text:'Наполните резервуар. Отсюда машина берёт воду для приготовления.',hint:'Нажмите на резервуар — кувшин наполнит его водой.',action:'Наполнить резервуар',node:'tank',duration:4},
 {title:'Вкус начинается\nс кофе.',chapter:'01 / ПОДГОТОВКА',text:'Добавьте молотый кофе в корзину рожка.',hint:'Мерная ложка перенесёт подготовленную порцию.',action:'Добавить кофе',node:'group',duration:3.5},
 {title:'Подготовьте\nкофейную таблетку.',chapter:'01 / ПОДГОТОВКА',text:'Уплотните кофе перед приготовлением.',hint:'Нажмите на темпер. Он равномерно прижмёт молотый кофе.',action:'Уплотнить кофе',duration:3},
 {title:'Всё на\nсвоём месте.',chapter:'01 / ПОДГОТОВКА',text:'Закрепите рожок в заварочной группе.',hint:'Рожок поднимется и повернётся в рабочее положение.',action:'Установить рожок',duration:3.5},
 {title:'Последний\nштрих.',chapter:'01 / ПОДГОТОВКА',text:'Поставьте чашку под оба носика.',hint:'Теперь напиток попадёт прямо в чашку.',action:'Поставить чашку',duration:3},
 {title:'Ваша первая\nчашка эспрессо.',chapter:'01 / ПОДГОТОВКА',text:'Всё готово. Запустите приготовление.',hint:'Нажмите кнопку эспрессо на машине или кнопку ниже.',action:'Приготовить эспрессо',duration:1.5},
 {title:'Заглянем\nвнутрь.',chapter:'02 / УСТРОЙСТВО',text:'Посмотрим, что происходит внутри после запуска.',hint:'Корпус открывается, чтобы показать скрытые процессы. Это учебный разрез.',duration:5,node:'heater',note:'Узлы остаются на своих местах'},
 {title:'Тепло\nдля каждой капли.',chapter:'02 / НАГРЕВАТЕЛЬ',text:'Нагревательный элемент передаёт тепло блоку и проходящей через него воде.',hint:'В разрезе виден извилистый канал. Тёплый цвет условно обозначает нагрев.',duration:8,node:'heater',note:'Канал воды проходит через нагретый блок'},
 {title:'Движение\nпод давлением.',chapter:'02 / ПОМПА',text:'Помпа забирает воду из резервуара и подаёт её дальше по системе.',hint:'В учебном разрезе возвратно-поступательное движение показано медленнее, чтобы его можно было рассмотреть.',duration:8,node:'pump',note:'Движущийся поршень перемещает воду'},
 {title:'Вода получает\nтепло.',chapter:'02 / ПУТЬ ВОДЫ',text:'Проходя через нагреватель, вода получает тепло.',hint:'Холодный и тёплый оттенки помогают проследить путь. Помпа продолжает работать.',duration:7,node:'heater',note:'Холодная вода → нагрев → горячая вода'},
 {title:'Нужное\nнаправление.',chapter:'02 / КЛАПАН',text:'Клапан направляет воду к заварочной группе.',hint:'Открывается путь приготовления. Ветки горячей воды и пара сейчас не используются.',duration:7,node:'valve',note:'Рабочий элемент открывает нужный канал'},
 {title:'Каждая частица\nимеет значение.',chapter:'02 / ЗАВАРОЧНАЯ ГРУППА',text:'Вода поступает на поверхность молотого кофе.',hint:'Распределитель подаёт воду над кофейной таблеткой.',duration:6,node:'group',note:'Вода распределяется над кофе'},
 {title:'Здесь рождается\nэспрессо.',chapter:'03 / ЭКСТРАКЦИЯ',text:'Проходя через кофе, вода извлекает растворимые вещества — получается эспрессо.',hint:'Ниже кофейной таблетки поток меняет цвет. Начинается наполнение чашки.',duration:9,node:'group',note:'Вода проходит сквозь слой молотого кофе'},
 {title:'Из механизма —\nв вашу чашку.',chapter:'03 / ПРИГОТОВЛЕНИЕ',text:'Эспрессо проходит через носики и собирается в чашке.',hint:'Первые капли сменяются тонкими струями. Уровень напитка поднимается.',duration:9,node:'cup',note:'Два носика. Одна готовая чашка.'},
 {title:'Эспрессо\nготов.',chapter:'03 / РЕЗУЛЬТАТ',text:'Подача останавливается. История превращается в результат.',hint:'Теперь можно рассмотреть машину самостоятельно или изучить другие режимы.',duration:5},
 {title:'Результат',duration:0},
 {title:'Эспрессо\nстановится американо.',chapter:'ДРУГОЙ РЕЖИМ / АМЕРИКАНО',text:'К готовому эспрессо добавляется горячая вода из отдельного выхода.',hint:'Для этого режима открывается отдельная ветвь. Кофе повторно через таблетку не проходит.',duration:10,node:'cup',note:'Отдельный носик добавляет горячую воду'},
 {title:'Энергия\nпара.',chapter:'ДРУГОЙ РЕЖИМ / ПАР',text:'Нагреватель работает в паровом режиме. Пар выходит через отдельную трубку.',hint:'Мягкое облако показывает выход и рассеивание пара. Это отдельная функция машины.',duration:10,node:'valve',note:'Пар выходит только через паровую трубку'}
];

for(const [i,duration] of Object.entries(DURATIONS))stages[i].duration=duration;

export const TRACE_STEPS = [
 {node:'tank',title:'Откуда берётся вода',text:'Вода выходит из резервуара и поступает во входной тракт помпы.',note:'Резервуар → вход помпы'},
 {node:'pump',title:'Что приводит её в движение',text:'Рабочий элемент помпы перемещает воду. Обратные клапаны задают направление подачи.',note:'Забор → подача'},
 {node:'heater',title:'Где она нагревается',text:'Вода проходит по каналу нагретого блока. Голубой оттенок постепенно сменяется тёплым.',note:'Передача тепла воде'},
 {node:'valve',title:'Как выбирается направление',text:'Открытый клапан пропускает воду к заварочной группе. Остальные ветви неактивны.',note:'Открыт путь приготовления'},
 {node:'group',title:'Где появляется кофе',text:'Вода распределяется над таблеткой и проходит через кофе. Ниже таблетки выходит напиток.',note:'Вода → кофейная таблетка → эспрессо'},
 {node:'cup',title:'Куда приходит результат',text:'Эспрессо выходит из носиков в чашку. Весь путь связан одной последовательностью.',note:'От воды — к готовому напитку'}
];
stages.push(
 {title:'Путь воды',chapter:'ПРОСЛЕДИТЕ ВЕСЬ ПУТЬ',text:'От резервуара до чашки.',duration:30},
 {title:'Что приводит\nводу в движение?',chapter:'ПОПРОБУЙТЕ САМИ / ОДИН УЗЕЛ',text:'Какой узел подаёт воду из резервуара к нагревателю?',hint:'Выберите ответ — и посмотрите его работу.',duration:0}
);

export function readingSeconds(stage, pace = 1) {
 const words = [stage.title, stage.text, stage.hint, stage.note].filter(Boolean).join(' ').trim().split(/\s+/).length;
 return Math.max(stage.duration || 0, 2 + words / 3.1) * pace;
}
export function cameraKey(s) {
 if(s.index===19) return TRACE_STEPS[s.traceIndex].node;
 if(s.index===20) return s.quizSolved?'pump':'inside';
 if(s.explore) return s.selectedNode || 'inside';
 return ['hero','fill','dose','tamp','install','place','start','inside','heater','pump','heater','valve','group','extraction','cup','hero','hero','water','steam'][s.index];
}
export function currentCopy(s) {
 if(s.index!==19) return stages[s.index];
 const part=TRACE_STEPS[s.traceIndex];
 return {...part,chapter:`ПУТЬ ВОДЫ / ${String(s.traceIndex+1).padStart(2,'0')} ИЗ 06`,hint:'Следуйте за светлым маркером. Цвет показывает изменение воды и появление кофе.'};
}
export class Story {
 constructor() {
  this.index=0;this.progress=0;this.time=0;this.acting=false;this.paused=false;
  this.explore=false;this.inside=true;this.variant=null;this.resultAmount=1;
  this.readingPace=1;this.holdRemaining=0;this.traceIndex=0;this.traceLocal=0;
  this.quizSolved=false;this.quizChoice=null;this.quizTime=0;this.leadRemaining=0;
 }
 go(index) {
  if(index===16&&this.index===17)this.resultAmount=2;
  if(index<=7)this.resultAmount=1;
  this.index=Math.max(0,Math.min(20,index));this.selectedNode=null;this.progress=0;
  this.acting=this.index>=7&&![16,20].includes(this.index);this.paused=false;this.explore=false;
  this.variant=this.index===17?'americano':this.index===18?'steam':null;
  this.holdRemaining=0;this.leadRemaining=0;this.traceIndex=0;this.traceLocal=0;
  this.quizSolved=false;this.quizChoice=null;this.quizTime=0;
  this.stagePace=this.readingPace;
  this.duration=this.index>=7&&this.index<=15?readingSeconds(stages[this.index],this.readingPace):stages[this.index].duration;
  if(this.index===19)this.duration=TRACE_STEPS.reduce((total,p)=>total+readingSeconds({...p,duration:4.8},this.stagePace),0);
 }
 act() {
  if(this.index<1||this.index>6||this.acting)return false;
  this.acting=true;this.paused=false;this.leadRemaining=1.65;return true;
 }
 seekTrace(step) {
  this.go(19);this.traceIndex=Math.max(0,Math.min(5,step));this.traceLocal=0;
  this.progress=TRACE_STEPS.slice(0,this.traceIndex).reduce((sum,p)=>sum+readingSeconds({...p,duration:4.8},this.stagePace),0)/this.duration;
 }
 moreTime() {
  if(this.holdRemaining>0){this.holdRemaining=0;return;}
  if(!this.acting||this.index<=6)return;
  this.holdRemaining=8;this.readingPace=Math.min(1.65,this.readingPace+.12);
 }
 answer(node) {
  if(this.index!==20||this.quizSolved)return false;
  this.quizChoice=node;this.quizSolved=node==='pump';this.quizTime=0;
  return this.quizSolved;
 }
 get frozen(){return this.paused||this.holdRemaining>0;}
 tick(dt) {
  if(!Number.isFinite(dt)||dt<=0||this.paused)return false;
  if(this.holdRemaining>0){this.holdRemaining=Math.max(0,this.holdRemaining-dt);return this.holdRemaining===0;}
  if(this.leadRemaining>0){const used=Math.min(dt,this.leadRemaining);this.leadRemaining-=used;dt-=used;}
  this.time+=dt;
  if(this.index===20){if(this.quizSolved)this.quizTime=Math.min(6,this.quizTime+dt);return false;}
  if(!this.acting||this.explore||dt<=0)return false;
  this.progress=Math.min(1,this.progress+dt/this.duration);
  let changed=false;
  if(this.index===19){let elapsed=this.progress*this.duration,step=0;while(step<5){const d=readingSeconds({...TRACE_STEPS[step],duration:4.8},this.stagePace);if(elapsed<d)break;elapsed-=d;step++;}changed=this.traceIndex!==step;this.traceIndex=step;this.traceLocal=Math.min(1,elapsed/readingSeconds({...TRACE_STEPS[step],duration:4.8},this.stagePace));}
  if(this.progress>=1){this.go(this.index>=17?16:this.index+1);return true;}
  return changed;
 }
}
