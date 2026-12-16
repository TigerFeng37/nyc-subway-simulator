// The locals north of the two-level stretch under Central Park West.
// Some banks are at platform level and intentionally do not connect
// across the tracks. The south concourse at Cathedral Parkway does.
import {details,harlemIds,type Harlem} from '../nyc-ind-harlem.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {type Axis,type Layout,local,position} from './hub-plan.ts'
import {run,blade,box} from './hub-room.ts'
import type {Crossing} from './paid-station.ts'
import {paidHall} from './hub-paid.ts'
import {cuts,wells} from './paid-wells.ts'
import {mixed,track} from './mixed-station.ts'
import {wayfinding} from './union-stairs.ts'
import {vending,queensBank} from './queens-fares.ts'
import {cross} from './broadway-local-plan.ts'
import {edge} from './broadway-local-halls.ts'
import {agent,bars,rotor} from './broadway-local-control.ts'
import {streetFlight} from './ind-west-street.ts'
import {commission} from './ind-harlem-art.ts'
import {sidewalk} from './ind-harlem-street.ts'

const roof=2.898,rise=3.912,lowerRoof=3.569
const black=0x23272b
const entries=(k:number)=>k>0?'Uptown & The Bronx':'Downtown & Brooklyn'
const lower:Partial<Record<Harlem,[number,number][]>>={
  A10:[[-75.351,-1],[-55.672,1],[-34.293,-1]],
  A11:[[-8.418,1],[19.123,1]],
  A17:[[-57.11,-1],[-21.126,1]]
}

function panels(state:Layout,b:Batch,q:Axis,a:number,z:number,x:number,h:number,k:number,esi:boolean){
  if(z-a<.006)return
  if(!esi)return bars(state,b,q,a,z,x,h,k)
  state.blocks.push(box(q,a,z,x-.077,x+.077))
  const n=Math.ceil((z-a)/1.636),w=(z-a)/n
  run(state,b,q,()=>{
    for(let i=0;i<=n;i++){
      const d=a+w*i
      b.box('column',d,x,h/2,.118,h,.117,black)
      if(i===n)break
      b.box('glass',d+w/2,x,h/2,.061,h-.264,w-.098,0x7daebb)
      b.box('steel',d+w/2,x,1.148,.079,.041,w-.098,0xc4d1c9)
    }
    for(const y of [.109,h-.109])b.box('column',(a+z)/2,x,y,.134,.217,z-a,black)
  })
}
function aisle(state:Layout,b:Batch,q:Axis,h:number,a:number,z:number,x:number,tint:number){
  for(let d=a;d<z;d+=4.572){
    state.blocks.push(box(q,d-.172,d+.172,x-.178,x+.178))
    b.box('column',d,x,h/2,.188,h,.132,tint)
    for(const k of [-1,1])b.box('column',d,x+k*.116,h/2,.047,h,.281,tint)
    b.box('steel',d,x,.143,.36,.286,.351,0x575959)
    b.box('column',d,x,h-.153,.378,.305,.386,tint)
    b.box('column',d,x,h-.175,3.772,.344,.177,tint)
  }
}
function seat(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number){
  state.blocks.push(box(axis,d-1.508,d+1.508,x-.359,x+.359))
  for(let i=0;i<7;i++){
    b.box('base',d,x+k*(.274-.091*i),.472,.081,.072,2.982,i%3===1?0xbe854c:0x9a5a31)
    b.box('base',d,x-k*.267,.583+i*.092,.076,.083,2.982,i%2?0xbb7f45:0x985831)
  }
  for(const u of [-1.438,-.469,.469,1.438]){
    b.box('column',d+u,x,.358,.441,.674,.046,black)
    b.box('steel',d+u,x,.694,.597,.057,.061,0xb0b6b2)
  }
}

