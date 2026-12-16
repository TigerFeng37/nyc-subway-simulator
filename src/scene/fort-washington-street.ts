// Only the entrance sidewalks are walkable. Place the three flights
// along Broadway and the corner pair on their surveyed curb lines.
import {HALF,PI,random,type Batch} from './geometry.ts'
import type {Axis,Layout,Room} from './hub-plan.ts'
import {box,corners,run,skin} from './hub-room.ts'
import {globe} from './broadway-96-entry.ts'
import {plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {heads,irtStreet,indStreet,stairAxis,surface,type HeadName} from './fort-washington-plan.ts'
import {cabCut} from './fort-washington-fares.ts'

const iron=0x204942,steel=0x848e89
function publicSign(b:Batch,name:HeadName){
  const route=name==='north'||name==='south'?'1AC':'AC1'
  return plate(b,'washington-head-'+route,1152,286,(p,w,h)=>{
    p.fillStyle='#101316';p.fillRect(0,0,w,h)
    p.fillStyle='#e5e6e1';p.fillRect(0,17,w,5)
    label(p,'168 Street Station',21,99,92,w-38)
    for(let i=0;i<3;i++)drawBullet(p,route[i],82+128*i,213,54)
    label(p,'Uptown & Downtown',436,218,67,693)
  })
}
function entrance(state:Layout,b:Batch,name:HeadName){
  return stairHead(state,b,stairAxis(name),surface,heads[name].width,publicSign(b,name),name!=='se')
}

export function stairHead(state:Layout,b:Batch,axis:Axis,street:number,width:number,sign:string,historic=true,exitOnly=false){
  const a=-stairRun(street-axis.h),q={...axis,h:street}
  run(state,b,q,()=>{
    const count=Math.ceil((-a-.16)/.136),r=width*.5
    for(const k of [-1,1]){
      const x=k*r
      b.box('column',a/2,x,.144,.16,.197,-a,iron)
      b.box('column',a/2,x,1.094,.138,.106,-a,iron)
      b.box('column',a/2,x,.941,.06,.047,-a,iron)
      for(let j=0;j<count;j++){
        const t=a+.097+(j+.5)*(-a-.172)/count
        b.box('column',t,x,.613,.039,.843,.039,iron)
        if(historic&&j%3===0)b.box('column',t,x,.669,.058,.149,.146,iron,0,.786)
      }
      for(let j=0;j<=4;j++){
        const d=a*(1-j/4),h=j===0?2.289:1.187
        b.box('column',d,x,h/2,.142,h,.142,iron)
        b.box('column',d,x,.149,.204,.298,.209,iron)
        b.box('column',d,x,h-.013,.172,.13,.171,iron)
        if(!j)globe(b,d,x,h+.338,.192,exitOnly)
      }
    }
    b.box('column',a,0,.626,width,1.24,.139,iron)
    b.box('base',a,0,1.023,width-.122,.674,.187,0x192021)
    for(const k of [-1,1])b.face(sign,a+k*.104,0,1.023,width-.178,.592,k<0?0:PI)
    for(let j=-3;j<=3;j++)b.box('column',a-.089,.265*j,.326,.033,.637,.066,0x356254)
    b.box('steel',a,0,1.394,width,.068,.18,steel)
  })
  return box(q,a,0,-width*.5,width*.5)
}

function sidewalk(state:Layout,b:Batch,room:Room,names:HeadName[],extra:Room[]=[]){
  const holes=names.map(n=>entrance(state,b,n))
  state.rooms.push(room)
  skin(state,b,corners(room),surface,[...holes,...extra])
}

function park(state:Layout,b:Batch){
  const rng=random(168)
  run(state,b,indStreet,()=>{
    // Two stone-edged beds mark the edge of the triangular park.
    for(const k of [-1,1]){
      const d=k<0?-14.021:-12.917,x=k<0?-18.301:-10.257
      const L=k<0?11.282:8.287
      b.box('stone',d,x,.216,2.104,.431,L,0xab9982)
      b.box('base',d,x,.454,1.72,.084,L-.319,0x4e5e3f)
      for(let i=0;i<3;i++){
        const t=d+(i-1)*L*.354,p=b.coord(t,x,.456)
        if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,6.23+rng()*2.486,rng,'mid',4.95)
        else{
          b.pole('base',t,x,1.891,.126,3.163,0x554135)
          b.box('base',t,x,4.111,2.429,2.081,2.484,0x536e43)
        }
      }
      for(const i of [-1,1])b.box('steel',d,x+.956*i,.769,.049,.059,L,0x293a32)
      for(let i=0;i<=24;i++)b.pole('column',d-L/2+L*i/24,x-.952*k,.637,.018,.564,0x2a3832)
      state.blocks.push(box(indStreet,d-L/2,d+L/2,x-1.062,x+1.062))
    }
    for(const x of [-16.775,-12.531]){
      b.box('column',-7.479,x,.427,.484,.859,.449,0x374038)
      b.pole('column',-7.479,x,1.692,.067,3.384,0x263730)
      b.pole('lamp',-7.479,x,3.545,.23,.527,0xfff4de)
      b.pole('column',-7.479,x,3.852,.307,.159,0x263730)
      state.blocks.push(box(indStreet,-7.726,-7.232,x-.248,x+.248))
    }
  })
}

