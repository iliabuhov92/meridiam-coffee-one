// Retry only the failed resource. The timeout measures a stalled stream, not total download time.
export async function resourceBytes(url,{attempts=3,timeoutMs=30000,fetchImpl=fetch,delay=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 let error;
 for(let attempt=0;attempt<attempts;attempt++){
  const controller=new AbortController();let timer;
  const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),timeoutMs);};
  try{
   arm();const response=await fetchImpl(url,{signal:controller.signal});
   if(!response.ok){const e=new Error(`Resource ${response.status}: ${url}`);e.permanent=response.status>=400&&response.status<500&&![408,429].includes(response.status);throw e;}
   const reader=response.body?.getReader();if(!reader)return new Uint8Array(await response.arrayBuffer());
   const chunks=[];let length=0;
   try{while(true){arm();const {done,value}=await reader.read();if(done)break;chunks.push(value);length+=value.byteLength;}}
   catch(e){await reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}
   const data=new Uint8Array(length);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength;}return data;
  }catch(e){error=e;if(e.permanent||attempt===attempts-1)throw e;}
  finally{clearTimeout(timer);}
  await delay(300*2**attempt);
 }
 throw error;
}
