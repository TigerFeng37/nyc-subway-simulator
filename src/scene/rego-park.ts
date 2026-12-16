// 1936 Queens Boulevard extension, west of Continental Avenue. All
// dimensions are station metres, with Forest Hills in positive d.
import {regoHalf as half,regoRise as rise,regoStreet,regoRoof as roof,regoHeads} from '../nyc-rego-site.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {avenue,position,type Layout,type Line,type Room} from './hub-plan.ts'
import {curvedAvenue} from './hub-curve.ts'
import {at,run,box,side,skin,strip,wall} from './hub-room.ts'
import {daylightRamp} from './hub-light.ts'
import {cuts,wells} from './paid-wells.ts'
import {girders,type Mouth} from './paid-halls.ts'
import {closedStair} from './queens-screen.ts'
import {regoControl} from './rego-control.ts'
import {entrances,aprons} from './rego-entrances.ts'
import {woodhavenPiers} from './woodhaven-glass.ts'
import {porcelain} from './bmt-ceramic.ts'

type Stop={a:number;z:number;stairs:[number,number,number?][];names:string[]}
const sites:Record<string,Stop>={
  G09:{a:-86.84,z:89.355,stairs:[[-55.161,-1],[-37.93,-1],[-12.92,1],[12.92,-1],[37.931,1],[55.161,1]],
    names:['67 Av','67 Dr']},
  G10:{a:-94.8,z:85.24,stairs:[[-72.016,-1],[-25.998,1,2.167],[21.483,-1],[37.074,-1],[56.366,1]],
    names:['63 Rd','63 Dr','64 Av & 64 Rd']},
  G11:{a:-34.73,z:93.514,stairs:[[-8.122,-1],[14.793,-1],[42.074,1],[68.029,1]],
    names:['59 Av & Woodhaven Blvd','92 St']},
  G12:{a:-74.4,z:153.807,stairs:[[20.134,-1],[37.035,1],[51.749,-1],[72.601,1]],
    names:['Broadway & Justice Av','54 Av']},
  G13:{a:-94.713,z:100.156,stairs:[[-87.16,1],[-56.618,-1],[-34.589,-1],[-13.041,1],[12.833,-1],[35.044,1],[55.77,1]],
    names:['Britton Av & 82 St','Elmhurst Av & 45 Av']}
}
const disused=[-61.38,-44.38]

function access(ctx:BayContext,line:Line){
  const {deck,id}=ctx,side=deck.uptown?1:-1
  const room=sites[id],to=deck.uptown?'Forest Hills':'Manhattan & Brooklyn'
  const setback=(width:number)=>side*((deck.right-deck.left-width)/2-.104)
  for(const [d,k,width=1.727] of room.stairs){
    const street=id==='G10'?room.names[d<-40?0:d<51?1:2]:room.names[d<30?0:1]
    wells(ctx,line,rise,roof,to,'MR',undefined,'Exit '+street).stairs(d,k,width,setback(width))
  }
  if(id==='G12'&&!deck.uptown)
    for(const d of disused)closedStair(ctx,d,rise,roof,1.727,setback(1.727))
}

function envelope(state:Layout,b:Batch,q:Room,holes:Room[],above:Room[],open:Mouth[]){
  const {axis,a,z,l,r}=q
  // Each cut is mapped in the same plane as these edge samples. A
  // single straight quad cuts across the walls at both curved ends.
  const count=Math.ceil((z-a)/3.048)
  const edge=(x:number)=>Array.from({length:count+1},(_,i)=>at(axis,a+i*(z-a)/count,x))
  const shape=[...edge(l),...edge(r).reverse()]
  skin(state,b,shape,rise,holes)
  skin(state,b,shape,rise+roof,above,true)
  state.rooms.push(q)
  for(const k of [-2,2])side(state,b,q,k,roof,[],0)
  const {id}=state.main
  run(state,b,axis,()=>{
    for(const s of [-1,1]){
      const x=s*half
      let lo=a
      const mouths=open.filter(v=>v.k===s).sort((a,b)=>a.d-b.d)
      function finish(hi:number){
        if(hi-lo<=.001)return
        b.sweep(porcelain(b),lo,hi,[[x,0,.62],[x,1.453,1.062],[x,roof,.76]],0xf9f6ea,1.8288)
        b.sweep('cement',lo,hi,[[x-s*.013,0],[x-s*.013,.197]],0x766f63,1.8288)
      }
      for(const {d,w} of mouths){
        finish(d-w/2)
        lo=d+w/2
        state.rooms.push(box(axis,d-w/2,d+w/2,x-.711,x+.711))
      }
      finish(z)
    }
    // Transverse lights on the original narrow beams. Street stair
    // openings have their own lighting from the head of the flight.
    for(let d=a+1.38;d<z;d+=3.048)for(const x of [-9.143,-3.048,3.048,9.143]){
      if(above.some(p=>{
        const v=position(axis,d,x)
        return Math.abs(v.v-p.axis.v)<8&&Math.abs(v.u-p.axis.u)<3
      }))continue
      strip(b,d-.914,d+.914,x,roof-.213,id==='G12')
    }
  })
  if(id==='G12'){
    wall(state,b,at(axis,a,4.207),at(axis,-32.316,4.207),rise,roof,0)
    wall(state,b,at(axis,-32.316,4.207),at(axis,-32.316,r),rise,roof,0)
    state.blocks.push(box(axis,a,-32.316,4.207,r))
  }
}

function mezzanine(state:Layout,b:Batch){
  const {main}=state,{id}=main,{a,z}=sites[id]
  const axis=curvedAvenue(main,rise)
  const {holes}=cuts(state,rise)
  const {above,open}=entrances(state,b,axis)
  if(id==='G12'){
    const ctx=main.ctx.find(q=>!q.deck.uptown)!
    for(const o of ctx.openings)if(((o.a+o.z)/2-ctx.deck.d)*ctx.north<-35)
      holes.push(box(main.axis,o.a,o.z,o.l,o.r))
  }
  const q=box(axis,a,z,-half,half)
  envelope(state,b,q,holes,above,open)
  regoControl(state,b,axis)
  if(id==='G11')woodhavenPiers(state,b,axis)
  const color=main.ctx[0].plan.site.post
  girders(state,b,main,q,roof,color,[-11.924,-6.345,6.345,11.924],a+1.887,4.572,0,
    (d,x)=>Math.abs(x)>10&&open.some(o=>o.k===Math.sign(x)&&Math.abs(d-o.d)<o.w/2+.193),above)
  return [{axis,a:a+2.4,z:z-2.4,lanes:[-1.896,1.896],spacing:20}]
}
function stop(id:string):Crossing{
  return {
    tracks:{[id]:{service:'R',grid:avenue(0),curved:true}},
    access,
    daylight:p=>daylightRamp(p.h,rise+.763,regoStreet-.129),
    parts:[
      {name:'Queens Boulevard fare areas',make:mezzanine},
      {name:'Service roads and sidewalk entrances',make:aprons,show:p=>p.h>=rise-.125}
    ]
  }
}
export const regoStops=Object.keys(regoHeads).map(stop)
