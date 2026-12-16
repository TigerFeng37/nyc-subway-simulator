import {type Batch,HALF,PI,random} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {type Crossing} from './paid-station.ts'
import {type Stair,deck,ground,black,steel} from './broadway-el-plan.ts'
import {elStair} from './broadway-el-stairs.ts'
import {apron,parapet} from './broadway-el-house.ts'
import {cortlandtHouse,south,north,side,iron,hip,vermilion,post} from './broadway-el-cortlandt-house.ts'
import {cross} from './broadway-local-plan.ts'
import {crew,scroll} from './broadway-el-cortlandt-crew.ts'
import {tree} from './streetscape.ts'
import {wayfinding} from './union-stairs.ts'
import {label,plate} from './union-signs.ts'

const pavement=ground('101')
const floors:Stair[]=[[65.702,-10.301,1],[107.362,-10.301,-1],[69.411,34.744,1],[106.142,34.744,-1]]
const east=36.173,west=-11.765
const xover=[86.047,89.51]

// A narrow tongue extends the island between both original stop beams.
// Only this path opens into the fare house. The boarding platform ends
// at 82 m, the two disused alighting platforms stay fenced off.
function entry(state:Layout,b:Batch){
  apron(state,b,82,south,-2.558,2.558)
  state.rooms.push(box(deck,79.332,82.476,-2.516,2.516))
  for(const s of [-1,1])parapet(state,b,deck,82,south,s*2.446)
  apron(state,b,south,north,-side,side)
  run(state,b,deck,()=>{
    for(const s of [-1,1]){
      b.box('column',84.091,1.969*s,1.58,.136,3.202,.138,iron)
      b.box('column',83.708,s,3.174,2.34,.108,5.118,hip,0,0,-.109*s)
      b.box('column',82.097,s,3.625,2.37,.13,1.98,hip,0,-.396,-.109*s)
      b.box('column',81.942,s*2.102,3.316,.184,.866,1.451,post)
      b.box('column',84.101,1.961*s,2.91,.129,.286,4.514,vermilion)
      for(let i=0;i<5;i++)
        b.box('column',84.08,1.967*s,.303+.563*i,.278,.079,.311,iron)
      b.box('lamp',84.092,s,2.974,.15,.067,1.929,0xffefd7)
      b.box('column',84.269,4.014*s,-1.278,3.11,.347,4.485,iron)
    }
  })
  cortlandtHouse(state,b)
}

// Slat-lined shelter between the east veranda and the stairs in Van
// Cortlandt Park. The road passes below a continuous steel lattice.
function bridge(state:Layout,b:Batch){
  const [a,z]=xover,d=(a+z)*.5,half=(z-a)/2,from=10.836,to=east
  const axis=cross(deck,d,0,1)
  apron(state,b,85.941,92.713,side,from)
  apron(state,b,85.907,89.646,from,to)
  parapet(state,b,axis,side,to-2.842,half+.094)
  parapet(state,b,axis,from,to-2.842,-half-.072)
  parapet(state,b,deck,85.936,89.652,to)
  parapet(state,b,deck,z,92.551,from)
  parapet(state,b,cross(deck,92.598,0,1),side,from,0)
  run(state,b,axis,()=>{
    const length=to-side
    for(let v=side;v<to;v+=.192)b.box('paint',v,0,.001,half*2+.18,.006,.182,v%1>.5?0x927157:0x80644e)
    for(const s of [-1,1]){
      const x=s*half
      b.box('column',(side+to)*.5,x,-.853,.179,1.068,length,iron)
      for(const h of [-1.389,-.276])b.box('steel',(side+to)*.5,x,h,.219,.141,length,iron)
      for(const h of [.16,1.201,2.672]){
        const a=h>2?side:from,z=h>2?to:to-2.833
        b.box('column',(a+z)*.5,x,h,.133,.092,z-a,post)
      }
      b.box('column',(side+to)*.5,x*.573,2.991,half*1.24,.138,length+.477,hip,0,0,-s*.247)
      b.box('paint',(side+to)*.5,x*.516,2.911,half*1.122,.043,length+.377,0xb58e72,0,0,-s*.247)
      b.box('column',(side+to)*.5,x*1.132,2.664,.166,.252,length+.553,vermilion)
      for(let j=0;j<44;j++){
        const lo=side+length*j/44,hi=lo+length/44
        const low=j%2?-1.323:-.31
        b.rod('column',b.coord(lo,x+s*.137,low),b.coord(hi,x+s*.137,-1.633-low),.05,iron,.059)
      }
    }
    b.box('column',(side+to)/2,0,3.291,.13,.119,length+.527,hip)
    for(let j=0;j<=10;j++){
      const d=side+.113+(length-.252)*j/10
      b.box('column',d,0,2.637,half*2,.108,.126,post)
      if(j%2)b.box('lamp',d,0,2.513,1.655,.038,.129,0xfff3d9)
      for(const k of [-1,1]){
        const x=half*k
        if(d<33.051){
          b.box('column',d,x,1.34,.118,2.774,.111,vermilion)
          b.box('column',d,x,.261,.229,.52,.211,post)
          b.box('column',d,k*(half-.294),2.387,.91,.097,.094,post,0,0,.691*k)
        }
      }
    }
  })
  run(state,b,deck,()=>{
    b.box('column',91.014,9.066,2.978,3.833,.236,3.31,hip)
    b.box('column',91.978,10.572,1.467,.174,3.038,.186,vermilion)
    b.box('base',90.881,10.114,2.376,.152,.352,2.413,black)
    b.face(wayfinding(b,'Exit Van Cortlandt Park'),90.881,10.034,2.372,2.312,.314,-HALF)
  })
}

