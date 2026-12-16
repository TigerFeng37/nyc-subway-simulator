import type {BayContext} from './nyc-bay.ts'
import {concourse,enclosedHall,paidGate,stationBooth} from './outdoor-concourse.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {gateArrow} from './union-signs.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {cream,green,iron} from './jerome-plan.ts'
import {bars,vendor} from './jerome-steel.ts'
import {bedfordTiles,bedfordBug,garden} from './jerome-north-art.ts'
import {bedfordDrop,northPlans,bedford} from './jerome-north-plan.ts'

const stone=0xb9b29e
function entrance(a:Axis,base:number){
  const {box,b,at,sign}=a
  // Three pairs of light-panelled doors below the double-T beams.
  box('cement',0,0,base/2,18.663,-base,.391,stone)
  for(const s of [-1,1]){
    box('cement',0,6.438*s,1.382,5.79,2.843,.411,stone)
    box('column',.346,s*3.893,1.935,.227,4.255,.284,green)
  }
  for(let j=-1;j<=1;j++){
    const u=j*2.226
    for(const k of [-1,1]){
      const x=u+.501*k
      box('paint',0,x,.343,.98,.673,.124,cream)
      box('paint',0,x,1.984,.98,.319,.124,cream)
      box('glass',0,x,1.248,.584,1.21,.074,0xadcad2)
      for(const t of [-1,1])box('paint',0,x+t*.397,1.247,.203,1.21,.124,cream)
      for(const y of [.901,1.194,1.521])box('paint',0,x,y,.624,.028,.128,cream)
      box('paint',0,x,1.246,.023,1.21,.128,cream)
      box('steel',0,x-k*.399,1.113,.09,.407,.181,0xbebfb9)
    }
    box('cement',0,u+1.087,1.131,.134,2.346,.226,stone)
  }
  box('cement',0,0,2.574,7.157,.83,.395,stone)
  box('rubber',.246,0,2.426,3.134,.516,.13,iron)
  sign(entryBoard(b,'Bedford Park Blvd','4'),.321,0,2.426,3.051,.495,1)
  box('cement',1.138,0,base/2,16.015,-base,2.333,0xada388)
  streetStair(a,2.282,7.284,0,8.974,0,base,green,1)
  box('cement',9.652,0,base-.139,18.613,.272,4.918,0xb5afa2)
  for(let j=-5;j<=5;j++)box('stone',9.664,j*1.625,base-.002,.013,.004,4.87,0x898274)
  for(const k of [-1,1]){
    const x=k*1.483
    member(b,'steel',at(2.057,x,1.034),at(7.413,x,base+1.034),.066,.064,0xb9bbb7)
    member(b,'steel',at(2.057,x,.65),at(7.413,x,base+.65),.053,.051,0xa2a59e)
    for(let i=0;i<=5;i++){
      const d=2.282+5.002*i/5
      box('steel',d,x,.498+base*i/5,.053,1.111,.053,0x929896)
    }
    member(b,'cement',at(2.156,4.76*k,-.715),at(7.459,4.76*k,base-.485),.447,1.282,stone)
    box('column',3.215,4.926*k,1.236+base*.19,.073,2.776,.074,iron)
    box('lamp',3.215,4.926*k,2.443+base*.19,.395,.148,.398,0xffefb6)
    box('column',3.215,4.926*k,2.584+base*.19,.56,.141,.571,green)
  }
}

