import {type Batch,PI,random} from './geometry.ts'
import {type Layout,type Axis,position,roomFrame} from './hub-plan.ts'
import {blade,box,corners,run,skin} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {tree} from './streetscape.ts'
import {cross} from './broadway-local-plan.ts'
import {houseStair} from './fort-george-tunnel.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {road,streetName,trim} from './ind-west-street.ts'
import {landings,type Ridge} from './ind-ridge-plan.ts'
import {archStones,vestibule,facing,ivy} from './ind-ridge-stone.ts'

const bronze=0x3a3e37,iron=0x2d493d

function canopy(state:Layout,b:Batch,axis:Axis,d:number,x:number,size:number){
  const p=b.coord(d,x,.037)
  const seed=random(Math.round((d+x)*189))
  tree(b,p.x,p.y,p.z,size,seed,true,5.773)
  state.blocks.push(box(axis,d-.267,d+.267,x-.233,x+.233))
}

// The Fort Tryon doors are recessed behind iron screens in a stone
// loggia. The working elevators stop one storey below this park level.
function arcade(b:Batch,w:number,r:number,tall=false){
  facing(b,0,-w,w,0,4.412,true)
  for(const i of [-1,0,1]){
    const x=i*(2*w/3),y=tall?2.864:2.302
    b.box('rubber',.152,x,y/2+.125,2*r,y+.187,.098,0x242b25)
    const n=16
    for(let j=0;j<n;j++){
      const u=(j+.5)*2/n-1,h=.976*Math.sqrt(1-u*u)
      b.box('base',.148,x+r*u,y+h/2,2*r/n+.014,h,.101,0x242a25)
      b.box('column',.224,x+r*u,(y+h)*.5,.033,y+h,.041,0x5b5e51)
    }
    for(const z of [.326,1.123,y-.041])b.box('column',.242,x,z,r*2,.063,.067,0x535044)
    archStones(b,.278,x,y,r,.976,true,false,true)
    for(const k of [-1,1])b.box('base',.254,x+k*(r+.164),.233,.579,.466,.452,0x7a705e)
  }
  b.box('base',.143,0,4.388,2*w+.315,.314,.519,0x817763)
}
function parkHouse(state:Layout,b:Batch){
  const {house,street,a,z,center}=landings('A05'),x=18.534
  const p=position(house,a,x),q=roomFrame(p.u,p.v,p.h,Math.atan2(house.s,house.c)+PI)
  const width=3.892,rise=street.h-house.h
  const stair=houseStair(state,b,q,0,0,width,rise,0)
  const plaza=box(street,-4,43,-6.5,35.342)
  const footprint=box(street,a,z,12.21,25.456)
  const hole=box(street,a-stair.z,a+.163,x-width/2,x+width/2)
  state.rooms.push(plaza,box(q,-.279,.211,-width/2,width/2))
  state.blocks.push(footprint,{...hole,a:hole.a+.274})
  state.rooms.push(box({...q,h:street.h},stair.z-.272,stair.z+.816,-width/2,width/2))
  skin(state,b,corners(plaza),street.h,[hole],false,1.043)
  const top={...q,h:street.h}
  run(state,b,top,()=>{
    const w=width/2
    for(const k of [-1,1]){
      const x=(w+.259)*k
      b.box('base',stair.z/2,x,(-rise+.478)/2,.532,rise+.478,stair.z+.118,0x6e6857)
      b.box('base',stair.z/2,x,.565,.696,.177,stair.z+.261,0x948972)
      b.box('base',stair.z+.124,x,.497,.751,.994,.728,0x756655)
      b.box('base',stair.z+.124,x,1.049,.851,.111,.863,0x928874)
      b.pipe('column',.32,stair.z-.115,x,.947,.042,iron)
      for(let d=.366;d<stair.z;d+=.712)b.pole('column',d,x,.785,.029,.283,iron)
      state.blocks.push(box(top,-.164,stair.z+.416,x-.326,x+.326))
    }
    arcade(b,6.623,1.421)
    const sign=streetName(b,{name:'190 Street',routes:'A'})
    b.box('column',.179,0,.56,3.297,.876,.43,bronze)
    flushPanel(b,sign,.179,0,.56,3.118,.759,.229)
    for(const k of [-1,1])b.box('column',stair.z+.168,k*2.19,2.001,.127,2.861,.121,iron)
    const key=plate(b,'corbin-circle-rail',768,152,(p,w,h)=>{
      p.fillStyle='#203c33';p.fillRect(0,0,w,h)
      p.strokeStyle='#b8b496';p.lineWidth=5;p.strokeRect(6,7,w-12,h-14)
      label(p,'S U B W A Y',w/2,h/2,116,w-57,'#e3ddbe','center')
    })
    b.box('column',stair.z+.177,0,3.234,4.748,.732,.172,iron)
    flushPanel(b,key,stair.z+.177,0,3.234,4.134,.675,.099)
    for(const k of [-1,1]){
      const u=k*2.189
      b.pole('column',stair.z+.185,u,3.751,.082,.365,iron)
      b.box('lamp',stair.z+.185,u,4.136,.406,.643,.409,0xffe1a3)
      for(const h of [3.789,4.488])b.box('column',stair.z+.185,u,h,.53,.127,.538,bronze)
      b.box('column',stair.z+.185,u,4.608,.361,.133,.367,bronze)
    }
  })
  for(const k of [-1,1]){
    const side=cross(street,center,k>0?25.456:12.21,k)
    run(state,b,side,()=>arcade(b,(z-a)/2,1.416,true))
  }
  const rear=position(street,z,18.833)
  run(state,b,roomFrame(rear.u,rear.v,rear.h,Math.atan2(street.s,street.c)),()=>arcade(b,6.623,1.091))
  run(state,b,street,()=>{
    b.box('base',center,18.833,2.119,12.997,4.366,12.802,0x655948)
    // Stepped slate courses around the four hips.
    for(let i=0;i<24;i++)b.box('paint',center,18.833,4.577+i*.085,14.214-i*.531,.091,14.143-i*.529,i%3?0x343332:0x3a3937)
    b.box('column',center,18.833,6.644,1.851,.139,1.812,0x333637)
    for(const [d,x] of [[39,8],[29,6],[12,29],[38,31],[3,6],[3,24]]){
      canopy(state,b,street,d,x,10.124)
      b.box('cement',d,x,.019,4.83,.041,4.541,0x546e34)
    }
    streetLight(b,8.173,.456,0,1,6.773)
    fireHydrant(b,17.136,.37,0,-1)
    for(const d of [8.395,31.695])for(let i=0;i<8;i++)b.box('base',d+i*1.224,-4.137,.024,.18,.047,.792,0xbeb799)
  })
}

