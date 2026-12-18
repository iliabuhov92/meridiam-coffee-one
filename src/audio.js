import {contactCues,waterTransfer,mechanismSample} from './sequence.js?v=sequence-35b';
import {espressoTime,espressoFlow} from './espresso-shot.js?v=pilot-34a';
import {CUES,pourPhase,brewFlow} from './motion.js?v=sequence-35b';
import {installCuesBetween} from './install-shot.js?v=install-22e';
// Original lounge arrangement; recorded foley sources: assets/audio/credits.html.
export function soundActivity(s) {
 const live=!s.frozen&&!s.explore&&!s.paused;
 const modern=!!s.scrollDriven,u=espressoTime(s.index,s.progress),m=mechanismSample(s.index,s.progress,s.time||0);
 return {
  pump:live&&((modern?m.power>.001:s.index>=9&&s.index<=14)||[17,18].includes(s.index)||s.index===19&&s.traceIndex>=1&&s.traceIndex<=4||s.index===20&&s.quizSolved&&s.quizTime<6),
  water:live&&(s.index===1&&s.acting&&(modern?waterTransfer(s.progress).flow>.001:pourPhase(s.progress)>.3&&pourPhase(s.progress)<.65)||s.index===17&&s.progress>.12&&s.progress<.9),
  coffee:live&&([13,14].includes(s.index)&&(modern?(espressoFlow(u)>.001||u>.015&&u<.09||u>.94&&u<.995):(brewFlow(s.index,s.progress)>.001||s.index===13&&s.progress>.025&&s.progress<.24||s.index===14&&s.progress>.90&&s.progress<.995))),
  steam:live&&s.index===18,
  grounds:live&&s.index===2&&s.acting&&s.progress>.395&&s.progress<.665,
  heat:live&&[8,10].includes(s.index)
 };
}
export class CoffeeAudio {
 constructor(){this.enabled=false;this.previous=null;this.voices=[];}
 async enable(value){
  if(value&&!this.ctx)this.init();
  if(value){await this.ctx.resume();await this.loading;}
  this.enabled=value;
  if(this.ctx)this.master.gain.setTargetAtTime(value?.65:0,this.ctx.currentTime,.16);
 }
 init(){
  const c=this.ctx=new AudioContext();this.master=c.createGain();this.master.gain.value=0;
  const compressor=c.createDynamicsCompressor();this.master.connect(compressor).connect(c.destination);
  this.music=c.createGain();this.music.gain.value=.3;this.music.connect(this.master);
  this.fx=c.createGain();this.fx.gain.value=.6;this.fx.connect(this.master);
  const delay=c.createDelay(1);delay.delayTime.value=.24;const wet=c.createGain();wet.gain.value=.13;this.music.connect(delay).connect(wet).connect(this.master);
  this.samples={};this.layers={};
  this.loading=Promise.all(['water','tamp','espresso','steam','lock','cup','grounds'].map(async name=>{
   try{const response=await fetch(new URL('../assets/audio/'+name+'.mp3',import.meta.url));if(!response.ok)throw new Error(response.status);const buffer=await c.decodeAudioData(await response.arrayBuffer());this.samples[name]=buffer;}
   catch(error){console.warn('Recording unavailable: '+name,error);}
  }));
  this.beat=0;this.nextBeat=c.currentTime+.1;
 }
 recording(name,volume,rate,cutoff,loop=false,maxDuration){
  const buffer=this.samples[name];if(!buffer)return null;
  const c=this.ctx,source=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter();
  source.buffer=buffer;source.playbackRate.value=rate;filter.type='lowpass';filter.frequency.value=cutoff;
  // Trim leading silence from one-shots. Keep recorded transients, with a short anti-click fade.
  let start=0;const data=buffer.getChannelData(0);
  if(!loop){let peak=0;for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]));for(let i=0;i<data.length;i++){if(Math.abs(data[i])>peak*.12){start=Math.max(0,i/buffer.sampleRate-.015);break;}}}
  else if(name==='espresso')start=Math.min(3,buffer.duration*.2);
  else if(name==='grounds')start=Math.min(2,buffer.duration*.1);
  const end=loop?Math.min(buffer.duration-.04,start+(name==='grounds'?3:8)):Math.min(buffer.duration,start+(maxDuration??(name==='lock'?1.4:2)));
  source.loop=loop;source.loopStart=start;source.loopEnd=end;
  gain.gain.setValueAtTime(0,c.currentTime);gain.gain.linearRampToValueAtTime(volume,c.currentTime+(loop?.14:.008));
  source.connect(filter).connect(gain).connect(this.fx);
  const voice={source,gain,filter,loop,stopping:false};this.voices.push(voice);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();this.voices=this.voices.filter(v=>v!==voice);};
  source.start(c.currentTime,start);
  if(!loop){const duration=(end-start)/rate;gain.gain.setTargetAtTime(0,c.currentTime+Math.max(.01,duration-.04),.012);source.stop(c.currentTime+duration);}
  return voice;
 }
 stopVoice(voice){if(!voice||voice.stopping)return;voice.stopping=true;const t=this.ctx.currentTime;voice.gain.gain.cancelScheduledValues(t);voice.gain.gain.setTargetAtTime(0,t,.025);voice.source.stop(t+.12);}
 tone(midi,time,length,volume,bus=this.music,type='sine'){
  const c=this.ctx,osc=c.createOscillator(),gain=c.createGain();osc.type=type;osc.frequency.value=440*2**((midi-69)/12);
  gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(volume,time+.025);gain.gain.exponentialRampToValueAtTime(.0001,time+length);
  osc.connect(gain).connect(bus);osc.start(time);osc.stop(time+length+.05);osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }
 update(s){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
  const audible=this.enabled&&!document.hidden;
  this.master.gain.setTargetAtTime(audible?.65:0,t,.16);
  const a=soundActivity(s),active=Object.values(a).some(Boolean)||s.index===4&&s.acting&&!s.frozen;
  this.music.gain.setTargetAtTime(active?.2:.32,t,.4);
  const fxLive=audible&&!s.frozen&&!s.explore;
  this.fx.gain.setTargetAtTime(fxLive?.6:0,t,.045);
  // Espresso recording already includes the pump and liquid: never double it.
  const bed=a.coffee?'espresso':a.pump?'pump':null;
  const wants={water:a.water,grounds:a.grounds,steam:a.steam,espresso:bed==='espresso',pump:bed==='pump'};
  const config={water:['water',.28,1,11000],grounds:['grounds',.10,.92,1600],steam:['steam',.17,1,7000],espresso:['espresso',.19,.92,5000],pump:['espresso',.13,1,420]};
  for(const [key,on] of Object.entries(wants)){
   if(on&&fxLive&&!this.layers[key]){const [name,level,rate,cutoff]=config[key];this.layers[key]=this.recording(name,level,rate,cutoff,true);}
   if((!on||!fxLive)&&this.layers[key]){this.stopVoice(this.layers[key]);delete this.layers[key];}
  }
  const prev=this.previous;
  // Cue only when the animated object reaches contact; seeking/muting cannot replay an old hit.
  if(fxLive)for(const cue of contactCues(prev,s)){
   const config={tamp:['tamp',.17,1,1800,.55],tool:['tamp',.08,1.05,2400,.13],cup:['cup',.16,1,6500,.5],
    button:['cup',.055,1.25,2300,.045],lid:['lock',.05,.95,1800,.08],valve:['lock',.045,1,2200,.055]}[cue];
   this.recording(...config.slice(0,4),false,config[4]);
  }
  if(prev&&prev.index!==s.index)for(const voice of [...this.voices])if(!voice.loop)this.stopVoice(voice);
  if(fxLive)for(const cue of installCuesBetween(prev,s)){
   const settings={seat:[.07,2600,.09],turn:[.075,2000,.55],lock:[.14,4500,.14]}[cue];
   this.recording('lock',settings[0],1,settings[1],false,settings[2]);
  }
  this.previous={index:s.index,progress:s.progress};
  if(!fxLive)for(const voice of [...this.voices])if(!voice.loop)this.stopVoice(voice);
  if(!audible){this.nextBeat=t+.1;return;}
  if(this.nextBeat<t-.2)this.nextBeat=t+.05;
  // 76 BPM: warm extended chords, soft bass and sparse electric-piano notes.
  const chords=[[48,55,59,62,64],[45,52,55,59,62],[50,57,60,64,65],[43,50,53,57,60]];
  while(this.nextBeat<t+.15){
   const beat=this.beat++,bar=Math.floor(beat/4),part=beat%4,chord=chords[Math.floor(bar/2)%4],at=this.nextBeat;
   if(part===0){chord.forEach((n,i)=>this.tone(n,at+i*.018,2.7,.032));this.tone(chord[0]-12,at,1.2,.105);}
   if(part===2)this.tone(chord[0]-5,at,1,.065);
   if(part===1||part===3){const note=chord[(bar+part)%chord.length]+12;this.tone(note,at+(part===3?.07:0),1.1,.035);this.tone(note+12,at, .45,.006);}
   this.nextBeat+=60/76;
  }
 }
}
