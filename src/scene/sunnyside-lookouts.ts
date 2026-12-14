import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

export function sunnysideLookouts(c:Course,st:Platform,_betweenTrains:boolean):Lookout[]{
  const id=st.nyc?.id
  if(id!=='716'&&id!=='714')return []
  // Both local platforms extend a little past the end of an eleven-car
  // train. On the Flushing side the skyline is behind the arriving train.
  const shot=(name:string,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset:(st.half-1.94)*c.dir,x,bearing,tilt,fov})
  if(id==='716'){
    const curve=shot('Rawson curve',3.89,286,1.4,23.5)
    const towers=shot('Long Island City',4.17,290,3.2,25)
    return c.dir>0?[curve,shot('Empire State Building',3.82,275.3,2.1,14),towers]:[towers,curve]
  }
  return [
    shot('Queens Boulevard',4.48,279,0,19),
    shot('Looking west',3.85,278.5,1,27),
    shot('Sunnyside streets',3.72,c.dir>0?282.8:274.4,-2.1,21.5)
  ]
}
