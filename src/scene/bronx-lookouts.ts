import type {Course,Platform} from '../course.ts'
import type {Lookout} from './nyc-lookouts.ts'

export function bronxLookouts(c:Course,st:Platform,betweenTrains:boolean):Lookout[]{
  if(st.nyc?.id!=='414')return []
  const shot=(name:string,offset:number,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset,x,bearing,tilt,fov})
  // The west apron projects past the exit stairs. The rest of the
  // Manhattan-bound platform is screened by windows and roof supports.
  if(c.dir===1)return [
    shot('Yankee Stadium',54.16,8.95,3.4,2.9,29),
    shot('East 161st Street',53.6,9.045,354,-2,33),
    shot('Gate 6',-6.1,5.99,326,0,34),
    shot('161 Street platform',88.4,4.83,5,1.2,29)
  ]
  // From the Woodlawn-bound side the opposite canopy cuts across the
  // facade. Look over the end of the train or down the line to the south.
  return [
    shot('Jerome Avenue Line',-90.6,5.28,352,3,26),
    shot('Toward Manhattan',-91.2,2.1,206,0,21),
    shot('River Avenue',90.6,4.2,20,.2,21),
    ...betweenTrains?[shot('Across the tracks',-91.3,2,7,1,34)]:[]
  ]
}
