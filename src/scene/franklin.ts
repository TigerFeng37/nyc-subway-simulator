// Franklin Av / Fulton St. The two IND platforms have separate rear
// entrances. The paid crossing is the glazed gallery above the street.
import {franklinSite} from '../nyc-franklin.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {local,type Layout,type Line} from './hub-plan.ts'
import {at,box,run,skin,corners,strip,wall} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {sideEntry,sideSeams} from './paid-side.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {mixed,panel} from './mixed-station.ts'
import {guard} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {porcelain} from './bmt-ceramic.ts'
import {entryStreet,euclidStair,flight,fulton,iron,landing,lime,low,lower,lowerD,lowerX,over,
  northMouth,shuttle,southCab,southEdge,southMouth,starter,stepBack,street,topX,transverse} from './franklin-plan.ts'
import {tileLine,turnSign} from './franklin-finish.ts'
import {lobbyBoard,serviceDoor,shuttleMap} from './franklin-signs.ts'
import {lifts} from './franklin-lifts.ts'
import {house,concourse} from './franklin-house.ts'
import {overpass,manhattan} from './franklin-bridge.ts'

// A short four-riser lead-in, then a right turn up the longer run.
// With just four risers there is no intermediate half-landing.
function firstSteps(state:Layout,b:Batch,line:Line){
  const q=box(lower,stepBack,starter,lowerX,13.224)
  const raised={...lower,h:landing},rise=landing-low
  line.flights.push({ctx:line.ctx[0],o:{...q,opening:'up',ascent:-1,rise},axis:lower,
    from:low,to:landing,profile:t=>t})
  state.blocks.push({...q,z:starter-.29},{...q,a:stepBack+.29,axis:raised})
  const turn=box(raised,-9.95,stepBack,lowerX,13.54)
  state.rooms.push(turn,box(raised,stepBack-.476,stepBack+.476,q.l,q.r))
  state.blocks.push(box(lower,-9.95,stepBack,lowerX,13.54))
  skin(state,b,corners(turn),landing)
  run(state,b,lower,()=>{
    const mid=(q.l+q.r)/2,w=q.r-q.l
    b.box('cement',(-9.95+stepBack)/2,(lowerX+13.54)/2,rise/2-.031,
      13.54-lowerX,rise-.046,9.95+stepBack,0x827670)
    for(let i=0;i<4;i++){
      const y=(i+1)*rise/4,d=starter-i*.284
      b.box('base',d-.142,mid,y/2,w,y,.284,0x403c3a)
      b.box('rubber',d-.134,mid,y-.019,w,.038,.304,0x454446)
      b.box('steel',d+.018,mid,y-.008,w,.022,.024,0xbeb6aa)
      if(i===0||i===3)b.box('paint',d+.011,mid,y-.09,w,.123,.033,0xffbc16)
    }
    for(const x of [q.l+.114,q.r-.114]){
      for(const h of [.562,.902]){
        b.rod('chrome',b.coord(starter,x,h),b.coord(stepBack,x,rise+h),.028,0xbbbbb3)
        b.pipe('steel',starter,starter+.445,x,h,.029,0xb6bbb0)
        b.pipe('steel',stepBack-.576,stepBack,x,h+rise,.029,0xb6bbb0)
      }
      for(const [d,h] of [[starter,0],[stepBack,rise]])b.pole('steel',d,x,h+.455,.029,.917,0xafaead)
    }
    b.box('column',starter+.536,mid,.007,.442,.014,.251,iron)
    for(let i=-4;i<=4;i++)b.box('steel',starter+.536,mid+i*.048,.017,.027,.012,.232,0x6a6257)
  })
}

