import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export async function sourceHDR(raw=false){
 let source=await readFile(new URL('../../vendor/RGBELoader.js',import.meta.url),'utf8');
 source=source.replace("from 'three'",`from '${new URL('../../vendor/three.module.js',import.meta.url).href}'`);
 if(raw)source=source.replace('let data, type;','return {width:w,height:h,data:image_rgba_data};let data, type;');
 return (await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).RGBELoader;
}
