import {type Batch,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,street as transverse,type Line,type Layout} from './hub-plan.ts'
import {box,run,side,blade,skin,corners} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {wayfinding} from './union-stairs.ts'
import {bridgePiers} from './dumbo-tiles.ts'

const rise=5.28,stair=81.876,radius=1.529
const y=2.755,street='York St & Jay St'
const start=90.954,finish=174.24,control=17.348
const slope=(control-rise)/(finish-start)
const mid=avenue(rise),top=avenue(control)
const paint=0x33436a

export function yorkAccess(ctx:BayContext,line:Line){
  bridgePiers(ctx)
  // Two sets of sixteen with one level return, a continuous centre
  // handrail and no exit at the Jay St–MetroTech end.
  wells(ctx,line,rise,y,'Manhattan & Brooklyn','F',undefined,'Exit '+street)
    .stairs(stair,1,2*radius)
}

// A single line of fluorescent troughs divides the cable trays and the
// two banks of conduits. Supplying the grade to the batch keeps all the
// joints, hangers and handrails on the same slope as the passenger.
function conduit(b:Batch,a:number,z:number,grade:number){
  const angle=Math.atan(grade)
  const n=Math.max(1,Math.round((z-a)/3.655)),step=(z-a)/n
  for(const k of [-1,1]){
    const end=radius*k
    for(let i=0;i<8;i++){
      const x=end-k*(.076+i*.122),red=k<0&&i===3
      const v=y-.198-.168*Math.sin(i*.43)
      if(k>0&&i>=4){
        b.sweep('steel',a,z,[[x+.064,v+.071],[x+.064,v-.094],[x-.059,v-.094],
          [x-.059,v+.071]],0xb4b2ac)
      }else b.pipe('column',a,z,x,v,red?.066:i===4?.054:.039,red?0x792c21:0xaeaba2)
    }
    b.pipe('chrome',a,z,end-k*.093,.916,.031,0xa9adac)
    for(let d=a+.155;d<z;d+=1.2192){
      b.box('steel',d,end-k*.042,.861,.093,.033,.043,0x797875)
      b.pole('chrome',d,end-k*.093,.88,.016,.075,0xb5b4ab)
    }
  }
  for(let i=0;i<n;i++){
    const d=a+(i+.5)*step
    b.box('cement',d-step/2,0,y-.068,2*radius,.141,.221,0x898578)
    for(const k of [-1,1])b.box('steel',d-step/2,k*.957,y-.401,1.077,.039,.061,0x555553)
    b.box('steel',d,0,y-.171,.316,.168,1.478,0xaca99f,0,angle)
    for(const k of [-1,1])b.box('lamp',d,k*.065,y-.256,.083,.038,1.414,i%4===1?0xfff0d2:0xf2f9ff,0,angle)
    if(i%4===2){
      b.box('steel',d+.94,0,y-.111,.271,.222,.523,0x686661,0,angle)
      b.box('light',d+.94,0,y-.226,.15,.017,.337,0xb8bfbe,0,angle)
    }
  }
}

function passageShell(b:Batch,a:number,z:number){
  const key=porcelain(b,true)
  b.sweep('cement',a,z,[[-radius,y],[radius,y]],0xa19987,2.4384)
  for(const k of [-1,1]){
    const x=k*radius
    b.sweep(key,a,z,[[x,.143,.821],[x,1.251,1.214],[x,2.14,1.08],[x,y,.63]],
      0xfaf8f5,1.8288,.752,undefined,d=>.948+.168*Math.cos(1.739*(d-a)-Math.PI))
    b.sweep('base',a,z,[[x-k*.021,0],[x-k*.021,.144],[x,.165]],0x645c53)
    for(let d=a+2.061;d<z;d+=6.096){
      b.box('steel',d,x-k*.025,.089,.024,.107,.174,0x434445)
      for(const h of [.064,.095,.127])b.box('steel',d,x-k*.041,h,.018,.011,.141,0xb7b0a6)
    }
  }
}

