import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {queensLookouts} from './queens-lookouts.ts'
import {disusedLookouts} from './disused-lookouts.ts'
import {coneyLookouts} from './coney-lookouts.ts'
import {westHouse} from '../nyc-west-end.ts'
import {westLookouts} from './west-end.ts'
import {seventhLookouts} from './brighton-seventh.ts'
import {parkLookouts} from './parkside.ts'
import {churchLookouts} from './brighton-church.ts'
import {gardenLookouts} from './brighton-gardens.ts'
import {newkirkLookouts} from './newkirk.ts'
import {avenueHLookouts} from './brighton-avenue-h.ts'
import {kingsLookouts} from './brighton-kings.ts'
import {bayRoadLookouts} from './sheepshead.ts'
import {beachLookouts} from './outdoor-ocean-walk.ts'
import {east180Lookouts} from './bronx-180.ts'
import {bronxLookouts} from './bronx-lookouts.ts'
import {channelLookouts} from './channel-lookouts.ts'
import {marcyLookouts} from './marcy-lookouts.ts'
import {bayLookouts} from './bay-lookouts.ts'
import {manhattanvilleLookouts} from './manhattanville-lookouts.ts'
import {sunnysideLookouts} from './sunnyside-lookouts.ts'

// All positions are on the active platform or a connected walking surface.
// Height is relative to the platform floor.
// Azimuth is clockwise from north, tilt and vertical field of view in degrees.
export type Lookout={
  name:string;offset:number;x:number;bearing:number;tilt:number;fov:number;height?:number
}

export function lookouts(c:Course,st:Platform,betweenTrains=false):Lookout[]{
  const id=st.nyc?.id
  const queens=id&&queensLookouts(c,st)
  if(queens)return queens
  if(id==='714'||id==='716')return sunnysideLookouts(c,st,betweenTrains)
  if(id==='116')return manhattanvilleLookouts(c,st,betweenTrains)
  if(id==='M16')return marcyLookouts(c,st,betweenTrains)
  if(id==='H04')return channelLookouts(c,st,betweenTrains)
  if(id==='H08'||id==='H09')return bayLookouts(c,st,betweenTrains)
  if(id==='213')return east180Lookouts(c,st)
  if(id&&westHouse(id))return westLookouts(c,st)
  if(id==='D25')return seventhLookouts(c,st)
  if(id==='D27')return parkLookouts(c,st)
  if(id==='D28')return churchLookouts(c,st)
  if(id==='D29'||id==='D30')return gardenLookouts(c,st)
  if(id==='D31')return newkirkLookouts(c,st)
  if(id==='D32')return avenueHLookouts(c,st)
  if(id==='D33'||id==='D34'||id==='D35'||id==='D37')return kingsLookouts(c,st)
  if(id==='D38'||id==='D39')return bayRoadLookouts(c,st)
  if(id==='D40'||id==='D41')return beachLookouts(c,st)
  if(id==='414')return bronxLookouts(c,st,betweenTrains)
  if(id==='D42'||id==='D43')return coneyLookouts(c,st,betweenTrains)
  const shot=(name:string,offset:number,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset,x,bearing,tilt,fov})
  if(id==='702'){
    // Look across the train-free ends of the islands. The elevated
    // south platform is reserved for event traffic, so use the normal
    // boarding face here. The globe itself clears Armstrong farther east.
    const deck=section(st).decks.find(d=>!d.opposite)!
    if(c.dir===1&&deck.slot===0)return [
      shot('Citi Field',83,7.3,8,-1.2,44),
      shot('US Open',91,2.3,176,2.2,23),
      shot('Jackie Robinson Rotunda',79,7.25,10.7,3,29.5),
      shot('Arthur Ashe Stadium',92,2.21,186,1,18),
      shot('Right field',-95.5,7.30,333,4,39)
    ]
    const x=c.dir===1?-1.98:deck.left>0?1.98:-8.42
    const inner=c.dir===1?-8.1:x>0?8.1:-1.97
    return [
      shot('Citi Field',95.1*c.dir,x,8,.7,39),
      shot('US Open',95*c.dir,inner,178,1,19),
      shot('Right field',-93*c.dir,x,327,2,32),
      shot('Louis Armstrong Stadium',-94*c.dir,inner,193,1,21)
    ]
  }
  if(id==='R03'){
    // A southbound consist occupies the track between the west island and
    // the view. Keep that train in the simulation, with a clear sightline
    // through the opposite platform structure for northbound players.
    if(c.dir===1)return betweenTrains?[
      shot('RFK Bridge',-46,-2.258,316,-3.4,32),
      shot('Midtown Manhattan',-91,-2.258,256,1.5,17.4),
      shot('Bridge towers',-49,-2.258,317.8,.22,15.2),
      shot('RFK & Hell Gate',-85,-2.258,330,-2,28),
      shot('Hell Gate Bridge',-85,-2.258,342.7,1.3,16)
    ]:[shot('Hell Gate Bridge',-91.5,-3.1,342.8,1.25,16)]
    return [
      shot('RFK Bridge',33,-6.49,318.7,-1,24),
      shot('Midtown Manhattan',90,-6.49,261.8,2.55,15),
      shot('Bridge towers',65,-6.49,320.8,1.3,14),
      shot('Hell Gate Bridge',85,-6.49,342.4,1.42,16)
    ]
  }
  if((id==='718'||id==='R09')&&c.dir===-1){
    const x=section(st).decks[0].right-.521
    return [
      shot('Silvercup Studios',-89,x,282,2,24),
      shot('Midtown spires',-89,x,272.2,3.38,17),
      shot('Queensboro Bridge',-89,x,292.5,2,19)
    ]
  }
  if(id==='F22'){
    const d=-105.6*c.dir
    if(c.dir===-1)return [shot('Lower Manhattan',d,3,337,1.4,21)]
    return [
      shot('Lower Manhattan',d,2.73,339,-.65,23.6),
      shot('Culver Viaduct',d,2.26,327,-2,30),
      shot('World Trade Center',d,2.73,342.2,2.12,14),
      shot('Downtown Brooklyn',d,2.26,22,1.7,25)
    ]
  }
  return disusedLookouts(c,st)
}
