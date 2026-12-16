// Jay Street has two crossovers on the IND. The MetroTech entrance
// opens to the isolated northern one. The 2010 connection enters the
// south mezzanine from the east, close to Willoughby Street.
import type {Crossing} from './paid-station.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,inside,position,type Layout,type Line,type Room} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {cuts,stationLifts,wells} from './paid-wells.ts'
import {lobby} from './paid-halls.ts'
import {reveal} from './atlas-service-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,transferFace} from './union-signs.ts'
import {bmtAccess,concourse,eastWall,original,plaster,portal,roof,transfer,willoughby} from './jay-transfer.ts'
import {mosaicWall,restored} from './jay-ceramic.ts'
import {jayPier,revenueDoor} from './jay-platform.ts'
import {guidance,restrooms} from './jay-lab.ts'

const ind=5.12,axis=avenue(concourse),west=-10.8
const exit='Exit Fulton St & Jay St',north='Exit Myrtle Av & Jay St'
const routes='ACF',toBmt='to-R29'
const overlook=-63,half=6.2,radius=1.1

function access(ctx:BayContext,line:Line){
  if(line.id==='R29')return bmtAccess(ctx,line)
  const {deck,f,y}=ctx
  const title=deck.uptown?'Manhattan':'Brooklyn'
  const myrtle=wells(ctx,line,concourse,roof,title,routes,undefined,north)
  myrtle.stairs(79.57,-1,2.018)
  myrtle.stairs(60.50,1,2.018)
  const main=wells(ctx,line,concourse,roof,title,routes,toBmt)
  main.stairs(-4.34,-1,2.076)
  main.ride(-19.2,-1,deck.uptown?'EL707':'EL708')
  main.stairs(-37.70,1,2.17)
  main.stairs(-49.57,-1,2.048)
  wells(ctx,line,concourse,roof,title,routes,undefined,exit).stairs(-78.08,-1,2.055)
  // Looking down from the gallery through the open bay immediately
  // opposite the mural. The deck below the opening remains walkable.
  if(deck.uptown){
    const d=line.axis.d+overlook*ctx.north,x=(deck.left+deck.right)/2
    const opening:Opening={a:d-half,z:d+half,l:x-radius,r:x+radius,opening:'up',entry:false}
    ctx.openings.push(opening)
    reveal(ctx,opening,y,f+concourse-ind)
  }else revenueDoor(ctx)
}

function indCuts(state:Layout,upper:boolean){
  return cuts(state,concourse,(line,q)=>line.id==='A41'&&
    (((q.o.a+q.o.z)/2-line.axis.d)*q.ctx.north>45)===upper)
}

// A pair of tiled piers under each deep transverse beam. Dark stone
// margins and pale inset panels repeat at the same rhythm on the floor.
function gallery(state:Layout,b:Batch,hall:Room,lights:number[]){
  const {a,z,l,r}=hall
  run(state,b,axis,()=>{
    const w=r-l,center=(l+r)/2
    const span=6.096,slots=[-3.095,3.095]
    plaster(b,a,z,l,r,roof,lights)
    for(let d=a+2.44;d<=z-.365;d+=span){
      b.box('base',d,center,roof-.114,w,.228,.438,0xede7da)
      b.box('paint',d,center,roof-.233,w,.035,.549,0xf4efdf)
      for(const x of slots){
        if(d>z-2.25||state.blocks.some(t=>inside(t,position(axis,d,x),1.33)))continue
        state.blocks.push(box(axis,d-.311,d+.311,x-.311,x+.311))
        jayPier(b,d,x,0,roof-.223,.587)
      }
      const depth=Math.min(z-d-.557,span-1.114)
      if(depth<.8)continue
      for(const u of [d+.557,d+.557+depth])b.box('base',u,0,.003,4.673,.006,.101,0x655e58)
      for(const x of [-2.283,2.283])
        b.box('base',d+.557+depth/2,x,.003,.107,.006,depth-.041,0x655e58)
    }
    for(const x of [-8.699,-3.095,3.095,8.699]){
      const lo=x>8&&a<0?-51:a
      b.box('base',(lo+z)/2,x,.004,.252,.008,z-lo,0x777069)
    }
    for(const x of [-7.74,3.53])for(let i=0;i<3;i++)
      b.pipe('steel',a,z,x+.102*i,roof-.305,i===0?.039:.023,0x888378)
  })
}

function myrtle(state:Layout,b:Batch){
  const line=state.lines.get('A41')!,hall=box(axis,47.2,91.03,west,eastWall)
  const lights=[-8.32,-3.94,0,3.94,8.32]
  lobby(state,b,line,hall,roof,{...indCuts(state,true),lights,
    warm:true,band:0,open:[{k:2,d:.61,w:13.92,exit:'Myrtle Av & Jay St',lanes:7}]})
  gallery(state,b,hall,lights)
  run(state,b,axis,()=>{
    const via=plate(b,'jay-via-platform',1344,218,transferFace('via platform','R',0,true))
    const out=wayfinding(b,north)
    for(const x of [-6.127,6.127])blade(b,86,x,roof,2.647,out,via)
    blade(b,68.68,0,roof,3.16,out,via)
  })
  return [{axis,a:48.19,z:89.62,lanes:[-8.133,-1.567,1.567,8.133],spacing:20.218}]
}

