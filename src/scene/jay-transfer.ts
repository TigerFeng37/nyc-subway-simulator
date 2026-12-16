// Willoughby Street, looking west toward Jay. The R has two separate
// mezzanines. The eastern one serves Lawrence and Bridge streets. Even
// inside fare control, changing trains entails walking along the island.
import {HALF,type Batch,type ProfilePoint} from './geometry.ts'
import {roomFrame,type Layout,type Line} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {incline,spanFlight} from './hub-paid.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {guard,header,stairRun,beltRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {cuts,wells} from './paid-wells.ts'
import {lobby,girders} from './paid-halls.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {BayContext} from './nyc-bay.ts'
import {directions} from './jay-ceramic.ts'

// Relative centres of the mapped platform polygons. Square the BMT
// tangent to Jay Street to close the transverse cut in the east wall.
const east=107.71,north=-30.06
export const willoughby=(h:number)=>roomFrame(east,north,h,-HALF)
export const eastWall=11.78,concourse=8.99,roof=3.09
const l=-2.83,r=5.725,width=r-l,mid=(r+l)/2
export const portal={k:1,d:north+mid,w:width}
const end=east-eastWall,start=end-175*.3048
// Installed vertical rises for the two escalators. ES357 starts near
// the middle of the island and emerges *behind* ES356 and the lift.
const down=(25*12+10+7/16)*.0254,up=(24*12+4+7/16)*.0254
const landing=4.08,head=78.56,side=r-1.245
const passage=4.17,passageRoof=2.863,lawrence=13.33
const navy=0x222d4a
const ind='to-A41',bmt='to-R29'

// Painted returns above the light strips are much lighter than the
// unfinished platform soffit. Fit this finish only over solid ceilings.
export function plaster(b:Batch,a:number,z:number,l:number,r:number,y:number,lamps:number[]){
  const profile:ProfilePoint[]=[[l,y-.03,.76]]
  for(const x of lamps)profile.push([x-.415,y-.03,.875],[x,y-.03,1.28],[x+.415,y-.03,.875])
  profile.push([r,y-.03,.76])
  b.sweep('base',a,z,profile,0xf4efe7,2.438)
}

export function bmtAccess(ctx:BayContext,line:Line){
  const {f,y,north,b,deck,labels}=ctx
  const title='Manhattan & Bay Ridge'
  const bridge=wells(ctx,line,passage,passageRoof,title,'R',undefined,'Exit Bridge St & Willoughby St')
  const old=wells(ctx,line,passage,passageRoof,title,'R',undefined,'Exit Lawrence St & Willoughby St')
  bridge.stairs(-72,1,2.06)
  bridge.stairs(-39.1,1,1.954)
  old.stairs(-16.04,1,1.954)
  old.stairs(4.8,1,2.06)
  const west=wells(ctx,line,down,roof,title,'R',ind)
  west.ride(74.60,1,'EL709',.866,2.178,2.47)
  west.belt(head-beltRun(down)/2,1,'ES356',-1.123,-1,1.603)
  wells(ctx,line,up,roof,title,'R',ind).belt(44.67,1,'ES357',0,1,1.75)

  // The low flight has open steel balusters, daylight under its high
  // end and no equipment room. It stops on an intermediate landing.
  const bank=accessBay(b,line.axis.d,(deck.left+deck.right)/2,f,y,north,labels,navy,false,false,false,true)
  bank.stair(55.13+stairRun(landing)/2,1,1.89,'',landing,.76,false,ind,'openBelow')
  const o=bank.openings[0],upper={...ctx,f:f+landing,y:f+landing+roof}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:landing,link:ind})
  guard(upper,o)
  reveal(ctx,o,y,upper.f)
  header(ctx,o,connector(b,ind))
  header(upper,o,wayfinding(b,title,'R','',true),true)
}

