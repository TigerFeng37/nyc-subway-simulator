// Raised mortar returns drawn as hairline boxes on tiled piers and walls.
// A box a few millimetres across rasterises into scattered dashes and dots
// once it is narrower than a pixel, and MSAA only hides that when it is on.
// Filter it the way a wire is filtered in a renderer: the vertex shader grows
// every thin axis of the instance to at least one pixel on screen, and the
// fragment alpha is scaled by trueWidth/drawnWidth. A 0.5 px line becomes a
// 1 px line at half opacity, so it keeps the same average darkness at any
// distance and never breaks up. At one pixel or wider nothing changes.
import {MeshStandardMaterial,Vector2} from 'three'
import type {Batch} from './geometry.ts'

export function mortarLines(b:Batch){
  const key='mortar-line'
  if(!b.kit.has(key)){
    const m=new MeshStandardMaterial({roughness:.64,metalness:.08,transparent:true})
    const viewport={value:new Vector2(1,1)}
    m.onBeforeRender=renderer=>{renderer.getDrawingBufferSize(viewport.value)}
    m.customProgramCacheKey=()=>key
    m.onBeforeCompile=shader=>{
      shader.uniforms.mortarViewport=viewport
      shader.vertexShader='uniform vec2 mortarViewport;\nvarying float vMortarCover;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vMortarCover=1.;
        #ifdef USE_INSTANCING
          vec3 mortarScale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec4 mortarCentre=modelViewMatrix*(instanceMatrix*vec4(0.,0.,0.,1.));
          float mortarPixel=max(-mortarCentre.z,0.)*2./(abs(projectionMatrix[1][1])*mortarViewport.y);
          vec3 mortarGrow=max(vec3(1.),mortarPixel/max(mortarScale,vec3(1e-5)));
          transformed*=mortarGrow;
          vMortarCover=1./max(mortarGrow.x,max(mortarGrow.y,mortarGrow.z));
        #endif
      `)
      shader.fragmentShader='varying float vMortarCover;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        diffuseColor.a*=vMortarCover;
        if(diffuseColor.a<.02)discard;
      `)
    }
    b.kit.set(key,m)
  }
  return key
}