export function bedfordPark(ctx:BayContext){
  const {b,id}=ctx,room=northPlans[id].houses[0]
  const {h,out,along}=concourse(ctx,bedfordDrop)
  const base=atlasGround(id)-h
  enclosedHall(ctx,bedfordDrop,{...room,door:[],base:stone,pane:0x9faca6,color:green,openEnd:1})
  const brick=exteriorSkin(b,'brick')
  const mid=(room.start+room.end)/2,len=room.end-room.start
  const shell=along(mid,0)
  shell.box('cement',0,0,base/2-.11,18.729,-base-.129,len,stone)
  for(const s of [-1,1]){
    const edge=out(mid,s*9.435,s)
    const window=(v:number,start:number,end:number,h:number,thick:number)=>{
      for(const [a,z] of [[start,-7.074],[-1.456,end]])out((a+z)/2,s*v,s)
        .box(brick,0,0,h/2,z-a,h,thick,0xe6d8b6)
      const a=out(-4.265,s*v,s)
      a.box(brick,0,0,.343,5.618,.686,thick,0xe6d8b6)
      a.box(brick,0,0,(2.225+h)/2,5.618,h-2.225,thick,0xe6d8b6)
    }
    window(9.435,room.start,room.end,3.663,.174)
    edge.box('cement',0,0,3.912,len,1.133,.236,stone)
    edge.box('column',0,0,.175,len,.31,.214,iron)
    for(const [u,k] of northPlans[id].stairs){
      const panel=out(u,s*7.127,s)
      panel.box('paint',0,0,1.231,12.357,2.407,.056,cream)
      panel.sign(garden(b,s,k),-.041,0,1.262,12.204,2.323,-1)
      for(const v of [.063,2.481])panel.box('column',0,0,v,12.374,.117,.107,green)
      // Tiled side returns follow the pitch of the two stair flights.
      for(const t of [-1,1]){
        const v=s*8.045+t*.854
        const wall=out(u,v,t)
        wall.box(brick,0,0,3.112,12.462,6.196,.044,0xefdfba)
        for(let i=0;i<4;i++){
          const a=(i+.5)/4
          const base=a*bedfordDrop+1.458
          if(base>6.212)continue
          const d=k*(a-.5)*12.447
          const window=out(u+d,v,t)
          window.sign(bedfordBug(b,(i+(k>0?1:0)+(s>0?2:0))%3),-.036,0,base,1.137,.674,-1)
        }
      }
      const closet=out(u+.317*k,8.965*s,s)
      closet.box('paint',0,0,4.382,1.208,2.155,.277,green)
      closet.box('steel',-.157,0,4.383,1.056,2.033,.051,0x878879)
      for(let j=0;j<6;j++)closet.box('column',-.192,0,4.84+j*.054,.814,.024,.042,iron)
      closet.box('steel',-.216,.421,4.277,.075,.179,.056,0xb1b4a7)
    }
    // The twelve-light blocks over the stair landings face the fare hall.
    const pane=out(-4.265,s*9.217,s)
    window(9.217,-10.206,1.676,2.633,.143)
    pane.box('glass',-.096,0,1.462,5.637,1.514,.081,0x88a8aa)
    for(let i=-9;i<=9;i++)pane.box('paint',-.171,i*.314,1.463,.043,1.558,.056,cream)
    for(let i=-2;i<=2;i++)pane.box('paint',-.17,0,1.463+i*.382,5.715,.043,.063,cream)
    pane.sign(bedfordTiles(b,s>0?'UP TOWN TRAINS':'DOWN TOWN TRAINS'),-.219,0,1.817,2.513,.477,-1)
    pane.sign(bedfordTiles(b,'B P B'),-.106,s*4.168,1.64,1.14,.422,-1)
    pane.sign(bedfordBug(b,s>0?0:1),-.092,-s*4.371,1.207,1.349,.79,-1)
  }
  const services=along(-21.998,0)
  services.box(brick,-.962,0,1.351,11.59,2.719,1.972,0xdbc89f)
  for(const k of [-1,1]){
    services.box('column',.087,k*2.91,1.036,1.11,2.072,.076,green)
    services.box('paint',.132,k*2.91,1.024,.922,2.033,.042,0x485f50)
    services.sign(bedfordTiles(b,k>0?'MEN':'WOMEN'),.048,k*2.91,2.308,1.064,.377,1)
  }
  services.sign(bedfordTiles(b,'B P B'),.054,0,1.629,1.52,.582,1)
  const check=along(11.146,0)
  paidGate(check,7.703,4,bedford,'4',gateArrow(b,bedford,0,false))
  for(const s of [-1,1])bars(along(11.146,s*5.511),3.213)
  stationBooth(along(9.925,-5.128),0,0,green)
  vendor(check,2.88,3.942)
  entrance(along(room.end,0),base)
}
