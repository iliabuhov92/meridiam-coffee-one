import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {sourceHDR} from './source-hdr.mjs';
const Raw=await sourceHDR(true);
await mkdir('assets/fast45',{recursive:true});
for(const [key,file] of Object.entries({studio:'environment/studio_small_09_1k',machine:'lighting/machine-details-16',glass:'lighting/carafe-details-16',counter:'lighting/counter-final'})){
 const b=await readFile('assets/'+file+'.hdr');
 const {width,height,data}=new Raw().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
 const w=width/2,h=height/2,n=w*h,packed=Buffer.alloc(16+4*n);
 packed.write('MRH1');packed.writeUInt32LE(w,4);packed.writeUInt32LE(h,8);packed[12]=1;
 // Average radiance in linear space before re-encoding with a shared exponent.
 for(let y=0;y<h;y++){
  let prev=[0,0,0,0];
  for(let x=0;x<w;x++){
   const rgb=[0,0,0],i=8*(y*width+x);
   for(const j of [i,i+4,i+4*width,i+4*width+4]){
    const scale=2**(data[j+3]-128)/4;
    for(let c=0;c<3;c++)rgb[c]+=data[j+c]*scale;
   }
   const m=Math.max(...rgb),e=m?Math.ceil(Math.log2(m/255)):0;
   const pixel=[...rgb.map(v=>Math.round(v*2**(-e))),m?e+128:0];
   for(let c=0;c<4;c++)packed[16+c*n+y*w+x]=pixel[c]-prev[c];
   prev=pixel;
  }
 }
 await writeFile('assets/fast45/'+key+'.hdr.gz',gzipSync(packed,{level:9}));
}