function fortHouse(state:Layout,b:Batch){
  const {house,center,a,z}=landings('A06')
  const q=cross(house,center,9.53,-1)
  run(state,b,q,()=>{
    vestibule(state,b,q,0,'diamond')
    b.box('base',-8.316,0,6.324,13.898,6.098,11.431,0x806954)
    for(const y of [5.901,9.348])b.box('base',-8.314,0,y,14.465,.312,12.215,0xb8a692)
    for(let i=-2;i<=2;i++){
      b.box('column',-2.56,i*2.569,7.798,1.674,2.364,.158,0x343939)
      for(let j=-6;j<=6;j++)b.box('steel',-2.454,i*2.569,7.78+j*.162,1.693,.068,.116,0x77736a)
    }
    b.box('base',-1.164,0,4.562,13.848,2.628,2.396,0xa8967e)
  })
  const sidewalk=box(house,46,95,4.16,9.53)
  skin(state,b,corners(sidewalk),house.h,[],false,1.112)
  state.rooms.push(sidewalk,box(house,center-2.832,center+2.832,9.01,9.982))
  run(state,b,house,()=>{
    for(const x of [4.152,5.728,7.38])b.box('cement',70.5,x,.007,.029,.019,49,0x887d67)
    for(let d=47;d<95;d+=1.812)b.box('cement',d,6.817,.009,5.428,.019,.023,0x887d67)
    for(const x of [9.947,23.632])for(const d of [a,z])b.box('base',d,x,2.775,.733,5.563,.572,0xac997d)
    for(const d of [55.137,86.315])canopy(state,b,house,d,5.439,8.437)
    broadwayBlock(state,b,house,48.048,63.383,10.36,27.426,23.137)
    broadwayBlock(state,b,house,80.035,102.148,10.37,26.773,23.837)
    streetLight(b,63.699,4.451,0,-1,7.117)
    fireHydrant(b,83.154,4.479,0,-1)
  })
  const lane=position(house,0,-2.694)
  run(state,b,roomFrame(lane.u,lane.v,lane.h,Math.atan2(house.s,house.c)),()=>road(b,26,126,6.851,[63.143]))
}

