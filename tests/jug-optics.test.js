import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderLib,ShaderChunk} from '../vendor/three.module.js';
import {applyJugOptics} from '../src/jug-optics.js';

test('glass optics reaches the actual Three.js transmission call',()=>{
 const shader={vertexShader:ShaderLib.physical.vertexShader,fragmentShader:ShaderLib.physical.fragmentShader,uniforms:{}};
 const level={value:.456},tilt={value:0};
 applyJugOptics(shader,ShaderChunk,level,tilt);
 assert.equal(shader.fragmentShader.includes('#include <transmission_fragment>'),false);
 assert.match(shader.fragmentShader,/getIBLVolumeRefraction\([\s\S]*mix\(material.ior,1.333,jugFilled\), material.thickness,/);
 assert.match(shader.fragmentShader,/material.thickness = mix\(mix\(thickness,.09,jugBase\),waterDistance,jugFilled\);/);
 assert.match(shader.vertexShader,/jugLocal=position/);
 level.value=.2;tilt.value=.4;
 assert.equal(shader.uniforms.jugLevel.value,.2);
 assert.equal(shader.uniforms.jugTilt.value,.4);
});
test('unsupported transmission shader fails explicitly rather than silently losing optics',()=>{
 assert.throws(()=>applyJugOptics({fragmentShader:'void main(){}'},ShaderChunk,{},{}),/Unsupported/);
});
