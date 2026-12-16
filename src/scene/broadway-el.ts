// IRT above Tenth Avenue and Broadway. None of these five paid areas
// allows crossing to the opposite platform. The bridges to 231 Street's
// twin street elevators and every stair meet their own control.
import {HALF,type Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {type Crossing} from './paid-station.ts'
import {box,run} from './hub-room.ts'
import {type BayContext} from './nyc-bay.ts'
import {cross} from './broadway-local-plan.ts'
import {bars,rotor,walking} from './broadway-local-control.ts'
import {wayfinding} from './union-stairs.ts'
import {reader} from './verdi-gates.ts'
import {deck,elStops,elAccess,facade,black,green,steel,cap} from './broadway-el-plan.ts'
import {elStair} from './broadway-el-stairs.ts'
import {apron,gable,parapet,staffed,timber} from './broadway-el-house.ts'
import {kingsbridgeLift} from './broadway-el-lift.ts'
import {glassBays,localGlass} from './broadway-el-art.ts'

function access(ctx:BayContext){
  elAccess(ctx)
  if(ctx.id==='104'){
    const mid=(ctx.plan.a+ctx.plan.z)/2
    for(const d of glassBays(ctx.deck.uptown))
      ctx.fare(d+(mid-ctx.deck.d)*ctx.north,'231 St',4.328,undefined,true)
  }
}

function eastHouse(state:Layout,b:Batch,id:string,edge:number,a:number,z:number,out:number){
  const {street,east}=elStops[id]
  const face=edge+.767,pair=id==='104'||id==='106'
  const doors=east.doors.filter(d=>d>a&&d<z)
  let start=a
  const intervals:[number,number][]=[]
  for(const [j,d] of doors.entries()){
    const i=east.doors.indexOf(d)
    const exit=pair?j===1:!!east.stairs[i][4]
    rotor(state,b,cross(deck,d,face,1),street,exit,'1','Uptown')
    state.rooms.push(box(deck,d-1,d+1,edge-.827,edge+.834))
    intervals.push([start,d-.967]);start=d+.967
  }
  if(id==='104'){
    const d=5.659,q=cross(deck,d,face,1)
    intervals.push([start,d-.807]);start=d+.807
    state.rooms.push(box(deck,d-.804,d+.804,edge-.819,edge+.878))
    run(state,b,q,()=>{
      for(const t of [-.802,.802]){
        b.box('steel',0,t,.598,.142,1.193,.596,steel)
        b.box('column',-.449,t,.571,.086,.984,.708,0x406079)
        state.blocks.push(box(q,-.518,.361,t-.079,t+.079))
      }
      reader(b,.297,.801,1)
      b.box('base',0,0,2.389,1.664,.409,.129,black)
      b.face(wayfinding(b,'Exit | Elevator'),-.072,0,2.389,1.591,.357,0)
    })
  }
  intervals.push([start,z])
  for(const [l,r] of intervals)if(r>l+.017)bars(state,b,deck,l,r,face,2.755,-1)
  for(const d of [a,z])parapet(state,b,cross(deck,d,0,1),edge,face,0,2.642)
  if(id==='103'){
    run(state,b,deck,()=>gable(b,a,z,edge,out,id))
    parapet(state,b,deck,a,z,out)
    const end=doors[0]===east.doors[0]?z:a
    parapet(state,b,cross(deck,end,0,1),face,out,0)
    return
  }
  const l=id==='106'?a+.217:id==='104'?6.959:east.doors[0]+1.56
  const r=id==='106'?east.doors[0]-1.38:id==='104'?z-.317:east.doors[1]-1.56
  const back=id==='104'?12.658:out-.073
  state.blocks.push(box(deck,l,r,face+.032,back))
  if(id==='104')parapet(state,b,deck,.892,z,out)
  else parapet(state,b,deck,a,id==='106'?-44.582:z,out)
  run(state,b,deck,()=>{
    gable(b,a,z,edge,out,id)
    for(const d of [l,r])run(state,b,cross(deck,d,0,1),()=>timber(b,face,back,0))
    timber(b,l,r,face+.131,true)
    timber(b,l,r,back)
    const d=(l+r)/2
    b.box('column',d,face-.057,1.129,.133,2.259,1.264,green)
    b.box('glass',d,face-.131,1.764,.052,.594,.839,0x709691)
    b.box('steel',d-.46,face-.164,.926,.115,.283,.053,steel)
    b.box('base',d,face-.151,1.372,.078,.214,1.162,black)
    b.face(wayfinding(b,'Employees Only'),d,face-.196,1.372,1.123,.193,-HALF)
  })
}

function house(state:Layout,b:Batch,ctx:BayContext){
  const {id,deck:platform}=ctx,{name,west,east}=elStops[id]
  const up=platform.uptown,k=up?1:-1,side=up?east:west
  const edge=Math.abs((platform.inward>0?platform.right:platform.left)-state.main.axis.x)
  const out=up?(id==='104'?15.987:id==='106'?13.416:id==='103'?13.17:12.986):
    id==='106'?15.315:id==='104'?16.221:15.958
  const spans=facade(id,up)
  if(id==='104')run(state,b,deck,()=>localGlass(b,k,k*edge))
  for(const [a,z] of spans){
    apron(state,b,a,z,k*edge,k*out)
    if(up)eastHouse(state,b,id,edge,a,z,out)
    else staffed(state,b,id,edge,a,z,out)
  }
  if(side.lift)kingsbridgeLift(state,b,side.lift,out)
  for(const [i,s] of side.stairs.entries()){
    const top=elStair(state,b,id,s,name,up?'To Van Cortlandt Park':'Downtown & Brooklyn')
    if(id==='106'){
      if(up){
        // The east footbridge crosses the sidewalk at the north end
        // of the staff house before it turns down towards 225 Street.
        apron(state,b,-44.582,top.v+.115,out,top.u+1.418,cap(id))
        apron(state,b,spans[0][1],top.v+.115,edge,out,cap(id))
        parapet(state,b,deck,-44.582,top.v,top.u+1.418)
        parapet(state,b,deck,spans[0][1],top.v,edge)
        for(const [d,l,r] of [[-44.582,out,top.u+1.418],[top.v,edge,top.u-1.119]])
          parapet(state,b,cross(deck,d,0,1),l,r,0)
      }
      continue
    }
    const [a,z]=spans[spans.length===1?0:i]
    const h=s[2]>0?a:z,p=Math.min(h,top.v),q=Math.max(h,top.v)
    const inner=up&&id!=='104'?edge:out-3.138
    if(q-p>.029)apron(state,b,p,q,k*inner,k*out,cap(id))
    parapet(state,b,deck,p,q,k*inner)
    if(id!=='104')parapet(state,b,deck,p,q,k*out)
    else if(i===1)parapet(state,b,deck,p,q,k*out)
    else{
      const [,,x]=side.lift!,d=side.lift![1],low=d-1.422,high=d+1.422
      if(low<p)apron(state,b,low,p,k*inner,k*out,cap(id))
      if(low>p)parapet(state,b,deck,p,low,k*out)
      if(up&&high<q)parapet(state,b,deck,high,q,k*out)
      if(!up&&high>q)state.rooms.push(box(deck,q-.32,high,k*out,x-k*1.114))
    }
    if(id==='103'&&!up)parapet(state,b,cross(deck,z,0,1),-out,-inner,0)
  }
}

export const broadwayElevated:Crossing[]=Object.keys(elStops).map(id=>({
  tracks:{[id]:{service:'1',grid:deck}},access,walking,
  daylight:()=>({outside:1,sky:1}),
  parts:[false,true].map(up=>({
    name:up?'Uptown control':'Downtown control',
    make(state,b){house(state,b,state.main.ctx.find(q=>q.deck.uptown===up)!)}
  }))
}))