export function headHouse(state:Layout,b:Batch,id:Ridge){
  const {a,z,face,center,pitch,house,park}=landings(id),w=1.5*pitch
  const hall=box(house,a,z,park?12.21:9.53,face)
  const opening:[number,number,number]=park?[-2,16.588,20.48]:[-1,center-2.834,center+2.834]
  paidHall(state,b,hall,3.164,[],[],[[1,center-w,center+w],opening],[13.343,15.238,18.743],trim)
  run(state,b,house,()=>{
    const exit=wayfinding(b,'Exit Fort Washington Av'),back=wayfinding(b,park?'Bennett Av & Trains':'Overlook Ter & Trains','A')
    if(park)blade(b,27.481,18.453,3.164,3.187,back,exit)
    else run(state,b,cross(house,center,14.36,-1),()=>blade(b,0,0,3.164,3.289,exit,back))
  })
  if(park)parkHouse(state,b)
  else fortHouse(state,b)
}

export function valleyDoor(state:Layout,b:Batch,id:Ridge){
  const {lower,span,park}=landings(id)
  const path=box(lower,span,span+8.967,-24.641,24.641)
  skin(state,b,corners(path),lower.h,[],false,1.032)
  const gate=park?2.631:3.153
  state.rooms.push(path,box(lower,span-.612,span+.627,-gate,gate))
  run(state,b,lower,()=>{
    vestibule(state,b,lower,span,park?'bennett':'twin')
    for(const k of [-1,1]){
      const edge=park?6.914:5.136
      b.box('cement',span-4.8,k*(edge+10.003),3.661,20.479,7.381,9.414,0x51493c)
      const rng=random(k<0?1271:773)
      for(let i=0;i<136;i++){
        const x=k*(edge+1.478+rng()*17.979)
        const y=.42+rng()*10
        b.box('cement',span-.737+rng()*.641,x,y,1.458+rng()*1.47,1.661+rng()*1.411,1.531,
          [0x5e5443,0x564d3f,0x686755,0x615845][i%4],rng()*.538,rng()*.53,rng()-.489)
      }
      for(let i=0;i<5;i++)canopy(state,b,lower,span-2.435,k*(7.343+i*2.763),11.05+rng()*2.35)
      canopy(state,b,lower,span+7.456,k*12.962,7.786)
      b.box('base',span+.496,k*5.234,.217,.732,.441,.832,0x746047)
    }
    const leaves=ivy(b)
    for(const k of [-1,1]){
      for(const [i,x] of [2.892,7.009,10.624].entries()){
        const y=(park?5.45:4.85)-i*.617,offset=span+.413+i*.069
        flushPanel(b,leaves,offset,x*k,y,5.82,2.87,.016)
        flushPanel(b,leaves,offset+.372,(x+.824)*k,y+.32,4.763,2.968,.016)
      }
    }
    b.box('base',span-5.923,0,3.349,6.917,1.194,.106,0xaaa296)
    b.box('base',span-5.923,0,2.781,6.971,.171,.152,0x853442)
    b.box('cement',span-3.971,0,6.696,16.322,4.279,6.851,0x524836)
    b.box('cement',span+8.946,0,-.098,49.479,.235,.167,0xa4a196)
    streetLight(b,span+8,6.712,0,-1,7.17)
    fireHydrant(b,span+8.471,-4.517,0,1)
    for(let x=-24;x<24;x+=1.779)b.box('cement',span+4.48,x,.006,.021,.012,8.941,0x82796e)
  })
  run(state,b,cross(lower,span+14.712,0,1),()=>road(b,-51,51,5.734,[20.41]))
}
