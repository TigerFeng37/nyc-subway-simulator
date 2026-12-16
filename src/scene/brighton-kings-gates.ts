import type {Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {street} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {readerLane} from './outdoor-ocean-walk.ts'
import {controlEntry,towardExit} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {bars,facing,green,ground,navy,silver,wheel,type House} from './sheepshead-plan.ts'
import {highway,highwayNorth,avenueMhouse,mNorth,mPass,quentin,west,house} from './brighton-kings-plan.ts'

const pitch=1.217

function fareBlock(state:Layout,axis:Axis,d:number,l:number,r:number){
  state.blocks.push(box(axis,d-.786,d+.786,l,r))
}

// Six pilot gates, with the middle leaf pair held open along each
// reader. Closed glazed leaves and the posts share the same barriers.
function pilot(state:Layout,b:Batch){
  const d=highway.gate,a=facing(b,d,0,1)
  const title=controlEntry(b,'BQ'),exit=towardExit(b,'Kings Hwy')
  for(let i=-2;i<=4;i++){
    const x=(i-.5)*pitch
    b.box('steel',d,x,.537,.191,1.08,1.447,silver)
    b.box('column',d,x,.121,.224,.247,1.478,navy)
    b.box('paint',d,x,1.083,.198,.097,1.441,navy)
    b.box('steel',d,x,1.334,.093,1.064,.126,silver)
    for(const k of directions){
      b.box('rubber',d+k*.513,x,1.187,.184,.197,.38,0x1f2831)
      b.box('strip',d+k*.546,x,1.298,.113,.015,.146,0x537faf)
      b.box('strip',d+k*.723,x,.917,.119,.204,.026,0x33e596)
    }
    fareBlock(state,ground,d,x-.102,x+.102)
    if(i===4)continue
    const v=x+pitch/2
    for(const k of directions){
      const edge=v+k*.287
      if(!i)continue
      b.box('glass',d,edge,.915,.49,1.652,.066,0x81b9c9)
      for(const y of [.116,.907,1.734])b.box('column',d,edge,y,.493,.041,.071,navy)
      b.box('column',d,v+k*.054,.914,.028,1.672,.081,navy)
      b.box('paint',d,edge,.925,.417,.083,.076,0xf5c82c)
    }
    if(i)state.blocks.push(box(ground,d-.047,d+.047,v-.537,v+.537))
  }
  for(const [l,r] of [[-8.283,-2.5*pitch],[3.5*pitch,highway.half]]){
    bars(b,d,l,r)
    fareBlock(state,ground,d,l,r)
  }
  for(const x of [-2.97,4.219])b.box('column',d,x,1.177,.114,2.359,.122,green)
  a.box('column',0,-.608,2.354,7.382,.388,.148,navy)
  a.sign(title,.078,-.608,2.355,2.962,.372,1)
  a.sign(exit,-.078,-.608,2.355,2.962,.372,-1)
}

export function conventional(state:Layout,b:Batch,axis:Axis,d:number,k:number,x:number,
                      left:number,right:number,routes:string,title:string,n:number,high?:number){
  const a=facing(b,d,x,k),entry=controlEntry(b,routes),exit=towardExit(b,title)
  for(const s of directions){
    const count=s>0?Math.ceil(n/2):Math.floor(n/2)
    const width=Math.max(2.574,count*.953+.834)
    const v=s*(.641+width/2)
    gateLine(a,0,-k*v,width,count,entry,exit)
    const end=x+s*(.641+width)
    const l=s>0?end:left,r=s>0?right:end
    if(high!==undefined&&l<high-.756&&high+.756<r){
      wheel(b,d,high)
      bars(b,d,l,high-.756)
      bars(b,d,high+.756,r)
      const p=facing(b,d,high,k)
      p.box('paint',0,0,2.405,1.587,.337,1.583,navy)
      p.sign(entry,.807,0,2.405,1.552,.293,1)
      p.sign(exit,-.807,0,2.405,1.552,.293,-1)
    }else bars(b,d,l,r)
    fareBlock(state,axis,d,x+s*.465,s>0?right:left)
  }
  readerLane(a,0,routes,exit,entry)
}

function westRotor(state:Layout,b:Batch,h:House){
  const {gate:d,out:k,half:w}=h
  const a=facing(b,d,west,k)
  const no=wayfinding(b,'No Entry'),exit=towardExit(b,h.name)
  if(h===highway)bars(b,d,-w,-10.248)
  else wheel(b,d,-10.955)
  for(const s of directions){
    const v=west+s*.653
    b.box('column',d,v,2.23,.148,.206,1.468,green)
    for(let i=0;i<7;i++)b.pole('steel',d+.658*Math.cos(Math.PI*i/6),v+s*.16*Math.sin(Math.PI*i/6),1.092,.029,2.155,silver)
  }
  readerLane(a,0,h===highway?'BQ':'Q',exit,no)
  bars(b,d,west+.66,-8.23)
  fareBlock(state,ground,d,-w,west-.48)
  fareBlock(state,ground,d,west+.48,-8.23)
}

function highWheels(state:Layout,b:Batch){
  const {gate:d,half:w}=highwayNorth,a=facing(b,d,0,-1)
  const entry=controlEntry(b,'BQ'),exit=towardExit(b,'Kings Hwy')
  for(const k of directions){
    const v=k*1.516
    wheel(b,d,v)
    bars(b,d,k>0?2.284:-w,k>0?w:-2.284)
    fareBlock(state,ground,d,k*.47,k*w)
    b.box('paint',d,v,2.404,1.581,.315,1.671,navy)
    a.sign(entry,.843,v,2.406,1.515,.288,1)
    a.sign(exit,-.843,v,2.406,1.515,.288,-1)
    for(let j=-3;j<=3;j++)b.pole('steel',d+j*.204,k*.621,1.17,.019,2.32,silver)
  }
  readerLane(a,0,'BQ',exit,entry)
}

function booth(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number){
  stationBooth(facing(b,d,x,k),0,0,green)
  state.blocks.push(box(axis,d-1.146,d+1.146,x-1.182,x+1.182))
}

export function turnstiles(state:Layout,b:Batch){
  const id=state.main.id,h=house(id)
  run(state,b,ground,()=>{
    if(id==='D35'){
      pilot(state,b)
      highWheels(state,b)
    }else{
      conventional(state,b,ground,h.gate,h.out,0,-8.23,h.half,'Q',h.name,id==='D37'?4:5)
      if(id==='D34'){
        const {gate:d,half:w}=mNorth
        conventional(state,b,ground,d,-1,mPass,3.791,w,'Q',h.name,3)
      }
    }
    westRotor(state,b,h)
    booth(state,b,ground,h.gate+h.out*2.038,h===avenueMhouse?-5.452:5.727,h.out)
  })
  if(id==='D35'){
    const axis=street(0)
    run(state,b,axis,()=>{
      conventional(state,b,axis,21.3,1,-quentin,37.71,51.752,'BQ','Quentin Rd',5)
      booth(state,b,axis,23.309,-quentin-5.117,1)
    })
  }
}
