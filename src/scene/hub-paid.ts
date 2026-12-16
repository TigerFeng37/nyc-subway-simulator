// Shared details at transfer landings. The floor cut and the collision
// edge both derive from the actual stair rectangle. A door can open on
// a flight, a branch of passageway or a row of turnstiles.
import type {Batch} from './geometry.ts'
import type {Axis,Flight,Layout,Line,Room} from './hub-plan.ts'
import {roomFrame,mapped} from './hub-plan.ts'
import {at,blade,box,endPad,room,run,side,strip,wall,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {guard,stairRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay} from './union-stairs.ts'
import {ceramic} from './irt-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {fareControl} from './fare-control.ts'

export type Door=[side:number,a:number,z:number]
export const aperture=(line:Line,q:Flight):Room=>({...q.o,axis:q.axis??line.axis})
export function landingCut(state:Layout,line:Line,q:Flight){
  const s=q.o.ascent!*Math.sign(q.to-q.from)
  const hole=aperture(line,q)
  const axis={...hole.axis,h:q.to}
  state.blocks.push({...q.lift?hole:endPad(hole,s),axis})
  return {...hole,axis}
}

export function paidHall(state:Layout,b:Batch,hall:Room,y:number,holes:Room[],above:Room[],
  doors:Door[],lanes:number[],band=0x496857){
  const {a,z,l,r,axis}=hall
  room(state,b,hall,y,holes,above)
  for(const k of [-1,1,-2,2]){
    const paths:[number,number][]=[]
    for(const [s,start,end] of doors){
      if(s!==k)continue
      const u=Math.min(start,end),v=Math.max(start,end)
      paths.push([u,v])
      const x=s>0?r:l,d=s>0?z:a
      state.rooms.push(Math.abs(s)===1?box(axis,u,v,x-.672,x+.672):box(axis,d-.672,d+.672,u,v))
    }
    side(state,b,hall,k,y,paths,band)
  }
  run(state,b,axis,()=>{
    const openings=above.map(q=>mapped(q.axis,q,axis))
    for(const x of lanes){
      let start=a+.023
      for(const aperture of openings.filter(q=>q.l<x+.31&&q.r>x-.31).sort((u,v)=>u.a-v.a)){
        strip(b,start,aperture.a-.156,x,y-.104,true)
        start=Math.max(start,aperture.z+.156)
      }
      strip(b,start,z-.023,x,y-.104,true)
    }
    for(const k of [-1,1])for(const i of [0,1]){
      const x=(k<0?l:r)-k*(.167+i*.104)
      b.pipe('steel',a,z,x,y-.083,.037,0x868883)
    }
  })
}

export function gate(state:Layout,b:Batch,line:Line,axis:Axis,d:number,x:number,
  sign:number,width:number,title:string,lanes:number,y:number,lift?:string,
  {highExit=true,levelExit=false}:{highExit?:boolean|'paired';levelExit?:boolean}={}){
  run(state,b,axis,()=>{
    fareControl({...line.ctx[0],b,f:0,y},{a:d-width/2,z:d+width/2,x,s:sign,street:title,
      upper:true,lanes,lift,highExit,levelExit})
  })
  state.blocks.push(box(axis,d-width/2,d+width/2,x-sign*.87,x-sign*1.86))
}

// Standalone flight running in a different frame from the platform
// below. A second landing may turn across the train at right angles.
export function spanFlight(state:Layout,b:Batch,line:Line,axis:Axis,a:number,x:number,
  width:number,to:number,clearance:number,paint=0x3b665e){
  const ctx=line.ctx[0],rise=to-axis.h,length=stairRun(rise),z=a+length
  let flight!:Flight
  run(state,b,axis,()=>{
    const bank=accessBay(b,0,x,0,clearance,1,ctx.labels,paint,false,false,false,true)
    bank.stair((a+z)/2,1,width,'',rise)
    const o=bank.openings[0]
    flight={ctx,o,axis,from:axis.h,to,divided:width>=2.85}
    line.flights.push(flight)
    guard({...ctx,b,f:rise},o)
    reveal({...ctx,b},o,clearance,rise)
  })
  const low=aperture(line,flight)
  state.blocks.push({...endPad(low,-1),axis})
  const high=landingCut(state,line,flight)
  return {low,high,flight}
}

export function linkHall(state:Layout,b:Batch,points:[XY,XY,XY,XY],h:number,y:number,
  front?:string,back?:string,band=0x426958,narrow=false){
  corridor(state,b,points,h,y)
  for(const [u,v] of [[0,3],[1,2]])wall(state,b,points[u],points[v],h,y,band)
  const mid=(i:number,j:number)=>points[i].map((x,k)=>(x+points[j][k])/2)
  const [u,v]=mid(0,1),[w,t]=mid(2,3)
  const axis=roomFrame(u,v,h,Math.atan2(w-u,t-v)),z=Math.hypot(w-u,t-v)
  run(state,b,axis,()=>{
    const inset=Math.min(z*.28,1.196)
    for(const x of narrow?[0]:[-.971,.971])strip(b,inset,z-inset,x,y-.024)
    if(front&&back&&z>3.6){
      const span=(i:number,j:number)=>Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])
      const width=Math.min(3.225,Math.min(span(0,1),span(2,3))-.279)
      for(const d of z>23?[4.8,z-4.8]:[z/2])blade(b,d,0,y,width,front,back)
    }
  })
  return {axis,z}
}

