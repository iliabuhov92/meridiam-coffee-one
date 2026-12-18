const VERSION="183b1c17628a8bac";
const PRECACHE=["./","index.html","showcase/","showcase/app-NZILSK4P.js","showcase/chunk-T5QRPYPJ.js","showcase/chunk-MJ33NUJJ.js","showcase/chunk-73O5RK7D.js","showcase/style-cf56c71b0746.css","assets/optimized/studio-721bb530fb6d.hdr.gz","assets/optimized/machine-27157c4b12bc.hdr.gz","assets/optimized/glass-10fecfd58092.hdr.gz","assets/optimized/counter-2874aa78c384.hdr.gz","assets/fonts/meridiam-light.woff2","assets/fonts/onest-400.woff2","assets/fonts/onest-600.woff2","assets/materials/rock-diffuse.jpg","assets/materials/rock-normal.jpg","assets/materials/rock-roughness.jpg","assets/materials/wood-detail-diffuse.jpg","assets/materials/wood-detail-normal.jpg","assets/materials/wood-detail-roughness.jpg","assets/environment/window-garden-final.jpg","assets/models/pachira.glb","assets/models/carafe.bin?v=details-04","assets/lighting/counter-final.json","assets/lighting/counter-final.bin.gz","assets/posters/hero-desktop-39.jpg","assets/posters/hero-mobile-39.jpg"];
const INTEGRITY={"./":"690535711e42b0416ba9dae3fad3f196e2a0045fbb737dd221b2494107e8f60c","index.html":"690535711e42b0416ba9dae3fad3f196e2a0045fbb737dd221b2494107e8f60c","showcase/":"4d960bbb6d4206e8d1d162179acfb51357de7cb8c5e500ca61afab9f03bd5aa9","showcase/app-NZILSK4P.js":"8a820bbe25640841278e4dccfd664a420809a4c7f6c66c588db622bb0c8f7bc0","showcase/chunk-T5QRPYPJ.js":"f1bdeabf48a199c64112695f361b08346ba4d393cc061bf9dc7be24240f09d58","showcase/chunk-MJ33NUJJ.js":"6bc612d20d5d3a1fdfb69c6f20aea455fd9a52eefc8b9822fe23cb1cd6ace3a1","showcase/chunk-73O5RK7D.js":"2e73ec0cb2537c8253f32c8ea30003e742eaa397229e47a59749bf41b483866b","showcase/style-cf56c71b0746.css":"cf56c71b074643cc96c282b57e3609ab7348b9822e60389f5add75f403092756","assets/optimized/studio-721bb530fb6d.hdr.gz":"721bb530fb6dae35225fa72599fe215d4cdbd7ffe579cd2d3116dbf223d7ad4c","assets/optimized/machine-27157c4b12bc.hdr.gz":"27157c4b12bc9a4308043c069374b6eebd9fa7a5c48e2ec425d297be1a4f0465","assets/optimized/glass-10fecfd58092.hdr.gz":"10fecfd58092f793e9ae1a3762094af8b0098039b7bc42fc186098c424376701","assets/optimized/counter-2874aa78c384.hdr.gz":"2874aa78c384a1fa9dca72023f1a4def93d5fb199035c32b122e5fa0b26455bf","assets/fonts/meridiam-light.woff2":"2e07e980d979a6ea325525de252cbd63368a8dc42e03b7645079e1cff88ee01a","assets/fonts/onest-400.woff2":"d5ba239ff5ca1d7de72bdaac829ad376f6aaf24daeddc38f1dad04f57c78a413","assets/fonts/onest-600.woff2":"5542019477d4154f3f02c7a9e1e31f63f4998763b45836b96f6183b7f1abf841","assets/materials/rock-diffuse.jpg":"07edda2bbe4715b01aae2e4bac9f21f204cf4aae37b4733ef01de33281e5e60e","assets/materials/rock-normal.jpg":"c645af7f6a20bf77421765e6f998873834821e1950a3a0a21c5ee9ced32cecc1","assets/materials/rock-roughness.jpg":"ca710d895b01cf323bf00f53194c43504a39d2c964fbfc343c4f45c7d41b10dc","assets/materials/wood-detail-diffuse.jpg":"63ae5cd186197b40f18bc020fe2b652bb08df4d9fc6240c6cbf8a7e3bc32c096","assets/materials/wood-detail-normal.jpg":"d56f02c911391267ddc6adc92e8a5bc29b9803196e8d57ad5b9702e6c842dc28","assets/materials/wood-detail-roughness.jpg":"c788876d80e4d96598590631f8de92447fb1b0ba1265a812514ee717d270ac3e","assets/environment/window-garden-final.jpg":"885f7b9fb3563685df8623c0e031b0a8c8a02dd17910e0a874f3dbbbe06479bc","assets/models/pachira.glb":"6bf486c11ba6b433d9ffcd3713f3dd3822944a06a0563e01ad377d31088e5d11","assets/models/carafe.bin?v=details-04":"49a69a94fe33bbf374c8968a0890e6c61c3e39b9488a991e86fd4680a57aad9a","assets/lighting/counter-final.json":"df131c5bc8bf52ab37e5db87a1a2e9a92f54d4726c074fd1940a8bb53c3cbb2e","assets/lighting/counter-final.bin.gz":"ee35b8296bcc2bb279931633537eed2566b4b5f9d0ce97a534222e6edb69543a","assets/posters/hero-desktop-39.jpg":"4af8e26affb760effd85bad73fdbbaa81beebde84a6d00e1659e2e6605b42773","assets/posters/hero-mobile-39.jpg":"15b72427c2137360a4af4af09847676f328c41c2dc5997b6fca39a334a63685e"};
// Generated manifest above. Cache is installed atomically after the presentation is ready.
const ROOT=new URL('./',self.location.href);
const CACHE='coffee-one:'+ROOT.pathname+':'+VERSION;
const PREFIX='coffee-one:'+ROOT.pathname+':';
const allowed=new Map(PRECACHE.map(path=>{const url=new URL(path,ROOT);return [url.pathname,url.href];}));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{for(const path of PRECACHE){
  const url=new URL(path,ROOT).href;
  const valid=async response=>response.ok&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')===INTEGRITY[path];
  // Reuse bytes already loaded for this visit; re-fetch only a stale or missing version.
  let response=await fetch(url,{cache:'force-cache'});
  if(!await valid(response)){response=await fetch(url,{cache:'reload'});if(!await valid(response))throw Error('Incomplete cache: '+url);}
  await cache.put(url,response);
 }await self.skipWaiting();}
 catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const older=(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE);
 for(const name of older.slice(0,-1))await caches.delete(name);
 await self.clients.claim();
})()));
async function answer(request,key){
 const cache=await caches.open(CACHE);
 if(request.mode==='navigate'){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3000);
  try{const fresh=await fetch(request,{signal:controller.signal});if(fresh.ok)return fresh;}
  catch{}finally{clearTimeout(timer);}
  const saved=await cache.match(key);if(saved)return saved;
  return fetch(request);
 }
 const saved=await cache.match(key);if(saved)return saved;
 const fresh=await fetch(request);if(fresh.ok)await cache.put(key,fresh.clone());return fresh;
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin)return;
 const key=allowed.get(url.pathname);
 if(key)event.respondWith(answer(request,key));
 else if(url.pathname.startsWith(ROOT.pathname+'showcase/')&&/\/(app|chunk|style)-[\w-]+\.(js|css)$/.test(url.pathname)){
  // A tab from the previous release may still request its immutable lazy chunk.
  event.respondWith((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)){const saved=await(await caches.open(name)).match(request);if(saved)return saved;}return fetch(request);})());
 }
});
