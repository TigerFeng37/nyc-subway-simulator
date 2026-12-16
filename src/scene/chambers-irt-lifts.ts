// Hydraulic cars open at the opposite end of each landing. Silver
// door panels, glazed shafts and black riveted frames at platform level.
import {type Batch,PI} from './geometry.ts'
import {accessibility,label,plate} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {installLift} from './hub-lift.ts'
import {box,run} from './hub-room.ts'
import {position,roomFrame,type Axis,type Layout} from './hub-plan.ts'
import {car,gallery,pavement,roof,shaftDepth,shaftEnd,shaftWidth,top} from './chambers-irt-plan.ts'

const frame=0x202128,steel=0xaeaca1
const streetPaint=0x13403e
export const streetW=2.142,streetD=2.483
function sign(b:Batch,code:string,high:boolean){
  const outside=code==='EL336',up=code==='EL337'
  return plate(b,'chambers-lift-'+code+'-'+high,898,264,(p,w,h)=>{
    p.fillStyle='#171b20';p.fillRect(0,0,w,h)
    p.fillStyle='#efece8';p.fillRect(0,8,w,4)
    if(!high){
      p.fillStyle='#bc2721';p.fillRect(0,12,306,h-12)
      label(p,'Exit',12,103,155,276)
      accessibility(p,373,88,53)
      label(p,'Elevator to',437,63,86,435)
      label(p,outside?'Chambers St':'mezzanine',437,149,86,438)
    }else{
      accessibility(p,74,84,54)
      label(p,outside?'Chambers St':up?'Uptown &':'Downtown &',158,61,83,715)
      label(p,outside?'Subway Station':up?'The Bronx':'Brooklyn',158,138,82,698)
      bullets(p,'123',203,218,38)
    }
  })
}

function shaft(state:Layout,b:Batch,axis:Axis,code:string,rise:number){
  const outside=code==='EL336',depth=outside?streetD:shaftDepth,w=outside?streetW:shaftWidth
  const height=rise+(outside?3.613:roof+gallery-top)
  const opening=1.077
  installLift(state,b,{axis,code,width:w-.259,depth,door:opening,rise,through:true,glazedSides:true})
  run(state,b,axis,()=>{
    for(const s of [-1,1]){
      const x=s*(w/2-.055)
      for(const [lo,hi] of [[0,rise],[rise,height]]){
        const color=outside&&lo?streetPaint:frame
        const h=(lo+hi)/2
        for(const d of [.067,depth-.067,depth/2]){
          b.box('column',d,x,h,.104,hi-lo,.112,color)
          b.box('steel',d,x+s*.064,h,.022,hi-lo,.131,color)
        }
        b.box('glass',depth/2,x,h,.012,hi-lo-.053,depth-.122,0x97adaf)
        for(const y of [lo+.096,lo+1.1,lo+2.314,hi-.078]){
          b.box('column',depth/2,x,y,.128,.083,depth,color)
          b.box('steel',depth/2,x+s*.073,y-.031,.016,.025,depth,steel)
        }
      }
    }
    for(const high of [false,true]){
      const floor=high?rise:0,end=high?height:rise
      const paint=outside&&high?streetPaint:frame
      const d=high?depth:0,k=high?1:-1,turn=high?PI:0
      const back=high?0:depth
      b.box('glass',back,0,floor+(end-floor)/2,w-.19,end-floor,.021,0xa9b5b3)
      for(const h of [0,1.105,2.212])
        b.box('column',back,0,floor+h+.048,w,.096,.121,paint)
      const lip=(w-opening)/2
      for(const s of [-1,1]){
        const x=s*(w/2-lip/2)
        b.box('glass',d,x,floor+1.129,lip-.041,2.217,.017,0xa9b7b9)
        b.box('column',d,x,floor+.118,lip,.236,.125,paint)
        for(const edge of [s*(opening/2+.043),s*(w/2-.046)]){
          b.box('column',d,edge,floor+1.108,.083,2.216,.107,paint)
          b.box('steel',d+k*.06,edge,floor+1.108,.019,2.216,.017,steel)
        }
      }
      const side=(code==='EL337'?-1:1)*k
      const panel=side*(w/2-.228)
      b.box('column',d,panel,floor+1.156,.383,2.191,.114,paint)
      b.box('steel',d+k*.077,panel,floor+1.361,.207,1.411,.051,steel)
      for(const h of [1.003,1.167,1.934]){
        b.box('rubber',d+k*.103,panel,floor+h,.062,.064,.032,0x313237)
        b.box(h>1.9?'lamp':'steel',d+k*.124,panel,floor+h,.031,.033,.018,h>1.9?0xf9d399:0xe8e1c8)
      }
      const equipment=plate(b,'chambers-asset-'+code,432,56,(p,w,h)=>{
        p.fillStyle='#101318';p.fillRect(0,0,w,h)
        label(p,'EL #'+code.slice(2),w/2,h/2,51,w-13,'#f5edda','center')
      })
      b.box('column',d,0,floor+2.245,w,.106,.163,paint)
      b.face(equipment,d+k*.086,0,floor+2.245,.419,.056,turn)
      const labelY=outside&&high?2.996:2.511
      const span=outside&&high?1.873:1.493
      b.box('glass',d,0,(end+floor+2.3)/2,w-.16,end-floor-2.3,.029,0xaeb9b8)
      b.box('column',d,0,floor+labelY,span+.055,span*.304,.139,paint)
      b.face(sign(b,code,high),d+k*.076,0,floor+labelY,span,span*.294,turn)
    }
    b.box('column',depth/2,0,height-.047,w+.125,.104,depth+.131,outside?streetPaint:frame)
    if(outside){
      b.box('column',depth/2,0,height+.041,w+.234,.066,depth+.234,streetPaint)
      for(const h of [2.336,2.523,3.435])b.box('column',depth/2,0,rise+h,w+.114,.075,depth+.201,streetPaint)
      for(const s of [-1,1]){
        b.box('column',depth/2,s*w/2,rise+2.983,.124,.633,depth-.104,streetPaint)
        b.face(sign(b,code,true),depth/2,s*(w/2+.068),rise+2.983,2.117,.622,s*PI/2)
      }
    }
  })
}

export function chambersLifts(state:Layout,b:Batch){
  for(const {deck} of state.main.ctx){
    const x=position(state.main.axis,deck.d,(deck.left+deck.right)/2).u
    shaft(state,b,roomFrame(x,shaftEnd,0,PI),deck.uptown?'EL337':'EL338',top)
  }
  shaft(state,b,car,'EL336',pavement-gallery)
  for(const h of [gallery,pavement])
    state.blocks.push(box({...car,h},0,streetD,-streetW/2,streetW/2))
}
