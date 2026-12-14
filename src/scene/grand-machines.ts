// ES207/209 take the passenger from the platform to the long return
// landing. The other six machines are on three different cross streets
// or passages, so they use their own axes and absolute landing heights.
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {escalatorCasing,exposedWell} from './atlas-service-stairs.ts'
import {avenue,roomFrame,street,type Axis,type Flight,type Room} from './hub-plan.ts'
import {at,blade,block,box,endPad,room,run,side,skin,strip} from './hub-room.ts'
import {around,centralCore,centralOffset,centralRun,diagonal,escalatorRun,escalatorStart,
  lexAngle,mid,sevenNorth,third,thirdOffset,thirdRun,thirdStair,turnLength,under,westMid,
  westOffset,type Plan} from './grand-plan.ts'
import {upperRoof,underRoof} from './grand-access.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {fareControl} from './fare-control.ts'
import {exitSign} from './union-signs.ts'

const white=0xece9dc
const coreWidth=1.671
const gateStart=thirdOffset-thirdRun
export const uAxis=(h:number)=>roomFrame(1.435,1.31,h,lexAngle+Math.PI/2)
export const underLip=13.86
export const underFoot=underLip+Math.round((under-mid)/.33)*.568+1.16

export function landingHole(q:Flight,axis:Axis,h:number):Room{
  const o:Opening=exposedWell({...q.o,opening:'down'})
  return {axis:{...q.axis??axis,h},a:o.a,z:o.z,l:o.l,r:o.r}
}

function cap(ctx:BayContext,o:Opening,roof:number,title:string,code:string,routes='7'){
  const {b}=ctx
  const down=o.motor!==-1
  const key=down?wayfinding(b,'No Entry'):wayfinding(b,title,routes,code,true)
  const top={...ctx,f:o.rise!,y:roof+o.rise!}
  const hole=exposedWell({...o,opening:'down'})
  guard(top,hole)
  header(top,hole,key,true)
}

export function upperMachines(state:Plan,b:Batch){
  const line=state.lines.get('723')!
  const {ctx:[reference]}=line
  function machine(axis:Axis,start:number,len:number,ascent:number,x:number,to:number,
                   equipment:string,descending:boolean,ceiling:number,top:number,
                   title:string,routes:string){
    run(state,b,axis,()=>{
      const ctx={...reference,b,f:0,y:ceiling}
      const bank=accessBay(b,0,0,0,ceiling,1,ctx.labels,ctx.plan.site.post,false,false,false,true)
      const rise=to-axis.h
      bank.escalator(start+len*.5*ascent,ascent,equipment,rise,x,coreWidth,
        undefined,descending,title,len)
      const o=bank.openings[0]
      o.exposed=Math.min(len-.07,7.627)
      line.flights.push({ctx,o,from:axis.h,to,axis})
      escalatorCasing(ctx,{o,ctx,low:0,high:rise,up:[title,routes],down:['Flushing','7']},ceiling)
      header(ctx,o,descending?wayfinding(b,'No Entry'):wayfinding(b,title,routes,equipment))
      cap(ctx,o,top,'Queens & Hudson Yards',equipment)
    })
  }
  for(const k of [-1,1]){
    machine(street(westMid),around,turnLength,1,k*westOffset,0,
      k<0?'ES210':'ES208',k>0,3.158,upperRoof,'Grand Central Terminal','S456')
    machine(street(mid),centralCore,centralRun,-1,-centralOffset+k*.853,0,
      k<0?'ES205':'ES206',k>0,3.188,upperRoof,'Lexington Avenue','S456')
    machine(avenue(mid),thirdOffset,thirdRun,-1,thirdStair+k*2.212,third,
      k>0?'ES203':'ES204',k<0,3.181,3.417,'Exit 3 Avenue','')
  }
  // The underpass turns southeast past the track wall. Keep the first
  // riser outside the arched envelope of the Queens-bound tube.
  const axis=uAxis(mid)
  run(state,b,axis,()=>{
    const q={...reference,b,f:0,y:3.18}
    const bank=accessBay(b,0,0,0,3.18,1,q.labels,q.plan.site.post,false,false,false,true)
    bank.stair((underLip+underFoot)/2,-1,2.674,'',under-mid,0,false,undefined,'openBelow')
    const o=bank.openings[0]
    line.flights.push({ctx:q,o,from:mid,to:under,axis})
    const span=underFoot-underLip
    for(const k of [-1,1]){
      const x=k*1.365
      b.sweep('tile',underLip,underFoot,[[x,0],[x,under-mid+2.58]],white,1.829)
    }
    b.box('cement',(underLip+underFoot)/2,0,under-mid+2.513,2.799,.173,span+.136,0xb8ab9a)
    strip(b,underLip,underFoot,0,under-mid+2.414)
    header(q,o,wayfinding(b,'Lexington Avenue','456'))
  })
}

