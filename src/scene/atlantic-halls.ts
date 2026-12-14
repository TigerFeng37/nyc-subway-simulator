// Tile, granite and steel in the paid galleries. Each wall return
// follows a real doorway. Stair openings are projected from their own
// track frame, so a change of service mirrors the train, not the room.
import type {Batch} from './geometry.ts'
import type {Axis,Flight,Room} from './hub-plan.ts'
import {mapped,roomFrame} from './hub-plan.ts'
import {at,blade,box,corners,endPad,line,run,skin,strip,type XY} from './hub-room.ts'
import {incline} from './hub-paid.ts'
import {corridor} from './hub-corridor.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {guard} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {overhead,type Plan,type Stop} from './atlantic-plan.ts'

type Door=[side:number,a:number,z:number]
export type Hall=Room&{doors?:Door[];id:Stop;roof?:number}
const grey=0x615f5b,steel=0xc2c2bb

// A long, dark granite dado that rolls above and below the handrail.
// Make the top and its metal cap a single sampled curve. Local joints
// continue down the white ceramic above it.
export function wave(state:Plan,b:Batch,A:XY,B:XY,h:number,y:number){
  line(state,b,A,B,h,(length,axis)=>{
    b.sweep(porcelain(b),0,length,[[0,0,.68],[0,1.49,1.25],[0,y,.84]],0xfff9e9,1.8288)
    const phase=(A[0]+A[1])*.23
    const top=(d:number)=>1.372+.537*Math.sin(phase+d*.289)+.074*Math.sin(phase+d*.757)
    for(const k of [-1,1]){
      b.onRail(d=>{
        const p=state.frame(axis,d)
        p.y+=top(d)
        return p
      },()=>{
        const level=(d:number)=>.855+.135*Math.cos((d+.502)*1.715)
        const x=k*.028
        // The lower edge of the panel rises with its cap. The plinth
        // below covers this joint and maintains a horizontal floor.
        b.sweep(ceramic(b,'granite'),0,length,[[x,-1.972,.82],[x,-.228,1],[x,0,.92]],
          0x969989,2.981,.297,undefined,level)
        b.sweep('steel',0,length,[[x,-.06],[x+k*.016,-.04],[x+k*.016,.013],[0,.013]],
          0x5f6560,1,.297)
      })
    }
    b.box('base',length/2,0,.092,.089,.184,length,0x302f2c)
    if(length<4)return
    for(let d=.843;d<length-.28;d+=1.524){
      const height=top(d)
      b.box('paint',d,0,height*.5,.058,height,.011,grey)
    }
  })
}

function walls(state:Plan,b:Batch,q:Hall,y:number){
  const {axis,a,z,l,r,doors=[]}=q
  for(const side of [-2,-1,1,2]){
    const across=Math.abs(side)>1
    const x=side<0?l:r,d=side<0?a:z
    const p=(u:number)=>across?at(axis,d,u):at(axis,u,x)
    const end=across?r:z
    let start=across?l:a
    const gaps=doors.filter(([k])=>k===side).sort((a,z)=>a[1]-z[1])
    for(const [,lo,hi] of [...gaps,[side,end,end]]){
      if(lo>start+.006){
        wave(state,b,p(start),p(lo),axis.h,y)
        state.blocks.push(across?box(axis,d,d,start,lo):box(axis,start,lo,x,x))
      }
      if(hi>lo+.003){
        const room=across?box(axis,d-.72,d+.72,lo,hi):box(axis,lo,hi,x-.72,x+.72)
        state.rooms.push(room)
      }
      start=hi
    }
  }
}

export function hall(state:Plan,b:Batch,q:Hall,lights:number[],extra:Room[]=[],above:Room[]=[]){
  const {axis,a,z,l,r,id}=q,y=q.roof??overhead(axis.h)
  const below=extra.slice(),top=above.slice()
  state.rooms.push(q)
  const station=state.lines.get(id)!
  for(const {axis:independent,o,lift,to,from} of station.flights){
    if(to!==axis.h||independent)continue
    const cut=mapped(station.axis,o,axis)
    if(cut.z<=a||cut.a>=z||cut.r<=l||cut.l>=r)continue
    const hole={...cut,axis}
    if(!lift)(to>from?below:top).push(hole)
    const dir=o.ascent!*Math.sign(to-from)*(station.axis.s*axis.s+station.axis.c*axis.c)
    state.blocks.push(lift?hole:{...endPad(hole,dir),axis})
  }
  const outline=corners(q)
  skin(state,b,outline,axis.h,below)
  skin(state,b,outline,axis.h+y,top,true)
  walls(state,b,q,y)
  run(state,b,axis,()=>{
    const holes=top.map(q=>mapped(q.axis,q,axis))
    for(const x of lights){
      let first=a+.134
      for(const h of holes.filter(q=>q.l<x+.296&&q.r>x-.296).sort((a,b)=>a.a-b.a)){
        strip(b,first,h.a-.179,x,y-.109)
        first=Math.max(first,h.z+.179)
      }
      strip(b,first,z-.134,x,y-.109)
    }
    for(const k of [-1,1])for(const i of [0,1,2]){
      const x=(k>0?r:l)-k*(.123+i*.094)
      b.pipe('steel',a,z,x,y-.076,.038,0x848988)
    }
  })
}