export function shaft(state:Layout,b:Batch,q:Room,axis:Axis,head:number){
  const {a,z,l,r}=q
  for(const x of [l,r])wall(state,b,at(q.axis,a,x),at(q.axis,z,x),axis.h,head-axis.h)
}

// The ramps link two free floor edges without covering a lower level.
// The same signed rise drives the visible incline and the walking slope.
export function incline(state:Layout,b:Batch,station:Line,axis:Axis,a:number,z:number,x:number,width:number,
  to:number,ceiling:number,fullWalls=false){
  const ctx=station.ctx[0],steel=0xc2c2bb
  const l=x-width/2,r=x+width/2,from=axis.h,rise=to-from
  const sign=Math.sign(rise)
  const target={...axis,h:to}
  station.flights.push({ctx,o:{a,z,l,r,opening:'up',ascent:sign,rise:Math.abs(rise),ramp:true},from,to,axis})
  state.rooms.push(box(axis,a-.638,a+.271,l,r),box(target,z-.271,z+.638,l,r))
  for(const side of [l,r]){
    state.blocks.push(box(axis,a-.104,a+.117,side,side),box(target,z-.117,z+.104,side,side))
  }
  b.onRail(d=>{
    const p=state.frame(axis,d);p.y+=rise*(d-a)/(z-a)
    return p
  },()=>{
    b.sweep(ceramic(b,'granite'),a,z,[[l,0],[r,0]],0xd2cab8,1.8288)
    if(fullWalls)b.sweep('cement',a,z,[[l,ceiling],[r,ceiling]],0xbbbbb3,2.4384)
    for(const k of [-1,1]){
      const e=k>0?r:l
      if(fullWalls)b.sweep(porcelain(b),a,z,[[e,0,.63],[e,1.5,1.135],[e,ceiling,.81]],0xfbf5e7,1.8288)
      b.sweep('base',a,z,[[e-k*.019,0],[e-k*.019,.133],[e,.163]],0x554d43)
      const n=Math.ceil((z-a)/1.213)
      for(const h of [.588,.926])b.rod('chrome',b.coord(a,e-k*.121,h),b.coord(z,e-k*.121,h),.029,steel)
      for(let i=0;i<=n;i++){
        const d=a+i*(z-a)/n
        b.pole('steel',d,e-k*.121,.466,.027,.927,steel)
        b.pole('steel',d,e-k*.121,.06,.055,.102,0x8a8c89)
      }
    }
    if(fullWalls){
      const n=Math.ceil((z-a)/3.048)
      for(let i=0;i<n;i++){
        const d=a+(z-a)*(i+.5)/n
        b.box('column',d,x,ceiling-.091,.361,.18,2.318,0x4a4b4b,0,Math.atan2(rise,z-a))
        for(const k of [-1,1])b.box('lamp',d,x+k*.069,ceiling-.207,.101,.054,2.218,0xfff2dd,0,Math.atan2(rise,z-a))
      }
    }
  })
}

