import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

export function marcyLookouts(c:Course,st:Platform,_betweenTrains=false):Lookout[]{
  if(st.nyc?.id!=='M16')return []
  // The M runs the other way through the Jamaica Line station sequence.
  const towardRiver=c.line.code==='NYCM'?-c.dir:c.dir
  const offset=77.45*towardRiver,x=towardRiver>0?4.58:3.52
  return [
    {name:'Williamsburg Bridge',offset,x,bearing:297.5,tilt:3.4,fov:18.5},
    {name:'Williamsburgh Savings Bank',offset,x,bearing:298,tilt:4.4,fov:14},
    {name:'Broadway and Havemeyer',offset,x,bearing:307,tilt:1.5,fov:37}
  ]
}