export function pier(state:Plan,b:Batch,axis:Axis,d:number,x:number,width=.481){
  const y=overhead(axis.h)
  const w=width/2
  state.blocks.push(box(axis,d-w,d+w,x-w,x+w))
  b.box('tile',d,x,y/2,width,y,width,0xe0ddd1)
  b.box('base',d,x,.124,width+.048,.248,width+.048,0x393b38)
  for(const h of [.258,y-.138])b.box('steel',d,x,h,width+.073,.03,width+.073,steel)
  b.box('column',d,x,y-.087,width+.133,.172,width+.133,0xb7b1a2)
}

export function fare(state:Plan,b:Batch,id:Stop,axis:Axis,d:number,x:number,sign:number,
  width:number,name:string,lanes:number,lift?:string,levelExit=false){
  run(state,b,axis,()=>{
    const ctx=state.lines.get(id)!.ctx[0]
    const pilot=id==='R31'
    fareControl({...ctx,b,f:0,y:overhead(axis.h)},{a:d-width/2,z:d+width/2,x,s:sign,street:name,
      upper:true,lanes,lift,levelExit,highExit:!pilot,modern:pilot})
    if(pilot){
      const at=x-sign*1.52
      b.box('steel',d,at,2.765,.256,.173,width,0x85868c)
      b.box('lamp',d,at,2.666,.204,.023,width-.184,0x9dbaff)
      for(let i=0;i<=lanes;i++){
        const u=d+1.023*(i-lanes*.5)
        b.box('steel',u,at,2.296,.137,.821,.147,0xb0b0a9)
        b.box('light',u,at+sign*.08,2.273,.021,.152,.104,i===0?0x9fd9ff:0x61ddae)
      }
    }
  })
  state.blocks.push(box(axis,d-width/2,d+width/2,x-sign*.898,x-sign*1.65))
}

export function ladder(state:Plan,b:Batch,id:Stop,axis:Axis,d:number,x:number,
  ascent:number,width:number,to:number){
  const station=state.lines.get(id)!,ctx=station.ctx[0]
  let link!:Flight
  run(state,b,axis,()=>{
    const rise=to-axis.h,y=overhead(axis.h)
    const bank=accessBay(b,0,x,0,y,1,ctx.labels,0x486450,false,false,false,true)
    bank.stair(d,ascent,width,'',rise)
    const o=bank.openings[0]
    link={ctx,o,axis,from:axis.h,to,divided:width>=2.85}
    station.flights.push(link)
    guard({...ctx,b,f:rise},o)
    reveal({...ctx,b},o,y,rise)
  })
  const {o}=link
  const low={axis,...o},high={axis:{...axis,h:to},...o}
  state.blocks.push({...endPad(o,-ascent),axis},{...endPad(o,ascent),axis:high.axis})
  return {low,high}
}

// The ramps link two free floor edges without covering a lower level.
// The same signed rise drives the visible incline and the walking slope.
export function ramp(state:Plan,b:Batch,axis:Axis,a:number,z:number,x:number,width:number,
  to:number,ceiling:number,fullWalls=false){
  incline(state,b,state.lines.get('235')!,axis,a,z,x,width,to,ceiling,fullWalls)
}

export function connector(state:Plan,b:Batch,points:[XY,XY,XY,XY],h:number,
  forward:[string,string],back:[string,string]){
  const y=overhead(h)
  corridor(state,b,points,h,y)
  for(const [a,z] of [[0,3],[1,2]])wave(state,b,points[a],points[z],h,y)
  const mid=(i:number,j:number)=>points[i].map((x,k)=>(x+points[j][k])/2)
  const [u,v]=mid(0,1),[w,t]=mid(2,3)
  const axis=roomFrame(u,v,h,Math.atan2(w-u,t-v)),z=Math.hypot(w-u,t-v)
  run(state,b,axis,()=>{
    for(const k of [-1,1])strip(b,2.74,z-2.746,k*1.932,y-.031)
    const f=wayfinding(b,...forward),r=wayfinding(b,...back)
    for(const d of z>27?[6.75,z-6.75]:[z*.5])blade(b,d,0,y,3.334,f,r)
  })
  return {axis,z}
}

