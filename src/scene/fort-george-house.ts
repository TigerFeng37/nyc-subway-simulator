import type {Batch} from './geometry.ts'
import {HALF,PI} from './geometry.ts'
import {levels,mine} from './fort-george-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import {vending} from './queens-fares.ts'
import {gates} from './broadway-96-control.ts'
import {cross} from './broadway-local-plan.ts'
import {agent,bars} from './broadway-local-control.ts'
import {globe} from './broadway-96-entry.ts'
import {helpPoint} from './nyc-furniture.ts'
import {gateArrow,plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {wayfinding} from './union-stairs.ts'
import {houseStair} from './fort-george-tunnel.ts'
import {spring} from './fort-george-paint.ts'

const ink=0x171b1c,trim=0x315050,chrome=0xababa6
const west=-31.661

function emergency(b:Batch,d:number,x:number,k:number){
  const sign=plate(b,'george-staff',310,169,(p,w,h)=>{
    p.fillStyle='#b33429';p.fillRect(0,0,w,h)
    label(p,'EMERGENCY',w/2,54,64,w-16,'#fffcfa','center')
    label(p,'EXIT',w/2,126,61,w-19,'#fffcfa','center')
  })
  b.box('steel',d,x,1.12,.067,2.239,1.073,0x636866)
  b.box('steel',d,x+k*.043,1.106,.036,2.208,.975,0xc0c2bc)
  b.box('steel',d,x+k*.112,1.041,.078,.077,.825,0x777977)
  b.face(sign,d,x+k*.073,1.472,.529,.282,k*HALF)
}

export function crosswalk191(state:Layout,b:Batch){
  const {mezz}=levels('110')
  const q=box(mezz,-37.69,-17.824,west,-15.319)
  const center=mine[110].center
  const cut=box(mezz,center-4.836,center+4.836,-28.724,-20.764)
  lobby(state,b,state.main,q,3.017,{above:[cut],band:0x566a5b,lights:[-30.083,-25.41,-21.45,-18.357],
    open:[{k:1,d:-26,w:15},{k:-1,d:-36.185,w:3.607}]})
  // The east bank of turnstiles isolates both public approaches from
  // the stair bridge. No ticket is needed to cross the hill.
  vending(state,b,mezz,-19.085,-15.927,-1,1)
  const gate=-14.024
  gates(state,b,cross(mezz,-26,gate,-1),0,1,'191 St|Broadway',true,{entry:'191 Street'})
  bars(state,b,mezz,-33.5,-30.224,gate,2.572,-1)
  bars(state,b,mezz,-21.776,-18.5,gate,2.572,-1)
  agent(state,b,mezz,-19.727,-12.811,-1)
  run(state,b,mezz,()=>{
    emergency(b,-31.965,west+.056,1)
    emergency(b,-19.511,west+.056,1)
    b.box('base',-37.604,-20.491,1.478,4.281,2.429,.067,0x99794d)
    b.face(spring(b),-37.554,-20.491,1.478,4.207,2.363,PI)
    helpPoint(b,-32.812,-15.469,0,1)
    state.blocks.push(box(mezz,-32.978,-32.641,-15.815,-15.19))
    for(const x of [-30.876,-19.912]){
      b.pipe('steel',-37.642,-17.905,x,2.883,.064,0xc1bfb6)
      for(let j=0;j<6;j++)b.box('steel',-36.57+3.332*j,x,2.899,.24,.21,.046,0x848580)
    }
    const avenue=gateArrow(b,'Elevators to|St Nicholas Av',0,false)
    const street=gateArrow(b,'Broadway & 190 St',1,false)
    const trains=wayfinding(b,'191 Street','1')
    blade(b,-22.371,-18.038,3.014,2.814,avenue,trains)
    blade(b,-32.973,-18.039,3.014,2.797,trains,street)
  })
  run(state,b,cross(mezz,-36.164,west,-1),()=>{
    blade(b,-.848,0,3.017,2.694,gateArrow(b,'Broadway & 190 St',0,false),
      wayfinding(b,'Trains|St Nicholas Av','1'))
  })
}

function houseFace(b:Batch,n:string){
  return plate(b,'george-entry-'+n,1260,204,(p,w,h)=>{
    p.fillStyle='#151719';p.fillRect(0,0,w,h)
    p.fillStyle='#eeeedd';p.fillRect(0,15,w,5)
    label(p,n+' Street Station',28,115,112,w-286)
    drawBullet(p,'1',w-117,111,71)
  })
}

// The retail row continues over an inset station door. The shallow
// vestibule is open through the arcade rather than a freestanding kiosk.
export function arcade(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number,n:string){
  run(state,b,axis,()=>{
    const p=(u:number)=>x+u*k
    b.box('stone',d,p(-1.752),14.004,3.441,19.827,31.397,0xa78262)
    for(let j=-4;j<=4;j++){
      const v=d+j*3.316
      if(Math.abs(j)>=1){
        state.blocks.push(box(axis,v-1.651,v+1.651,p(-2.819),p(-.021)))
        b.box('stone',v,p(-1.41),2.16,2.84,4.648,3.337,0xb7a283)
        b.box('glass',v,p(.034),1.832,.114,3.243,2.875,0x31404a)
        for(const u of [-1,0,1])b.box('steel',v+u*1.344,p(.124),1.865,.084,3.346,.068,chrome)
        b.box('base',v,p(.334),3.437,.821,.722,3.344,j%2?0x874d3b:trim)
        b.box('steel',v,p(.492),3.873,1.219,.076,3.352,0xede7d9,0,0,k*.157)
      }
      for(let y=5.768;y<23;y+=3.082){
        b.box('base',v,p(-.024),y,.149,2.231,1.747,0x282722)
        b.box('glass',v,p(.038),y,.136,2.023,1.583,0x455669)
        b.box('stone',v,p(.126),y-1.086,.442,.198,2.032,0xc1afa1)
        for(const s of [-1,1])b.box('steel',v+s*.739,p(.131),y,.038,2.093,.047,0xb8ac93)
        b.box('steel',v,p(.153),y,.026,.067,1.514,0xaaa38c)
      }
    }
    b.box('stone',d,p(-.199),4.303,.91,.426,31.55,0xa99780)
    b.box('stone',d,p(-.15),3.398,.586,1.448,3.512,0xa99277)
    b.box('rubber',d,p(.147),2.989,.284,.637,3.53,ink)
    b.face(houseFace(b,n),d,p(.296),2.989,3.412,.534,k*HALF)
    for(const s of [-1,1]){
      b.box('column',d+s*1.596,p(.071),1.327,.251,2.684,.16,trim)
      b.box('column',d+s*1.731,p(.478),3.223,1.048,.148,.114,trim)
      globe(b,d+s*1.731,p(.919),3.468,.183)
    }
  })
}

export function upper191(state:Layout,b:Batch){
  const {lobby:axis,street}=levels('110'),{center}=mine[110]
  const entry=cross(axis,center,0,1)
  lobby(state,b,state.main,box(axis,center-1.758,center+1.758,-30.462,-17.735),3.02,
    {open:[{k:2,d:-24.744,w:7.96},{k:-2,d:-24.744,w:7.96},{k:1,d:center,w:3.482}],
      band:0xa6a7a1,lights:[]})
  run(state,b,axis,()=>{
    emergency(b,center,-30.389,1)
    for(let j=0;j<7;j++){
      const x=-29.571+1.842*j
      b.box('steel',center,x,2.887,1.803,.195,.473,0x7e7c74)
      for(const k of [-1,1])b.box('lamp',center+.127*k,x,2.773,1.755,.052,.119,0xfff9e4)
    }
    for(const k of [-1,1])b.pipe('steel',center-1.679,center+1.679,-29.904+k*.051,2.847,.025,chrome)
  })
  run(state,b,entry,()=>{
    blade(b,-19.754,0,3.012,2.577,gateArrow(b,'St Nicholas Av|191 St',0,false),
      wayfinding(b,'Elevators to|Bway & 190 St','1'))
  })
  houseStair(state,b,entry,-17.735,0,3.477,street.h-axis.h,0xd9d6c6)
  const x=-14.737
  state.rooms.push(box(street,center-1.737,center+1.737,-16.266,-13.667),
    box(street,-39.914,-10.316,x-.347,-8.978))
  run(state,b,street,()=>{
    b.box('cement',center,-11.833,-.131,6.01,.259,39.114,0xbcb5a7)
    b.box('stone',center,-8.832,-.138,.184,.234,39.114,0x9c9482)
    b.box('base',center,1.123,-.268,19.88,.245,40.326,0x433f3e)
    b.box('cement',center,-15.381,-.13,1.35,.26,3.484,0xc9c3b3)
    b.box('cement',center,-16.45,2.765,3.448,.206,3.499,0xb2a68d)
    for(const k of [-1,1])b.box('stone',center+k*1.726,-15.43,1.333,1.532,2.748,.088,0xe0d9c1)
    for(const dx of [-.111,.111])b.box('paint',center,dx,-.139,.106,.015,39.114,0xe9c043)
  })
  arcade(state,b,street,center,x,1,'191')
}