function steelwork(state:Layout,b:Batch){
  run(state,b,pavement,()=>{
    const h=-pavement.h
    for(const [d,x,w] of [[87.426,-7.881,1.671],[88.131,7.273,1.63],[88.131,13.043,1.63],[87.798,32.534,1.597]]){
      for(const k of [-1,1]){
        const p=d+k*w
        b.pole('column',p,x,(h-1.015)/2,.173,h-1.029,iron)
        for(const [y,r,t] of [[.321,.364,.658],[.758,.295,.228],[.954,.238,.173],
          [h-1.773,.241,.119],[h-1.622,.311,.206],[h-1.393,.363,.32]]){
          b.pole('column',p,x,y,r,t,iron)
        }
        b.rod('column',b.coord(p,x,1.408),b.coord(d-k*w,x,h-1.849),.059,iron,.083)
        b.rod('column',b.coord(p,x,h-2.927),b.coord(p,x+k*1.631,h-1.139),.073,iron,.121)
      }
      b.box('column',d,x,h-1.078,.651,.447,2*w+.733,iron)
    }
    const marker=plate(b,'cortlandt-clearance',340,118,(p,w,h)=>{
      p.fillStyle='#f3bd38';p.fillRect(0,0,w,h)
      label(p,'12′–4″',w/2,h/2,85,w-64,'#151415','center')
    })
    b.box('column',89.695,22.732,h-1.247,1.827,.661,.095,black)
    b.face(marker,89.747,22.732,h-1.247,1.769,.596,PI)
    const rng=random(1908242)
    for(let i=0;i<23;i++){
      const p=b.coord(56.331+i*2.722,38.961+9.461*rng(),-.639)
      tree(b,p.x,p.y,p.z,11.158+rng()*5.714,rng,'mid',10.438)
    }
  })
}

function stairs(state:Layout,b:Batch){
  for(const stair of floors)elStair(state,b,'101',stair,'242 St','Downtown & Brooklyn',2.274)
  apron(state,b,82.197,90.867,west,-8.793,hip)
  apron(state,b,85.822,90.867,-8.793,-side,hip)
  parapet(state,b,deck,82.197,90.867,west)
  parapet(state,b,deck,82.197,85.849,-8.793)
  parapet(state,b,cross(deck,90.867,0,1),-8.873,-side,0)
  parapet(state,b,cross(deck,85.822,0,1),-8.873,-side,0)
  // The new west shaft is still a construction site. Do not offer
  // a working car until it appears in the in-service inventory.
  run(state,b,pavement,()=>{
    const d=92.378,x=-8.271,height=12.621
    b.box('cement',d,x,height/2,2.636,height,2.859,0x8d9497)
    for(const s of [-1,1]){
      b.box('column',d,x+s*1.316,height/2,.115,height,2.935,0x384e51)
      for(let y=.283;y<height;y+=2.019)b.box('steel',d,x+s*1.378,y,.073,.109,3.111,steel)
      b.box('column',d,x+s*1.756,1.241,.104,2.484,3.613,0x1e5641)
      b.box('column',d+s*1.774,x,1.241,3.588,2.484,.091,0x1e5641)
    }
    b.box('base',d+1.831,x,1.572,2.344,.482,.063,black)
    b.face(wayfinding(b,'Elevator construction'),d+1.873,x,1.572,2.275,.442,PI)
  })
  bridge(state,b)
  steelwork(state,b)
}

export const cortlandt:Crossing={
  tracks:{'101':{service:'1',grid:deck}},
  access(ctx){
    const m=(ctx.deck.left+ctx.deck.right)/2,d=ctx.deck.d-72.795*ctx.north
    for(const k of [-1,1])ctx.blocks.push({a:d-.094,z:d+.094,l:m+1.877*k-.11,r:m+1.877*k+.11})
  },
  daylight:()=>({outside:1,sky:1}),
  parts:[{name:'Van Cortlandt Park control house',make:entry},
    {name:'Broadway footbridge',make:stairs},{name:'Crew quarters',make:crew},{name:'East scroll',make:scroll}]
}
