// Both platforms and all four tracks share chainage through the station.
// Beyond the ends the two lines have independent grades and headings.
// A short crossover between the two upper roads is a separate pair of
// rails. Neither passenger service takes that connection.
import {weatheredRail} from './rail-oxide.ts'
import {clamp,mix,smoothstep} from '../lines.ts'
import type {Course,Frame} from '../course.ts'
import {oppositeDivision,plazaRail,plazaSeparation,plazaSite,type Division,type Plaza} from '../nyc-plaza.ts'
import {type Batch,coord,tint} from './geometry.ts'
import {plazaWayside} from './plaza-wayside.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'
import {streetHeight} from '../nyc-land.ts'
import {railsAt} from './way.ts'

type Axis=(d:number)=>Frame
const teal=0x406d61,blue=0x34564d,rust=0x725446,black=0x243633,iron=0x59605a
type Diamond={line:Division|'transfer';start:number;end:number}
const diamonds:Diamond[]=[
  {line:'R09',start:-401,end:-358},
  {line:'transfer',start:97,end:147},
  {line:'718',start:415,end:501}
]
// The middle track on the IRT switches off the Manhattan-bound road.
// On the BMT both outer roads connect to it on the far side of the curve.
const turnout={R09:[491,568],'718':[540,616]}

export function plazaCuts(c:Course,a:number,z:number,cuts:number[]){
  const p=plazaSite(c)
  if(!p)return
  for(const u of [p.start,-435,-360,-315,-243,-195,-153,-119,191,224,280,342,366,396,412,p.end,
    ...diamonds.flatMap(q=>[q.start,q.end]),...turnout.R09,...turnout['718']]){
    const d=p.st.d+p.k*u
    if(a<d&&z>d)cuts.push(d)
  }
}

// Steel stringers sit directly beneath the two running rails. The
// catwalks, cable trays and handrails follow their own curve radii.
function clearance(line:Division,u:number){
  return line==='718'?.16*smoothstep(110,161,-u)*(1-smoothstep(201,254,-u))
    :.41*smoothstep(217,276,u)*(1-smoothstep(366,416,u))
}
function steelwork(b:Batch,a:number,z:number,p:Plaza,line:Division,outer:number,both=false){
  const extra=(d:number)=>clearance(line,(d-p.st.d)*p.k)
  for(const s of [-1,1]){
    const x=s*.823
    b.sweep('column',a,z,[[x-.141,-.319],[x+.141,-.319],[x+.141,-.374],
      [x+.026,-.374],[x+.026,-.856,.75],[x+.163,-.856],[x+.163,-.911],
      [x-.163,-.911],[x-.163,-.856],[x-.026,-.856,.67],[x-.026,-.374],[x-.141,-.374]],teal,1,1.35)
    if(s!==outer&&!both)continue
    const rail=s*1.981,shift=(d:number)=>s*extra(d)
    b.sweep('sleeper',a,z,[[s*1.355,-.226],[rail,-.226],[rail,-.284],[s*1.355,-.284]],
      0x988065,1,1.48,undefined,undefined,undefined,d=>1+extra(d)/1.981)
    b.sweep('sleeper',a,z,[[s*1.32,-.227],[s*1.68,-.227],[s*1.68,-.284],[s*1.32,-.284]],0x826f5a,1,1.48)
    for(const h of [-.159,.337,.86]){
      b.sweep('column',a,z,[[rail-.021,h-.021],[rail+.021,h-.021],[rail+.021,h+.021],
        [rail-.021,h+.021],[rail-.021,h-.021]],h<0?blue:iron,1,1.52,shift)
    }
    for(const h of [.024,.102]){
      const v=rail-s*.172
      b.sweep('rubber',a,z,[[v-.041,h],[v,h+.041],[v+.041,h],[v,h-.041],[v-.041,h]],black,1,1.34,shift)
    }
    interval(a,z,1.829,(d,i)=>{
      const u=rail+shift(d)
      b.box('column',d,u,.177,.068,1.48,.056,i%29?teal:rust)
      b.box('steel',d,u,-.106,.081,.313,.162,blue)
      b.box('steel',d,u-s*(.33+extra(d)*.5),-.292,.716+extra(d),.103,.066,teal)
      b.box('paint',d,u-s*.183,-.006,.151,.277,.054,blue)
    })
  }
  interval(a,z,3.048,(d,i)=>{
    const length=3.78+extra(d)
    b.box('column',d,outer*extra(d)*.5,-.654,length,.349,.104,teal)
    for(const s of [-1,1]){
      b.box('column',d,s*1.08,-.618,.047,.496,.255,tint(teal,.83))
      if(i%2===1)b.box('paint',d,s*1.778,-.627,.114,.512,.164,blue)
    }
  })
}

