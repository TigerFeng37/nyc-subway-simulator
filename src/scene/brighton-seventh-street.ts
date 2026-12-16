import {type Batch,HALF,PI,random} from './geometry.ts'
import {roomFrame,type Layout,type Axis} from './hub-plan.ts'
import {block,box,corners,run,skin} from './hub-room.ts'
import {streetStair} from './eastern-street.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {tree} from './streetscape.ts'
import {treePit} from './understory.ts'
import {front} from './nostrand-street.ts'
import {parkedCar} from './parked-car.ts'
import {plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {directions} from './outdoor-members.ts'
import {street,hall,turn,curb,west,east,clear} from './brighton-seventh-plan.ts'

function railBoard(b:Batch){
  return plate(b,'seventh-flatbush-entrance',884,384,(c,w,h)=>{
    c.fillStyle='#101518';c.fillRect(0,0,w,h)
    c.fillStyle='#fffefa';c.fillRect(0,22,w,5)
    label(c,'7 Avenue Station',23,118,91,w-46)
    drawBullet(c,'B',99,270,71)
    drawBullet(c,'Q',256,270,71)
  })
}

function pit(state:Layout,b:Batch,axis:Axis,d:number,x:number,seed:number){
  const p=b.coord(d,x,0)
  if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,9.657,random(seed),true)
  b.box('base',d,x,.021,1.593,.043,2.142,0x737056)
  treePit(b,d,x,seed)
  block(state,box(axis,d-.812,d+.812,x-.694,x+.694))
}

// The northeast triangle is bounded by Flatbush, Carlton and Park Place.
// Offset their centrelines independently to keep the real angled corners.
function streetGrid(state:Layout,b:Batch){
  const park=roomFrame(0,61.683,street.h,PI*.7472),carlton=roomFrame(23.12,38.97,street.h,.7927)
  run(state,b,street,()=>{
    b.box('base',38,0,.008,21.638,.018,148,0x595856)
    for(const k of directions){
      for(const [a,z] of [[-35,41],[78,104]]){
        const d=(a+z)/2
        b.box('paint',d,k*.103,.021,.126,.008,z-a,0xe6aa36)
        b.box('paint',d,k*8.189,.021,.152,.009,z-a,0xf4edda)
        for(let u=a+2.052;u<z-2.3;u+=5.637)
          b.box('paint',u,k*4.309,.024,.144,.011,1.982,0xf4edda)
      }
      for(const [a,z] of k>0?[[-32,20.715],[32.529,44.137],[57.928,103]]:[[-32,65.861],[80.261,103]]){
        b.box('cement',(a+z)/2,k*10.833,.057,.157,.116,z-a,0xc7bfb0)
      }
      for(let i=0;i<8;i++){
        const d=-28+i*6.291
        front(b,d,k*(k<0?18.199:16.482),k,7+i,false,i===7?1:0)
      }
    }
    for(let i=0;i<7;i++)front(b,23+i*6.291,-18.199,-1,i+3,false,i===6?1:0)
    for(let i=0;i<6;i++)front(b,83.842+i*6.291,-18.199,-1,19+i,false,i===0?-1:0)
    for(const d of [23.035,52.831]){
      streetLight(b,d,-11.415,.002,-1,8.072)
      block(state,box(street,d-.24,d+.24,-11.682,-11.201))
    }
    pit(state,b,street,32.029,-11.978,3099)
    pit(state,b,street,59.344,-11.984,112)
    fireHydrant(b,48.7,-11.723,0,-1)
    block(state,box(street,48.48,48.92,-11.938,-11.478))
    for(const [i,d] of [19.242,26.357,37.348,44.217,58.433].entries())
      parkedCar(b,d,-9.275,.022,b.frame(d).yaw+PI,[0x6d716e,0xd6d4c8,0x2d373e,0x973c2e,0x446473][i],i%2===1,i*.221)
    for(let i=0;i<14;i++)
      b.box('paint',43.618,i*1.508-9.793,.024,.624,.012,2.719,0xe5e1cd)
  })
  run(state,b,park,()=>{
    b.box('base',17,0,.011,8.784,.039,143,0x5b5b58)
    for(const k of directions){
      for(const [a,z] of [[-46,-17],[20,25.544],[39.175,85]]){
        b.box('cement',(a+z)/2,k*4.396,.051,.137,.108,z-a,0xb8b2a8)
      }
      for(let i=0;i<6;i++)front(b,47.477+i*6.291,k*(k>0?14.679:11.484),k,i+15,false,i===0?-1:0)
    }
    for(let i=0;i<6;i++)
      b.box('paint',39.919,i*1.479-3.691,.035,.711,.009,2.801,0xf0ecda)
    for(const d of [47.267,54.301,61.728,69.411])
      parkedCar(b,d,3.129,.029,b.frame(d).yaw,0x84766a,false,d%1)
  })
  run(state,b,carlton,()=>{
    b.box('base',19.67,0,.019,7.983,.039,71.936,0x555853)
    for(let i=0;i<6;i++)
      b.box('paint',5.969,i*1.317-3.245,.043,.67,.009,2.71,0xe5e4ce)
    for(let i=0;i<6;i++)front(b,12.957+i*6.291,-9.879,-1,i+12,false,i===0?-1:0)
  })
  run(state,b,curb,()=>{
    streetLight(b,4.881,-3.425,0,-1,8.1)
    block(state,box(curb,4.633,5.104,-3.7,-3.177))
    pit(state,b,curb,9.583,-3.117,4412)
    const name=plate(b,'seventh-carlton',680,119,(c,w,h)=>{
      c.fillStyle='#226545';c.fillRect(0,0,w,h)
      label(c,'Carlton Av',w/2,66,94,w-54,'#fff','center')
    })
    b.pole('column',1.813,-3.389,1.682,.061,3.36,0x595854)
    block(state,box(curb,1.649,1.985,-3.559,-3.226))
    b.box('column',1.813,-3.389,3.233,1.393,.238,.084,0x1d4032)
    b.face(name,1.761,-3.389,3.233,1.355,.231,0)
    b.face(name,1.863,-3.389,3.233,1.355,.231,2*HALF)
  })
}

export function seventhStreet(state:Layout,b:Batch){
  const board=railBoard(b)
  const cuts=[
    streetStair(state,b,west,hall,street,clear,board,'BQ',true),
    streetStair(state,b,east,turn,curb,clear,board,'BQ',true)
  ]
  skin(state,b,corners(box(street,-42,115,-62,71)),street.h,cuts,false,1.316)
  state.rooms.push(box(street,21.165,63.373,-17.426,-11.177),box(curb,-5.852,15.139,-3.869,4.222))
  streetGrid(state,b)
}