export function lowerLobby(state:Plan,b:Batch){
  const axis=diagonal(under),line=state.lines.get('631')!
  const roomU=box(axis,-13.696,13.696,-12.45,underLip+.013)
  const flights=line.flights.filter(q=>q.to===under)
  const cuts=flights.map(q=>landingHole(q,line.axis,under))
  room(state,b,roomU,underRoof,[],cuts)
  for(const [i,q] of cuts.entries()){
    // A clear area at the bottom of the two facing stairs leaves room
    // to cross from one stair to its opposite, or to continue to the 7.
    block(state,{...endPad(q,-flights[i].o.ascent!),axis:q.axis})
  }
  state.rooms.push(box(axis,-1.34,1.34,underLip-.62,underLip+.45))
  for(const edge of [-1,1,-2,2])side(state,b,roomU,edge,underRoof,edge===1?[[-1.365,1.365]]:[])
  run(state,b,axis,()=>{
    for(const v of [-11.74,-4.68,4.68,11.74]){
      strip(b,-13.58,13.58,v,underRoof)
    }
    // Close the low tile band in the elbow leading down to the 7.
    const key=wayfinding(b,'Flushing Line','7','',true)
    b.box('base',.043,underLip+.012,2.271,.14,.236,2.77,0x363533)
    b.face(key,0,underLip-.067,2.271,2.62,.212,-Math.PI/2)
  })
}

export function switchback(state:Plan,b:Batch){
  const axis=street(westMid),line=state.lines.get('723')!
  const a=around-3.26,z=escalatorStart-escalatorRun+8.283
  const q=box(axis,a,z,-4.224,4.224)
  const from=line.flights.filter(q=>q.to===westMid)
  const to=line.flights.filter(q=>q.from===westMid)
  const lows=from.map(q=>landingHole(q,line.axis,westMid))
  const highs=to.map(q=>landingHole({...q,o:{...q.o,exposed:undefined}},line.axis,westMid))
  room(state,b,q,3.158,lows,highs)
  for(const sideQ of [-1,1,2,-2])side(state,b,q,sideQ,3.158)
  for(const entry of lows)block(state,entry,.264)
  for(const entry of highs)block(state,entry,.264)
  run(state,b,axis,()=>{
    strip(b,a+.1,z-.1,0,3.158)
    for(const k of [-1,1])strip(b,a+.1,z-.1,k*3.911,3.158)
    const lo=around+turnLength,hi=escalatorStart-escalatorRun
    blade(b,lo+1.369,0,3.147,2.79,wayfinding(b,'Flushing Line','7'),wayfinding(b,'Grand Central','S456'))
    for(const k of [-1,1]){
      const v=k*1.515-sevenNorth
      const plate=k<0?wayfinding(b,'No Entry'):wayfinding(b,'Flushing Line','7','ES207',true)
      blade(b,hi-.792,v,3.158,1.809,plate,wayfinding(b,'Grand Central','S456'))
    }
  })
}

