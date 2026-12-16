import type {BayContext} from './nyc-bay.ts'
import type {Layout,Line} from './hub-plan.ts'
import {HALF,type Batch} from './geometry.ts'
import {label,plate,accessibility} from './union-signs.ts'
import {wells} from './paid-wells.ts'
import {liftWell,glassLift} from './flushing-lift.ts'
import {run} from './hub-room.ts'
import {canopy} from './corona-canopy.ts'
import {green,steel} from './corona-plan.ts'
import {islands,stairs,hall,roof,rail} from './woodside-plan.ts'

const black=0x282e2a

// The replacement paired LED heads face opposite sides of each island.
// The angled end of each luminaire follows the tilted lens.
function lamp(ctx:BayContext,d:number,x:number,j:number){
  const {f,b}=ctx
  b.box('column',d,x,f+1.859,.123,3.718,.121,black)
  b.box('paint',d,x,f+.144,.287,.288,.303,black)
  b.pole('column',d,x,f+3.45,.121,.424,black)
  for(const s of [-1,1]){
    b.rod('column',b.coord(d,x,f+3.532),b.coord(d,x+s*.229,f+3.714),.059,black,.114)
    b.box('paint',d,x+s*.461,f+3.726,.552,.094,.174,black)
    b.box('column',d,x+s*.716,f+3.709,.623,.117,.328,black)
    b.box('lamp',d,x+s*.716,f+3.649,.546,.044,.262,0xfff9eb)
    b.rod('paint',b.coord(d,x+s*.487,f+3.779),b.coord(d,x+s*.82,f+3.83),.058,black,.197)
    b.rod('paint',b.coord(d,x+s*.82,f+3.83),b.coord(d,x+s*1.018,f+3.737),.051,black,.186)
  }
  if(j%2===0){
    b.box('paint',d,x,f+2.948,.227,.618,.194,black)
    for(const s of [-1,1]){
      b.box('column',d,x+s*.147,f+2.729,.204,.068,.144,black)
      b.pole('steel',d,x+s*.217,f+2.61,.094,.181,steel)
      b.pole('glass',d,x+s*.217,f+2.49,.073,.104,black)
    }
  }
  ctx.blocks.push({a:d-.14,z:d+.14,l:x-.138,r:x+.138})
}

export function woodsideAccess(ctx:BayContext,line:Line){
  const {deck,north,f,b}=ctx
  const t=islands[deck.slot!],x=(deck.left+deck.right)/2
  const offset=t.x-north*(x-line.axis.x)
  const bank=wells(ctx,line,hall.h,roof,t.to,'7',undefined,'Exit 61 Street • LIRR')
  for(const stair of stairs)bank.stairs(stair.d,stair.k,2.168,offset)
  liftWell(ctx,line,t.shaft,hall.h,t.code)
  canopy(ctx,{id:'712',mid:0,color:green,cap:0x767f78,span:12.371},t.d)
  const name=plate(b,'woodside-stand',1472,216,(p,w,h)=>{
    p.fillStyle='#111514';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,3,w,5)
    label(p,'61 St–Woodside',23,121,153,w-204,'white')
    accessibility(p,w-87,119,67)
  })
  for(const k of [-1,1]){
    const d=deck.d+north*k*68.678
    b.box('base',d,x,f+1.234,.089,2.438,3.014,0xd9d4c6)
    for(const j of [-1.499,-.498,.498,1.499])
      b.box('column',d+j,x,f+1.271,.131,2.542,.09,green)
    for(const y of [.082,1.941,2.488])b.box('column',d,x,f+y,.125,.097,3.044,green)
    for(const side of [-1,1])b.face(name,d,x+side*.059,f+2.22,2.893,.447,side*HALF)
    ctx.blocks.push({a:d-1.571,z:d+1.571,l:x-.083,r:x+.083})
    for(const [i,u] of [59.563,65.364,72.026,77.673,82.367].entries())
      lamp(ctx,deck.d+north*k*u,x,i)
  }
}

export function platformLifts(state:Layout,b:Batch){
  for(const t of islands){
    glassLift(state,b,t.shaft,t.code,[
      [hall.h,'Mezzanine',t.to,'7'],[0,t.to,'Exit to LIRR','',true]],4.674,1)
    run(state,b,rail,()=>{
      for(const k of [-1,1]){
        const e=t.x+k*1.177
        for(const v of [3.911,4.377,4.683])b.box('column',t.d,e,v,.086,.105,2.538,green)
        b.sweep('paint',t.d-1.357,t.d+1.357,[[t.x,5.12],[e,4.702]],0x98564a)
        b.box('column',t.d,e,4.718,.129,.137,2.784,0x72392d)
      }
    })
  }
}
