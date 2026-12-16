// Two paid central crossovers flank the unpaid crosswalk on Joralemon
// Street. A fourth independent bridge serves the west end. Only the
// east end of the north platform opens to the 2/3 passage.
import type {BayContext} from './nyc-bay.ts'
import type {Line,Layout} from './hub-plan.ts'
import {HALF,type Batch} from './geometry.ts'
import {box,run,skin,corners,strip,blade} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {sideEntry,sideSeams} from './paid-side.ts'
import {wayfinding} from './union-stairs.ts'
import {frame,mosaic,serif,diamond} from './bmt-ceramic.ts'
import {booth} from './atlas-stack-gates.ts'
import {arrowTo,bluePier,liftTag} from './borough-details.ts'
import {bridges,connection,green,joralemon,passage,top} from './borough-plan.ts'

export function expressAccess(ctx:BayContext,line:Line){
  const north=ctx.deck.uptown
  const title=north?'Manhattan':'Utica Av & Flatbush Av'
  const side=north?.881:-.737
  const entry=wells(ctx,line,bridges,top,title,'45',undefined,'Exit Joralemon St')
  entry.stairs(8.629,1,2.126,side)
  if(north)entry.stairs(19.76,-1,2.135,side)
  entry.ride(34.712,1,north?'EL774':'EL775',side,2.36,2.56)
  entry.stairs(45.787,-1,2.084,side)
  const end=wells(ctx,line,bridges,top,title,'45',undefined,'Exit Court St & Joralemon St')
  end.stairs(69.127,1,2.019,side)
  if(north)sideEntry(ctx,line,connection,passage.width,'Court St & Montague St','to-232')
}

// Bronze commemorations sit within decorated ceramic frames. Their
// principal inscription is large enough to be read from the middle bay.
function tablet(b:Batch,west:boolean){
  return mosaic(b,'bronze-'+(west?'commission':'opening'),892,332,(p,w,h)=>{
    frame(p,w,h,[[0,'#43604e'],[8,'#d3ad69'],[24,'#537667'],[32,'#927a48'],
      [39,'#2f382e'],[48,'#b09660'],[51,'#484236']])
    for(const u of [16,w-16])for(let n=0;n<9;n++)
      diamond(p,u,34+33*n,9,11,n%2?'#ba806e':'#bbaa72')
    for(let i=0;i<17;i++){
      const u=58+48*i
      diamond(p,u,16,16,9,'#966a57')
      diamond(p,u,h-16,16,9,'#966a57')
    }
    const text=west?['PUBLIC SERVICE COMMISSION','FIRST DISTRICT','STATE OF NEW YORK']:
      ['FIRST SUBWAY IN BROOKLYN','BOROUGH HALL','JANUARY 9, 1908']
    for(const [i,t] of text.entries()){
      const y=h/2-67+66*i
      serif(p,t,w/2+2,y+3,i===1?51:38,w-167,'#30281f')
      serif(p,t,w/2,y,i===1?51:38,w-167,'#c1ac78')
    }
  },6,'borough-')
}

function unpaid(state:Layout,b:Batch){
  const axis=joralemon(bridges)
  const hall=box(axis,24.78,30.373,-13.271,14.014)
  // This route is behind the gates. Keep it visually continuous but
  // omit its walking surface from the set of paid rooms.
  const outline=corners(hall)
  skin(state,b,outline,bridges);skin(state,b,outline,bridges+top,[],true)
  run(state,b,axis,()=>{
    const d=(hall.a+hall.z)/2
    for(const k of [-1,1]){
      const x=k>0?hall.r:hall.l,u=k>0?hall.z:hall.a
      b.box('cement',d,x,top/2,hall.z-hall.a,top,.126,0xebe7d8,HALF)
      // The bronze tablets share the Brooklyn-bound side of the hall.
      const center=d+k*1.311
      b.box('column',center,hall.l+.103,1.492,.129,.927,2.417,0x564330)
      b.face(tablet(b,k>0),center,hall.l+.177,1.492,2.383,.892,HALF)
      for(let j=0;j<3;j++){
        const center=[-9.61,.443,10.341][j]
        const w=[6.59,13.505,6.246][j]
        b.box('column',u,center,.146,w,.291,.118,green)
        b.box('column',u,center,top-.181,w,.362,.134,green)
        for(let i=0;i<Math.ceil(w/.135);i++){
          const xx=center-w/2+.066+.135*i
          b.box('column',u,xx,top/2,.027,top-.43,.027,0x3a4844)
        }
      }
      strip(b,hall.a+.05,hall.z-.05,k*4.084,top-.069)
      strip(b,hall.a+.05,hall.z-.05,k*11.342,top-.069)
    }
  })
}

