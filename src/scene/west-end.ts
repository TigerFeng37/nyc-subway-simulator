import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {westHouses,type WestID} from '../nyc-west-end.ts'
import {avenue} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import type {Lookout} from './nyc-lookouts.ts'
import {westAccess,westHall} from './west-end-plan.ts'
import {westGalleries} from './west-end-entrances.ts'
import {localGalleries,localLegs} from './west-end-local.ts'
import {newUtrechtStreet} from './west-end-avenue.ts'
import {westTowers} from './west-end-towers.ts'
import {westStreet} from './west-end-street.ts'

const parts:Crossing['parts']=[
  {name:'Suspended station house and fare control',make:westHall},
  {name:'Side galleries and corner stairs',make:westGalleries},
  {name:'West End street entrances and steelwork',make:westStreet},
  {name:'Signal cabins and ornamental viaduct',make:westTowers}
]
const localParts:Crossing['parts']=[
  parts[0],
  {name:'New Utrecht Avenue galleries',make:localGalleries},
  {name:'Cross streets, supports and corner stairs',make:newUtrechtStreet}
]
function west(id:WestID):Crossing{
  return {tracks:{[id]:{service:'D',grid:avenue(westHouses[id].platform)}},access:westAccess,parts:id<'B20'?localParts:parts}
}
export const bayFifty=west('B23'),twentyFifth=west('B22'),bayParkway=west('B21')

export const westLocals=(['B13','B14','B15','B17','B18','B19','B20'] as const).map(west)

export function westLookouts(c:Course,st:Platform):Lookout[]{
  const {a,z,rails,decks}=section(st)
  const id=st.nyc!.id as WestID,p=westHouses[id],k=-c.dir
  const mid=(rails[0]+rails.at(-1)!)/2,d=decks.find(q=>!q.opposite)!
  const side=Math.sign(k*((d.left+d.right)/2-mid))
  const view=(name:string,d:number,x:number,h:number,v:number,u:number,tilt:number,fov:number)=>
    ({name,offset:(a+z)/2-st.d+k*d,x:mid+k*x,height:h,
      bearing:(p.angle+360+Math.atan2(u-x,v-d)*180/Math.PI)%360,tilt,fov})
  const stairs=view(p.road,p.foot[1]+7.776,13.754,-p.rise,p.foot[1]-.167,p.x,10.52,56.7)
  const mezz=view(p.title+' mezzanine',p.gate-p.out*6.571,-1.629,-p.platform,p.gate,.426,3.166,61.4)
  if(id<'B20'){
    const works=localLegs(p)
    const local=(name:string,leg:typeof works[number])=>{
      const {axis:{c,s},u,v}= {axis:leg.axis,u:leg.u,v:leg.d}
      return view(name,v-7.273*c-1.035*s,u-7.273*s+1.035*c,-p.rise,v+1.129*c,u+1.129*s,11.934,53.23)
    }
    const first=local(p.street,works[p.id==='B17'?1:0])
    const views=[first,mezz]
    if(p.annex)views.push(local(p.annex.street,works.at(-1)!))
    const mark=({B13:8.36,B14:-16.741,B15:31.713,B17:4.343,B18:8.743,B19:-32.29} as Record<string,number>)[id]
    views.push(view(p.title,mark-5.987,side*7.325,0,mark,side*9.432,1.387,54.6))
    return views
  }
  if(id==='B20')return [stairs,mezz,view('20 Av',26.974,side*7.433,0,33.125,side*9.442,1.285,55.74)]
  if(id==='B23')return [stairs,mezz,
    view('Stillwell Yard',91.348,6.414,0,118.768,8.571,-.132,57.13),
    view('Bay 50 St',-36.774,side*7.57,0,-30.845,side*9.287,2.253,54.7)]
  if(id==='B22')return [stairs,mezz,
    view('25 Avenue',-14.13,side*7.251,0,-8.624,side*9.427,1.723,51.3)]
  return [stairs,mezz,view('Tree of Life',14.915,-1.997,-p.platform,p.end,.856,1.96,59.06),
    view('Bay Parkway',-35.814,side*4.318,0,-7.185,side*5.227,2.95,51.6)]
}
