// The terminal on Hillside Avenue, not Jamaica Center on Archer.
// A discharge island and a boarding island feed the same long paid
// crossover. The 179 Place sidewalk elevator is outside the east gates.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF} from './geometry.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {streetLift} from './lexington-fares.ts'
import {label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {mosaic} from './bmt-ceramic.ts'
import {tower} from './queens-finish.ts'
import {queensBank,vending,restroom} from './queens-fares.ts'
import {partition} from './queens-screen.ts'
import {supports} from './jamaica-art.ts'
import {hillsideHeight as h,hillsideRoof as roof,hillsideExits,hillsideMouths,type HillsideExit} from './hillside-halls.ts'

const axis=avenue(h),half=15.256,band=0x375983
const west=-38.853,east=51.663,screens=10.648
const old='178 St & 179 St',ticket='179 Pl & Midland Pkwy'
const exits:HillsideExit[]=[
  [-1,-109.244,3.662,'178 St','S15'],[1,-103.623,3.091,'178 St','S14'],
  [-1,-73.108,3.286,'179 St','S13'],[-1,-51.493,3.574,'179 St','S12'],
  [1,-68.404,9.544,'179 St','S11'],[1,-51.683,8.572,'179 St','S10'],
  [-1,42.383,3.855,'179 Pl','S9'],[-1,57.435,4.143,'179 Pl','S8'],
  [1,27.154,7.113,'179 Pl','S7'],[1,41.337,3.324,'179 Pl','S6'],
  [1,62.413,3.219,'179 Pl','S5'],[1,94.008,6.462,'180 St','S4'],
  [-1,108.143,7.29,'Midland Pkwy','S3'],[-1,151.858,3.936,'Midland Pkwy','S2'],
  [1,118.333,3.462,'181 St','S1']
]

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown,name=up?'Arrivals only':'Manhattan & Brooklyn'
  const a=wells(ctx,line,h,roof,name,'F',undefined,'Exit '+old)
  const z=wells(ctx,line,h,roof,name,'F',undefined,'Exit '+ticket)
  a.stairs(-29.088,-1,2.051)
  a.stairs(-11.796,-1,2.057)
  z.stairs(6.721,1,2.053)
  z.stairs(22.618,1,2.047)
  z.ride(up?41.728:37.312,1,up?'EL433':'EL432',0,2.239,2.626)
  if(!up)tower(ctx,-81.64,9.753,'Tower')
}

function monastery(state:Layout,b:Batch){
  const key=mosaic(b,'jamaica-monastery',1116,270,(p,w,h)=>{
    p.fillStyle='#4d3e67';p.fillRect(0,0,w,h)
    const ink='#f4f0df'
    label(p,'MONASTERY',w/2,81,95,729,ink,'center')
    label(p,'AND RETREAT HOUSE',w/2,172,93,1016,ink,'center')
    p.fillStyle=ink
    p.beginPath();p.moveTo(169,231);p.lineTo(278,209);p.lineTo(278,222)
    p.lineTo(917,222);p.lineTo(917,241);p.lineTo(278,241);p.lineTo(278,253)
    p.closePath();p.fill()
  },13,'queens-')
  const d=102.893
  run(state,b,axis,()=>{
    b.face(key,d,-half+.034,1.942,2.514,.61,HALF)
    const poster=plate(b,'jamaica-notice',256,372,(p,w,h)=>{
      p.fillStyle='#eef2ef';p.fillRect(0,0,w,h)
      label(p,'Transit information',w/2,41,27,230,'#274364','center')
      p.fillStyle='#345477';p.fillRect(18,73,220,56)
      for(let i=0;i<8;i++)p.fillRect(19,156+18*i,i%3===2?137:216,5)
      p.fillStyle='#e89041';p.fillRect(19,327,211,8)
    })
    for(const j of [-1,0,1])b.face(poster,d+j*.423,-half+.036,1.284,.368,.534,HALF)
  })
}

function outerWalks(state:Layout,b:Batch){
  const at=32.197,entry=roomFrame(half,at,h,HALF)
  run(state,b,entry,()=>{
    streetLift({...state.main.ctx[0],b},0,0,'EL431')
    blade(b,-1.359,0,roof-.217,2.566,wayfinding(b,'To street','','EL431'),wayfinding(b,'Trains','F'))
  })
  state.blocks.push(box(entry,-.325,.797,-1.236,1.236))
  for(const k of [-1,1]){
    const x=k*screens,a=k>0?21.199:36.877
    run(state,b,axis,()=>{
      partition(b,a,east,x,0,roof)
      const sign=wayfinding(b,'Trains','F')
      blade(b,east-4.547,k*12.951,roof-.24,2.816,sign,wayfinding(b,'Exit 179 Pl'))
    })
    run(state,b,street(h),()=>partition(b,Math.min(x,k*half),Math.max(x,k*half),-a,0,roof))
    state.blocks.push(box(axis,a,east,x-.081,x+.081),box(axis,a-.075,a+.075,x,k*half))
  }
}

function hall(state:Layout,b:Batch){
  const {main}=state,room=box(axis,-115.463,157.573,-half,half)
  lobby(state,b,main,room,roof,{...cuts(state,h),band,lights:[-13.193,-9.294,-5.783,-2.285,2.285,5.783,9.294,13.193],
    open:[...hillsideMouths(exits),{k:1,d:32.197,w:2.335}]})
  hillsideExits(state,b,half,exits,band)
  outerWalks(state,b)
  stationLifts(state,b)
  queensBank(state,b,axis,west,-half,half,-1,old,'F',roof,9,'',4,'Manhattan',2)
  queensBank(state,b,axis,east,-screens,screens,1,ticket,'F',roof,12,'N343',2,'Manhattan',2)
  vending(state,b,axis,64.521,-half+.682,1,3)
  vending(state,b,axis,-58.18,half-.687,-1,3)
  restroom(state,b,axis,-7.357,-half,1,'Women')
  restroom(state,b,axis,-2.911,-half,1,'Men')
  monastery(state,b)
  supports(state,b,room,roof)
  run(state,b,axis,()=>{
    for(const v of [-102.234,-72.186,-59.07,-27.471,-3.773,21.652,35.128,64.24,89.227,120.941,147.162]){
      const left=v<west?'Exit '+old:v>east?'Trains':'Exit 178 St'
      const right=v<west?'Trains':v>east?'Exit Midland Pkwy':'Exit '+ticket
      blade(b,v,0,roof-.226,3.812,wayfinding(b,right,right==='Trains'?'F':''),wayfinding(b,left,left==='Trains'?'F':''))
    }
    for(const k of [-1,1])for(let i=0;i<3;i++){
      const x=k*(8.173+i*.14)
      b.pipe('steel',room.a,room.z,x,roof-.242,.043,0x797972)
    }
  })
  return [{axis,a:west+3.551,z:east-3.551,lanes:[-1.543,1.543],spacing:16},
    {axis,a:east+4.594,z:148.41,lanes:[-1.47,1.47],spacing:25}]
}

export const jamaica179:Crossing={
  tracks:{F01:{service:'F',grid:avenue(0)}},access,
  parts:[{name:'Jamaica–179 Street · Hillside Avenue',make:hall}]
}
