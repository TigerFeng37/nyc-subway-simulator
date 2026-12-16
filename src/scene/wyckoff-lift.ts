import type {Batch} from './geometry.ts'
import {type Layout,position} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {stationLifts} from './paid-wells.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {bank,low,street,high,rise,shaftD,shaftX,shaftLength,shaftWidth,metal,ivory,navy} from './wyckoff-plan.ts'

const axis={...bank,...position(bank,shaftD,shaftX)}
const w=shaftWidth/2,depth=shaftLength,door=1.275
export const shaft=box(axis,0,depth,-w,w)

// A single through car connects the mezzanines and street. The upper
// doors open towards the bridge, the others towards Wyckoff Avenue.
export function elevators(state:Layout,b:Batch){
  stationLifts(state,b)
  const labels=['L mezzanine','Street','M mezzanine']
  installLift(state,b,{axis,rise,through:true,intermediate:[{height:street-low}],code:'EL396',
    width:shaftWidth-.286,depth,door,startLevel:1,labels})
  const levels=[low,street,high,high+3.086]
  run(state,b,axis,()=>{
    const total=levels[3]-low
    for(const k of [-1,1]){
      const x=k*(w-.065)
      for(const d of [.089,depth/2,depth-.089])
        b.box('column',d,x,total/2,.145,total,.179,metal)
      b.box('glass',depth/2,x,total/2,.044,total,depth,0x7c939b)
      b.box('steel',depth/2,x-k*.077,total/2,.061,total,.117,0x536467)
    }
    b.box('steel',depth/2,0,total,w*2+.087,.164,depth+.231,metal)
    for(let i=0;i<3;i++){
      const h=levels[i],y=h-low,r=levels[i+1]-h
      const k=i===2?1:-1,d=k>0?depth:0,jamb=w-door/2
      state.blocks.push({...shaft,axis:{...axis,h}})
      b.box('glass',depth-d+k*.023,0,y+r/2,w*2-.179,r,.051,0x73989a)
      b.box('base',depth-d+k*.027,0,y+.297,w*2,.58,.122,metal)
      b.box('base',d,0,y+(r+2.19)/2,w*2,r-2.19,.174,metal)
      for(const s of [-1,1]){
        const x=s*(w-jamb/2)
        b.box('steel',d, x,y+1.096,jamb,2.192,.143,metal)
        b.box('chrome',d+k*.087,s*(door/2+.034),y+1.091,.058,2.182,.073,ivory)
        b.box('base',d+k*.075,x,y+1.177,.142,.36,.042,navy)
        b.box('steel',d+k*.118,x,y+1.181,.081,.076,.056,ivory)
        b.box('lamp',d+k*.155,x,y+1.181,.041,.038,.015,0xd9eaba)
        for(const offset of [.114,2.397,r-.118])
          b.box('column',depth/2,s*(w-.041),y+offset,.135,.155,depth,metal)
      }
      const key=plate(b,'wyckoff-lift-'+i,1280,176,(p,width,height)=>{
        p.fillStyle='#15191b';p.fillRect(0,0,width,height)
        p.fillStyle='white';p.fillRect(0,8,width,3)
        label(p,['Elevator to street &','Elevator to','Elevator to street &'][i],31,98,84,i===1?571:783)
        bullets(p,['M','LM','L'][i],831,91,66)
        label(p,'EL396',width-21,92,68,262,'white','right')
      })
      b.box('rubber',d+k*.124,0,y+2.419,2.414,.345,.084,navy)
      b.face(key,d+k*.172,0,y+2.419,2.393,.329,k<0?0:Math.PI)
      b.box('lamp',d+k*.122,0,y+2.228,1.305,.038,.157,0xfff2db)
    }
  })
}