// Use an unobstructed outside column on each edge of the combined pair.
// As the roads separate, the support under the upper deck goes down to
// street level beside the lower track, never through the rolling envelope.
function bents(b:Batch,a:number,z:number,p:Plaza,line:Division,axis:(up:boolean)=>Axis){
  const trackA=axis(false),trackB=axis(true)
  const phase=p.st.d+(line==='718'?2.286:3.048)
  interval(a,z,13.716,d=>{
    const u=(d-p.st.d)*p.k
    const low=trackA(d),high=trackB(d)
    const vertical=high.y-low.y
    const width=plazaSeparation(line,u)
    const street=line===p.line?b.course.frame(d).y+streetHeight(b.course,d):p.st.ground!
    const bottom=Math.min(street,low.y-1.6)
    for(const upper of [false,true]){
      const rail=upper?high:low,s=p.k*(upper?1:-1)
      const at=(x:number,y:number)=>coord(rail,s*x,y)
      const outside=2.27+clearance(line,u)
      const x=width<2.66||vertical>3?outside:1.46
      const top=-.796,foot=bottom-rail.y
      if(foot>=top-.68)continue
      const pos=at(x,(foot+top)/2)
      const upright=foot< -3.05
      b.block('column',pos.x,pos.y,pos.z,.303,top-foot,.341,teal,rail.yaw)
      for(const v of [x-.173,x+.173]){
        const q=at(v,(foot+top)/2)
        b.block('column',q.x,q.y,q.z,.049,top-foot,.438,blue,rail.yaw)
      }
      const base=at(x,foot+.24)
      b.block('cement',base.x,base.y,base.z,.81,.56,.93,0x8b877a,rail.yaw)
      const beam=at((x-1.41)/2,top)
      b.block('column',beam.x,beam.y,beam.z,x+1.84,.273,.367,teal,rail.yaw)
      for(const dy of [-.146,.146]){
        const plate=at((x-1.41)/2,top+dy)
        b.block('column',plate.x,plate.y,plate.z,x+1.88,.032,.456,blue,rail.yaw)
      }
      if(upright&&vertical<1.2||!upper&&upright)
        b.rod('column',at(x,top-2.137),at(x-1.86,top),.102,teal,.29)
      if(upper&&vertical>4.94&&width<3.72){
        const far=coord(low,-p.k*outside,vertical+top)
        b.rod('column',at(x,top),far,.107,blue,.326)
        b.rod('column',coord(low,-p.k*outside,top),far,.16,teal,.313)
        for(const side of [-1,1]){
          const member=side>0?high:low
          const y=side>0?top:vertical+top
          const edge=side*p.k
          b.rod('column',coord(member,edge*outside,y-.77),
            coord(member,edge*(outside-.53),y),.082,blue,.179)
        }
      }
    }
  },phase)
}

function between(a:Frame,b:Frame,t:number){
  return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),y:mix(a.y,b.y,t)}
}
function connection(start:Axis,end:Axis,t:(d:number)=>number):Axis{
  const point=(d:number)=>between(start(d),end(d),t(d))
  return d=>{
    const q=point(d),a=point(d-.15),b=point(d+.15)
    const dx=b.x-a.x,dz=b.z-a.z,r=Math.hypot(dx,dz)
    return {...q,dx:dx/r,dz:dz/r,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(b.y-a.y,r)}
  }
}

