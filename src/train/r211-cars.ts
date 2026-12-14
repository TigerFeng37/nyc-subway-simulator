import {CanvasTexture, LinearFilter, MeshBasicMaterial, SRGBColorSpace} from 'three'
import {carLayout,type TrainSpec} from './fleet.ts'
import {paintOps} from './nyc-displays.ts'
import {CAR_ROW,formation} from './r211-panels.ts'

/** One moving map per train. At a station, replace just its bottom strip
 * with the row for this car. The same mesh contains both doorway banks,
 * so choose the direction from the inward-facing normal of each panel.
 * This avoids repainting or uploading ten full-width screens per stop.
 */
export function carMarkers(f:TrainSpec,route:string,direction=1){
  const canvas=document.createElement('canvas')
  const rows=2*f.count
  const {x,y,w,h}=CAR_ROW
  canvas.width=w*2
  canvas.height=h*2*rows
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.colorSpace=SRGBColorSpace
  map.minFilter=LinearFilter
  map.generateMipmaps=false
  const enabled={value:false}
  const variants=new Map<number,MeshBasicMaterial>()
  function repaint(){
    const ctx=canvas.getContext('2d',{alpha:false})!
    ctx.save()
    ctx.scale(2,2)
    for(let row=0;row<rows;row++){
      paintOps(ctx,formation(route,f.count,Math.floor(row/2),row%2===1))
      ctx.translate(0,h)
    }
    ctx.restore()
    map.needsUpdate=true
  }
  repaint()
  return {enabled,repaint,
    bind(base:MeshBasicMaterial,index:number){
      const cached=variants.get(index)
      if(cached)return cached
      const m=base.clone()
      const {reversed}=carLayout(f,index,direction)
      m.customProgramCacheKey=()=> 'r211-car-position'
      m.onBeforeCompile=shader=>{
        shader.uniforms.carDiagram={value:map}
        shader.uniforms.stationPage=enabled
        shader.uniforms.carIndex={value:index}
        shader.uniforms.rowCount={value:rows}
        shader.uniforms.facing={value:reversed?-1:1}
        shader.vertexShader='varying float carWall;\n'+shader.vertexShader.replace(
          '#include <begin_vertex>','#include <begin_vertex>\n carWall=normal.x;')
        shader.fragmentShader=`
          varying float carWall;
          uniform bool stationPage;
          uniform sampler2D carDiagram;
          uniform float carIndex, rowCount, facing;
        `+shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          if(stationPage){
            vec2 pos=(vMapUv*vec2(1152.,192.)-vec2(${x}.,${y}.))/vec2(${w}.,${h}.);
            if(all(greaterThanEqual(pos,vec2(0.)))&&all(lessThan(pos,vec2(1.)))){
              pos.y=(2.*carIndex+step(0.,carWall*facing)+pos.y)/rowCount;
              diffuseColor=texture2D(carDiagram,pos);
            }
          }`)
      }
      variants.set(index,m)
      return m
    },
    dispose(){
      for(const material of variants.values())material.dispose()
      variants.clear()
      map.dispose()
    }
  }
}
