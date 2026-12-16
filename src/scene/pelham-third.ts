import type {Crossing} from './paid-station.ts'
import {avenue,roomFrame,type Layout,type Line} from './hub-plan.ts'
import {box,room,side,run,strip,balustrade,blade} from './hub-room.ts'
import {cuts,wells} from './paid-wells.ts'
import {type Batch,HALF} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {pelhamGate,streetFlight} from './pelham-fares.ts'
import {transferFace,plate,gateArrow} from './union-signs.ts'
import {ceramic} from './irt-surfaces.ts'

const rise=4.137,high=3.315,edge=36.576,limit=81.614,width=10.412
const butter=0xb8884e,iron=0x4c4c44
const low=avenue(0),top=avenue(rise),third='3 Av & E 138 St',alexander='Alexander Av & E 138 St'
const direction=(s:number)=>s>0?'Pelham Bay Park':'Manhattan'
const street=(k:number)=>k>0?alexander:third

// Cut the central part of the soffit only. The two regular ceilings
// over the ends support separate mezzanines above each island pair.
export function thirdAtrium(ctx:BayContext,ceiling:Opening[]){
  const {b,y,plan:{a,z,left,right}}=ctx
  const mid=(a+z)/2,start=mid-edge,end=mid+edge
  ceiling.push({a:start,z:end,l:left,r:right,opening:'up'})
  const roof=ctx.f+rise+high
  b.sweep('cement',start,end,[[left,roof],[right,roof]],0x746f68,2.46,2.11)
  for(const k of [-1,1]){
    const x=k<0?left:right
    b.sweep('liner',start,end,[[x,y],[x,y+.728],[x,roof-.411],[x,roof]],0x665d55,2.188,1.83)
    for(const h of [y+.261,y+.431,roof-.681])b.pipe('rubber',start,end,x-k*.121,h,.059,0x34332f)
    for(const v of [2.639,5.389]){
      const x=(left+right)/2+k*v
      b.sweep('column',start,end,[[x-.143,roof],[x-.112,roof-.366],[x+.112,roof-.366],[x+.143,roof]],iron,1,2)
      for(const h of [y+.043,y+.306])b.pipe('steel',start,end,x+k*.237,h,.089,h>y+.1?0x793f32:0x4d524e)
      const side=x+k*(v>4?.41:-.41)
      strip(b,start,end,side,y+.56)
      for(const sign of [-1,1])
        b.sweep('lamp',start,end,[[side+sign*.097,y+.348],[side+sign*.097,y+.412]],0xfef4db)
    }
  }
  for(let i=-8;i<=8;i++){
    const d=mid+4.572*i
    for(const k of [-1,1])for(const v of [2.639,5.389]){
      const x=(left+right)/2+k*v
      b.box('column',d,x,(y+roof)/2-.164,.248,roof-y+.32,.073,butter)
      for(const s of [-1,1])b.box('column',d,x+s*.117,(y+roof)/2-.164,.034,roof-y+.32,.242,butter)
      for(const h of [y+.194,roof-.482])b.box('steel',d,x,h,.347,.191,.31,iron)
      b.box('column',d,x+k*(v>4?.259:-.259),y+.582,.77,.068,.117,iron)
    }
    b.box('column',d,(left+right)/2,roof-.174,right-left,.311,.083,iron)
    b.box('column',d,(left+right)/2,roof-.345,right-left,.041,.252,iron)
  }
  const south=mid-ctx.north*edge
  b.box('liner',south,(left+right)/2,(y+roof)/2,right-left,roof-y,.117,0x6f695e)
  b.box('column',mid+ctx.north*edge,(left+right)/2,y+.263,right-left,.553,.388,iron)
}

function access(ctx:BayContext,line:Line){
  const {deck,blocks,north}=ctx,s=deck.uptown?1:-1
  for(const k of [-1,1]){
    const bank=wells(ctx,line,rise,high,direction(s),'6',undefined,'Exit '+street(k))
    bank.stairs(k*44.181,k,1.962)
  }
  if(s>0){
    const x=(deck.left+deck.right)/2,d=deck.d-north*76.747
    blocks.push({a:d-3.57,z:d+3.57,l:x-1.097,r:x+1.097})
  }
  // A plate and guard mark the old, closed center crossunder.
  const x=(deck.left+deck.right)/2
  blocks.push({a:deck.d-2.931,z:deck.d+2.931,l:x-.878,r:x+.878})
}

