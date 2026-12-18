import {actionTime} from '../src/sequence.js?v=sequence-35b';
import {espressoCamera} from '../src/espresso-shot.js?v=pilot-34a';
import {cameraFrame} from '../src/camera.js?v=puck-37';
import {installCamera} from '../src/install-shot.js?v=install-22e';
import {DURATIONS,ease} from '../src/motion.js?v=sequence-35b';

export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const frame=(key,mobile)=>{
 const f=cameraFrame(key,mobile),target=f.target.map((v,i)=>v*[1.12,.94,1][i]);
 return {target,position:target.map((v,i)=>v+f.offset[i]),fov:f.fov};
};
export const CHAPTERS=[
 {id:'intro',label:'Знакомство'},
 {id:'prepare',label:'Действие'},
 {id:'detail',label:'Деталь'},
 {id:'inside',label:'Устройство'},
 {id:'result',label:'Результат'},
];
const definitions=[
 [0,'hero',7,0,'Знакомство с продуктом','Листайте страницу: движение следует за прокруткой.'],
 [1,'fill',DURATIONS[1],1,'Наполняем резервуар','Вода поступает в резервуар. Посетитель видит, с чего начинается работа.'],
 [2,'dose',DURATIONS[2],1,'Добавляем кофе','Порция попадает в корзину рожка.'],
 [3,'tamp',DURATIONS[3],1,'Уплотняем порцию','Темпер равномерно прижимает молотый кофе.'],
 [4,'install',DURATIONS[4],2,'Устанавливаем рожок','Подводим, совмещаем и поворачиваем до фиксации.'],
 [5,'place',DURATIONS[5],2,'Ставим чашку','Чашка занимает место под двумя носиками.'],
 [6,'start',2,2,'Запускаем приготовление','Одно действие запускает согласованную работу узлов.'],
 [7,'inside',4,3,'Открываем устройство','Поясняющий разрез: узлы остаются на своих местах.'],
 [8,'heater',6,3,'Передаём тепло','Элемент нагревает блок. Цвет условно показывает тепло; время прогрева сокращено.'],
 [9,'pump',7,3,'Перемещаем воду','Забор и подача воды чередуются. Движение внутри показано замедленно.'],
 [10,'heater',5,3,'Нагреваем воду','Вода проходит по каналу нагретого блока.'],
 [11,'valve',5,4,'Выбираем направление','Клапан открывает путь к кофе. Ветки пара и горячей воды не используются.'],
 [12,'group',5,4,'Распределяем воду','В разрезе корзины видно: вода распределяется над кофе и пропитывает таблетку сверху вниз.'],
 [13,'extraction',8,4,'Получаем эспрессо','Вода проходит через смоченную таблетку. Напиток собирается под корзиной и выходит через носики.'],
 [14,'cup',8,4,'Наполняем чашку','Напиток проходит через носики. Подача плавно останавливается.'],
 [15,'hero',4,4,'От устройства — к результату','Готовый эспрессо — результат согласованной работы. Так можно показать и ваше оборудование.'],
];
let cursor=0;
export const SEGMENTS=definitions.map(([index,key,duration,chapter,title,description],i)=>{
 const lead=i?1.5:0,start=cursor;cursor+=lead+duration;
 return {index,key,duration,lead,start,end:cursor,chapter,title,description};
});
export const TOTAL=cursor;
export const chapterStops=CHAPTERS.map((c,i)=>SEGMENTS.find(s=>s.chapter===i).start/TOTAL);
const keyPose=(seg,p,mobile)=>{
 const pose=seg.index===4?installCamera(p,mobile):seg.index===14?espressoCamera(p,mobile):frame(seg.key,mobile);
 // Frame the finished product closely on phones; the same pose participates in camera transitions.
 if(mobile&&seg.index===15)pose.position=pose.position.map((v,i)=>pose.target[i]+(v-pose.target[i])*.62);
 return pose;
};
export function scrollFrame(progress,mobile=false){
 const normalized=clamp(progress),time=normalized*TOTAL;
 let n=SEGMENTS.findIndex(s=>time<s.end);if(n<0)n=SEGMENTS.length-1;
 const segment=SEGMENTS[n],local=time-segment.start;
 const p=clamp((local-segment.lead)/segment.duration);
 let camera=keyPose(segment,p,mobile);
 if(n&&local<segment.lead){
  const from=keyPose(SEGMENTS[n-1],1,mobile),to=keyPose(segment,0,mobile),t=ease(local/segment.lead);
  camera={position:lerp(from.position,to.position,t),target:lerp(from.target,to.target,t),fov:from.fov+(to.fov-from.fov)*t};
 }
 // Start unprepared so the first action does not teleport the cup or portafilter.
 const index=segment.index===0?1:segment.index;
 const cut=index===7?ease(p/.85):index>=8&&index<=13?1:index===14?1-ease(local/segment.lead):0;
 return {
  normalized,segment:n,chapter:segment.chapter,title:segment.title,description:segment.description,
  cameraKey:segment.key,
  state:{index,progress:segment.index===0?0:p,time:actionTime(segment.index,p),acting:segment.index>0,explore:false,inside:cut>0,variant:null,resultAmount:1,traceIndex:0,traceLocal:0,quizSolved:false,quizTime:0,leadRemaining:0,holdRemaining:0,paused:false,frozen:false,scrollDriven:true,scrubCut:cut,scrubCamera:camera}
 };
}