// A shallow, blue-tiled arch behind the through lift. Its two white
// reveals sit against the existing wall, clear of the transfer aisle.
function arch(b:Batch,d:number){
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const x=mid+k*(width/2-.089)
    b.box(tile,d,x,1.215,.178,2.43,.352,0xe9e6db)
    b.box('base',d,x,.096,.19,.192,.36,0x484643)
  }
  const y=(t:number)=>2.362+.41*Math.pow(Math.sin(Math.PI*t),.52)
  const point=(t:number,j:number,h:number)=>b.coord(d+(j-.5)*.352,l+.044+t*(width-.088),h)
  for(const j of [0,1]){
    b.ribbon(tile,navy,32,(t,i)=>[point(t,j,i?roof:y(t)),t*width/1.829,(i?roof:y(t))/1.829])
  }
  b.ribbon(tile,navy,32,(t,j)=>[point(t,j,y(t)),t*width/1.829,j*.192])
}

export function transfer(state:Layout,b:Batch){
  const line=state.lines.get('R29')!,low=willoughby(landing),top=willoughby(down)
  const outer=willoughby(up),turn=68.3
  const rise=spanFlight(state,b,line,low,head-stairRun(down-landing),side,2.12,down,roof,navy)
  // At half height the stairs shift to the north, passing the elevator
  // shaft without encroaching on either of the through escalators.
  const elbow={d:side,w:2*(r-side)}
  lobby(state,b,line,box(low,53.36,turn,-.296,r),roof,{...cuts(state,landing),
    open:[{k:2,...elbow}],lights:[.71,side],band:navy})
  lobby(state,b,line,box(low,turn,80.68,2*side-r,r),roof,{above:[rise.low],
    open:[{k:-2,...elbow}],lights:[side],band:navy})
  run(state,b,low,()=>{
    blade(b,turn-.69,side,roof,2.12,connector(b,ind),connector(b,bmt,0,true))
    blade(b,64.86,.83,roof,2.146,connector(b,ind,1),connector(b,bmt,0,true))
  })
  const eastDoor={k:-2,d:mid,w:width},westDoor={k:2,d:mid,w:width}
  const lowerLights=[-1.537,2.038,3.984],upperLights=[-2.351,.31,2.618,4.893]
  lobby(state,b,line,box(outer,start,54.91,l,r),roof,{...cuts(state,up),open:[westDoor],
    lights:lowerLights,band:navy})
  incline(state,b,line,outer,54.91,63.2,mid,width,down,roof,true)
  const slab=cuts(state,down)
  slab.holes.push(rise.high)
  lobby(state,b,line,box(top,63.2,82.2,l,r),roof,{...slab,open:[eastDoor,westDoor],
    lights:upperLights,breaks:[63.656],band:navy})
  incline(state,b,line,top,82.2,end,mid,width,concourse,roof,true)
  run(state,b,outer,()=>{
    plaster(b,start,54.91,l,r,roof,lowerLights)
    blade(b,53.716,mid,roof,2.924,connector(b,ind),wayfinding(b,'No Entry'))
  })
  run(state,b,top,()=>{
    plaster(b,63.2,82.2,l,r,roof,upperLights)
    arch(b,63.656)
    blade(b,67.81,2.655,roof,2.661,connector(b,ind),wayfinding(b,'No Entry'))
    blade(b,head+.356,side,roof,1.963,connector(b,ind),wayfinding(b,'Manhattan & Bay Ridge','R','',true))
    blade(b,81.55,mid,roof,2.484,connector(b,ind),wayfinding(b,'Manhattan & Bay Ridge','R','',true))
    // White flanged upright between the lift and the down escalator.
    const x=-.13,d=head-.552
    state.blocks.push(box(top,d-.127,d+.127,x-.14,x+.14))
    b.box('column',d,x,roof/2,.061,roof,.264,0xf1f0df)
    for(const k of [-1,1])b.box('column',d+k*.113,x,roof/2,.274,roof,.042,0xe4e2d9)
    b.box('steel',d,x,.145,.305,.29,.288,0x85837e)
    // Stainless guide rail curves around the service side of EL709.
    const at=(t:number,h:number)=>b.coord(73.37-.75*Math.sin(t*HALF),1.97-.75*(1-Math.cos(t*HALF)),h)
    for(let j=0;j<=10;j++){
      for(const h of [.14,.51,.884,1.071])if(j)
        b.rod('chrome',at((j-1)/10,h),at(j/10,h),.026,0xb7b7b0)
      if(j%5===0)b.rod('steel',at(j/10,0),at(j/10,1.09),.031,0xa1a09b)
    }
    state.blocks.push(box(top,72.62,73.37,1.22,1.97))
  })
  return [{axis:top,a:82.49,z:end-.249,lanes:[-.078,2.294],spacing:13.5,
    grade:(d:number)=>(concourse-down)*(d-82.2)/(end-82.2)}]
}

