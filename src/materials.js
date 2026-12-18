import * as THREE from 'three';
// Deterministic, local material maps: no network images or baked kitchen backdrop.
export function materialMap(kind,renderer){
 const canvas=document.createElement('canvas');canvas.width=kind==='wood'?1024:512;canvas.height=512;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(canvas.width,canvas.height);
 let seed=173;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
  const k=(y*canvas.width+x)*4;let rgb;
  if(kind==='wood'){
   const warp=x+14*Math.sin(y*.009)+7*Math.sin(y*.025+x*.004)+18*Math.sin(x*.005+y*.004);
   const bands=Math.sin(warp*.082+Math.sin(warp*.012)*2)*.5+Math.sin(warp*.32)*.18+Math.sin(warp*1.25)*.075;
   const pore=random()>.985?-14:random()*3;
   const shade=bands*23+pore+5*Math.sin(y*.003+x*.004);
   rgb=[99+shade,61+shade*.73,35+shade*.46];
  }else if(kind==='stone'){
   const veins=Math.pow(Math.max(0,Math.sin(x*.017+y*.013+Math.sin(y*.027)*.7)),20)*8;
   const grain=random()*17+veins+Math.sin(x*.11+y*.07)*2;
   rgb=[34+grain,36+grain,37+grain];
  }else{
   const grain=Math.sin(y*2.4)*2+random()*3;rgb=[205+grain,209+grain,212+grain];
  }
  image.data[k]=rgb[0];image.data[k+1]=rgb[1];image.data[k+2]=rgb[2];image.data[k+3]=255;
 }
 ctx.putImageData(image,0,0);
 const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return texture;
}

// Linear data map: subtle manufacturing variation, never baked lighting or colour.
export function finishMap(kind,renderer){
 const c=document.createElement('canvas');c.width=1024;c.height=kind==='satin'?2048:1024;
 const ctx=c.getContext('2d');ctx.fillStyle=kind==='brushed'?'#b4b4b4':'#d6d6d6';ctx.fillRect(0,0,c.width,c.height);
 let seed=271;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 if(kind==='satin'){
  // Long parallel machining traces, with restrained variation across the sheet.
  for(let y=0;y<c.height;y++){
   const tone=200+Math.floor(rand()*12)+2*Math.sin(y*.027);
   ctx.fillStyle=`rgb(${tone},${tone},${tone})`;ctx.fillRect(0,y,c.width,1);
  }
  for(let i=0;i<2400;i++){const x=rand()*c.width,y=rand()*c.height;ctx.fillStyle=`rgba(255,255,255,${.015+rand()*.035})`;ctx.fillRect(x,y,12+rand()*160,.5);}
 }else if(kind==='brushed'){
  for(let i=0;i<6500;i++){const tone=130+Math.floor(rand()*90);ctx.strokeStyle=`rgba(${tone},${tone},${tone},.18)`;ctx.lineWidth=.4+rand()*.6;const x=rand()*c.width,y=rand()*c.height;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+rand()*100,y);ctx.stroke();}
 }else{
  const pixels=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<pixels.data.length;i+=4){const n=195+Math.floor(rand()*35);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=n;}ctx.putImageData(pixels,0,0);
 }
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.NoColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map;
}
