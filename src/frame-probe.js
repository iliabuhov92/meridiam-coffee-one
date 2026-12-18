// Opt-in diagnostic GPU timing. Never synchronizes or blocks the render loop.
export function frameProbe(renderer,enabled){
 const gl=renderer.getContext(),ext=enabled?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null;
 const pending=[],samples=[];let active=null,count=0;
 return {
  reset(){for(const q of pending)gl.deleteQuery(q);pending.length=0;samples.length=0;count=0;},
  begin(){
   if(!ext)return;
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){for(const q of pending)gl.deleteQuery(q);pending.length=0;}
   while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
    const q=pending.shift();samples.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q);if(samples.length>180)samples.shift();
   }
   if(++count%4||pending.length>=4)return;
   active=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
  },
  end(){if(active){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;}},
  stats(){const a=[...samples].sort((a,b)=>a-b);return {supported:!!ext,samples:a.length,p50:a[Math.floor(a.length*.5)]??null,p95:a[Math.floor(a.length*.95)]??null};}
 };
}
