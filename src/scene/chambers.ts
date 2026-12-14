import {HALF,type Batch} from './geometry.ts'
import type {District} from './downtown.ts'
import {avenue,roomFrame,street,type Layout,type Room} from './hub-plan.ts'
import {blade,box,run,side,strip} from './hub-room.ts'
import {fareControl} from './fare-control.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {crossing,landing,roof} from './downtown-access.ts'
import {bents,publicRoom} from './chambers-ceramic.ts'
import {chambersAccess} from './chambers-access.ts'
import {upper,lower,municipal,services,transit,westRoom,eastRoom,rampV} from './chambers-plan.ts'

const rose=0xb58d86,green=0x587668

function gate(state:Layout,b:Batch,q:Room,k:number,d:number,w:number,street:string,lift?:string){
  const ctx=state.lines.get(q.axis.h===municipal?'M21':'640')!.ctx[0]
  const middle=Math.abs(k)===1?d:k<0?-q.a:-q.z
  const x=Math.abs(k)===1?k<0?q.l:q.r:middle
  run(state,b,Math.abs(k)===1?q.axis:roomFrame(0,0,q.axis.h,HALF),()=>{
    fareControl({...ctx,b,f:0,y:roof},{a:d-w/2,z:d+w/2,x,s:k===1||k===-2?-1:1,
      street,upper:true,lanes:Math.max(3,Math.floor(w/2.25)),lift})
  })
}

// A slight difference in mezzanine elevations across the former IRT
// and BMT fare lines. The ramp can be followed from either direction.
function crossingRamp(state:Layout,b:Batch){
  const line=state.lines.get('M21')!,axis=roomFrame(0,rampV,municipal,-HALF)
  const a=-eastRoom-.356,z=-westRoom+.356,w=5.892,rise=upper-municipal
  const o={a,z,l:-w/2,r:w/2,ascent:1,rise,ramp:true,opening:'up' as const}
  line.flights.push({ctx:line.ctx[0],axis,o,from:municipal,to:upper})
  run(state,b,axis,()=>{
    const d=(a+z)/2,len=Math.hypot(z-a,rise),pitch=Math.atan2(rise,z-a)
    b.box('cement',d,0,rise/2-.106,w,.209,len,0xa9a497,0,pitch)
    b.box('base',d,0,roof+rise/2+.073,w,.151,len,0xb5a88c,0,pitch)
    for(const s of [-1,1]){
      const x=s*(w/2-.184)
      b.box('tile',d,s*w/2,roof/2,.083,roof+rise,z-a,0xe4ded0)
      b.box('paint',d,s*(w/2-.051),1.093,.024,1.786,z-a,rose)
      for(const y of [.897,1.075])b.rod('steel',b.coord(a,x,y),b.coord(z,x,rise+y),.038,0x977f5f)
      for(let i=0;i<=5;i++)b.pole('column',a+i*(z-a)/5,x,.538+i*rise/5,.028,1.077,0x58483b)
      strip(b,a,z,s*1.236,roof+.132,true)
    }
    blade(b,d,0,roof,3.158,connector(b,'to-640'),connector(b,'to-M21'))
  })
}

function readeStreet(state:Layout,b:Batch){
  const irt=state.lines.get('640')!
  crossing(state,b,irt,avenue(lower),76.119,15.644,1,municipal,{
    width:3.044,title:'Chambers Street',routes:'JZ',returnName:'Brooklyn Bridge',returnRoutes:'456',exit:true})
  const q=box(avenue(lower),53.483,98.796,-22.184,18.613)
  const north=box(avenue(municipal),68.239,131.797,13.227,53.976)
  landing(state,b,q)
  landing(state,b,north)
  bents(state,b,q,[55.184,62.514,69.065,82.289,92.106],[-15.079,-3.116,9.037],false)
  bents(state,b,north,[73.798,85.569,92.821,103.674,115.445,127.223],[23.922,31.478,40.195,48.911],true)
  publicRoom(state,b,north,true)
  for(const k of [1,2,-2])side(state,b,q,k,roof,[],green)
  side(state,b,q,-1,roof,[[68.886,81.486]],green)
  gate(state,b,q,-1,75.186,12.6,'Reade St & Centre St')
  for(const k of [1,-1,-2])side(state,b,north,k,roof,[],0xb99538)
  side(state,b,north,2,roof,[[28.122,43.122]],0xb99538)
  gate(state,b,north,2,35.622,15,'Foley Square • Centre St')
  run(state,b,q.axis,()=>{
    for(const x of [-19.153,-12.241,-2.433,8.834,12.418,17.827])strip(b,q.a,q.z,x,roof,true)
    blade(b,73.116,15.644,roof,3.051,connector(b,'to-M21'),connector(b,'to-640'))
  })
  run(state,b,street(lower),()=>{
    for(const u of [-13.278,.368,11.371])blade(b,u,-74.195,roof,3.114,
      wayfinding(b,'Chambers Street','JZ'),wayfinding(b,'Exit Reade St & Centre St'))
  })
  run(state,b,north.axis,()=>{
    for(const x of [19.763,23.318,31.431,38.882,47.327,50.612])strip(b,north.a,north.z,x,roof,true)
    for(const d of [73.145,99.801,125.067])blade(b,d,35.62,roof,3.284,
      wayfinding(b,'Exit Foley Square'),wayfinding(b,'Chambers St','JZ','',true))
  })
  run(state,b,street(municipal),()=>{
    for(const u of [21.144,35.611])blade(b,u,-97.633,roof,3.382,
      wayfinding(b,'Chambers Street','JZ'),wayfinding(b,'Brooklyn Bridge','456','',true))
  })
}

