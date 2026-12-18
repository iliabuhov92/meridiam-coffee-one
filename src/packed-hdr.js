import {DataTexture,DataUtils,RGBAFormat,HalfFloatType,LinearFilter,LinearSRGBColorSpace} from '../vendor/three.module.js';
const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
// Reversible byte predictor; RGBE values and the original loader's half-float conversion are unchanged.
export function decodeHDRBytes(buffer){
 const view=new DataView(buffer),bytes=new Uint8Array(buffer);
 if(bytes.length<16||view.getUint32(0)!==0x4d524831)throw Error('Invalid lighting pack');
 const width=view.getUint32(4,true),height=view.getUint32(8,true),mode=bytes[12],pixels=width*height;
 if(!width||!height||width>8192||height>8192||mode>3||bytes.length!==16+pixels*4)throw Error('Invalid lighting dimensions');
 const rgbe=new Uint8Array(pixels*4);
 for(let c=0;c<4;c++)for(let p=0;p<pixels;p++){
  const left=p%width?rgbe[(p-1)*4+c]:0,up=p>=width?rgbe[(p-width)*4+c]:0,corner=p>=width&&p%width?rgbe[(p-width-1)*4+c]:0;
  const predictor=mode===1?left:mode===2?up:mode===3?paeth(left,up,corner):0;
  rgbe[p*4+c]=(bytes[16+c*pixels+p]+predictor)&255;
 }
 const data=new Uint16Array(pixels*4);
 for(let i=0;i<rgbe.length;i+=4){
  const scale=Math.pow(2,rgbe[i+3]-128)/255;
  for(let c=0;c<3;c++)data[i+c]=DataUtils.toHalfFloat(Math.min(rgbe[i+c]*scale,65504));
  data[i+3]=15360;
 }
 return {width,height,data};
}
export function hdrTexture(buffer){
 const {width,height,data}=decodeHDRBytes(buffer);
 const texture=new DataTexture(data,width,height,RGBAFormat,HalfFloatType);
 texture.colorSpace=LinearSRGBColorSpace;texture.minFilter=texture.magFilter=LinearFilter;
 texture.generateMipmaps=false;texture.flipY=true;texture.needsUpdate=true;return texture;
}
