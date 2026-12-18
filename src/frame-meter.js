// Real presentation intervals, independent of the bounded simulation timestep.
export class FrameMeter {
 constructor(limit=180){this.limit=limit;this.samples=[];this.stage=-1;}
 push(ms,stage){if(stage!==this.stage){this.samples=[];this.stage=stage;}if(Number.isFinite(ms)&&ms>0&&ms<1000){this.samples.push(ms);if(this.samples.length>this.limit)this.samples.shift();}}
 snapshot(){const a=[...this.samples].sort((a,b)=>a-b),n=a.length,mean=n?a.reduce((x,y)=>x+y,0)/n:0;return{frames:n,fps:mean?Math.round(1000/mean):0,p95:n?+a[Math.min(n-1,Math.floor(n*.95))].toFixed(1):0,max:n?+a[n-1].toFixed(1):0};}
}