function opening(state:Layout,b:Batch,line:Line){
  const {deck}=line.ctx.find(({deck})=>deck.uptown)!
  const x=position(line.axis,deck.d,(deck.left+deck.right)/2).u
  const q=box(axis,overlook-half,overlook+half,x-radius,x+radius)
  state.blocks.push({...q,r:eastWall})
  run(state,b,axis,()=>{
    for(const d of [q.a,overlook,q.z]){
      const u=q.l-.087
      jayPier(b,d,u,0,roof,.446)
      state.blocks.push(box(axis,d-.24,d+.24,u-.24,u+.24))
    }
    b.box('base',overlook,q.l,.085,.172,.17,half*2,0x383330)
    for(const h of [.172,.883,1.034])b.pipe('steel',q.a,q.z,q.l,h,.028,0xaaa9a5)
    for(let d=q.a+.281;d<q.z-.244;d+=.156)b.pole('steel',d,q.l,.531,.012,.734,0x969995)
    for(const d of [q.a,q.z]){
      const edge=q.l+radius
      b.box('base',d,edge,.087,2*radius,.174,.137,0x474340)
      for(const h of [.175,.875,1.037])
        b.rod('steel',b.coord(d,q.l,h),b.coord(d,q.r,h),.027,0xaba9a4)
      for(let u=q.l+.24;u<q.r;u+=.156)b.pole('steel',d,u,.531,.012,.734,0x969995)
    }
  })
  return q
}

function south(state:Layout,b:Batch){
  const line=state.lines.get('A41')!,hall=box(axis,-91,3.75,west,eastWall)
  const slab=indCuts(state,false)
  slab.holes.push(opening(state,b,line))
  const lights=[-8.32,-3.94,0,3.94,7.02]
  lobby(state,b,line,hall,roof,{...slab,lights,warm:true,band:0,open:[
    {k:-2,d:0,w:12.958,exit:'Fulton St & Jay St',lanes:6},
    {k:1,d:-13.469,w:8.254,exit:'Jay St & Willoughby St',lanes:4},
    {k:-1,d:-26.287,w:14.19,exit:'Jay St & Willoughby St',lanes:7,lift:'EL706'},portal]})
  mosaicWall(state,b,axis,roof,eastWall)
  gallery(state,b,hall,lights)
  guidance(state,b,axis,west,eastWall)
  run(state,b,axis,()=>{
    restrooms(b,hall.z)
    const to=connector(b,toBmt),back=wayfinding(b,exit),out=wayfinding(b,'Exit Jay St & Willoughby St')
    for(const v of [-85.537,-57.47,-38.866])blade(b,v,0,roof,2.763,to,back)
    for(const v of [-22.08,-8.44])blade(b,v,0,roof,2.763,out,to)
    for(const x of [-6.127,0,6.127]){
      blade(b,portal.d-2.153,x,roof,2.474,connector(b,toBmt,1),back)
      blade(b,portal.d+2.153,x,roof,2.474,out,connector(b,toBmt,-1))
    }
    for(const v of [-46.732,-5.264])b.face(restored(b),v,eastWall-.024,1.644,2.127,.563,-HALF)
  })
  const hallAxis=willoughby(concourse)
  run(state,b,hallAxis,()=>{
    blade(b,hallAxis.u-eastWall+.656,portal.d-hallAxis.v,roof,3.065,
      wayfinding(b,'Manhattan & Brooklyn',routes),plate(b,'jay-r-lift',1344,218,
        transferFace('Manhattan & Bay Ridge','R',0,false,true)))
  })
  return [
    {axis,a:-88.3,z:1.54,lanes:[-8.073,-4.183,-1.407,1.407,4.183,8.073],spacing:17.993},
    {axis:hallAxis,a:96.12,z:117.3,lanes:[.319,1.818],spacing:12.911}
  ]
}

export const jayStreet:Crossing={
  tracks:{A41:{service:'A',grid:avenue(ind)},R29:{service:'R',grid:willoughby(0)}},
  access,
  // Looking east from the IND, the graded approach puts the upper
  // escalator guard a metre below the normal visibility threshold.
  exposed:(line,p)=>line.id==='R29'&&p.h>7.78&&Math.abs(p.v-portal.d)<18?true:undefined,
  parts:[
    {name:'MetroTech and Myrtle Avenue',make:myrtle,show:p=>p.v>19},
    {name:'Jay and Fulton streets',make:south,show:p=>p.u<62&&p.v<29&&p.h>4.75},
    {name:'Willoughby Street transfer',make:transfer,show:p=>p.u<97&&(p.u>12||p.h>6.73&&p.v<0)},
    {name:'Lawrence and Bridge streets',make:original,show:p=>p.u>69&&p.h<5.35},
    {name:'Jay Street elevators',make:stationLifts}
  ]
}
