// Track 1 faces the east side of the N island. The train order on
// a countdown screen is independent of these fixed boarding numbers.
import {drawBullet} from '../nyc-brand.ts'
import type {BayContext} from './nyc-bay.ts'
import {PI,type Batch} from './geometry.ts'
import {label,plate} from './union-signs.ts'
import {directions} from './outdoor-members.ts'

const routes=['D','F','Q','N']
const ink='#ffffff'
function board(b:Batch,i:number,lower:boolean){
  const n=7-i*2,route=routes[i]
  return plate(b,'stillwell-boarding-'+route+'-'+lower,1152,189,(c,w,h)=>{
    c.fillStyle='#101112';c.fillRect(0,0,w,h)
    c.fillStyle=ink;c.fillRect(0,2,w,4)
    drawBullet(c,route,81,99,64)
    label(c,'Tracks '+n+' & '+(n+1),169,98,95,519,ink,'left',675)
    const name=lower?
      ['Via steps','Culver','Brighton','D elevator'][i]:
      ['West End','Culver','Brighton','Sea Beach'][i]
    label(c,name,w-25,99,63,w-758,ink,'right',625)
  })
}

export function crossingSigns(b:Batch,d:number,below:boolean){
  for(const x of [-14.366,0,14.366]){
    const v=d+(x===0?.431:0),width=3.244,h=below?2.321:2.392
    for(const s of directions){
      const i=x<0?s>0?0:1:x>0?s>0?2:3:s>0?1:2
      b.face(board(b,i,below),v,x+s*.073,h,width,.53,s*PI/2)
    }
    b.box('rubber',v,x,h,.128,.561,width+.033,0x141416)
    for(const s of directions)b.box('column',v+s*1.289,x,h+.36,.041,.249,.054,0x506071)
  }
}

// Track blades on the rail side of the overhead outriggers. Their
// numbers are fixed to the island even when the active route changes.
export function shedTrack(ctx:BayContext,d:number,x:number,side:number){
  const {b,plan,f,north}=ctx
  const midpoint=(plan.rails[0]+plan.rails.at(-1)!)/2
  const u=north*(x-midpoint)
  const i=Math.round((u+22.656)/15.104),n=8-2*i-(side*north>0?1:0)
  const key=plate(b,'stillwell-track-'+n,634,227,(c,w,h)=>{
    c.fillStyle='#0f1115';c.fillRect(0,0,w,h)
    c.fillStyle=ink;c.fillRect(0,3,w,6)
    drawBullet(c,routes[i],103,119,79)
    label(c,'Track '+n,209,119,112,406,ink,'left',650)
  })
  const v=x+side*.944,y=f+3.112
  b.box('column',d,v,y,1.373,.514,.123,0x1d2526)
  for(const s of directions){
    b.face(key,d+s*.072,v,y,1.341,.477,s>0?PI:0)
    b.box('steel',d,v+s*.503,y+.489,.048,.516,.063,0x576570)
  }
}
