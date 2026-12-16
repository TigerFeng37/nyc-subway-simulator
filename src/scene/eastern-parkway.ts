// Grand Army Plaza and Eastern Parkway have local platforms only. The
// express pair stays below both station boxes and has no public landing.
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import type {Layout,Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {box,run,strip,blade} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {daylightRamp} from './hub-light.ts'
import {wayfinding} from './union-stairs.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {floor,hall,pavement,ceiling,green,ochre} from './eastern-plan.ts'
import {lobby,plazaPassage,museumPassage} from './eastern-lobby.ts'
import {sidewalks} from './eastern-street.ts'
import {plazaRelief,fragments,stairPost} from './eastern-art.ts'
import {deckLighting,hallBeams} from './eastern-light.ts'

const day=(p:{h:number})=>daylightRamp(p.h,5.492,pavement.h)
const half=stairRun(hall.h)/2
// Leave a full four-foot aisle between the stair rail and lift frame.
const near=-40.6,far=-59.81,stairs=8.592,lift=12.176
const title=(up:boolean)=>up?'Manhattan & The Bronx':'Flatbush Av & New Lots Av'

function plazaAccess(ctx:BayContext,line:Line){
  const bank=wells(ctx,line,hall.h,ceiling,'Manhattan & Brooklyn','23',undefined,'Exit Grand Army Plaza & Flatbush Av')
  const o=bank.stairs(-36.6,-1,3.3528)
  stairPost(ctx,o)
  bank.stairs(-48.05,1,2.4384)
  deckLighting(ctx)
}

function plazaHall(state:Layout,b:Batch){
  const end=-52.89,q=box(hall,end,-30.9,-6.774,6.774)
  paidHall(state,b,q,ceiling,cuts(state,hall.h).holes,[],[[-2,-5.27,5.27]],[-5,-2.47,0,2.47,5],0x668279)
  run(state,b,hall,()=>{
    hallBeams(b,q,ceiling)
    for(const k of [-1,1])for(const d of [-33.8,-42.47,-50.63]){
      const x=k*3.976
      b.box('column',d,x,1.502,.248,ceiling,.348,ochre)
      b.box('column',d,x,.201,.324,.402,.404,0x423f38)
      b.box('column',d,x,2.837,.394,.357,.595,ochre)
      state.blocks.push(box(hall,d-.19,d+.19,x-.145,x+.145))
    }
    for(const k of [-1,1])blade(b,-48.669,k*2.548,ceiling,2.18,
      wayfinding(b,'To trains','23','',true),wayfinding(b,'Exit Flatbush Av'))
    plazaRelief(b,q)
  })
  lobby(state,b,end,false)
  plazaPassage(state,b)
  return [{axis:hall,a:q.a+.52,z:q.z-.52,lanes:[-2.548,2.548],spacing:14}]
}

// Both lift shafts and the four stair wells stand outside the original
// side walls. Each opening is kept clear across the old platform width.
function museumAccess(ctx:BayContext,line:Line){
  const {deck,north}=ctx
  const k=north*deck.inward
  const side=(x:number)=>k*x-north*((deck.left+deck.right)/2-line.axis.x)
  ctx.fare(near+3.8,'Brooklyn Museum',7.6,undefined,true)
  ctx.fare(far-3.19,'Eastern Pkwy',6.38,undefined,true)
  const bank=wells(ctx,line,hall.h,ceiling,title(deck.uptown),'23',undefined,'Exit Eastern Pkwy')
  bank.stairs(near-half,-1,2.286,side(stairs))
  bank.stairs(far+half,1,2.286,side(stairs))
  bank.ride(near-1.29,-1,deck.uptown?'EL756':'EL757',side(lift),2.4384,2.58)
  deckLighting(ctx)
}

function lowerHalls(state:Layout,b:Batch){
  const {main}=state
  for(const ctx of main.ctx){
    const {deck,north,y,f}=ctx,k=north*deck.inward
    const x=north*((deck.inward>0?deck.right:deck.left)-main.axis.x)
    for(const first of [true,false]){
      const foot=first?near:far,head=foot+(first?-1:1)*2*half,dir=first?1:-1
      const end=foot+dir*(first?7.6:6.38),width=first?13.6:10.176
      const q=box(floor,foot,end,x,k*width)
      const lo=k*stairs-1.143,hi=k*stairs+1.143
      const doors:[number,number,number][]=[[-k,q.a,q.z],[-dir*2,lo,hi]]
      if(first)doors.push([-2,k*lift-1.2192,k*lift+1.2192])
      paidHall(state,b,q,y-f,[],[],doors,first?[k*stairs,k*lift]:[k*stairs],green)
      // An opening from a walkable deck needs more overlap than two
      // rooms do. The player's platform margin is 405 mm.
      state.rooms.push(box(floor,q.a,q.z,x-k*.79,x+k*.79))
      const shaft=box(floor,foot,head,lo,hi)
      run(state,b,floor,()=>{
        for(const i of [-1,1]){
          const edge=i>0?shaft.r:shaft.l
          b.sweep('tile',shaft.a,shaft.z,[[edge,0,.72],[edge,1.312,1.15],[edge,y-f,.91]],0xfff9ea,1.524)
          b.box('paint',(foot+head)/2,edge,2.45,.03,.139,2*half,green)
        }
        b.box('tile',head,k*stairs,(y-f)/2,2.286,y-f,.071,0xcac9b9)
        const key=first?wayfinding(b,'Exit Eastern Pkwy','','EL75'+(deck.uptown?6:7)):wayfinding(b,'Exit Eastern Pkwy')
        const back=wayfinding(b,title(deck.uptown),'23')
        run(state,b,{...floor,s:1,c:0},()=>{
          blade(b,x+.265*k,-(foot+dir*2.83),y-f,2.961,k>0?key:back,k>0?back:key)
        })
      })
    }
  }
}

function museumHall(state:Layout,b:Batch){
  lowerHalls(state,b)
  stationLifts(state,b)
  const end=-36.9,q=box(hall,-61.2,end,-14.034,14.034)
  paidHall(state,b,q,ceiling,cuts(state,hall.h).holes,[],[[2,-5.27,6.81]],[-lift,-stairs,-5.43,-2.01,2.01,5.43,stairs,lift],green)
  run(state,b,hall,()=>{
    hallBeams(b,q,ceiling)
    for(const k of [-1,1]){
      for(const d of [-58.331,-53.789,-46.12,-40.453]){
        const x=k*3.96
        b.box('column',d,x,1.506,.243,ceiling,.271,green)
        for(const t of [-1,1])b.box('column',d+t*.146,x,1.506,.268,ceiling,.034,green)
        b.box('steel',d,x,.185,.296,.37,.357,0xaaa697)
        state.blocks.push(box(hall,d-.168,d+.168,x-.134,x+.134))
      }
      const axis={...hall,s:1,c:0}
      run(state,b,axis,()=>{
        const towards=wayfinding(b,title(k===1),'23','',true)
        const exit=wayfinding(b,'Exit Eastern Pkwy')
        blade(b,k*6.069,50.22,ceiling,2.997,k===1?towards:exit,k===1?exit:towards)
        strip(b,k===1?6.6:-12.81,k===1?12.81:-6.6,50.231,ceiling-.167)
      })
      for(let i=0;i<3;i++)fragments(b,-56.564+i*7.214,k*q.r,-k,3+i)
    }
    blade(b,-39.16,0,ceiling,3.215,wayfinding(b,'Exit Eastern Pkwy'),wayfinding(b,'To trains','23','',true))
  })
  lobby(state,b,end,true)
  museumPassage(state,b)
  return [
    {axis:hall,a:q.a+.87,z:q.z-.67,lanes:[-2.032,2.032],spacing:13},
    {axis:{...hall,s:1,c:0},a:-11.43,z:11.43,lanes:[49.6,50.735],spacing:15}
  ]
}

const street={name:'Street entrances',make:sidewalks,show:(p:{h:number})=>p.h>3.44}
export const plaza:Crossing={
  tracks:{'237':{service:'2',grid:floor}},access:plazaAccess,daylight:day,
  parts:[{name:'Plaza Street',make:plazaHall},street]
}
export const museum:Crossing={
  tracks:{'238':{service:'2',grid:floor}},access:museumAccess,daylight:day,
  parts:[{name:'Eastern Parkway',make:museumHall},street]
}