// Where the station is shallow the fare controls share the train room
// floor. A full staircase rises from the lobby directly to each curb.
function separate(id:Harlem,state:Layout,b:Batch,q:Axis){
  const {routes,street,heads,edges,controls,tint,modern}=details(id)
  for(const c of controls){
    const {k,d,w,exit,low,high,counters,booth,rotors,machines}=c
    const e=edges[c.reach],back=k<0?e.l:e.r,x=edge(state,k),at=x+k*1.451
    const above=e.heads.map(j=>streetFlight(state,b,q,heads[j],street,lowerRoof,tint))
    const n=Math.ceil(Math.abs(back-x)/4.344)
    const lights=Array.from({length:n},(_,i)=>x+(i+.5)*(back-x)/n)
    paidHall(state,b,box(q,low,high,x,back),lowerRoof,[],above,[[-k,d-w/2,d+w/2]],lights,tint)
    const t=entries(k)
    if(rotors){
      if(k<0)agent(state,b,q,81.241,back+1.464,1,true)
      for(let j=0;j<rotors;j++){
        const offset=d+(j-(rotors-1)*.5)*1.894
        rotor(state,b,cross(q,offset,at,k),exit,false,routes,t)
      }
    }else queensBank(state,b,cross(q,d,at,k),0,-w/2,w/2,1,exit,routes,lowerRoof,
      counters,booth?'Station Agent':'',0,t)
    const half=rotors?rotors*.947:w/2
    panels(state,b,q,low,d-half,at,lowerRoof,k,modern)
    panels(state,b,q,d+half,high,at,lowerRoof,k,modern)
    if(machines)vending(state,b,q,d-k*.485,back-k*.641,-k,machines)
    run(state,b,q,()=>{
      if(id==='A17'){
        b.face(commission(b,id,0),32.431,back+.14,1.554,12.292,1.728,HALF)
        seat(state,b,q,35.601,back+.61,1)
        aisle(state,b,q,lowerRoof,29.341,49.673,-22.574,black)
      }
      if(id==='A16')aisle(state,b,q,lowerRoof,low+4.233,d-6.714,k*19.774,tint)
      for(const j of e.heads){
        const s=heads[j],u=s.d+(s.angle?1:-1)*16.412
        if(u<=low+1.7||u>=high-1.7)continue
        const sign=wayfinding(b,'Exit '+exit),trains=wayfinding(b,t,routes)
        blade(b,u,s.x,lowerRoof,2.716,s.angle?trains:sign,s.angle?sign:trains)
      }
    })
  }
}

