import {type Batch} from './geometry.ts'
import {type Layout,type Line} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {type BayContext} from './nyc-bay.ts'
import {type Crossing} from './paid-station.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {cross} from './broadway-local-plan.ts'
import {agent} from './broadway-local-control.ts'
import {ticketMachine} from './verdi-gates.ts'
import {cuts} from './paid-wells.ts'
import {ceramic} from './irt-surfaces.ts'
import {deck,green} from './broadway-el-plan.ts'
import {localBank} from './broadway-el-house.ts'
import {elTower} from './broadway-el-lift.ts'
import {light,dado,flock,dyckmanTile} from './broadway-el-dyckman-tile.ts'
import {dyLobby as lobby,entrance,approach} from './broadway-el-dyckman-entry.ts'

const exit='Dyckman St & Nagle Av',drop=-lobby.h,car=51.68,outer=7.441
const rear=31.071,stone=0xb4a897

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown,k=up?1:-1,{x,origin}=concourse(ctx,drop)
  const to=routeHeader(ctx,'Van Cortlandt Park','Downtown & Brooklyn','1')
  concourseStair(ctx,drop,40.012,-1,x(5.81*k),1.807,gateArrow(ctx.b,exit,0,false),to,green)
  line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  ctx.fare(car+(origin-ctx.deck.d)*ctx.north,exit,2.683,k<0?'EL178':'EL179',true)
}

function elevators(state:Layout,b:Batch){
  for(const k of [-1,1]){
    const west=k<0,x=k*outer,d=car
    const face=cross(lobby,d,x,k)
    elTower(state,b,face,west?'EL178':'EL179','Dyckman St',west?'Downtown & Brooklyn':'Van Cortlandt Park','Lobby')
    state.rooms.push(box(deck,d-1.343,d+1.343,x,k*6.068))
    run(state,b,deck,()=>{
      b.box('cement',d,k*7.237,-.063,.424,.124,2.689,stone)
      for(const s of [-1,1])b.box('column',d+s*1.325,k*7.252,1.393,.466,2.814,.062,green)
    })
  }
}

function walls(state:Layout,b:Batch){
  const west=cross(lobby,0,-outer,-1)
  const height=5.624
  // Six full bays and the last light by the stair occupy the 1906
  // Hillside elevation. EL178 stands between the two window groups.
  run(state,b,west,()=>{
    const lights=[33.593,37.862,42.134,46.403,55.771,59.414,62.796]
    const span=1.218
    for(const d of lights)light(b,0,d,span,3.716,height)
    const edges=lights.flatMap(d=>[d-span-.17,d+span+.17])
    edges.splice(8,0,car-1.133,car+1.133)
    edges.unshift(rear);edges.push(64.471)
    for(let i=1;i<edges.length;i+=2){
      const a=edges[i-1],z=edges[i],L=z-a
      b.box('cement',0,(a+z)/2,height/2,L,height,.344,stone)
      for(let h=.419;h<height;h+=.463)b.box('paint',.176,(a+z)/2,h,L,.015,.013,0x8d8170)
      b.box('paint',-.169,(a+z)/2,height-.26,L,.317,.031,green)
    }
    for(const d of [rear,35.724,39.995,44.267,48.524,53.783,57.732,61.049,64.214]){
      b.box('cement',.029,d,height/2,.371,height,.496,0xbfb29c)
      for(const y of [.362,3.705,5.464])b.box('cement',.077,d,y,.536,.185,.519,0xd6cbb7)
    }
    b.box('cement',0,car,4.207,2.251,2.829,.391,stone)
  })
  run(state,b,lobby,()=>{
    for(const [a,z] of [[rear,car-1.111],[car+1.111,60.419]]){
      b.box('cement',(a+z)*.5,outer+.19,2.778,.356,5.554,z-a,stone)
      dado(b,a,z,outer,1,5.546)
    }
    b.box('cement',car,outer+.066,4.206,.316,2.827,2.281,stone)
    b.box('cement',rear,0,2.78,2*outer,5.566,.448,0xc6b797)
    b.box('paint',rear+.241,0,3.677,2*outer,.295,.069,green)
    flock(b,rear+.254,0)
    for(const k of [-1,1]){
      b.box('column',rear+.29,k*4.593,1.157,1.336,2.326,.197,green)
      b.box('steel',rear+.419,k*4.157,1.032,.082,.22,.106,0xadb6b4)
    }
  })
}

