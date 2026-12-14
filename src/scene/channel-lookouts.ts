import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

// Only the south end of the platforms opens across the tidal flats.
export function channelLookouts(c:Course,st:Platform,betweenTrains=false):Lookout[]{
  if(st.nyc?.id!=='H04')return []
  const shot=(name:string,offset:number,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset,x,bearing,tilt,fov})
  const views=c.dir===-1?[
    shot('Jamaica Bay',-103.14,2.11,155,-1.2,22),
    shot('Broad Channel trestle',-102.62,2.23,169,-.7,20),
    shot('Cross Bay Bridge',-102.6,2.2,187,-.37,15)
  ]:[
    shot('Jamaica Bay',97,2.18,152,0,23),
    shot('Broad Channel trestle',103.23,2.76,164,-.8,18)
  ]
  if(betweenTrains)views.push(shot('Noel Road overpass',c.dir===1?94.8:-97.16,2.25,345,2.2,22))
  return views
}
