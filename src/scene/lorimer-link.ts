// Metropolitan Avenue and Union Avenue. Positive v is along the G to
// Queens. The L bends across this grid and has four recessed entrances.
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {position,avenue,roomFrame,type Layout,type Axis,type Line} from './hub-plan.ts'
import {at,box,blade,run} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'
import {lobby,girders} from './paid-halls.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {lorimerVestibules,vestibuleCuts} from './canarsie-vestibule.ts'
import type {Crossing} from './paid-station.ts'

// G's platforms are some 18 metres north of the GTFS pin. Distances to
// the P stair pairs come from OSM 514856524 through 514856527.
const origin=17.84,g=-5.609,transfer=-1.414,cross=-4.439,landing=-3.37
const level=3.199,lower=2.72,tile=0x4d8062
const stub=80.94,ramp=87.606,high=3.98
const width=10.956
const turn=82.704,under=86.215,aisle=-6.557,rise=stairRun(transfer-cross)
const forkEnd=104.723
const gate='to-L10'

function access(ctx:BayContext,line:Line){
  if(line.id==='L10'){
    lorimerVestibules(ctx,line)
    return
  }
  const up=ctx.deck.uptown,k=up?1:-1
  const title=up?'Queens':'Church Av'
  const north=wells(ctx,line,transfer,level,title,'G',gate)
  north.stairs((up?95.75:95.85)-origin,1,2.199,.559*k)
  north.stairs((up?70.85:70.7)-origin,1,2.121,.578*k)
  north.ride(39.439,1,up?'EL780':'EL781',.631*k,2.222)
  const south=wells(ctx,line,transfer,level,title,'G',undefined,'Exit Powers St & Hope St')
  south.stairs(-77.535,-1,2.115,.595*k)
}

// Hold the west end tangent once each side passage has left the tracks.
// Axis d is the original chainage west of Lorimer's platform centre.
export function westOfLorimer(line:Line,h:number){
  const {axis,ctx:[{north}]}=line
  const u=position(axis,axis.d+80*north,axis.x)
  const v=position(axis,axis.d+81*north,axis.x)
  return {...roomFrame(u.u,u.v,h,Math.atan2(v.u-u.u,v.v-u.v)),d:80}
}

function lorimer(state:Layout,b:Batch){
  const line=state.lines.get('L10')!
  const {axis}=line
  // These floor tiles belong to the platform batch. Keep the reveal
  // and side passages walkable right through the opening in the wall.
  for(const ctx of line.ctx){
    const {inward:k,left,right}=ctx.deck
    const x=k>0?right:left
    for(const q of vestibuleCuts(ctx)){
      state.rooms.push(box(axis,q.a,q.z,x-.957*k,x+3.49*k))
      const n=(q.west?1:-1)*ctx.north,d=n>0?q.z:q.a
      state.rooms.push(box(axis,d-.861*n,d+.766*n,x+k*.38,x+k*3.15))
      if(!q.west){
        const rear=n>0?q.a:q.z
        state.rooms.push(box(axis,rear+.72*n,rear-.837*n,x+.678*k,x+2.821*k))
      }
    }
  }
  const q=roomFrame(124.185,109.476,high,-82.8924*Math.PI/180)
  const hall=box(q,-73.11,-38.946,-15.996,15.996)
  lobby(state,b,line,hall,3.157,{...cuts(state,high),band:0xb06b3b,
    open:[{k:2,d:2.613,w:17.675,exit:'Lorimer St & Metropolitan Av',lanes:7,lift:'EL776'},
      {k:-1,d:-56.592,w:7.819,exit:'Lorimer St',lanes:3}],
    lights:[-13.74,-6.434,-2.391,2.391,6.434,13.74],breaks:[-66.41,-46.559]})
  girders(state,b,line,hall,3.157,0x41655b,[-5.629,5.629],-70.821,5.334)
  run(state,b,q,()=>{
    for(const u of [-66.41,-46.559])for(const k of [-1,1])
      blade(b,u,k*3.37,3.157,3.073,wayfinding(b,'Exit Lorimer St'),
        wayfinding(b,k>0?'Manhattan':'Canarsie','L'))
  })
  return [{axis:q,a:-69.876,z:-42.532,lanes:[-3.487,-1.102,1.102,3.487],spacing:12.779}]
}

// An inclined stair corridor in its own frame, open on both ends. The
// short first flight dips under the L. The longer flight rises toward G.
function corridorStair(state:Layout,b:Batch,line:Line,q:Axis,d:number,x:number,w:number,to:number){
  const ctx=line.ctx[0],delta=to-q.h,length=stairRun(delta)
  run(state,b,q,()=>{
    const bank=accessBay(b,0,x,0,lower,1,ctx.labels,0x3d5c53,false,false,false,true)
    bank.stair(d+length/2,1,w,'',delta,0,false,undefined,'openBelow')
    const o=bank.openings[0]
    line.flights.push({ctx,o,axis:q,from:q.h,to,divided:false})
    for(const k of [-1,1]){
      const u=x+k*w/2
      b.sweep(porcelain(b),d,d+length,[[u,-.043,.44],[u,1.556,1.17],[u,delta+lower,.674]],0xf2f1e5,1.827)
    }
    const tilt=Math.atan2(delta,length)
    b.box('cement',d+length/2,x,lower+delta/2+.045,w,.123,Math.hypot(length,delta)+.016,0xc5c0b9,0,tilt)
    for(const t of [.19,.81]){
      b.box('column',d+length*t,x,lower+delta*t-.077,w-.164,.129,.313,0x5b5551,0,tilt)
      b.box('lamp',d+length*t,x,lower+delta*t-.148,w-.323,.028,.205,0xf2f6ee,0,tilt)
    }
  })
}