// Beneath the running rails a dropped segmental ceiling spans between
// the deep transverse girders. The aisles along the window wall are
// much taller. Leave the raising and descending flight voids open.
function ceiling(state:Layout,b:Batch){
  run(state,b,lobby,()=>{
    const n=12,cy=3.831,length=64.387-rear
    for(let i=0;i<n;i++){
      const x=-3.89+(i+.5)*7.78/n,a=Math.atan(.058*x)
      b.box('cement',rear+length/2,x,cy+.426-.029*x*x,7.78/n+.026,.178,length,0xb2ac9c,0,0,-a)
    }
    for(const k of [-1,1]){
      for(const [a,z] of [[rear,33.715],[46.313,64.385]]){
        b.box('cement',(a+z)/2,k*5.694,5.653,3.686,.184,z-a,0xc9bfab)
      }
      b.box('cement',40.01,k*4.347,5.653,.91,.182,12.873,0xc9bfab)
      b.box('cement',40.01,k*7.171,5.653,.752,.182,12.873,0xc9bfab)
      b.box('column',rear+length/2,k*3.933,4.84,.29,1.923,length,0x818279)
      for(const y of [3.889,5.471])b.box('column',rear+length/2,k*3.933,y,.445,.101,length,green)
    }
    for(const d of [31.618,35.721,39.993,44.277,48.526,53.793,57.721,61.098,64.064]){
      b.box('column',d,0,3.805,7.869,.286,.119,0x75776f)
      for(const y of [3.656,3.94])b.box('column',d,0,y,7.986,.073,.245,0x6b6b65)
      for(const k of [-1,1]){
        b.box('column',d,k*2.492,3.513,.224,.042,.045,green)
        b.box('lamp',d,k*2.492,3.441,1.884,.053,.191,0xfff3d8)
        if(d<47&&d>32)continue
        b.box('column',d,k*5.657,5.297,3.551,.427,.183,green)
        b.box('column',d,k*5.657,5.092,3.551,.077,.283,green)
      }
    }
  })
}

function hall(state:Layout,b:Batch){
  cuts(state,lobby.h)
  state.rooms.push(box(lobby,rear+.266,64.718,-outer+.109,outer-.069))
  // Keep both mouths of the elevator flush with the glazed tile.
  for(const k of [-1,1])state.rooms.push(box(lobby,car-1.163,car+1.163,k*6.867,k*7.733))
  run(state,b,lobby,()=>{
    b.sweep(ceramic(b,'paver'),rear,64.578,[[-outer,0],[outer,0]],0xb3aa93,1.831)
    for(const x of [-3.773,3.773])b.box('granite',47.876,x,.002,.181,.007,33.296,0x625a50)
    b.box('cement',47.814,0,-1.091,outer*2,2.155,33.481,stone)
  })
  walls(state,b)
  ceiling(state,b)
  entrance(state,b)
  elevators(state,b)
  localBank(state,b,{...lobby,v:55.204},4,outer,exit,'Uptown & Downtown')
  agent(state,b,lobby,57.994,6.18,-1)
  const machines=cross(lobby,58.754,-6.813,-1)
  run(state,b,machines,()=>{
    for(const k of [-1,1])ticketMachine(b,0,k*.445,-1)
  })
  state.blocks.push(box(machines,-.273,.249,-.907,.907))
}

function retaining(state:Layout,b:Batch){
  run(state,b,deck,()=>{
    // Substation 17 adjoins the short southbound end. The number
    // tablet on the opposite wall looks across both tracks.
    b.box('cement',-80.65,-10.134,3.117,10.218,10.554,23.283,0x7e7060)
    b.sweep(ceramic(b,'brick'),-92.289,-69.013,[[-5.018,-1.239],[-5.018,8.361]],0x95553e,1.176)
    for(let j=0;j<6;j++){
      const d=-90.785+3.928*j
      b.box('cement',d,-4.893,3.572,.362,9.28,.287,0x968571)
      b.box('glass',d+1.911,-4.941,5.138,.087,3.027,2.311,0x637578)
      for(let i=-2;i<=2;i++)b.box('column',d+1.911+i*.442,-4.868,5.115,.076,3.109,.06,0x473f33)
    }
    for(const y of [2.91,7.315,8.161])b.box('cement',-80.653,-4.862,y,.429,.237,23.393,0xa29079)
    for(let i=0;i<19;i++){
      const d=-101.896+i*2.434,y=6.633-.281*i
      b.box('cement',d,7.553,y/2-1.123,.688,y+2.261,2.445,0x9d9788)
      b.box('cement',d,7.552,y+.054,.834,.168,2.467,0xbfb69f)
      b.box('base',d-1.213,7.208,y/2,.007,y,.046,0x6e685e)
    }
    dyckmanTile(b,-76.54,7.17)
    // The earthwork continues under the platform and into the hill.
    b.box('cement',-31.114,0,-4.911,14.327,7.693,124.5,0x8a8477)
    for(let d=-89;d<29;d+=5.206)
      for(const k of [-1,1])b.box('cement',d,k*7.131,-4.62,.394,8.169,.324,0x787466)
  })
}

export const dyckman:Crossing={
  tracks:{'109':{service:'1',grid:deck}},access,
  daylight:p=>({outside:p.h< -2.181&&p.v<64.404?.52:1,sky:p.h< -2.166&&p.v<64.404?.17:1}),
  parts:[{name:'Dyckman Street control house',make:hall},{name:'Nagle Avenue terrace',make:approach},
    {name:'Fort George retaining wall',make:retaining}]
}
