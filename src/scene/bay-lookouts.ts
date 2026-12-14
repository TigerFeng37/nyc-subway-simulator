import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

// The Manhattan-bound platforms overlook the railway. Stay beyond the
// stopped train's end for the open water views. Far Rockaway-bound
// passengers look directly through the welded squares of the windscreen.
export function bayLookouts(c:Course,st:Platform,betweenTrains:boolean):Lookout[]{
  const id=st.nyc?.id
  if(id!=='H08'&&id!=='H09')return []
  const shot=(name:string,offset:number,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset,x,bearing,tilt,fov})
  if(id==='H08')return c.dir===1?[
    shot('Coastal Conservation Center',83.5,2.25,171,-5.5,23),
    shot('Rockaway Beach',-99.4,2.52,135,-2,21)
  ]:[
    shot('Rockaway Beach',97.85,2.2,211,-3.1,23),
    shot('Coastal Conservation Center',-99.2,2.26,189,-2.9,20),
    shot('Arverne East',100.2,2.61,201,-3,18),
    shot('Rockaway Boardwalk',99.2,2.23,231,-2.8,22)
  ]
  if(c.dir===1)return [
    shot('Lighthouse Elementary',-91.82,2.33,100,-1.1,18),
    shot('Atlantic Ocean',-95.4,2.25,177,-1.5,16)
  ]
  const views=[
    shot('Edgemere',99.33,2.31,108,-2,22),
    shot('Lighthouse Elementary',96.5,2.4,101,-1,16),
    shot('Atlantic Ocean',100.9,2.15,191,-1,18)
  ]
  if(betweenTrains)views.push(shot('Beach 36 St',-100.1,2.24,214,-2,22))
  return views
}