function overpasses(state:Layout,b:Batch){
  const bridge=box(avenue(upper),-15.841,38.889,-23.842,westRoom)
  const south=box(avenue(upper),-69.955,-33.736,-21.818,westRoom)
  const walk=box(avenue(upper),south.z,bridge.a,7.822,westRoom)
  const frankfort=box(avenue(upper),-127.511,south.a,7.822,westRoom)
  for(const q of [bridge,south,walk,frankfort])landing(state,b,q)
  bents(state,b,bridge,[-12.992,-5.769,3.397,12.87,28.093,35.731],[-19.539,-12.045,-3.286,3.304,13.927],false)
  bents(state,b,south,[-66.736,-59.511,-45.275,-37.168],[-15.473,-3.725,3.205,13.926],false)
  side(state,b,bridge,2,roof,[],green)
  side(state,b,bridge,-1,roof,[[-7.974,6.052]],green)
  side(state,b,bridge,1,roof,[[rampV-2.946,rampV+2.946]],green)
  gate(state,b,bridge,-1,-.961,14.026,'Centre St & Chambers St','EL314')
  side(state,b,bridge,-2,roof,[[walk.l,walk.r]],green)
  for(const k of [-2,2])side(state,b,south,k,roof,[[walk.l,walk.r]],green)
  for(const k of [-1,1])for(const q of [south,walk,frankfort])side(state,b,q,k,roof,[],green)
  gate(state,b,frankfort,-2,11.603,7.562,'Frankfort St & Nassau St')
  for(const q of [walk,frankfort,bridge,south])run(state,b,q.axis,()=>{
    for(const x of [-17.187,-11.384,-1.447,2.536,9.345,13.836])
      if(x>q.l&&x<q.r)strip(b,q.a,q.z,x,roof,true)
  })
  run(state,b,bridge.axis,()=>{
    for(const d of [-118.471,-76.522,-40.07,-24.17,7.729])blade(b,d,11.476,roof,3.19,
      wayfinding(b,'Chambers St','JZ'),wayfinding(b,'Exit Brooklyn Bridge'))
  })
  run(state,b,street(upper),()=>{
    const side=wayfinding(b,'Uptown & The Bronx','456','',true),south=wayfinding(b,'Downtown & Brooklyn','45','',true)
    for(const v of [21.075,-52.421])blade(b,-.93,-v,roof,3.161,side,south)
    blade(b,-14.11,1.56,roof,3.094,connector(b,'to-M21'),wayfinding(b,'Exit City Hall Park'))
  })
  // Short overlap strips keep adjacent slabs level at the wall returns.
  for(const v of [bridge.a,south.a,south.z])state.rooms.push(box(walk.axis,v-.65,v+.65,walk.l,walk.r))
}

function municipalBuilding(state:Layout,b:Batch){
  const q=box(avenue(municipal),-38.093,33.817,eastRoom,52.974)
  landing(state,b,q)
  bents(state,b,q,[-32.648,-26.375,-17.23,-8.087,4.774,13.914,23.058,30.227],[22.331,31.475,40.196,50.123],true)
  publicRoom(state,b,q,false)
  side(state,b,q,-1,roof,[[rampV-2.946,rampV+2.946]],rose)
  side(state,b,q,-2,roof,[[28.34,43.76]],rose)
  for(const k of [1,2])side(state,b,q,k,roof,[],rose)
  gate(state,b,q,-2,36.05,15.42,'Municipal Building • Chambers St')
  run(state,b,q.axis,()=>{
    for(const x of [22.829,30.137,35.527,40.482,48.155,51.374])strip(b,q.a,q.z,x,roof,true)
    for(const d of [-28.761,7.191,26.497])blade(b,d,35.527,roof,3.288,
      wayfinding(b,'Chambers Street','JZ','',true),wayfinding(b,'Exit Municipal Building'))
  })
  run(state,b,street(municipal),()=>{
    blade(b,35.527,-rampV,roof,3.031,wayfinding(b,'Brooklyn & Queens','JZ'),connector(b,'to-640'))
  })
}

export const chambers:District={
  name:'Brooklyn Bridge–Chambers Street',services,axis:transit,access:chambersAccess,curved:['640'],
  keepClear:(_,{deck,north,openings},offset)=>openings.some(q=>{
    const d=deck.d+north*offset
    return q.l<deck.right&&q.r>deck.left&&d>q.a-3.83&&d<q.z+3.83
  }),
  visible:({id},p)=>id==='M21'?p.u>13.47||p.v>76&&p.u>9.25||p.h>4&&p.u>3.052:
    p.u<18.523||p.h>4&&p.u<32.678,
  aisles:(_,parts)=>[
    {b:parts[0],axis:avenue(municipal),a:72.539,z:126.337,lanes:[20.733,33.984,37.194],spacing:18.026},
    {b:parts[1],axis:avenue(upper),a:-121.783,z:35.751,lanes:[10.066,12.544],spacing:25.233},
    {b:parts[2],axis:avenue(municipal),a:-34.388,z:29.813,lanes:[34.195,37.823],spacing:15.76}
  ],
  layers:[
    {label:'Foley Square & Reade Street',build:readeStreet,visible:p=>p.v>27},
    {label:'Brooklyn Bridge overpasses',build:overpasses,visible:p=>p.v<65},
    {label:'Municipal Building',build:municipalBuilding,visible:p=>p.v<65},
    {label:'Chambers Street ramp',build:crossingRamp,visible:p=>p.v<65}
  ]
}