// The flight rises through the crown of the platform vault. Its two
// rakes and flat intermediate landing each carry the cable trays, tube
// lamps and a low ceiling. Keep the running bond horizontal on the walls.
function stairEnclosure(state:Layout,b:Batch,head:number){
  const {f,y:roof}=state.main.ctx[0]
  const ceiling=roof-f,foot=2*stair-head,grade=rise/(head-foot-1.16)
  const start=foot+(ceiling-y)/grade,edge=radius-.105
  const heights=[ceiling-y,rise/2,rise/2,rise]
  const limits=[start,stair-.58,stair+.58,head]
  const tile=porcelain(b,true)
  run(state,b,avenue(0),()=>{
    b.sweep('cement',foot,start,[[-radius,ceiling],[radius,ceiling]],0xbaae9c)
    for(let i=0;i<3;i++){
      const a=limits[i],z=limits[i+1],low=heights[i],high=heights[i+1]
      for(const k of [-1,1]){
        const x=k*edge
        b.ribbon(tile,0xfaf7eb,17,(t,upper)=>{
          const d=a+t*(z-a),h=low+t*(high-low)
          const v=upper?h+y:Math.max(ceiling,h)
          return [b.coord(d,x,v),v/2.7432,d/2.7432,upper?.843:1.157]
        })
        for(let j=0;j<5;j++){
          const u=x-k*(.065+j*.085),v=y-.376+j*.047
          b.rod('column',b.coord(a,u,low+v),b.coord(z,u,high+v),.036,
            k>0&&j===1?0x792c21:0xb4b1a5)
        }
      }
    }
  })
  b.onRail(d=>{
    const frame=state.frame(mid,d)
    frame.y-=Math.max(0,head-Math.max(stair+.58,d))*grade+Math.max(0,stair-.58-d)*grade
    return frame
  },()=>{
    for(let i=0;i<3;i++){
      const a=limits[i],z=limits[i+1]
      b.sweep('cement',a,z,[[-radius,y],[radius,y]],0xb1a696)
      b.sweep('steel',a,z,[[.713,y],[.713,y-.242],[.934,y-.242],[.934,y]],0xb8b5aa)
      for(let d=z-.178;d>a;d-=1.641){
        b.box('cement',d,0,y-.103,2*edge,.213,.226,0xb6aa96)
        b.box('steel',d-.141,0,y-.15,1.246,.115,.224,0x868175)
        b.box('lamp',d-.141,0,y-.224,1.163,.048,.17,0xfff2da)
      }
    }
    for(const k of [-1,1])b.box('cement',head,k*(edge+.062),y/2,.127,y,.162,0xcfc5b6)
  })
}

export function yorkRamp(state:Layout,b:Batch){
  const line=state.main,ctx=line.ctx[0]
  const head=stair+stairRun(rise)/2
  const q=box(mid,head-stairRun(rise)-.254,start,-radius,radius)
  const {holes}=cuts(state,rise)
  state.rooms.push(q)
  skin(state,b,corners(q),rise,holes)
  side(state,b,q,-2,y,[],0)
  stairEnclosure(state,b,head)
  run(state,b,mid,()=>{
    passageShell(b,q.a,start)
    conduit(b,head+.511,start,0)
    // Riser conduits turn down the wall just before the flight drops
    // into the platform vault. Leave a clear slot for the header.
    for(const k of [-1,1])for(let i=0;i<(k<0?5:2);i++){
      const u=head+.691+i*.148,x=k*(radius-.063)
      b.pole('column',u,x,1.246,.034,2.49,k<0&&i===3?0x772e21:0x8a887b)
      for(const v of [.237,1.398,2.192])b.pole('steel',u,x,v,.045,.061,0x5e5c56)
    }
  })
  const grade=(d:number)=>(d-start)*slope
  const o={a:start,z:finish,l:-radius,r:radius,opening:'up' as const,
    ascent:1,ramp:true,rise:control-rise}
  line.flights.push({ctx,from:rise,to:control,axis:mid,o})
  state.rooms.push(box(mid,start-.571,start+.311,-radius,radius),
    box(top,finish-.314,finish+.641,-radius,radius))
  b.onRail(d=>{
    const f=state.frame(mid,d)
    f.y+=grade(d)
    return f
  },()=>{
    b.sweep(ceramic(b,'paver'),start,finish,[[-radius,0,.646],[-.84,0],[.84,0],[radius,0,.646]],
      0xaca69d,2.4384,.863,undefined,d=>.929+.207*Math.cos(1.739*(d-start)-Math.PI))
    passageShell(b,start,finish)
    conduit(b,start,finish,slope)
  })
  return [{axis:mid,a:start+.246,z:finish-.24,grade,lanes:[-.553,.553],spacing:18.22}]
}

export function yorkTower(state:Layout,b:Batch){
  const q=box(top,finish,finish+9.612,-3.125,5.049)
  lobby(state,b,state.main,q,y,{lights:[-2.246,.053,2.972],band:0,tone:.827,
    open:[{k:-2,d:0,w:2*radius},{k:2,d:1.214,w:7.136,exit:street,lanes:3,highExit:false}]})
  run(state,b,transverse(control),()=>{
    booth({...state.main.ctx[0],b},2.471,-q.z-4.415,1,0,'N530')
  })
  run(state,b,top,()=>{
    blade(b,finish+2.292,0,y,2.667,wayfinding(b,'Exit '+street),
      wayfinding(b,'All trains','F','',true))
    // Vent plant along the side of the paid landing in the tower.
    for(const d of [finish+2.31,finish+6.58]){
      b.box('column',d,q.l+.058,1.373,.12,2.388,2.647,0x343943)
      b.box('rubber',d,q.l+.121,1.371,.013,2.174,2.464,0x1b1d21)
      for(let i=0;i<22;i++)b.box('steel',d,q.l+.136,.352+i*.097,.069,.055,2.481,paint,0,0,-.41)
      for(const v of [-.821,.821])b.box('column',d+v,q.l+.17,1.372,.089,2.23,.048,paint)
    }
    const d=finish+3.74
    b.box('column',d,q.r-.037,1.392,.076,1.672,2.795,0x403f3b)
    b.face('ad1',d,q.r-.081,1.392,2.72,1.59,-HALF)
    for(const k of [-1,1])b.pipe('column',finish,q.z,k<0?q.l+.323:q.r-.232,y-.135,.088,0x6f6760)
  })
}
