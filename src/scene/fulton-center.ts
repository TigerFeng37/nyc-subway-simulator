// Upper concourse at the level of the east-side IRT, lower concourse
// level with the western IND passage and the crossing under Broadway.
import type {Batch} from './geometry.ts'
import {HALF,PI} from './geometry.ts'
import type {Point,Room} from './hub-plan.ts'
import {at,blade,box,corners,room,run,side,skin,strip,wall,type XY} from './hub-room.ts'
import {concourseDetails} from './fulton-displays.ts'
import {fareControl} from './fare-control.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {doorway,light,mainRoom,westernWidth} from './fulton-halls.ts'
import {holes} from './fulton-vertical.ts'
import {atriumRadius,cross,grade,hallHeight,hub,lex,middle,type Plan} from './fulton-plan.ts'

export const well=8.272
export const outsideRadius=14.232
const south=63.048
const west=-128.744,east=-73.971
const lowerL=-156.611,lowerR=-148.124
const brass=0x8e7a52
const northEdge=12.072
const liftPositions:[number,number,string][]=[
  [-124.096,16.613,'EL716'],[-121.056,55.564,'EL717X'],[-117.963,55.564,'EL718X'],[-149.53,50.238,'EL729X']
]

export function radial(r:number,n=88):XY[]{
  return Array.from({length:n},(_,i)=>{
    const a=i*2*PI/n
    return [hub+r*Math.sin(a),middle+r*Math.cos(a)]
  })
}

export function inWell(p:Point){
  const rad=Math.abs(p.h-lex)<.0005?well:Math.abs(p.h-grade)<.0005?atriumRadius:0
  return rad>0&&Math.hypot(p.u-hub,p.v-middle)<rad+.338
}

function railing(state:Plan,b:Batch,q:Room,r:number,depth:number){
  // Individual tangent plates keep the glass rail thin around the two
  // different radii. The rolled nose and light band follow the same path.
  run(state,b,q.axis,()=>{
    const n=88,span=2*PI/n
    for(let i=0;i<n;i++){
      const a=(i+.5)*span
      const d=(rad:number)=>hub+rad*Math.sin(a)
      const x=(rad:number)=>-middle-rad*Math.cos(a)
      const w=(rad:number)=>rad*2*Math.tan(span/2)+.016
      const tangent=HALF-a
      for(const [key,y,h,c,rad,t] of [
        ['steel',-depth/2,depth,0xb5b6ae,r,.141],['column',-.152,.304,0x6c7071,r-.046,.19],
        ['strip',-.284,.041,0xffebcf,r-.173,.021],['steel',.046,.092,0x999990,r,.153],
        ['glass',.611,1.049,0xcddee5,r,.032],['chrome',1.138,.069,0xa7a69f,r,.103]
      ] as const)b.box(key,d(rad),x(rad),y,w(rad),h,t,c,tangent)
      if(i%2===0)b.pole('steel',d(r),x(r),.58,.029,1.163,0xb6af99)
    }
  })
}

function lift(state:Plan,b:Batch,q:Room){
  const h=q.axis.h
  run(state,b,q.axis,()=>{
    const ref=state.lines.get('418')!.ctx[0]
    const bank=accessBay(b,0,0,0,h===grade?4.42:hallHeight,1,ref.labels,0x646466,false,false,false,true)
    for(const [d,x,code] of liftPositions){
      if(d<=q.a||d>=q.z||x<=q.l||x>=q.r)continue
      if(h===grade&&!code.endsWith('X'))continue
      bank.elevator(d,h>0?-1:1,code,x,2.391,2.448,h===0?'Uptown 4/5':'Fulton Center')
      state.blocks.push(box(q.axis,d-1.224,d+1.224,x-1.196,x+1.196))
    }
  })
}

