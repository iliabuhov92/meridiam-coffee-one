// One renderer owner at a time. Background jobs start only on a settled frame.
// A new selection replaces the priority; it never queues presentation actions.
export const PREPARATION_STAGES=[0,1,2,7,9,12,13,14];
export const preparationStage=index=>index===0?0:index<=1?1:index<=3?2:index<=6?1:index<=8?7:index<=11?9:index===12?12:index===13?13:14;
export function createScenePreparation({prepare,canWork=()=>true,schedule=fn=>setTimeout(fn,100),onChange=()=>{},onError=()=>{}}){
 const ready=new Set();let active=null,priority=null,scheduled=false,stopped=false;
 const pending=()=>priority!==null&&!ready.has(priority)?priority:PREPARATION_STAGES.find(i=>!ready.has(i));
 function kick(){
  if(stopped||scheduled||active!==null||pending()===undefined)return;
  scheduled=true;schedule(async()=>{
   scheduled=false;if(stopped)return;
   const next=pending();if(next===undefined)return;
   if(!canWork(next)){kick();return;}
   active=next;onChange();
   try{await prepare(next);if(!stopped)ready.add(next);}
   catch(error){stopped=true;onError(error);}
   finally{active=null;onChange();kick();}
  });
 }
 return {
  has:index=>ready.has(preparationStage(index)),
  mark(index){ready.add(preparationStage(index));},
  request(index){priority=preparationStage(index);kick();},
  start:kick,stop(){stopped=true;},
  get busy(){return active!==null;},get complete(){return PREPARATION_STAGES.every(i=>ready.has(i));},
  get prepared(){return [...ready];}
 };
}
