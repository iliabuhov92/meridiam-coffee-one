import {SSAOPass} from '../vendor/postprocessing/SSAOPass.js';
// Contact shading for opaque surfaces only; glass and foliage are not solid occluders.
export class ContactShading extends SSAOPass{
 constructor(scene,camera,width,height){
  super(scene,camera,width,height,12);
  this.kernelRadius=.14;this.minDistance=.00015;this.maxDistance=.007;
  this.copyMaterial.fragmentShader=this.copyMaterial.fragmentShader.replace('gl_FragColor = opacity * texel;','gl_FragColor = vec4(mix(vec3(1.),texel.rgb,.45),texel.a);');
 }
 setSize(width,height){
  // Only the occlusion buffers use half resolution; the colour frame stays full size.
  super.setSize(Math.max(1,Math.ceil(width*.5)),Math.max(1,Math.ceil(height*.5)));
 }
 overrideVisibility(){
  super.overrideVisibility();
  this.scene.traverse(o=>{const m=o.material;if(o.isReflector||o.userData.lightOccluder||o.userData.cutawayOpening?.value>.001||m&&(m.transmission>0||m.transparent||m.alphaTest>0||m.colorWrite===false))o.visible=false;});
 }
 render(renderer,...args){
  this.ssaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix);
  this.ssaoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(this.camera.projectionMatrixInverse);
  super.render(renderer,...args);
 }
}
