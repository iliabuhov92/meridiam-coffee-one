import * as esbuild from 'esbuild';
import {readFile,writeFile,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const result=await esbuild.build({entryPoints:['showcase/page.js'],bundle:true,format:'esm',splitting:true,minify:true,target:['es2022'],outdir:'showcase',entryNames:'app-[hash]',chunkNames:'chunk-[hash]',metafile:true,legalComments:'linked',alias:{three:path.resolve('vendor/three.module.js')},plugins:[{name:'canonical-local-modules',setup(build){build.onResolve({filter:/\?/},args=>args.path.startsWith('.')?{path:path.resolve(args.resolveDir,args.path.split('?')[0])}:null);}}]});
const entry=Object.entries(result.metafile.outputs).find(([,m])=>m.entryPoint==='showcase/page.js')[0].split('/').pop();
const css=(await esbuild.transform(await readFile('showcase/page.css','utf8'),{loader:'css',minify:true})).code;
const cssFile='style-'+createHash('sha256').update(css).digest('hex').slice(0,12)+'.css';await writeFile('showcase/'+cssFile,css);
let html=await readFile('showcase/index.html','utf8');
html=html.replace(/href="(?:page|style-[\w-]+)\.css(?:\?[^" ]*)?"/,`href="${cssFile}"`).replace(/src="(?:page|app-[\w-]+)\.js(?:\?[^" ]*)?"/,`src="${entry}"`);
const imports=result.metafile.outputs['showcase/'+entry].imports.filter(i=>i.kind==='import-statement');
const payload=(await readdir('assets/fast45')).filter(file=>/\.(gz|webp)$/.test(file)).sort().map(file=>'fast45/'+file);
payload.push('lighting/counter-final.json','lighting/counter-final.bin.gz');
const fetchHints=payload.map(file=>'<link rel="preload" as="fetch" crossorigin fetchpriority="low" href="../assets/'+file+'">').join('\n ');
const hints=[{path:entry},...imports].map(i=>'<link rel="modulepreload" href="'+path.basename(i.path)+'">').join('\n ');
html=html.replace(/<link rel="preload" as="fetch"[^>]+>\s*/g,'');
html=html.replace(/<link rel="modulepreload"[^>]+>\s*/g,'').replace('</head>',hints+'\n '+fetchHints+'\n</head>');
await writeFile('showcase/index.html',html);
// Remove only previously generated files; source modules remain available for diagnostics and development.
const keep=new Set([...Object.keys(result.metafile.outputs).map(p=>path.basename(p)),cssFile]);
for(const file of await readdir('showcase'))if(/^(app-|chunk-|style-)/.test(file)&&/\.(js|css|txt)$/.test(file)&&!keep.has(file))await unlink('showcase/'+file);
await writeFile('/tmp/coffee-build-41.json',JSON.stringify(result.metafile,null,2));
console.log({entry,cssFile,outputs:[...keep]});

const {buildCache}=await import('./cache.mjs');await buildCache(result.metafile);
