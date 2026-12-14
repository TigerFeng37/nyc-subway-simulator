import type {Course} from '../course.ts'
import {streetHeight} from '../nyc-land.ts'
import {section,trackOffsets} from '../union.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {type Batch,HALF,PI} from './geometry.ts'
import type {Mouth} from './curbs.ts'
import {fireHydrant,streetLight} from './street-fixtures.ts'
import {oneWayPlate,parkingPlate,stopPlate,streetBlade} from './street-signs.ts'
import {trafficMast} from './street-signals.ts'

export type Control='signal'|'stop-left'|'stop-right'|'stop-both'|null
export type Road={d:number;name:string;width:number;lanes:number;flow:number;control:Control}
type Fixture={d:number;side:number;kind:'lamp'|'hydrant'|'meter'|'no-parking'|'no-standing'}
const post=0x66716c
export function signalized(row:Road){
  return row.control==='signal'||row.control===null&&(row.lanes>=2||row.width>10)
}

// The post, stop line and word marking use the same incoming approach.
export function stopApproach(row:Road,publishedSide:number){
  return row.control===null||row.control==='stop-both'||row.control===(publishedSide>0?'stop-right':'stop-left')
}

// The crossing survey only names the transverse street. Use the other
// blade where successive stations also agree on the through street.
function avenueName(c:Course,row:Road){
  const st=c.nearestScenery(row.d),i=c.scenery.indexOf(st)
  const names=(j:number)=>(exitStreets[c.scenery[j]?.nyc?.id??'']??'').split(' & ')
  const here=names(i),nearby=[...names(i-1),...names(i+1)]
  return here.find(name=>name&&nearby.includes(name)&&name!==row.name.replace(/\bAve\b/g,'Av'))
}

// The bearing of the side road is measured separately on each sidewalk.
// Keep the stop face on the right of a driver approaching the avenue.
export function streetCorner(b:Batch,row:Road,arm:Mouth,d:number,x:number){
  const c=b.course,k=arm.side,skew=Math.atan(arm.skew),yaw=k*HALF+skew
  const avenue=avenueName(c,row)
  // Flow is in course coordinates. Mapped stops refer to the published
  // route direction, so a reversal swaps which curb carries the stop.
  const incoming=row.flow!==k
  const signal=signalized(row)
  const stop=stopApproach(row,k*c.dir)
  const tall=signal&&streetHeight(c,d)<-7.97
  const blade=signal&&!tall?4.64:3.66
  if(signal)trafficMast(b,d,x,k,yaw,c.dir>0?row.d:c.length-row.d,tall,incoming)
  else{
    const top=.16+3.658
    b.pole('base',d,x,top/2,.0365,top,0x8e9995)
    b.pole('base',d,x,.24,.087,.23,0x474d46)
    b.pole('base',d,x,top,.045,.038,0x939892)
    if(incoming&&stop)stopPlate(b,d,x,2.53,yaw)
  }
  const radius=signal?.098:.0365
  streetBlade(b,d,x,blade,skew+(k>0?PI:0),row.name,radius)
  if(avenue)streetBlade(b,d,x,blade-.26,-k*HALF,avenue,radius)
  if(row.flow)oneWayPlate(b,d,x,blade-.58,skew+(k>0?0:PI),row.flow*k,signal)
}

// Include a margin so parked cars and tree pits in an adjacent streaming
// batch see the same reserved spaces. Both travel directions use map distance.
export function curbFixtures(b:Batch,a:number,z:number,width:number,axis:(d:number)=>number,
  blocked:(d:number,k:number)=>boolean){
  const c=b.course,items:Fixture[]=[]
  const start=(c.dir>0?a:c.length-z)-8,end=(c.dir>0?z:c.length-a)+8
  for(const k of [-1,1]){
    const offset=k*c.dir>0?3:19
    for(let i=Math.floor((start-offset)/36);i*36+offset<end;i++){
      const mark=i*36+offset
      const place=(at:number,kind:Fixture['kind'])=>{
        if(at<start||at>=end)return
        const d=c.dir>0?at:c.length-at
        if(blocked(d,k))return
        items.push({d,side:k,kind})
        if(d<a||d>=z)return
        const x=axis(d)+k*(width+.71)
        if(kind==='lamp'){
          // The arm can extend under a girder even when its foot is clear.
          const st=c.nearestScenery(d),plan=section(st),rails=trackOffsets(c,d,st)
          const edge=d>=plan.a-.5&&d<=plan.z+.5?k>0?plan.right:plan.left:
            k>0?rails[0]+2.64:rails.at(-1)!-2.64
          const open=(x-edge)*k>3.46
          streetLight(b,d,x,.16,k,open?8.65:Math.min(7.6,-streetHeight(c,d)-1.9))
        }else if(kind==='hydrant')fireHydrant(b,d,x,.16,k)
        else{
          b.pole('base',d,x,1.479,.036,2.66,post)
          b.pole('base',d,x,.226,.072,.162,0x464e49)
          parkingPlate(b,d,x,kind==='meter'?2.58:2.66,-k*HALF+.21,kind)
        }
      }
      place(mark,'lamp')
      const sign=c.dir>0?mark+13:c.length-mark-13
      const near=Math.abs(c.nearestScenery(sign).d-sign)
      place(mark+13,near<52?'no-standing':near<142?'meter':'no-parking')
      if(i%3===0)place(mark+25,'hydrant')
    }
  }
  return items
}
