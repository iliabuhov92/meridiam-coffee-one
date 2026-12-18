import {ShaderPass} from '../vendor/postprocessing/ShaderPass.js';
import {Vector2} from 'three';
// Reuse the existing contact-depth buffer: no second scene render for lens blur.
// Only the background beyond the product is softened; UI stays separate in HTML.
export function createProductLens(depth,camera){
 const pass=new ShaderPass({
  uniforms:{tDiffuse:{value:null},tDepth:{value:depth},pixel:{value:new Vector2(1/1280,1/720)},near:{value:camera.near},far:{value:camera.far},focus:{value:5},strength:{value:1.5}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`#include <packing>
   uniform sampler2D tDiffuse,tDepth;uniform vec2 pixel;uniform float near,far,focus,strength;varying vec2 vUv;
   float distanceAt(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tDepth,uv).x,near,far);}
   void main(){
    vec4 center=texture2D(tDiffuse,vUv);float distance=distanceAt(vUv);
    float blur=smoothstep(focus+.45,focus+3.8,distance)*strength;
    if(blur<.05){gl_FragColor=center;return;}
    vec3 sum=center.rgb*2.;float total=2.;
    for(int i=0;i<12;i++){
     float angle=float(i)*2.399963,radius=sqrt((float(i)+.5)/12.);
     vec2 uv=clamp(vUv+vec2(cos(angle),sin(angle))*radius*pixel*blur,vec2(0.),vec2(1.));
     float weight=smoothstep(focus+.2,focus+.65,distanceAt(uv));
     sum+=texture2D(tDiffuse,uv).rgb*weight;total+=weight;
    }
    gl_FragColor=vec4(sum/total,center.a);
   }`
 });
 pass.enabled=false;
 pass.configure=(distance,width,height,active)=>{pass.enabled=active;pass.uniforms.focus.value=distance;pass.uniforms.pixel.value.set(1/width,1/height);pass.uniforms.strength.value=distance<6?3.4:1.8;};
 return pass;
}