function euclid(state:Layout,b:Batch){
  const line=state.lines.get('A45')!,y=3.513,rise=street-low
  sideSeams(state,line)
  const [l,r]=southMouth
  const room=box(lower,-9.95,southEdge,-9.70,13.54)
  const stair=transverse(lowerD,lowerX,landing,-1)
  const opening=flight(state,b,line,stair,street,0,0,2.26,1)
  firstSteps(state,b,line)
  lobby(state,b,line,room,y,{above:[southCab,opening],holes:[southCab],band:lime,
    open:[{k:2,d:(l+r)/2,w:r-l}],lights:[-8.1,-4.12,-.82,3.46,7.04,11.98],tone:1.047})
  // Fill the platform side under the sloping run. The lower portion of
  // the rake is visible above the tiled plinth at the turn.
  const {a,z}=euclidStair
  state.blocks.push(box(lower,-9.95,z,-9.70,lowerX))
  wall(state,b,at(lower,a,topX),at(lower,a,lowerX),low,rise,0)
  wall(state,b,at(lower,z,-9.70),at(lower,z,topX),low,y,lime)
  const run1=(lowerX-topX-1.16)/2
  wall(state,b,at(lower,z,topX),at(lower,z,lowerX-run1),low,rise,0)
  wall(state,b,at(lower,z,lowerX-run1),at(lower,z,lowerX),low+y,rise-y,0)
  wall(state,b,at(lower,a,topX),at(lower,z,topX),low,rise,0)
  wall(state,b,at(lower,a,lowerX),at(lower,z,lowerX),low+y,rise-y,0)
  run(state,b,stair,()=>{
    const len=lowerX-topX
    guard({...line.ctx[0],b,f:street-landing},{...opening,opening:'up',ascent:1})
    b.grade(d=>d*(street-landing)*.5/run1,()=>{
      b.sweep(porcelain(b),0,run1,[[1.13,-4.4],[1.13,-.112]],0xefeadd,1.829)
      b.sweep('column',0,run1,[[1.15,-.23],[1.15,.071]],0x332f2e)
    })
    for(const x of [-1.008,1.008]){
      b.pipe('steel',.056,len-.057,x,street-landing-.187,.039,0x666961)
      b.pipe('steel',.056,len-.057,x,street-landing-.31,.028,iron)
    }
  })
  run(state,b,lower,()=>{
    serviceDoor(b,z,-3.664)
    shuttleMap(b,z,-6.381)
    helpPoint(b,-3.617,-9.473,0,-1)
    tileLine(b,z,southEdge,-9.70,1)
    tileLine(b,-9.95,southEdge,13.54,-1)
    panel(b,-.065,-4.95,y,3.739,wayfinding(b,'Euclid Av','C'),gateArrow(b,entryStreet,-1,true,'S'))
    panel(b,starter+.66,12.008,y,2.74,turnSign(b,'Euclid Av','C',-1),lobbyBoard(b))
    // Clusters of conduit over the right turn frame the first steps.
    for(let j=0;j<8;j++){
      const x=8.78+j*.203,r=j%3?.069:.044
      b.pipe('steel',z+.079,1.139,x,y-.178,r,j%3?0xd1cbb8:iron)
      for(const d of [-4.8,-2.16,.797])
        b.box('steel',d,x,y-.162,r*2.17,r*2.44,.051,0x696661)
    }
    strip(b,-9.31,-5.489,12.85,y-.187)
    for(const d of [-4.8,-2.16,.797])b.box('steel',d,9.554,y-.279,2.058,.051,.071,iron)
  })
  run(state,b,transverse(0,0,low),()=>{
    tileLine(b,-9.70,topX,-z,-1)
    tileLine(b,r,13.54,-southEdge,1)
    tileLine(b,lowerX,13.54,9.95,-1)
    panel(b,3.649,.239,y,2.457,wayfinding(b,'Fulton St & Shuttle','S'),wayfinding(b,'Euclid Av','C'))
    panel(b,9.713,.38,y,2.282,turnSign(b,'Shuttle','S',1),wayfinding(b,'Euclid Av','C'))
  })
  run(state,b,transverse(0,0,street),()=>{
    panel(b,topX-.362,-lowerD,3.6,2.09,wayfinding(b,'Euclid Av','C','',true))
  })
}

export const franklin:Crossing={
  tracks:{S01:shuttle,A45:fulton},
  ...mixed(franklinSite,['S01']),
  access(ctx,line){
    const {b,id,deck,north}=ctx
    if(id==='A45'){
      const [l,r]=deck.uptown?northMouth:southMouth
      sideEntry(ctx,line,-88.82-(l+r)/2,r-l,entryStreet,'to-S01')
      return
    }
    const d=deck.d+north*32.5
    registerSharedGallery(b,0,[],[],[],[{a:d-1.637,z:d+1.637,l:deck.left+.676,r:deck.right-.676,
      height:0,station:'to-A45'}])
  },
  parts:[
    {name:'Fulton St | Two lift towers',make:lifts},
    {name:'Franklin Av | Euclid Av entrance',make:euclid,show:p=>p.h<over||local(lower,p).d< -9},
    {name:'Franklin Av | Manhattan entrance',make:manhattan,show:p=>p.h<street+1.44||local(lower,p).d>18},
    {name:'Fulton St | Station house',make:concourse},
    {name:'Franklin Av | Shuttle gallery',make:house,show:p=>p.h>street-3.63},
    {name:'Fulton St | Pedestrian bridge',make:overpass,show:p=>p.h>street-4.7}
  ]
}