function concourse(id:Harlem,state:Layout,b:Batch,m:Axis){
  if(id!=='A10'&&id!=='A11'&&id!=='A17')return
  const {heads,street,routes,tint,modern}=details(id)
  const {holes}=cuts(state,m.h)
  const stairs=heads.map((s,i)=>id==='A17'&&!i?null:streetFlight(state,b,m,s,street,roof,tint))
  const by=(a:number,z:number)=>holes.filter(o=>{
    const d=local(m,position(o.axis,(o.a+o.z)/2,(o.l+o.r)/2)).d
    return d>a&&d<z
  })
  if(id==='A10'){
    const half=8.512,seam=-64.722,south=-87.42,north=-21.421
    paidHall(state,b,box(m,-132.52,seam,-29.329,23.427),roof,by(-132.52,seam),[stairs[1]!,stairs[2]!],
      [[2,-half,half]],[-27.274,-22.649,-17.413,-12.37,-6.314,-2.548,2.548,6.314,12.37,16.67,21.452],tint)
    paidHall(state,b,box(m,seam,-9.297,-18.662,half),roof,by(seam,0),[stairs[0]!],
      [[-2,-half,half]],[-16.704,-12.738,-6.314,-2.548,2.548,6.314],tint)
    for(const k of [-1,1])panels(state,b,m,south,seam,k*half,roof,k,true)
    panels(state,b,m,seam,north,-half,roof,-1,true)
    queensBank(state,b,m,south,-half,half,-1,heads[1].street,routes,roof,4,'Station Agent')
    queensBank(state,b,m,north,-half,half,1,heads[0].street,routes,roof,4)
    vending(state,b,m,-99.192,-28.629,1,1)
    vending(state,b,m,-28.965,-17.962,1,1)
    run(state,b,m,()=>{
      for(const k of [-1,1])aisle(state,b,m,roof,-81.731,-26.941,k*3.221,black)
      b.face(commission(b,id,2),-9.452,-4.521,1.516,10.223,2.061,0)
      b.face(commission(b,id,3),-132.365,.424,1.516,10.223,2.061,PI)
      seat(state,b,m,-39.566,-17.976,1)
      for(const d of [-78.718,-60.412,-42.124,-29.327])
        blade(b,d,0,roof,3.418,wayfinding(b,'Exit 162 St'),wayfinding(b,'Exit 161 St|24-hour booth'))
    })
  }else if(id==='A11'){
    const half=8.513,seam=3.217,north=37.823
    paidHall(state,b,box(m,-19.851,seam,-half,half),roof,by(-20,seam),[],[[2,-half,half]],
      [-6.383,-2.976,2.976,6.383],tint)
    paidHall(state,b,box(m,seam,71.014,-26.521,25.064),roof,by(seam,72),stairs.flatMap(q=>q?[q]:[]),
      [[-2,-half,half]],[-24.612,-19.027,-14.515,-9.893,-6.383,-2.976,2.976,6.383,9.893,14.515,19.027,23.123],tint)
    for(const k of [-1,1])bars(state,b,m,seam,north,k*half,roof,k)
    queensBank(state,b,m,north,-half,half,1,heads[0].street,routes,roof,5,'Station Agent')
    vending(state,b,m,43.493,-25.847,1,1)
    run(state,b,m,()=>{
      for(const k of [-1,1])aisle(state,b,m,roof,-14.826,32.443,k*3.074,tint)
      const ext=wayfinding(b,'Exit 155 St|St Nicholas Av'),downtown=wayfinding(b,'Downtown',routes)
      const uptown=wayfinding(b,'Uptown',routes)
      for(const d of [-1.418,13.292,29.12]){
        blade(b,d,-5.341,roof,2.856,ext,downtown)
        blade(b,d,5.341,roof,2.856,ext,uptown)
      }
    })
  }else{
    const half=12.71,south=-71.944,north=-10.63
    paidHall(state,b,box(m,-82.313,north,-25.734,20.836),roof,holes,[stairs[1]!,stairs[2]!],[],
      [-23.728,-19.09,-14.518,-9.946,-5.374,-1.802,1.802,5.374,9.946,14.518,19.09],tint)
    for(const k of [-1,1])panels(state,b,m,south,north,k*half,roof,k,modern)
    queensBank(state,b,m,south,-half,half,-1,heads[1].street,routes,roof,4,'Station Agent')
    vending(state,b,m,-69.728,-25.036,1,1)
    run(state,b,m,()=>{
      for(const k of [-1,1])aisle(state,b,m,roof,-65.175,-14.752,k*5.936,black)
      b.face(commission(b,id,1),north-.149,-.557,1.502,12.866,1.976,0)
      b.face(commission(b,id,2),-82.17,5.994,1.513,12.864,1.977,PI)
      seat(state,b,m,-33.922,-25.078,1)
      const exit=wayfinding(b,'Exit 109 St|24-hour booth')
      for(const d of [-64.722,-45.721,-29.716]){
        blade(b,d,-8.971,roof,3.112,wayfinding(b,'Downtown & Brooklyn',routes),exit)
        blade(b,d,8.971,roof,3.112,wayfinding(b,'Uptown & The Bronx',routes),exit)
      }
    })
  }
}

function make(id:Harlem):Crossing{
  const {name,site,controls,routes}=details(id)
  const pair=track(site,id,'C'),q=pair.grid,upper={...q,h:q.h+rise}
  return {
    tracks:{[id]:pair},...mixed(site,[]),
    access(ctx,line){
      const k=ctx.deck.uptown?1:-1
      for(const c of controls)if(c.k===k)ctx.fare(c.d,c.exit,c.w,undefined,true)
      for(const [d,dir] of lower[id]??[]){
        const title=id==='A10'?d< -61?'Exit 161 St':'Exit 162 St':id==='A11'?'Exit 155 St':'Exit 109 St'
        wells(ctx,line,upper.h,roof,entries(k),routes,undefined,title).stairs(d,dir,1.826,k*.713)
      }
    },
    parts:[
      {name:name+' │ fare controls',make(state,b){separate(id,state,b,q);concourse(id,state,b,upper)}},
      {name:name+' │ street',make:(state,b)=>sidewalk(id,state,b,q,upper),
        show:p=>p.h>(id==='A10'||id==='A11'?upper.h-.372:q.h+.182)}
    ]
  }
}
export const harlem=harlemIds.map(make)