// The small difference in level at Lawrence Street is six steps with
// a centre rail. The full-height outer landing has its own fare array.
function steps(state:Layout,b:Batch,line:Line){
  const axis=willoughby(passage)
  const runLength=6*.299,to=passage+.99
  const a=lawrence,z=a+runLength,r=1.625
  const o={a,z,l:-r,r,opening:'up' as const,ascent:1,rise:.99,ramp:true}
  line.flights.push({ctx:line.ctx[0],o,axis,from:passage,to,divided:true})
  run(state,b,axis,()=>{
    for(let i=0;i<6;i++){
      const d=a+(i+.5)*.299,h=.165*(i+1)
      b.box('base',d,0,h-.088,2*r,.176,.303,0x9b9689)
      b.box('steel',d-.131,0,h-.01,2*r,.027,.043,0xb9b9b2)
      b.box('rubber',d-.065,0,h+.002,2*r,.008,.062,0x363433)
      if(i===0||i===5)b.box('paint',d-.01,0,h+.002,2*r,.009,.048,0xf1bc34)
    }
    for(const x of [-r+.084,0,r-.084]){
      for(const v of [.576,.975]){
        b.rod('chrome',b.coord(a,x,v),b.coord(z,x,v+.99),.029,0xc2c2bc)
        for(const [d,h,s] of [[a,v,-1],[z,v+.99,1]])
          b.rod('chrome',b.coord(d,x,h),b.coord(d+s*.327,x,h),.029,0xc2c2bc)
      }
      for(const u of [0,.5,1])b.pole('steel',a+runLength*u,x,.99*u+.494,.03,.981,0xa3a59f)
    }
    const tile=porcelain(b)
    for(const x of [-r,r])b.sweep(tile,a,z,[[x,0],[x,passageRoof+.99]],0xf2ecdf,1.829)
    b.box('cement',(a+z)/2,0,passageRoof+1,2*r,.055,runLength,0xbeb7af)
    b.box(tile,a,0,passageRoof+.495,2*r,.99,.072,0xded8c9)
  })
  lobby(state,b,line,box(willoughby(to),z,22.63,-3.475,3.475),passageRoof,
    {lights:[-1.49,1.49],band:0,open:[{k:-2,d:0,w:2*r},
      {k:2,d:0,w:6.572,exit:'Lawrence St & Willoughby St',lanes:3}]})
}

export function original(state:Layout,b:Batch){
  const line=state.lines.get('R29')!,axis=willoughby(passage)
  const hall=box(axis,-81.7,lawrence,-2.724,2.724)
  lobby(state,b,line,hall,passageRoof,{...cuts(state,passage),lights:[-1.425,1.425],band:0,
    open:[{k:-2,d:0,w:5.26,exit:'Bridge St & Willoughby St',lanes:2,lift:'EL327X'},
      {k:2,d:0,w:3.25}]})
  girders(state,b,line,hall,passageRoof,0x3e594b,[0],-80.21,4.572,0)
  steps(state,b,line)
  run(state,b,axis,()=>{
    plaster(b,hall.a,hall.z,hall.l,hall.r,passageRoof,[-1.425,1.425])
    for(const s of [-1,1])for(const d of [-46.177,-23.36,-3.45])
      b.face(directions(b,s),d,s*(-2.724+.024),1.604,2.395,.987,s*HALF)
    const to=wayfinding(b,'Exit Lawrence St'),back=wayfinding(b,'Exit Bridge St')
    for(const d of [-77.34,-51.97,-28.442,-6.736,12.583])blade(b,d,0,passageRoof,2.774,to,back)
  })
  return [{axis,a:-80,z:12,lanes:[-1.857,1.857],spacing:21.83}]
}
