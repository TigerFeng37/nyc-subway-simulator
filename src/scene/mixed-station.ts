// A transfer may leave a tunnel, cross the street datum and end on an
// el. Keep the exterior railway and station house on one survey grid.
import {weatheredRail} from './rail-oxide.ts'
import {platformRailUse} from '../nyc-rail-use.ts'
import {clamp,smoothstep} from '../lines.ts'
import type {District} from '../nyc-mixed-stations.ts'
import type {Service} from '../nyc-services.ts'
import type {Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import {type Axis,type Layout,type Line,local,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {interval} from './tunnels.ts'
import {approaches} from './atlas-stacked.ts'
import {across} from './nyc-sign-placement.ts'
import {accessBay} from './union-stairs.ts'
import {stairRun,beltRun} from './atlas-stack-stairs.ts'
import {member} from './outdoor-frame.ts'

export function track(site:District,id:string,service:Service){
  const {u,v,h,angle}=site.tracks[id]
  return {service,grid:roomFrame(u,v,h,angle)}
}
export function mixed(site:District,open:string[],cut=site.street-1.46,
  roads:(line:Line)=>void=approach):Pick<Crossing,'daylight'|'exposed'|'roads'>{
  return {
    daylight:p=>({outside:smoothstep(cut-.43,cut+4.149,p.h),sky:smoothstep(cut-.85,cut+.653,p.h)}),
    exposed(line,p){
      if(open.includes(line.id))return p.h>=cut-1.957
      if(p.h>=cut+3.981)return false
      if(!line.model)return true
      const q=local(line.axis,p)
      if(Math.abs(q.x-line.axis.x)<23&&Math.abs(q.d-line.axis.d)<line.st.half+19&&q.height<6.117)return true
    },
    roads
  }
}
export function approach(line:Line){
  const ctx=line.ctx[0]
  const terminal=line.id==='S01'||line.id==='G22'
  approaches(ctx,terminal?(line.batch.course.dir>0?'start':'end'):undefined)
  if(!line.st.outside||terminal)return
  const {b,plan:{a,z,rails}}=ctx
  const left=Math.min(...rails)-2.158,right=Math.max(...rails)+2.158
  const iron=0x455851
  for(const [lo,hi] of [[a-196,a],[z,z+196]]){
    const end=lo===z?Math.max(z+37,ctx.deck.d+122):Math.min(a-37,ctx.deck.d-122)
    for(const [i,x] of rails.entries()){
      const live=platformRailUse(ctx.id,i,rails.length,b.course.dir)==='running'
      const start=lo===z?end:lo,stop=lo===z?hi:end
      for(const k of [-1,1]){
        const u=x+k*.7515
        b.sweep(live?'steel':weatheredRail(b.kit),start,stop,[[u-.064,-.16],[u-.029,0],[u+.029,0],[u+.064,-.16]],live?0x99836f:0xffffff)
        b.sweep('column',lo,hi,[[u-.16,-.332],[u+.16,-.332],[u+.16,-1],[u-.16,-1]],iron)
      }
      interval(start,stop,.612,d=>b.box('sleeper',d,x,-.259,2.69,.17,.19,0x5c5242))
    }
    for(const x of [left,right]){
      const k=x===right?-1:1
      b.sweep('sleeper',lo,hi,[[x,-.071],[x+k*.713,-.071],[x+k*.713,-.191],[x,-.191]],0x655b49)
      for(const h of [.521,1.065])b.sweep('column',lo,hi,[[x,h],[x,h+.049],[x+.059,h+.049],[x+.059,h]],iron)
      interval(lo,hi,1.953,d=>b.box('column',d,x,.415,.065,1.419,.062,iron))
    }
    interval(lo,hi,13.716,d=>{
      b.box('column',d,(left+right)/2,-1.113,right-left+.39,.577,.512,iron)
      if(Math.abs(d-ctx.deck.d)<ctx.station.st.half+23)return
      for(const x of [left+.733,right-.733])b.box('column',d,x,-6.887,.472,11.1,.417,iron)
    })
  }
}

// Compact cassettes hang a little lower in the former moving walkways.
export function panel(b:Batch,d:number,x:number,y:number,width:number,front:string,back?:string){
  const h=Math.min(.443,width*.174,y-2.039)
  across(b,{d,x,roof:y,floor:0,width,height:h,clearance:Math.min(2.178,y-h-.053)},front,back)
}

type Bank={id:string;width:number;units:[number,string,boolean][];stair?:[number,number];
  axis:Axis;to:number;a:number;paint:number;glass:boolean;y:number;cap:number;street?:number}
// Both ends of the enclosure have their own adjoining lobbies. Keep
// short infills at each end of a shorter stone stair beside the belts.
export function bankRun(rise:number){
  return Math.max(beltRun(rise),stairRun(rise)+.282)
}
export function glassBank(state:Layout,b:Batch,plan:Bank){
  const {axis,to,a,paint,glass,y,cap,units,stair}=plan
  const span=plan.width/2,line=state.lines.get(plan.id)!
  const rise=to-axis.h,runLen=bankRun(rise),z=a+runLen
  run(state,b,axis,()=>{
    const ctx={...line.ctx[0],b,f:0,y}
    const bank=accessBay(b,(a+z)/2,0,0,y,1,ctx.labels,paint,false,false,false,true)
    if(stair)bank.stair(0,1,stair[1],'',rise,stair[0],false,undefined,'openBelow')
    for(const [x,code,down] of units){
      bank.escalator(0,1,code,rise,x,1.632,undefined,down,'',runLen)
      for(const start of [true,false]){
        const h=(start?0:rise)+.656,d=start?a:z
        b.box('base',d,x-.631,h,.206,.218,.085,0x272b2b)
        b.box('light',d,x-.631,h+.059,.088,.067,.098,start!==down?0x59d989:0xe5431e)
      }
    }
    for(const o of bank.openings)line.flights.push({ctx,axis,o,from:axis.h,to,divided:o.r-o.l>=2.85})
    for(const up of [false,true]){
      const inset=(runLen-stairRun(rise))/2
      const u=up?z-inset/2:a+inset/2,h=up?rise:0
      const face={...axis,h:axis.h+h}
      if(stair){
        b.box('cement',u,stair[0],h-.117,stair[1]+.089,.231,inset+.03,0x989994)
        state.rooms.push(box(face,u-inset/2-.276,u+inset/2+.276,stair[0]-stair[1]/2,stair[0]+stair[1]/2))
      }
      state.rooms.push(box(face,(up?z:a)-.265,(up?z:a)+.265,-span,span))
    }
    const inset=runLen/(Math.ceil(rise/.196)+6)*3
    const grade=(d:number)=>rise*clamp((d-a-inset)/(runLen-2*inset),0,1)
    const n=Math.ceil(runLen/1.571),pitch=runLen/n
    const crown=(d:number)=>Math.min(cap+rise,Math.max(y,grade(d)+2.878))
    for(let j=0;j<n;j++){
      const u=a+j*pitch,v=u+pitch,x=(u+v)/2,h=grade(x)
      const hi=crown(x),window=glass&&hi+axis.h>(plan.street??4.5)+.331
      for(const k of [-1,1]){
        const s=k*span
        b.box('column',x,s,h-.033,.253,1.853,pitch+.027,paint)
        b.box('column',u,s,(crown(u)+grade(u)-.84)/2,.178,crown(u)-grade(u)+.991,.145,paint)
        b.box(window?'glass':'cement',x,s,(hi+h+.794)/2,.048,hi-h-.225,pitch+.019,window?0xa6c5ce:0xebe6dc)
        for(const offset of [.98,1.983])
          member(b,'steel',b.coord(u,s,grade(u)+offset),b.coord(v,s,grade(v)+offset),.187,.073,paint)
        for(const off of [.068,.151])
          member(b,'lamp',b.coord(u+.017,k*(span-.397-off),crown(u)-.157),
            b.coord(v-.017,k*(span-.397-off),crown(v)-.157),.054,.053,0xfff3db)
      }
      member(b,window?'glass':'cement',b.coord(u,0,crown(u)),b.coord(v,0,crown(v)),2*span+.17,.074,window?0xb7cdd1:0xc1bdb2)
      b.box('column',u,0,crown(u)-.031,2*span+.27,.154,.19,paint)
      for(const x of [-.978,1.121])
        member(b,'column',b.coord(u,x,crown(u)-.052),b.coord(v,x,crown(v)-.052),.128,.172,paint)
      member(b,'column',b.coord(u,0,grade(u)-.733),b.coord(v,0,grade(v)-.733),2*span+.233,.216,0x4c504d)
    }
  })
}
