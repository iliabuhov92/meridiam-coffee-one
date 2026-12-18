import {readFile,writeFile,readdir} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {lighting} from '../../showcase/packed-assets.js';
export async function buildCache(metafile){
const entry=Object.keys(metafile.outputs).find(p=>metafile.outputs[p].entryPoint==='showcase/page.js');
const needed=new Set();function walk(p){if(needed.has(p))return;needed.add(p);for(const imp of metafile.outputs[p]?.imports||[])if(imp.kind==='import-statement')walk(imp.path);}walk(entry);
const code=[...[...needed].map(p=>p.split('/').pop()),...(await readdir('showcase')).filter(n=>/^style-.*\.css$/.test(n))];
const resources=['./','index.html','showcase/',...code.map(n=>'showcase/'+n),
 ...Object.values(lighting).map(n=>'assets/'+n),
 ...['meridiam-light','onest-400','onest-600'].map(n=>'assets/fonts/'+n+'.woff2'),
 ...['rock-diffuse','rock-normal','rock-roughness','wood-detail-diffuse','wood-detail-normal','wood-detail-roughness'].map(n=>'assets/materials/'+n+'.jpg'),
 'assets/environment/window-garden-final.jpg','assets/models/pachira.glb','assets/models/carafe.bin?v=details-04','assets/lighting/counter-final.json','assets/lighting/counter-final.bin.gz',
 'assets/posters/hero-desktop-39.jpg','assets/posters/hero-mobile-39.jpg'];
const integrity={};const hash=createHash('sha256');for(const f of resources){const bytes=await readFile((f==='./'?'index.html':f.endsWith('/')?f+'index.html':f).split('?')[0]);hash.update(f);hash.update(bytes);integrity[f]=createHash('sha256').update(bytes).digest('hex');}
const template=await readFile('scripts/build/service-worker.txt','utf8');
hash.update(template);
const version=hash.digest('hex').slice(0,16);
await writeFile('sw.js',`const VERSION=${JSON.stringify(version)};\nconst PRECACHE=${JSON.stringify(resources)};\nconst INTEGRITY=${JSON.stringify(integrity)};\n`+template);
console.log({cacheVersion:version,resources:resources.length});

}
