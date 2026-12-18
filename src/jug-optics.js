// One outer glass surface carries the liquid refraction. Water distance is the
// actual clipped chord through the cylindrical interior, not a fixed slab.
export function applyJugOptics(shader,chunks,level,tilt,camera={value:{x:0,y:0,z:5}},surfaceReflection=false){
 const marker='#include <transmission_fragment>';
 if(!shader.fragmentShader.includes(marker)||!chunks.transmission_fragment.includes('material.thickness = thickness;'))throw Error('Unsupported glass transmission shader');
 shader.uniforms.jugLevel=level;shader.uniforms.jugTilt=tilt;shader.uniforms.jugCameraLocal=camera;
 shader.vertexShader='varying vec3 jugLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njugLocal=position;');
 const helpers=`varying vec3 jugLocal;
 uniform float jugLevel;uniform float jugTilt;uniform vec3 jugCameraLocal;
 float carafeRadius(float y){
  if(y<.046||y>.835)return 0.;
  if(y<.058)return mix(.22,.289,(y-.046)/.012);
  if(y<.085)return .289;
  if(y<.43)return mix(.289,.215,(y-.085)/.345);
  if(y<.64)return mix(.215,.178,(y-.43)/.21);
  if(y<.71)return .177;
  return mix(.177,.193,(y-.71)/.125);
 }
 bool inLiquid(vec3 p){return p.y>=.046 && p.y<=.835 && length(p.xz)<carafeRadius(p.y) && p.y-p.z*jugTilt<=jugLevel;}
 vec2 liquidInterval(vec3 p,vec3 d){
  float enter=-1.,leave=-1.;bool wasInside=inLiquid(p);
  if(wasInside)enter=0.;
  for(int i=1;i<=64;i++){
   float t=float(i)*.016;bool inside=inLiquid(p+d*t);
   if(inside!=wasInside){float a=t-.016,b=t;for(int j=0;j<7;j++){float m=(a+b)*.5;if(inLiquid(p+d*m)==wasInside)a=m;else b=m;}if(inside)enter=(a+b)*.5;else {leave=(a+b)*.5;break;}}
   wasInside=inside;
  }
  return enter>=0. && leave>enter?vec2(enter,leave):vec2(0.);
 }

 `;
 let transmission=chunks.transmission_fragment
  .replace('material.thickness = thickness;',`float jugFilled = 1.0-smoothstep(jugLevel-.003,jugLevel+.003,jugLocal.y-jugLocal.z*jugTilt);
  jugFilled*=1.-smoothstep(carafeRadius(jugLocal.y)+.018,carafeRadius(jugLocal.y)+.035,length(jugLocal.xz));
  float jugBase = 1.0-smoothstep(.045,.07,jugLocal.y);
  vec3 jugIncident=normalize(jugLocal-jugCameraLocal);
  vec3 jugRadial=normalize(vec3(jugLocal.x,.20*length(jugLocal.xz),jugLocal.z)+vec3(.000001,0.,0.));
  vec3 jugRay=refract(jugIncident,jugRadial,1.0/1.333);
  vec2 waterInterval=liquidInterval(jugLocal,jugRay);
  float waterDistance=clamp(waterInterval.y-waterInterval.x,0.,.65);
  material.thickness = mix(mix(thickness,.09,jugBase),waterDistance,jugFilled);`)
  .replace('n, v, material.roughness, material.diffuseColor,','n, v, roughness, material.diffuseColor,')
  .replace('material.dispersion, material.ior, material.thickness,','material.dispersion, mix(material.ior,1.333,jugFilled), material.thickness,')
  .replace('material.transmissionAlpha = mix(',`// Use the scene transmission buffer consistently at every angle.
  float wetEdge=(1.-smoothstep(.0007,.0025,abs(jugLocal.y-jugLocal.z*jugTilt-jugLevel)))*jugFilled;
  transmitted.rgb*=1.-wetEdge*.24;
  material.transmissionAlpha = mix(`);
 if(surfaceReflection){
  transmission=transmission.replace('smoothstep(.0007,.0025,abs','smoothstep(.002,.007,abs');
  transmission=transmission.replace('material.thickness = mix(mix(thickness,.09,jugBase),waterDistance,jugFilled);',`float liquidPath=smoothstep(.001,.02,waterDistance);
   material.thickness=mix(mix(thickness,.09,jugBase),waterDistance,liquidPath);`);
  transmission=transmission.replace('material.transmissionAlpha = mix(',`// Intersect the horizontal air/water interface through the outer glass.
   vec3 localWaterNormal=normalize(vec3(0.,1.,-jugTilt));
   float denominator=jugRay.y-jugRay.z*jugTilt;
   float hit=(jugLevel-jugLocal.y+jugLocal.z*jugTilt)/(abs(denominator)>.0001?denominator:1.);
   vec3 point=jugLocal+jugRay*hit;
   float surfaceHit=step(.001,hit)*step(.046,point.y)*step(point.y,.835)*(1.-smoothstep(carafeRadius(point.y)-.004,carafeRadius(point.y),length(point.xz)));
   float waterFresnel=.0204+.9796*pow(1.-abs(dot(-jugRay,localWaterNormal)),5.);
   vec3 waterNormal=normalize(mat3(viewMatrix)*mat3(modelMatrix)*localWaterNormal);
   vec3 surfaceLight=getIBLRadiance(normalize(vViewPosition),waterNormal,.045);
   transmitted.rgb=mix(transmitted.rgb,surfaceLight,clamp(surfaceHit*waterFresnel*.65,0.,.65));
   material.transmissionAlpha = mix(`);
 }
 shader.fragmentShader=helpers+shader.fragmentShader.replace(marker,transmission);
}
