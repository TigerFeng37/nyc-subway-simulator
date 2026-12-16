// The house follows Gates and Wyckoff, with an oblique rear wall
// parallel to the elevated line along Myrtle Avenue.
import {wyckoffSite} from '../nyc-wyckoff.ts'
import {track,bankRun} from './mixed-station.ts'
import {type Axis,position,local} from './hub-plan.ts'
import {at,type XY} from './hub-room.ts'

export const elevated=track(wyckoffSite,'M08','M'),subway=track(wyckoffSite,'L17','L')
// The 26-foot equipment rise belongs to both ES332 and ES333. Neither
// machine stops at the street-level fare array.
export const low=14.77,street=wyckoffSite.street+.03,rise=26*.3048,high=low+rise
export const lower={...subway.grid,h:low},upper={...elevated.grid,h:high}
// d increases toward the el along Gates. x increases toward Gates along
// Wyckoff. A point (d,x) in this grid has coordinates (x,-d) on the L.
export const gates=(h:number):Axis=>({...lower,s:-lower.c,c:lower.s,h})
export const bank=gates(low),hall=gates(street),gallery=gates(high)
export const stairX=59.632,bottom=12.15,top=22.31,stairWidth=4.245
export const beltX=64.628,beltA=13.015,beltZ=beltA+bankRun(rise),beltW=3.784
export const shaftD=20.218,shaftX=54.36,shaftWidth=2.648,shaftLength=2.582
export const front=10.647,side=67.978,sideOfEl=10.47
export const mLow=-42.732,mHigh=-34.19
export const connection=(d:number)=>at(upper,d,sideOfEl)
export function rear(x:number){
  const p=local(upper,position(hall,0,x))
  return (sideOfEl-p.x)/(upper.c*hall.s-upper.s*hall.c)
}
export const edge=(x:number)=>at(hall,rear(x),x)
export const lanternD=19.349,lanternX=58.847,radius=7.856,cornice=7.542

// Follow the round nose of the building back to the elevated line.
const corner:XY[]=[[front,37.089],[10.766,36.213],[11.15,35.586],
  [11.763,35.261],[12.514,35.254],[rear(35.675),35.675]]
export const nose=corner.map(([d,x])=>at(hall,d,x))
export const footprint=[...nose,edge(side),at(hall,front,side)]

export const iron=0x303d41,ivory=0xebe9df,navy=0x1e2730,metal=0xa6a8a3