function hospital(b:Batch){
  const title=plate(b,'168-hospital',1192,147,(p,w,h)=>{
    p.fillStyle='#eee8dc';p.fillRect(0,0,w,h)
    label(p,'NewYork-Presbyterian',w/2,h*.526,111,w-42,'#a7272a','center')
  })
  // The medical centre occupies the west block along Broadway.
  b.box('stone',32.882,-33.661,19.984,19.887,40.171,47.732,0xab8062)
  for(let i=0;i<14;i++){
    const d=10.872+i*3.371
    for(let h=6.131;h<39;h+=3.491){
      b.box('base',d,-23.713,h,.097,2.12,2.26,0x302c29)
      b.box('glass',d,-23.658,h,.053,1.978,2.073,0x414f55)
      b.box('stone',d,-23.619,h-1.13,.456,.149,2.496,0xcdad94)
      b.box('steel',d,-23.615,h,.037,.058,2.163,0x97866d)
    }
    b.box('stone',d,-23.618,2.18,.584,4.414,.578,0xc3a892)
    b.box('glass',d+1.658,-23.694,1.796,.073,3.71,2.738,0x38515a)
  }
  b.box('stone',32.882,-23.389,4.723,.861,.886,47.732,0xc2ae98)
  b.box('column',43.138,-22.47,3.521,3.024,.243,15.843,0x96908a)
  b.box('base',43.138,-20.94,3.671,.239,.943,15.928,0xede8db)
  b.face(title,43.138,-20.803,3.675,8.946,.884,HALF)
}

function streetFurniture(b:Batch){
  const rng=random(169)
  b.box('cement',108.412,0,.091,2.725,.237,71.251,0x9d9380)
  b.box('base',108.412,0,.209,2.459,.074,70.814,0x4d6143)
  if(b.kit.has('cityTree'))for(let d=77;d<143;d+=8.95){
    const p=b.coord(d,0,.174)
    tree(b,p.x,p.y,p.z,6.831+rng()*2.291,rng,'mid',5.734)
  }
  for(const k of [-1,1])for(const d of [31.21,48.441,133.06,148.912,178.312]){
    if(k>0&&d<50)continue
    parkedCar(b,d,k*12.556,-.129,b.frame(d).yaw+(k<0?PI:0),d>151?0x374352:0xaaaaaa,k>0,rng(),true)
  }
}

export function curb168(state:Layout,b:Batch){
  sidewalk(state,b,box(irtStreet,26.243,56.728,-23.213,-14.489),['north','south'])
  sidewalk(state,b,box(indStreet,-21.622,-5.321,-19.714,-8.831),['park'])
  sidewalk(state,b,box(indStreet,-17.189,.364,6.692,28.647),['se'],[cabCut])
  sidewalk(state,b,box(irtStreet,151.713,171.815,-28.663,-14.42),['nw','sw'])
  sidewalk(state,b,box(irtStreet,153.477,171.715,14.438,23.537),['ne'])
  park(state,b)
  run(state,b,irtStreet,()=>{
    hospital(b)
    streetFurniture(b)
    broadwayBlock(state,b,irtStreet,74.467,111.628,-23.714,-52.636,32.7)
    broadwayBlock(state,b,irtStreet,76.741,109.934,24.126,47.671,22.8)
    broadwayBlock(state,b,irtStreet,110.141,149.981,25.018,48.627,27.1)
    broadwayBlock(state,b,irtStreet,130.31,152.143,-23.213,-51.244,28.5)
    broadwayBlock(state,b,irtStreet,163.471,190.74,-24.415,-57.415,38.6)
    broadwayBlock(state,b,irtStreet,152.38,187.34,23.575,52.68,22.3)
    for(const [d,k] of [[31.119,-1],[155.839,1],[170.437,-1]]){
      const x=k*14.829
      streetLight(b,d,x,0,k,8.79)
      fireHydrant(b,d+.816,x,0,k)
      state.blocks.push(box(irtStreet,d-.198,d+1.002,x-.207,x+.207))
    }
  })
}
