import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

export function manhattanvilleLookouts(c:Course,st:Platform,betweenTrains:boolean):Lookout[]{
  if(st.nyc?.id!=='116')return []
  const south=c.dir===1,offset=77.6*c.dir,x=south?4.05:2.12
  // Just past the last lamp and the 10-car board, at passenger eye
  // height. Looking back from the other platform changes the parallax.
  const views:Lookout[]=[
    {name:'Morningside Heights',offset,x,bearing:south?211:212,tilt:south?5.8:6,fov:39},
    {name:'Riverside Church',offset,x,bearing:south?223:224,tilt:10.7,fov:17.5},
    {name:'West 122nd Street',offset,x,bearing:south?198:199,tilt:8.5,fov:23}
  ]
  // The first car screens the lab on the uptown side. Keep its view
  // for the gap between trains, across the open north end of the El.
  if(south||betweenTrains)views.push(south?
    {name:'Greene Science Center',offset:-76,x:3.35,bearing:343,tilt:16.8,fov:46}:
    {name:'Greene Science Center',offset:73,x:2.16,bearing:335,tilt:15.3,fov:41})
  views.push({name:'Manhattanville Houses',offset:-offset,x:south?3.75:4.05,bearing:south?34:43,tilt:9.8,fov:44})
  return views
}
