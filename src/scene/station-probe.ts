import * as T from 'three'
import type {Frame} from '../course.ts'

// Start on the approach. Each frame captures one face of the empty
// station, then the next prefilters it. Keep sampling the previous, fully
// filtered cube until all six faces of the replacement are ready.
export class StationProbe{
  // Match the finest PMREM level. Thin strips and tiled wall joints
  // otherwise disappear before the filter sees them.
  private source=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
  private eye=new T.CubeCamera(.2,74,this.source)
  private pending=-1
  private face=0
  reset(){this.pending=-1;this.face=0}
  step(r:T.WebGLRenderer,scene:T.Scene,index:number,at:Frame,immediate=false){
    const camera=this.eye
    if(this.pending!==index){
      this.reset()
      this.pending=index
      camera.position.set(at.x,at.y+2.22,at.z)
      if(camera.coordinateSystem!==r.coordinateSystem){
        camera.coordinateSystem=r.coordinateSystem
        camera.updateCoordinateSystem()
      }
      camera.updateMatrixWorld()
    }
    if(this.face===6){
      this.reset()
      return this.source.texture
    }
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    try{
      const end=immediate?6:Math.min(6,this.face+1)
      while(this.face<end){
        r.setRenderTarget(this.source,this.face)
        r.render(scene,camera.children[this.face] as T.PerspectiveCamera)
        this.face++
      }
      if(!immediate)return
      this.reset()
      return this.source.texture
    }finally{r.setRenderTarget(previous,face,mip)}
  }
  dispose(){this.source.dispose()}
}
