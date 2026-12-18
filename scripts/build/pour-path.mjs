import {pouringPose} from '../../src/carafe.js';import {writeFile} from 'node:fs/promises';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
const path=Array.from({length:257},(_,i)=>{const p=i/256,f=1-.7*clamp((p-.3)/.35),mix=p<.3?ease(clamp((p-.16)/.14)):p<.65?1:1-ease(clamp((p-.65)/.18));return pouringPose(f,mix);});
await writeFile('src/pour-path-data.js','// Exact samples of the original water trajectory, generated offline.\nexport default '+JSON.stringify(path)+';\n');
