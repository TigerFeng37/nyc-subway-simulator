import type {Batch} from './geometry.ts'
import type {District} from './downtown.ts'
import {position,avenue,street,type Layout} from './hub-plan.ts'
import {at,blade,box,line,run,side,strip,wall,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {fareControl} from './fare-control.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {landing,roof} from './downtown-access.ts'
import {broadU,bridge,centre,centreGates,services,transit} from './canal-plan.ts'
import {canalBlue,canalPiers} from './canal-tiles.ts'
import {canalAccess} from './canal-access.ts'

const band=0x437c78
const west=-148.607

function broadway(state:Layout,b:Batch){
  const q=box(avenue(0),1.668,35.118,broadU-15.741,west)
  landing(state,b,q)
  for(const k of [-2,-1,2])side(state,b,q,k,roof,[],band)
  side(state,b,q,1,roof,[[24.233,31.772]],band)
  const east=box(bridge(0),69.536,96.119,-10.112,10.112)
  landing(state,b,east)
  for(const k of [-2,-1,1])side(state,b,east,k,roof,[],band)
  side(state,b,east,2,roof,[[-3.717,3.717]],band)
  const left:XY=[west,31.772],right:XY=[west,24.233]
  const ne=at(east.axis,east.z,3.717),se=at(east.axis,east.z,-3.717)
  corridor(state,b,[left,right,se,ne],0,roof)
  wall(state,b,left,ne,0,roof,band)
  wall(state,b,right,se,0,roof,band)
  canalPiers(state,b,q,[3.033,13.72,22.552,32.407],[broadU-5.463,broadU+5.463],0x934338)
  const main=connector(b,'R23'),via=connector(b,'Q01')
  line(state,b,[west,27.993],at(east.axis,east.z,0),0,len=>{
    for(const s of [-1,1])strip(b,0,len,1.957*s,roof)
    for(const d of [4.521,len*.383,len-18.624])blade(b,d,0,roof,3.229,
      wayfinding(b,'Bridge trains & Lafayette St','NQ6JZ'),wayfinding(b,'Canal St & Broadway','RW'))
  })
  canalBlue(state,b,east,main)
  run(state,b,east.axis,()=>{
    for(const x of [-9.074,-2.051,2.051,9.074])strip(b,east.a,east.z,x,roof)
  })
  run(state,b,q.axis,()=>{
    for(const u of [-13.652,-5.758,0,6.213,13.304])strip(b,q.a,q.z,u+broadU,roof)
    for(const u of [-6.573,6.573])blade(b,17.884,broadU+u,roof,2.969,via,main)
  })
  run(state,b,street(0),()=>{
    blade(b,broadU-1.428,-5.523,roof,3.167,wayfinding(b,'Uptown & Queens','RW'),wayfinding(b,'Downtown & Brooklyn','RW'))
    blade(b,broadU+9.864,-27.776,roof,3.133,via,main)
  })
}

function lafayette(state:Layout,b:Batch){
  // A separate crossover serves each Lexington platform. There is
  // no continuous paid mezzanine through the intervening track space.
  for(const up of [false,true]){
    const q=box(avenue(0),-29.226,29.993,up?-4.165:-31.662,up?25.036:-4.557)
    landing(state,b,q)
    for(const k of [-2,2,-1,1])side(state,b,q,k,roof,[],0x526c47)
    canalPiers(state,b,q,[-26.31,-18.628,.125,17.881,25.366],up?[5.019,22.268]:[-27.344,-9.117],0x497969)
    const irt=wayfinding(b,up?'Uptown & The Bronx':'Downtown','6')
    run(state,b,q.axis,()=>{
      for(const x of up?[-2.26,6.891,11.832,22.821]:[-29.26,-15.291,-11.832,-6.737])
        strip(b,q.a,q.z,x,roof)
      const x=up?8.433:-11.664
      for(const k of [-1,1])blade(b,k*12.637,x,roof,3.24,k>0?irt:connector(b,'Q01'),k>0?connector(b,'Q01'):irt)
    })
    run(state,b,street(0),()=>{
      blade(b,up?6.766:-11.24,0,roof,3.032,up?connector(b,'Q01'):irt,up?irt:connector(b,'Q01'))
    })
  }
}

function nassau(state:Layout,b:Batch){
  const q=box(avenue(0),-37.735,18.971,37.112,62.582)
  landing(state,b,q)
  for(const k of [1,-1,2,-2])side(state,b,q,k,roof,[],0x773d32)
  canalPiers(state,b,q,[-34.693,-25.889,-8.468,5.343,14.487],[42.277,55.972],0x813c2d)
  run(state,b,q.axis,()=>{
    for(const x of [39.091,44.114,50.337,57.884,60.647])strip(b,q.a,q.z,x,roof)
    const jz=wayfinding(b,'Centre Street','JZ'),nw=wayfinding(b,'Bridge trains','NQ','',true)
    blade(b,-2.264,59.149,roof,2.761,jz,nw)
    blade(b,-19.311,59.149,roof,2.761,nw,jz)
  })
  run(state,b,street(0),()=>{
    const west=wayfinding(b,'Lafayette St & Broadway','6RW')
    blade(b,53.788,9.117,roof,3.11,wayfinding(b,'To Bridge trains','NQ','',true),west)
  })
  const upper=box(centre(centreGates),48.409,74.946,-13.582,-.125)
  landing(state,b,upper)
  for(const k of [1,-1,-2])side(state,b,upper,k,roof,[],0x773d32)
  const ctx=state.lines.get('M20')!.ctx[0]
  run(state,b,upper.axis,()=>{
    for(const x of [-11.847,-8.873,-4.628,-1.712])strip(b,upper.a,upper.z,x,roof)
    blade(b,67.388,-6.822,roof,3.151,wayfinding(b,'Exit Canal St & Centre St'),wayfinding(b,'Centre Street','JZ','',true))
  })
  const end=position(upper.axis,upper.z,-6.822)
  const axis={...upper.axis,u:end.u,v:end.v,s:upper.axis.c,c:-upper.axis.s}
  run(state,b,axis,()=>fareControl({...ctx,b,f:0,y:roof},{a:-6.631,z:6.631,x:0,s:1,
    street:'Canal St & Centre St',upper:true,lanes:6}))
}

export const canal:District={
  name:'Canal Street',services,axis:transit,access:canalAccess,
  // A change of direction at the foot of the stair needs the
  // full platform width, including the space beside both handrails.
  keepClear:(_,{deck,north,openings},offset)=>{
    const d=deck.d+north*offset
    return openings.some(q=>q.l<deck.right&&q.r>deck.left&&d>q.a-3.591&&d<q.z+3.591)
  },
  layers:[
    {label:'Broadway underpass',build:broadway,visible:p=>p.u< -24},
    {label:'Lafayette Street crossings',build:lafayette,visible:p=>p.u> -66&&p.u<65},
    {label:'Centre Street',build:nassau,visible:p=>p.u> -10}
  ],
  aisles:(_,parts)=>[
    {b:parts[0],axis:bridge(0),a:98.553,z:161.329,lanes:[-1.328,1.328],spacing:13.975},
    {b:parts[1],axis:avenue(0),a:-22.25,z:23.166,lanes:[-8.566,7.315],spacing:17.844},
    {b:parts[2],axis:avenue(0),a:-31.205,z:14.832,lanes:[40.551,60.627],spacing:16.644}
  ]
}
