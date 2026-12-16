// Zeckendorf Towers, northeast corner of Fourth Avenue and 14 Street.
// Offset of the south fare gallery, measured along the downtown IRT.
// The storefronts and public machines sit on a straight tangent. Carry
// the IRT curve up to the jambs without bending the elevator or belts.
import type {Frame} from '../course.ts'
import {type Batch,HALF} from './geometry.ts'
import {box,blade} from './hub-room.ts'
import {roomFrame,position,local,type Axis,type Point} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {type Plan,type SquareLine,high,roof,lexington} from './square-plan.ts'
import {fareControl} from './fare-control.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {ceramic} from './irt-surfaces.ts'
import {booth} from './atlas-stack-gates.ts'
import {ticketMachine} from './verdi-gates.ts'
import {label,plate} from './union-signs.ts'
import {accessibility} from './nyc-sign-graphics.ts'
import {squareStorefront} from './square-storefront.ts'

const half=5.17,front=6.12,depth=2.48,lift=-3.779,top=15.22,ceiling=3.368
const steel=0xc3c3bd,iron=0x334045
export const streetRise=3.92

const bases=new WeakMap<Axis,Frame>()
const entrances=new WeakMap<Plan,{axis:Axis;turn:number}>()
const move=(p:Frame,d:number,x=0,y=0)=>({...p,x:p.x+p.dx*d-p.dz*x,y:p.y+y,z:p.z+p.dz*d+p.dx*x})
const rotate=(p:Frame,yaw:number)=>({...p,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)})
export function towerFrame(q:Axis,d:number){
  const f=bases.get(q)
  if(f)return move(f,d)
}
export function towerView(state:Plan,p:Point,straight:Frame){
  const corner=entrances.get(state)
  if(!corner||p.h<high-.01)return
  const {axis,turn}=corner,{d,x,height}=local(axis,p)
  if(d<-.01||Math.abs(x)>5.85)return
  return rotate(move(bases.get(axis)!,d,x,height),straight.yaw+turn)
}

function control(state:Plan,b:Batch,lex:SquareLine,axis:Axis,p:Frame){
  const y=roof(high),ctx={...lex.ctx[0],b,f:0,y}
  const cross=rotate(p,p.yaw-HALF)
  b.onRail(d=>move(cross,d),()=>{
    fareControl(ctx,{a:-half,z:half,x:0,s:1,street:'14 St & 4 Av',lanes:5,upper:true,openRear:true,
      wideGate:(_,a,z,x,s,panel)=>{
        // Open accessible gate beside the tripod bank. Route the
        // pedestrian opening from exactly the same two jambs.
        state.blocks.push(box(axis,.856,2.191,-half,a),box(axis,.856,2.191,z,half))
        b.box('steel',a,x-.505,1.023,1.064,2.045,.059,steel)
        b.box('paint',a,x-.505,.982,.963,.088,.078,0xedac33)
        for(const d of [a,z]){
          b.box('steel',d,x,.641,.284,1.282,.12,steel)
          b.box('rubber',d,x,1.229,.316,.236,.135,iron)
          for(const k of [s,-s])b.face(panel,d,x+.164*k,1.228,.127,.189,k*HALF)
        }
        const sign=plate(b,'602-auto',412,122,(c,w,h)=>{
          c.fillStyle='#20428c';c.fillRect(0,0,w,h)
          accessibility(c,61,61,49)
          label(c,'AutoGate',124,60,58,261,'#fff','left')
        })
        b.box('rubber',(a+z)/2,x,2.161,.143,.353,z-a,iron)
        for(const k of [-1,1])b.face(sign,(a+z)/2,x+.075*k,2.162,z-a-.025,.324,k*HALF)
      }})
    booth(ctx,4.091,-2.445,1,0,'Station Agent')
    state.blocks.push(box(axis,1.52,3.286,3.12,5.17))
    for(const d of [3.384,4.263,5.141])ticketMachine(b,d,-4.495,1)
    state.blocks.push(box(axis,3.956,4.767,3.004,half))
  })
  b.onRail(d=>move(p,d),()=>{
    // The 11.42 m arc spans 10.34 m at this side of the track.
    b.box('cement',-.029,0,-.089,10.412,.167,.369,0xb6b4a7)
    for(const k of [-1,1]){
      b.box('column',0,k*half,y/2,.291,y,.386,iron)
      for(const [h,t,c] of [[.123,.24,iron],[2.11,.14,0x6c8b99],[2.209,.044,0x263e53]])
        b.box('paint',front/2,k*(half-.089),h,.086,t,front,c)
    }
    blade(b,5.514,-.583,y,3.134,wayfinding(b,'Exit 14 St & 4 Av'),wayfinding(b,'Subway','456LNQRW'))
  })
}

export function towers(state:Plan,b:Batch,lex:SquareLine){
  const ctx=lex.ctx[0],c=lex.batch.course,dir=c.dir
  const east=dir>0?ctx.plan.left:ctx.plan.right
  const corner=position(lex.axis,lex.axis.d+dir*25.3,east,high)
  const angle=Math.atan2(lexington().s,lexington().c)+HALF
  const axis=roomFrame(corner.u,corner.v,high,angle),level={...axis,h:high+streetRise}
  const start=c.place(lex.axis.d+dir*25.3,east,ctx.f+high)
  const p=rotate(start,start.yaw+dir*HALF),turn=start.yaw-c.frame(lex.axis.d).yaw
  bases.set(axis,p)
  entrances.set(state,{axis,turn})
  control(state,b,lex,axis,p)
  const op=position(axis,front,lift),car=roomFrame(op.u,op.v,high,angle)
  bases.set(car,move(p,front,lift))
  installLift(state,b,{code:'EL217',axis:car,rise:streetRise,width:2.108,depth,through:true,door:1.213,glazed:true})
  state.rooms.push(box(axis,-.54,front+.249,-half,half),box(axis,front-.547,top-7.976+.229,1.39,4.43),
    box(level,front+depth-.314,top+1.25,-half,-2.433),box(level,top-.217,19.347,-half,half))
  b.onRail(d=>move(p,d),()=>{
    const bank=(f:number,y:number)=>accessBay(b,0,0,f,y,1,ctx.labels,iron,false,false,true,true)
    const low=bank(0,roof(high)),up=bank(streetRise,streetRise+ceiling)
    const mark=front+depth/2
    low.elevator(mark,1,'EL217',lift,2.39,depth,'Exit 14 St & 4 Av',true)
    up.elevator(mark,-1,'EL217',lift,2.39,depth,'To subway',true)
    for(const k of [-1,1]){
      b.box('steel',mark,lift+k*1.143,(streetRise+roof(high))/2,.11,streetRise-roof(high),depth,steel)
      b.box('steel',mark+depth*.477*k,lift,(streetRise+roof(high))/2,2.391,streetRise-roof(high),.117,steel)
    }
    const add=()=>lex.flights.push({ctx,o:low.openings.at(-1)!,axis,from:high,to:high+streetRise})
    low.escalator((front+top)/2,1,'ES257X',streetRise,-1.407,1.68,undefined,false,'Exit',top-front)
    add()
    low.escalator((front+top)/2,1,'ES258X',streetRise,.411,1.68,undefined,true,'No Entry',top-front)
    add()
    low.stair(top-7.976/2,1,2.648,'',streetRise,2.986,false,undefined,'openBelow')
    add()
    b.sweep(ceramic(b,'granite'),front-.002,top,[[1.25,0],[half,0]],0xb7b4a5)
    squareStorefront(b,streetRise,ceiling,half,front,top)
  })
}