export function crossovers(state:Layout,b:Batch){
  const line=state.lines.get('423')!,axis=joralemon(bridges)
  sideSeams(state,line)
  stationLifts(state,b)
  joralemonGuides(state,b)
  const {holes}=cuts(state,bridges)
  const lanes=[]
  // There is no free shortcut through the middle passage.
  for(const [a,z,walk,k] of [[1.247,24.78,14.219,2],[30.373,53.491,39.324,-2],[62.18,81.762,76.458,0]]){
    const room=box(axis,a,z,-13.271,14.014)
    const present=holes.filter(q=>{
      const d=(q.a+q.z)/2-line.axis.d
      const marker=-line.batch.course.dir*d
      return marker>a&&marker<z
    })
    const exit=k?'Joralemon St':'Court St & Joralemon St'
    lobby(state,b,line,room,top,{holes:present,band:green,
      lights:[-11.78,-7.983,-3.246,-.532,3.434,8.527,12.363],
      breaks:[walk],open:[
        {k:-1,d:(a+z)/2,w:12.226,exit,lanes:k>0?5:k<0?2:3,highExit:false},
        {k:1,d:(a+z)/2,w:14.291,exit,lanes:k<0?3:k>0?2:3,highExit:false,lift:k===2?'EL773':undefined},
        ...(k?[{k,d:(room.l+room.r)/2,w:room.r-room.l}]:[])
      ]})
    if(k){
      const u=k>0?z:a
      state.blocks.push(box(axis,u-.104,u+.104,room.l,room.r))
    }
    run(state,b,axis,()=>{
      for(const x of [-4.327,4.521]){
        const front=wayfinding(b,'Exit '+exit)
        const back=wayfinding(b,x>0?'Manhattan':'Utica Av & Flatbush Av','45','',true)
        blade(b,walk,x,top,2.252,front,back)
      }
      // A broad cast-steel frame and shallow panelled soffit at each
      // crossing, high enough to leave the sight line to the exits.
      for(let d=a+.317;d<z-.124;d+=1.524){
        if(Math.abs(d-walk)<.493)continue
        b.box('column',d,.371,top-.113,27.29,.223,.086,0x626356)
        b.box('base',d,.371,top-.212,27.29,.045,.275,0xd9cead)
      }
      for(const x of [-3.055,3.17])for(const u of [a+.416,z-.416]){
        bluePier(b,u,x,top)
        state.blocks.push(box(axis,u-.307,u+.307,x-.307,x+.307))
      }
      if(k===2){
        booth({...line.ctx[0],b},6.132,-11.329,1,0,'R602')
        state.blocks.push(box(axis,5.151,7.113,-12.138,-10.519))
      }
    })
    lanes.push({axis:{...axis,u:axis.u+axis.s*walk,v:axis.v+axis.c*walk,s:axis.c,c:-axis.s},
      a:-10.54,z:11.46,lanes:[-.433,.433],spacing:9.78})
  }
  unpaid(state,b)
  return lanes
}

// The only level opening for the other two stations is off the
// Manhattan platform. Turn arrows are visible from either end.
function joralemonGuides(state:Layout,b:Batch){
  const track=joralemon(0)
  run(state,b,track,()=>{
    const left=arrowTo(b,'Borough Hall & Court St','23R',-1)
    const right=arrowTo(b,'Borough Hall & Court St','23R',1)
    blade(b,connection,6.697,3.61,2.805,right,left)
  })
  for(const k of [-1,1]){
    const code=k>0?'EL774':'EL775',x=k>0?7.105:-6.166
    run(state,b,track,()=>liftTag(b,code,34.712-1.28,x,1))
    run(state,b,joralemon(bridges),()=>liftTag(b,code,34.712+1.28,x,-1))
  }
}
