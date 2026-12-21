const VERSION="85ab6e87b27d1e66";
const PRECACHE=["./","index.html","showcase/","showcase/app-AR7XIU3R.js","showcase/chunk-MLMQ6P6V.js","showcase/chunk-PBCW5KZB.js","showcase/chunk-73O5RK7D.js","showcase/style-dc3893d53cc1.css","assets/fast45/carafe.bin.gz","assets/fast45/counter.hdr.gz","assets/fast45/garden.webp","assets/fast45/glass.hdr.gz","assets/fast45/machine.hdr.gz","assets/fast45/pachira.glb.gz","assets/fast45/rock-diffuse.webp","assets/fast45/rock-normal.webp","assets/fast45/rock-roughness.webp","assets/fast45/studio.hdr.gz","assets/fast45/wood-detail-diffuse.webp","assets/fast45/wood-detail-normal.webp","assets/fast45/wood-detail-roughness.webp","assets/fonts/meridiam-light.woff2","assets/fonts/onest-400.woff2","assets/fonts/onest-600.woff2","assets/lighting/counter-final.json","assets/lighting/counter-final.bin.gz","assets/posters/hero-desktop-39.jpg","assets/posters/hero-mobile-39.jpg"];
const INTEGRITY={"./":"690535711e42b0416ba9dae3fad3f196e2a0045fbb737dd221b2494107e8f60c","index.html":"690535711e42b0416ba9dae3fad3f196e2a0045fbb737dd221b2494107e8f60c","showcase/":"2e8025d7a22f08004d970b620b04de7424e6432fd6d0f5f71542436cbbb0aace","showcase/app-AR7XIU3R.js":"a12d425894d47cc8e2d5fa7ff02d6891247025ee56c1af723c7eeb490a8b2a95","showcase/chunk-MLMQ6P6V.js":"93508124af9976938c0778ddabe00ad520ab5efb6291e82d4d1b62475f58f7ac","showcase/chunk-PBCW5KZB.js":"5100e1d21915b24a7ade3b347189c518d10993200f21e381017a0e8c21b1eec7","showcase/chunk-73O5RK7D.js":"2e73ec0cb2537c8253f32c8ea30003e742eaa397229e47a59749bf41b483866b","showcase/style-dc3893d53cc1.css":"dc3893d53cc11b9279e934716defbd33a2e78dd223a5b87340ddeb5c2ac62149","assets/fast45/carafe.bin.gz":"f7002769a15b82dad10511e725c4825b00cbe7d21e30b7f8718537b4ccc94f37","assets/fast45/counter.hdr.gz":"a3ef51e06610a7c702c4b1eb38e592a8441ba10783d7867ea92821a6f98acdb9","assets/fast45/garden.webp":"5aa7c7a02b92828a894b80c28e8094e4e1e740ee7d51a92b3d6dcab8eabd4e54","assets/fast45/glass.hdr.gz":"166a82afb52d3bd38caa3f47a89de85cf9c2a943617e6c960bec86051d7f4612","assets/fast45/machine.hdr.gz":"8a1b39a42b07cbc5bb080f5eebca0e089f35fedd047b2e426d1f44381578dd39","assets/fast45/pachira.glb.gz":"3eadd0853f6bb0ef1e67a005e27eebadb7a85be2eede87773989114326defb21","assets/fast45/rock-diffuse.webp":"6c3b1aabf12db9561c7b64a3b721addc1d10679d686214be94ad3370e79ef79a","assets/fast45/rock-normal.webp":"f513634aee0d40639d8f7f8fba2e2992988784716f6bb2b465550c0fa6b17292","assets/fast45/rock-roughness.webp":"89fc9765cc30c9b6f73dc62ff7b3fd3c252f522141f5f4c751fe14e3f2062399","assets/fast45/studio.hdr.gz":"129d0ce78226472db9e2b8ac71f050d634e3888cff7f971a112197606888ff2f","assets/fast45/wood-detail-diffuse.webp":"e78bfbab510414e2187a5b7c3e4f157ed8e38f86b50af552ceb8afae7fce365b","assets/fast45/wood-detail-normal.webp":"c22efe588a4c1603d5b9a6e355af28918d8b6571ba7af66b7ff329130cbcc5e9","assets/fast45/wood-detail-roughness.webp":"a75240f433d19cc3a2d8a586c20b150df5a4c3731c5431cee7f1291976cf047d","assets/fonts/meridiam-light.woff2":"2e07e980d979a6ea325525de252cbd63368a8dc42e03b7645079e1cff88ee01a","assets/fonts/onest-400.woff2":"d5ba239ff5ca1d7de72bdaac829ad376f6aaf24daeddc38f1dad04f57c78a413","assets/fonts/onest-600.woff2":"5542019477d4154f3f02c7a9e1e31f63f4998763b45836b96f6183b7f1abf841","assets/lighting/counter-final.json":"df131c5bc8bf52ab37e5db87a1a2e9a92f54d4726c074fd1940a8bb53c3cbb2e","assets/lighting/counter-final.bin.gz":"ee35b8296bcc2bb279931633537eed2566b4b5f9d0ce97a534222e6edb69543a","assets/posters/hero-desktop-39.jpg":"4af8e26affb760effd85bad73fdbbaa81beebde84a6d00e1659e2e6605b42773","assets/posters/hero-mobile-39.jpg":"15b72427c2137360a4af4af09847676f328c41c2dc5997b6fca39a334a63685e"};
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