// Third Avenue is reached from the outer end of the cavern. The two
// long escalators straddle the fixed stair behind the head of PL9.
export function thirdAvenue(state:Plan,b:Batch){
  const line=state.lines.get('723')!,head=gateStart
  const axis=avenue(third),x=thirdStair
  const holes=line.flights.filter(q=>q.to===third).map(q=>landingHole(q,line.axis,third))
  holes.push(box(axis,head,head+7.627,x-1.312,x+1.312))
  const l=x-5.166,r=x+5.166
  const landing=box(axis,head-9.317,head+7.696,l,r)
  room(state,b,landing,3.417,holes)
  for(const q of holes)block(state,q,.264)
  for(const k of [-1,1,2])side(state,b,landing,k,3.417)
  const gate=roomFrame(x,landing.a,third,Math.PI/2)
  run(state,b,gate,()=>{
    const ref=line.ctx[0]
    const hall={...ref,b,f:0,y:3.417}
    fareControl(hall,{a:l-x,z:r-x,x:0,s:-1,street:'3 Avenue & E 42 St',upper:true,lanes:5})
  })
  run(state,b,axis,()=>{
    for(const o of [-4.12,-1.18,1.18,4.12])strip(b,landing.a+.073,landing.z-.1,x+o,3.417,true)
    blade(b,head-5.921,x,3.417,2.741,wayfinding(b,'Flushing Line','7'),exitSign(b,'3 Avenue & E 42 St'))
  })
  // The central stair climbs in five short flights separated by flat
  // landings. Align the walking profile with each visible tread.
  const dir=-1,high=third-mid,flights=5,landingSpan=1.256
  const steps=18,runLength=(thirdRun-(flights-1)*landingSpan)/flights
  const entry=avenue(mid)
  run(state,b,entry,()=>{
    const o:Opening={opening:'up',rise:high,ascent:dir,a:head,z:thirdOffset,l:x-1.312,r:x+1.312}
    const profile=(t:number)=>{
      const s=t*thirdRun,interval=runLength+landingSpan
      const i=Math.min(flights-1,Math.floor(s/interval))
      return (i+Math.min((s-i*interval)/runLength,1))/flights
    }
    line.flights.push({ctx:line.ctx[0],o,from:mid,to:third,axis:entry,profile})
    for(let i=0;i<flights;i++){
      const u=thirdOffset-i*(runLength+landingSpan)
      const rise=high/flights
      for(let j=0;j<steps;j++){
        const d=u-(j+.5)*runLength/steps,f=(i+(j+1)/steps)*rise
        b.box('cement',d,x,f-.177,2.624,.354,runLength/steps+.003,0x807d7a)
        b.box('steel',d,x,f+.003,2.624,.019,runLength/steps,0x9d9d95)
        b.box(!j||j===steps-1?'paint':'rubber',d+runLength/steps*.375,x,f+.016,2.591,.009,.055,
          !j||j===steps-1?0xffca33:0x292929)
      }
      if(i<flights-1)b.box('cement',u-runLength-landingSpan/2,x,(i+1)*rise-.106,2.624,.212,landingSpan+.012,0x979085)
      for(const k of [-1,1]){
        const side=x+k*1.172
        b.rod('steel',b.coord(u,side,i*rise+.97),b.coord(u-runLength,side,(i+1)*rise+.97),.031,0xb0b0ab)
        if(i<flights-1)b.pipe('steel',u-runLength-landingSpan,u-runLength,side,(i+1)*rise+.97,.031,0xb0b0ab)
        for(let j=0;j<=4;j++)b.pole('steel',u-runLength*j/4,side,(i+j/4)*rise+.474,.032,.992,0xabaea9)
      }
    }
    for(const k of [-1,1]){
      b.sweep('tile',head,thirdOffset,[[x+k*1.314,0],[x+k*1.314,high]],white,1.829)
    }
    const cover=box(entry,head+7.627,thirdOffset,x-1.345,x+1.345)
    skin(state,b,[at(entry,cover.a,cover.l),at(entry,cover.z,cover.l),at(entry,cover.z,cover.r),at(entry,cover.a,cover.r)],third)
  })
}
