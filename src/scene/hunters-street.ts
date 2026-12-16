// The MTA stair positions describe the same diagonal on the north
// sidewalk. The roadway continues over the LIRR passenger platform.
import {type Batch,HALF} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {box,run,corners,skin} from './hub-room.ts'
import {entry} from './steinway-entry.ts'
import {label,plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {avenue49,curb,green,teal,white,hallHeight,sidewalk,streetSteps,west,east} from './hunters-plan.ts'

function shop(b:Batch){
  const front=-1.948
  b.box('cement',-38.5,front-3.216,6.223,6.444,14.329,22.416,0x867357)
  b.box('base',-38.5,front-.182,1.98,.375,4.751,22.361,0xbbac94)
  for(let i=0;i<7;i++){
    const d=-29-i*3.151
    b.box('column',d,front,1.404,.163,2.217,2.682,0x3c3b37)
    for(let j=0;j<3;j++){
      b.box('base',d+(j-1)*.807,front+.079,1.416,.022,2.051,.752,0x586265)
      b.box('base',d+(j-1)*.807,front+.091,2.279,.017,.183,.751,0xb1a37d)
    }
    for(let j=0;j<14;j++)
      b.box('base',d+(j-6.5)*.207,front+.372,2.957,1.409,.098,.207,j%2?0x262724:0xe2ca99,0,0,-.418)
    b.box('column',d,front+.984,2.543,.061,.337,2.897,0x232527)
    for(let j=0;j<3;j++){
      b.box('base',d,front,6.357+j*2.963,.17,1.752,2.216,0x685140)
      b.box('column',d,front+.114,6.411+j*2.963,.103,1.54,2.025,0x484844)
      b.box('base',d,front+.21,5.491+j*2.963,.384,.076,2.426,0x95856e)
      b.box('steel',d,front+.197,6.386+j*2.963,.089,1.513,.054,0x857968)
    }
  }
}

function bridge(b:Batch){
  // Continuous west approach, steel bridge seen from the tunnel and
  // return walk. The sky side drops into the LIRR trench.
  const a=-67,z=109
  b.sweep('cement',a,z,[[3.164,-.188],[3.164,.001],[3.541,.001],[3.541,-.188]],0x969084,2.333)
  b.sweep('grime',a,z,[[3.541,-.188],[16.117,-.188]],0x676461,3.356)
  b.sweep('cement',a,z,[[16.117,-.193],[16.117,.003],[19.914,.003],[19.914,-.485]],0xb1ac9f,2.419)
  b.sweep('cement',east,z,[[3.475,-.268],[19.914,-.268],[19.914,-.829],[3.475,-.829]],0x8f8b7d,2.294)
  for(const d of [-58,-35,-12,11,34,57,80,103]){
    b.pole('column',d,17.076,5.61,.114,11.221,0x908c81)
    b.rod('column',b.coord(d,17.076,8.785),b.coord(d,14.086,9.92),.082,0x7a776d)
    b.box('column',d,14.055,9.984,.924,.161,.444,0x797572)
    b.box('lamp',d,14.055,9.89,.764,.047,.319,0xfaf6dd)
  }
  const side=-2.338
  b.sweep('cement',east+.81,103,[[side,0],[3.558,0],[3.558,-.359],[side,-.359],[side,0]],0x9d9b92,3.028)
  for(const x of [side,19.903]){
    const lo=x<0?-27.313:-48
    b.box('column',(lo+95)/2,x,1.018,.114,.103,95-lo,teal)
    b.sweep(exteriorSkin(b,'wire'),lo,95,[[x,.174],[x,1.018]],0x526a65,1.244)
    for(let u=lo;u<94;u+=1.779)b.box('column',u,x,.589,.092,1.274,.104,green)
    const first=x<0?east+1:0
    b.box('column',(first+98)/2,x,-1.273,.284,1.651,98-first,0x345784)
    for(let u=first;u<98;u+=2.078)b.box('column',u,x,-1.218,.48,1.669,.116,0x4c78a0)
  }
  for(const x of [9.616,9.821])b.box('paint',0,x,-.181,.104,.013,163,0xd5ac4c)
  for(const x of [5.604,13.603])for(let u=a;u<z;u+=8.82)
    b.box('paint',u,x,-.175,.127,.008,2.716,0xc1b9a7)
  for(const u of [21,53,78])for(const x of [4.919,15.141]){
    b.box('cement',u,x,-7.056,1.236,12.981,1.261,0x918777)
    b.box('column',u,x,-1.795,9.846,.958,1.087,0x365787)
  }
}

export function street49(state:Layout,b:Batch){
  const above:Room[]=[],holes:Room[]=[]
  for(const {center,k,x,title} of streetSteps){
    const {low,high}=entry(state,b,avenue49,center,k,x,2.012,curb,hallHeight,title,'Hunters Point Av')
    above.push(low)
    holes.push(high)
  }
  const walk=box(sidewalk,west-3,east+.81,-1.877,3.316)
  state.rooms.push(walk)
  skin(state,b,corners(walk),curb,holes,false,1.337)
  run(state,b,sidewalk,()=>{
    bridge(b)
    shop(b)
    const key=plate(b,'hunters-49',599,122,(p,w,h)=>{
      p.fillStyle='#215f4d';p.fillRect(0,0,w,h)
      label(p,'49 Av',w/2,64,98,527,'white','center')
    })
    for(const d of [-27.928,-11.841,13.876]){
      b.pole('column',d,-2.21,4.411,.169,8.889,0x785b42)
      b.box('column',d,-2.21,8.021,2.548,.108,.107,0x654d42)
    }
    b.box('column',-27.928,-2.012,3.199,.084,.397,1.792,green)
    b.face(key,-27.928,-1.963,3.191,1.776,.362,HALF,white)
    for(const x of [-3.21,-2.213,-1.347])b.pipe('rubber',-28,13.876,x,8.117,.031,0x363437)
  })
  return above
}