function islandDetails(state:Layout,b:Batch){
  run(state,b,low,()=>{
    for(const s of [-1,1]){
      const x=4.014*s
      b.box('steel',0,x,.041,1.663,.081,5.696,0x615e54)
      for(const k of [-1,1]){
        balustrade(b,-2.813,2.813,x+k*.805,0)
        b.box('column',k*2.816,x,.577,1.723,1.158,.107,0x687468)
        b.box('column',k*2.816,x,1.153,1.864,.06,.197,iron)
      }
    }
    const d=-76.747,x=4.014
    b.box('column',d,x,.639,2.051,1.301,6.881,iron)
    b.box('column',d,x,2.453,2.077,.456,6.929,iron)
    for(const s of [-1,1]){
      b.box('glass',d,x+s*.981,1.752,.073,1.074,6.821,0x71908b)
      b.box('glass',d+s*3.39,x,1.752,2.015,1.061,.087,0x71908b)
      for(let j=-3;j<=3;j++)b.box('column',d+j*1.111,x+s*.994,1.767,.112,1.161,.103,iron)
      b.box('column',d+s*3.417,x,1.747,.108,1.121,.11,iron)
    }
    b.box('steel',d,x,2.718,2.236,.132,7.014,0x6b665b)
  })
}

function mezzanine(state:Layout,b:Batch,k:number){
  const north=k>0,from=north?edge:-limit,to=north?limit:-edge
  const q=box(top,from,to,-width,width)
  const {holes}=cuts(state,rise,(_,f)=>((f.o.a+f.o.z)/2-state.main.axis.d)*state.main.ctx[0].north*k>0)
  room(state,b,q,high,holes)
  const exits=north?[[55.82,73.66],[56.96,76.41]]:[[-55.18],[-79.87,-63.56]]
  for(const s of [-1,1]){
    const entrances=exits[s>0?1:0],w=1.974
    side(state,b,q,s,high,entrances.map(d=>[d-w/2,d+w/2]),0xa48045)
    for(const d of entrances)streetFlight(state,b,width*s,d,rise,s*HALF,w,3.241,street(k))
  }
  side(state,b,q,k*2,high,[],0xa48045)
  if(north)run(state,b,roomFrame(0,edge+.194,rise,HALF),()=>{
    balustrade(b,-width,width,0,0)
    b.box('column',0,0,.173,.149,.346,width*2,0x213733)
  })
  else side(state,b,q,2,high,[],0xa48045)
  const gate=roomFrame(0,52.904*k,rise,north?0:Math.PI)
  pelhamGate(state,b,gate,{gate:0,width:width*2,count:north?7:3,
    exit:street(k),agent:north,main:north,high:!north,machine:true})
  run(state,b,top,()=>{
    const steel=ceramic(b,'paver')
    for(const v of [-8.504,-5.89,-2.298,2.298,5.89,8.504])strip(b,from,to,v,high-.142)
    for(let j=0;j<9;j++){
      const d=k*(38.166+j*5.119)
      b.box('column',d,0,high-.098,width*2,.166,.15,iron)
      for(const s of [-1,1]){
        const x=7.362*s
        b.box('column',d,x,high/2,.115,high,.313,butter)
        for(const t of [-1,1])b.box('column',d+t*.122,x,high/2,.291,high,.048,butter)
        b.box(steel,d,x,.117,.442,.234,.477,0x807565)
        state.blocks.push(box(top,d-.216,d+.216,x-.216,x+.216))
      }
    }
    for(const s of [-1,1]){
      const front=plate(b,'pelham-bound-'+s,1164,194,transferFace(direction(s),'6',0,true))
      const exit=gateArrow(b,street(k),0,false)
      blade(b,50.911*k,4.014*s,2.416,2.868,north?exit:front,north?front:exit)
    }
  })
  return {axis:top,a:north?edge+.981:-50.972,z:north?50.972:-edge-.981,lanes:[-1.069,1.069],spacing:6.346}
}

function hall(state:Layout,b:Batch){
  islandDetails(state,b)
  return [-1,1].map(k=>mezzanine(state,b,k))
}

export const thirdAvenue:Crossing={
  tracks:{'619':{service:'6',grid:low}},access,parts:[{name:'E 138 Street',make:hall}]
}