function southLobby(state:Plan,b:Batch){
  const high=box(cross(lex),lowerL,lowerR,39.708,62.081)
  mainRoom(state,b,high)
  const low=box(cross(0),lowerL,lowerR,39.708,62.081)
  mainRoom(state,b,low)
  const passage=box(cross(0),lowerR,west,40.222,60.236)
  room(state,b,passage,hallHeight)
  state.rooms.push(box(cross(0),lowerR-.63,west+.67,40.222,60.236))
  for(const q of [high,low]){
    for(const k of [-1,-2,2])side(state,b,q,k,hallHeight)
    light(state,b,q,[40.57,61.704])
    lift(state,b,q)
    run(state,b,q.axis,()=>{
      const a=wayfinding(b,'Fulton Center','ACJZ23')
      const z=wayfinding(b,'Downtown & Brooklyn','45')
      blade(b,lowerR-.338,43.08,hallHeight,2.684,q===high?z:a,q===high?a:z)
    })
  }
  doorway(state,b,state.lines.get('418')!,false,0,lowerR)
  for(const k of [-1,1])side(state,b,passage,k,hallHeight,[],brass)
  light(state,b,passage,[41.113,48.895,57.412])
  run(state,b,passage.axis,()=>{
    for(const u of [-144.214,-133.128])blade(b,u,49.792,hallHeight,3.227,
      wayfinding(b,'Fulton Center','ACJZ23'),wayfinding(b,'Downtown & Brooklyn','45'))
  })
}

function centerFloor(state:Plan,b:Batch,q:Room,h:number,r:number,top:number){
  state.rooms.push(q)
  const shape=corners(q)
  const cuts=holes(state,q)
  const holesAbove=holes(state,q,true)
  skin(state,b,shape,h,cuts,false,1,h?[radial(r)]:[])
  if(top){
    const drop=h===0?1.007:.599
    skin(state,b,shape,top-drop,holesAbove,true,1,[radial(h===0?well:atriumRadius)])
  }
  if(h)railing(state,b,q,r,h===grade?.611:1.019)
  lift(state,b,q)
}

export function transitCenter(state:Plan,b:Batch){
  southLobby(state,b)
  const low=box(cross(0),west,east,westernWidth,south)
  const up=box(cross(lex),-127.394,east,northEdge,south)
  const main=box(cross(grade),-121.69,east,9.413,south)
  centerFloor(state,b,low,0,0,lex)
  centerFloor(state,b,up,lex,well,grade)
  centerFloor(state,b,main,grade,atriumRadius,0)
  state.rooms.push(box(cross(0),west+.08,east-.08,westernWidth-.643,westernWidth+.641))
  const height=lex-1.01
  side(state,b,low,-2,height,[[40.222,60.236]],brass)
  side(state,b,low,2,height,[],brass)
  // The Dey Street passage is outside fare control. Stay on this
  // side of the gates even when entering from the downtown IRT.
  side(state,b,low,1,height,[[-124.113,-102.648]],brass)
  run(state,b,cross(0),()=>{
    const ref=state.lines.get('418')!.ctx[0]
    fareControl({...ref,b,f:0,y:height},{a:-124.113,z:-102.648,x:south,s:-1,
      upper:true,lanes:13,openRear:true,street:'Dey St • World Trade Center & PATH'})
    const ac=wayfinding(b,'Nassau & William St','ACJZ23')
    const lex=wayfinding(b,'Downtown & Brooklyn','45')
    blade(b,-122.591,49.755,height,3.436,ac,lex)
    for(const x of [11.149,58.415])strip(b,low.a,low.z,x,height-.051,true)
    for(const x of [16.977,22.468,46.122,54.326]){
      strip(b,-110.631,-82.145,x,height-.056)
    }
    // Close the step in the soffit at the northern junction.
    b.box('base',(west+east)/2,westernWidth,(height+hallHeight)/2,east-west,height-hallHeight,.102,0x787877,HALF)
  })
  doorway(state,b,state.lines.get('418')!,true,0,up.a)
  for(const k of [-1,1,2])side(state,b,up,k,grade-lex-.586,[],brass)
  const north=at(up.axis,up.a,up.l),lo=at(up.axis,up.a,13.097)
  wall(state,b,north,lo,lex,grade-lex-.586)
  wall(state,b,at(up.axis,up.a,62.417),at(up.axis,up.a,south),lex,grade-lex-.586)
  run(state,b,up.axis,()=>{
    const key=wayfinding(b,'Fulton Center','ACJZ23')
    const back=wayfinding(b,'Uptown & The Bronx','45')
    for(const x of [23.436,35.125,46.617])blade(b,-125.684,x,grade-lex-.599,3.22,key,back)
    strip(b,-124.162,-77.281,60.849,grade-lex-.659)
    strip(b,-124.162,-77.281,13.641,grade-lex-.659)
  })
  concourseDetails(state,b)
}