// A pair of continuous stock rails remains in both routes. Build only
// the two diagonals here, each with its own frog, checks and switch rods.
function scissors(b:Batch,a:number,z:number,p:Plaza,q:Diamond){
  const one=(u:number)=>p.st.d+u*p.k
  const lo=Math.min(one(q.start),one(q.end)),hi=Math.max(one(q.start),one(q.end))
  const first=(d:number)=>plazaRail(b.course,p,d,q.line==='transfer'?'718':q.line,true)
  const last=(d:number)=>plazaRail(b.course,p,d,q.line==='transfer'?'R09':q.line,q.line==='transfer')
  const center=connection(first,last,()=>.5)
  const amount=(d:number)=>{
    const t=clamp((d-lo)/(hi-lo),0,1)
    return mix(t,smoothstep(0,1,t),.57)
  }
  const shift=(d:number)=>{
    const r=first(d),v=last(d)
    return Math.hypot(r.x-v.x,r.z-v.z)*.5
  }
  b.onRail(center,()=>{
    // Shared long switch timbers. Pale anti-slip panels fill the
    // three-sided spaces between the running rails and the diamond.
    b.sweep('column',a,z,[[-4.48,-.45],[4.48,-.45]],black,1,1.43)
    interval(a,z,1.524,d=>{
      const span=shift(d)*2+3.84
      b.box('column',d,0,-.624,span,.417,.081,teal)
      b.box('column',d,0,-.816,span,.047,.317,teal)
    })
    interval(a,z,.3048,(d,i)=>{
      const width=shift(d)
      const diagonal=width*Math.abs(1-2*amount(d))
      b.box('sleeper',d,0,-.264,width*2+2.77,.171,.265,i%5?0x4c3c33:0x654d41)
      const plank=(x:number,length:number)=>{
        if(length<.12)return
        b.box('paint',d,x,-.095,length,.064,.294,i%3?0xdcb16b:0xcb9d5a)
        b.box('steel',d+.127,x,-.061,length,.008,.018,0xa07a4f)
        for(const s of [-1,1])b.box('steel',d,x+s*(length*.5-.06),-.058,.037,.011,.041,iron)
      }
      plank(0,(diagonal-1.044)*2)
      for(const s of [-1,1])plank(s*(width+diagonal)*.5,width-diagonal-2.07)
    })
    for(const sign of [-1,1]){
      const x=(d:number)=>shift(d)*sign
      const cross=(d:number)=>x(d)*(1-2*amount(d))
      const use=q.line==='transfer'?'service':'running'
      railsAt(b,a,z,false,true,true,cross,0,true,use)
      turnoutGear(b,a,z,lo,hi,x,d=>-x(d),cross,true,true,false,use)
      const frog=(lo+hi)*.5+sign*3.79
      if(frog>=a&&frog<z){
        b.box('grime',frog,0,-.126,.512,.083,2.774,0x874f38)
        b.box(use==='service'?weatheredRail(b.kit):'steel',frog,0,-.027,.082,.081,2.343,use==='service'?0xffffff:0xa39a8d)
      }
    }
  })
}

function middle(b:Batch,a:number,z:number,p:Plaza,line:Division,axis:(up:boolean)=>Axis){
  const u=((a+z)*.5-p.st.d)*p.k
  const [turn,last]=turnout[line]
  const use=line==='R09'?'service':'running'
  if(u<turn)return
  const left=axis(false),right=axis(true)
  const center=connection(left,right,()=>.5)
  b.onRail(center,()=>{
    if(u>=last){
      railsAt(b,a,z,false,true,true,undefined,p.k,false,use)
      steelwork(b,a,z,p,line,0)
      return
    }
    const end0=p.st.d+turn*p.k,end1=p.st.d+last*p.k
    const lo=Math.min(end0,end1),hi=Math.max(end0,end1)
    for(const s of line==='718'?[-1]:[-1,1]){
      const entry=(d:number)=>s*p.k*.5*plazaSeparation(line,(d-p.st.d)*p.k)
      const shift=(d:number)=>entry(d)*(1-smoothstep(turn,last,(d-p.st.d)*p.k))
      const zero=()=>0
      railsAt(b,a,z,false,true,true,shift,0,true,use)
      turnoutGear(b,a,z,lo,hi,p.k>0?entry:zero,p.k>0?zero:entry,shift,p.k>0,p.k<0,true,use)
    }
    interval(a,z,1.829,d=>{
      const span=plazaSeparation(line,(d-p.st.d)*p.k)
      b.box('column',d,0,-.695,span+.97,.412,.131,teal)
      b.box('column',d,0,-.91,span+.97,.051,.327,blue)
    })
  })
}

export function plazaSection(b:Batch,a:number,z:number,p:Plaza){
  const u=((a+z)*.5-p.st.d)*p.k
  const station=Math.abs(u)<=p.st.half
  const crossing=diamonds.find(q=>u>=q.start&&u<=q.end)
  for(const line of [p.line,oppositeDivision(p)]){
    const axis=(upper:boolean)=>(d:number)=>plazaRail(b.course,p,d,line,upper)
    const divided=plazaSeparation(line,u)>3.65
    for(const upper of [false,true]){
      const out=p.k*(line==='718'?1:-1)
      const transfer=crossing?.line==='transfer'&&upper
      const edge=divided&&!transfer?p.k*(upper?1:-1):out
      b.onRail(axis(upper),()=>{
        railsAt(b,a,z,false,true,true,undefined,edge)
        if(!station){
          steelwork(b,a,z,p,line,edge,!divided&&!transfer)
          plazaWayside(b,a,z,p,line,upper)
        }
      })
    }
    if(!station){
      bents(b,a,z,p,line,axis)
      middle(b,a,z,p,line,axis)
    }
  }
  if(crossing)scissors(b,a,z,p,crossing)
}
