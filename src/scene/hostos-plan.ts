// The four platform outlines (OSM ways 904894285–88) give a 52.26 m
// east and 20.83 m north change of centre in the Grand Concourse grid.
// Square up the 89.2° crossing to keep each shaft plumb on both courses.
import {avenue,roomFrame} from './hub-plan.ts'
import {HALF} from './geometry.ts'

export const east=52.257,intersection=20.833
// Fitted levels, relative to the two lower boarding faces. The top of
// the original arch is 5.13 m above that floor in the station renderer.
export const transfer=5.256,upper=9.756,control=13.728
export const ceiling=2.824,cap=2.732
export const lowerGrid=roomFrame(east,intersection,0,HALF)
export const upperGrid=avenue(upper),bridge=avenue(transfer),fare=avenue(control)
export const corner='149 St & Grand Concourse'

// Both units open in recesses behind the back wall of the 2/5.
// EL101 also has an opposite door on the Woodlawn island above.
export const shafts=[
  {code:'EL101',up:true,u:4.164,v:12.37,through:true},
  {code:'EL102',up:false,u:-4.124,v:29.296,through:false}
]
export type Shaft=typeof shafts[number]
export const depth=2.862,width=2.604
export const axisFor=(q:Shaft)=>roomFrame(q.u,q.v,0,q.up?Math.PI:0)