function crossunder(state:Layout,b:Batch){
  const line=state.lines.get('L10')!
  const lowerAxis=westOfLorimer(line,cross),head=westOfLorimer(line,landing)
  const top=westOfLorimer(line,transfer)
  const north=7.516,bottom=north-stairRun(landing-cross)
  // The L end of this stair is a side vestibule, not an opening in the
  // track slab. Both landings turn toward the crossunder.
  lobby(state,b,line,box(head,stub,85.119,north,11.359),lower,{
    band:0xba7226,open:[{k:-2,d:9.741,w:2.85},{k:-1,d:turn,w:2.36}],
    lights:[7.984,11.044]})
  const step=roomFrame(lowerAxis.u,lowerAxis.v,cross,Math.atan2(head.s,head.c)+HALF)
  step.x=-80
  corridorStair(state,b,line,step,bottom,-turn,2.36,landing)
  lobby(state,b,line,box(lowerAxis,80.603,under,-8.187,bottom),lower,{
    band:tile,open:[{k:1,d:turn,w:2.36},{k:2,d:aisle,w:2.637}],
    lights:[-7.786,-3.693,.621,3.653]})
  corridorStair(state,b,line,lowerAxis,under,aisle,2.637,transfer)
  run(state,b,lowerAxis,()=>{
    blade(b,85.438,aisle,lower,2.241,connector(b,'to-G29'),wayfinding(b,'Manhattan','L'))
  })
  // The opposite side has a 13.5 m ramp. Keep its terminal wall and
  // turn the accessible-looking but steep ramp into the outer aisle.
  lobby(state,b,line,box(top,ramp,90.378,-14.935,-8.262),lower,{
    band:0xbb7626,lights:[-14.13,-11.79,-8.571],
    open:[{k:-2,d:-9.741,w:2.88},{k:2,d:-13.108,w:3.654}]})
  lobby(state,b,line,box(top,90.378,under+rise,-14.935,-11.281),lower,{
    open:[{k:-2,d:-13.108,w:3.654},{k:2,d:-13.108,w:3.654}],lights:[-13.108],band:tile})
  lobby(state,b,line,box(top,under+rise,forkEnd,-14.935,-4.833),lower,{
    open:[{k:-2,d:-13.108,w:3.654},{k:-2,d:aisle,w:2.637},
      {k:2,d:-9.884,w:10.102}],lights:[-13.035,-9.884,-6.577],band:tile})
  run(state,b,top,()=>{
    const toward=connector(b,'to-G29')
    for(const [d,x,to] of [[94.322,-6.674,'Manhattan'],[94.322,-13.188,'Canarsie']] as const)
      blade(b,d,x,lower,2.827,toward,wayfinding(b,to,'L'))
    b.face(toward,90.311,-9.772,1.783,2.121,.473,0)
  })
  const axis=avenue(transfer)
  const northCorner=at(top,forkEnd,-4.833),southCorner=at(top,forkEnd,-14.935)
  const center=(northCorner[1]+southCorner[1])/2
  linkHall(state,b,[[width,center-4.629],[width,center+4.629],northCorner,southCorner],transfer,lower,
    wayfinding(b,'Manhattan & Canarsie','L'),wayfinding(b,'Union Av','G'),tile)
  const ind=state.lines.get('G29')!
  const q=box(axis,40.532,center+8.238,-width,width)
  const test=(line:Line,o:Line['flights'][number])=>position(line.axis,(o.o.a+o.o.z)/2,line.axis.x).v>0
  const stairs=cuts(state,transfer,(a,v)=>a===ind&&test(a,v))
  lobby(state,b,ind,q,level,{...stairs,band:tile,open:[
    {k:2,d:-1.278,w:15.114,exit:'Metropolitan Av & Union Av',lift:'EL779',lanes:6},
    {k:-1,d:center-1.748,w:8.625,exit:'Union Av',lanes:3},
    {k:1,d:center,w:9.258}],lights:[-9.376,-3.865,0,3.865,9.376],breaks:[66.248,92.257,center]})
  girders(state,b,ind,q,level,0x355c57,[-5.376,5.366],42.459)
  run(state,b,axis,()=>{
    for(const d of [66.248,92.257,center])blade(b,d,0,level,3.99,
      wayfinding(b,'Exit Metropolitan Av','L'),connector(b,'to-G29'))
  })
  const southern=box(axis,-97.132,-47.231,-width,width)
  lobby(state,b,ind,southern,level,{...cuts(state,transfer,(a,v)=>a===ind&&!test(a,v)),band:tile,
    open:[{k:-2,d:0,w:12.342,exit:'Powers St & Hope St',lanes:5}],lights:[-8.572,-2.676,2.676,8.572]})
  girders(state,b,ind,southern,level,0x355c57,[-5.376,5.366],-93.237)
  return [{axis,a:43.771,z:center+3.259,lanes:[-3.463,-1.619,0,1.619,3.463],spacing:16.966}]
}

export const metropolitan:Crossing={
  tracks:{G29:{service:'G',grid:roomFrame(0,origin,g)},
    L10:{service:'L',grid:roomFrame(124.185,109.476,0,-82.8924*Math.PI/180),curved:true}},
  access,
  parts:[
    {name:'Union Avenue and Crosstown',make:crossunder,show:p=>p.u<122},
    {name:'Lorimer Street mezzanine',make:lorimer,show:p=>p.u>37},
    {name:'Elevators',make:stationLifts}
  ]
}
