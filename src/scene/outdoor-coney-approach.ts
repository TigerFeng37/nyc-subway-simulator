// The north end of Stillwell sorts eight roads into four and crosses
// Coney Island Creek in two pairs. South of the shed the westernmost
// pair stops. The remaining six tracks turn toward West 8th Street.
import {weatheredRail} from './rail-oxide.ts'
import type {Course,Frame} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {coneySite,coneyT,coneySpacing,coneyDistance,coneyRail,coneySurvey,
  fromCreek,partner,oceanRoads,oceanSwitch,oceanLead,type Coney,type ConeyLine} from '../nyc-coney.ts'
import {coord,type Batch} from './geometry.ts'
import {member} from './outdoor-frame.ts'
import {brightonRamps} from './brighton-ramps.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'
import {bay50 as bay,bayCuts,bayLimit} from '../nyc-west-end.ts'
import {bay50Scissors} from './west-end-junction.ts'
import {railsAt} from './way.ts'

type Axis=(d:number)=>Frame
type Cross={line:ConeyLine;start:number;end:number;single?:'east'|'west'}
type Way={
  b:Batch;a:number;z:number;m:number;line:ConeyLine;k:number;near:boolean;distant?:boolean
  t:(d:number)=>number;d:(t:number)=>number;at:(line:ConeyLine,east:boolean)=>Axis
}
const green=0x3f5b50,dk=0x2c413c,oxide=0x684c3d,rust=0x7e5141
const sides=[-1,1]
// The creek throat has five singles flanking the central scissors.
// East/west identifies the starting road going north. The first
// 7-to-8 connection is stretched to clear the straight boarding berth.
export const stillwellSingles:Cross[]=[
  {line:'D',single:'east',start:134,end:194},
  {line:'D',single:'west',start:196,end:235},
  {line:'N',single:'east',start:190,end:230},
  {line:'D',single:'east',start:291.4,end:336.78},
  {line:'N',single:'west',start:290.77,end:335.21}
]
const cross:Cross[]=[
  ...stillwellSingles,
  {line:'F',start:240,end:285},{line:'Q',start:240,end:285}
]
const north=[...new Set([99,124,169,191,212,235,243,281,338,382,397,411,462,475,507,556,653,
  807,895,931,961,1059,1148,1210,bayLimit,1272,1341,1434,1495,1538,1567,
  ...stillwellSingles.flatMap(q=>[q.start,q.end])])].sort((a,b)=>a-b)
const south=[99,101.574,109,147,174,199,218,240,285,309,373,405]
const overCreek=468
const eastLimit=311
export function coneyCuts(c:Course,a:number,z:number,cuts:number[]){
  const p=coneySite(c)
  if(!p)return
  const add=(u:number)=>{
    const d=p.st.d-c.dir*u
    if(d>a&&d<z)cuts.push(d)
  }
  add(-p.st.half);add(p.end)
  if(p.line==='D')for(const v of bayCuts)add(bay.mark+v)
  for(const t of fromCreek(p.line)?north:south)add(coneyDistance(p.line,p.east,t))
  add(coneyDistance(p.line,p.east,overCreek))
  if(p.aquarium){
    const base=Math.abs(p.aquarium.d-p.st.d)
    for(const s of [p.aquarium.half,114,138,153,167,179,202,218,259,eastLimit,oceanSwitch,oceanSwitch+oceanLead])add(base+s)
  }
}

// Straight timber sleepers, third rail cover and paired steel stringers.
// A lighter rail section is used for inactive and more distant roads.
function scenic(b:Batch,a:number,z:number,power:number,distant=false,storage?:string,shift?:(d:number)=>number){
  const step=distant?3.74:1.74
  for(const k of sides){
    const x=.7515*k
    if(distant){
      b.sweep(storage??'grime',a,z,[[x,-.18],[x,-.03]],storage?0xc2a995:oxide,1,step,shift)
      b.sweep(storage??'steel',a,z,[[x-.054,0],[x+.054,0]],storage?0xffffff:0xb3afa1,1,step,shift)
    }else{
      b.sweep('grime',a,z,[[x-.066,-.156],[x-.027,-.115],[x-.026,-.023],[x+.026,-.023],
      [x+.027,-.115],[x+.066,-.156]],oxide,1,step)
      b.sweep('steel',a,z,[[x-.043,-.041],[x-.038,0],[x+.038,0],[x+.043,-.041]],0xb3afa1,1,step)
    }
  }
  interval(a,z,.627,(d,i)=>{
    const tint=i%3?0x695243:0x755c49
    if(distant)b.face('sleeper',d,shift?.(d)??0,-.167,2.661,.238,0,tint,-Math.PI/2)
    else b.box('sleeper',d,0,-.245,2.661,.176,.228,tint)
  })
  if(power){
    const x=1.144*power
    if(distant){
      b.sweep('sleeper',a,z,[[x-.117,.222],[x+.117,.222],[x+.117,-.051]],0x928270,1,step,shift)
      return
    }
    b.sweep('sleeper',a,z,[[x-.117,.148],[x-.117,.222],[x+.117,.222],[x+.117,.148]],0x928270,1,step)
    b.sweep('steel',a,z,[[x-.038,.023],[x-.051,.121],[x+.051,.121],[x+.038,.023]],0x64584e,1,step)
    interval(a,z,3.752,d=>b.box('column',d,x,-.014,.182,.275,.148,dk))
  }
}
function beam(b:Batch,a:number,z:number,x:number,depth:number,ink:number,distant=false){
  const bottom=-.31-depth
  if(distant){
    b.sweep('column',a,z,[[x-.174,bottom],[x,bottom],[x,-.31],[x+.174,-.31]],ink,1,3.74)
    return
  }
  b.sweep('column',a,z,[[x-.176,-.31],[x+.176,-.31],[x+.176,-.371],[x+.025,-.371,.81],
    [x+.025,bottom+.066,.64],[x+.176,bottom+.066],[x+.176,bottom],[x-.176,bottom],
    [x-.176,bottom+.066],[x-.025,bottom+.066,.61],[x-.025,-.371,.78],
    [x-.176,-.371],[x-.176,-.31]],ink,1.11,2.094)
}
function walk(b:Batch,a:number,z:number,s:number,x:number,ink:number,distant=false){
  const side=s*x
  if(distant){
    b.sweep('sleeper',a,z,[[1.32*s,-.228],[side,-.228],[side,-.338]],0x876f58,1.62,3.74)
    for(const y of [.116,1.044])b.sweep('column',a,z,[[side,y-.05],[side,y+.05]],ink,1,3.74)
    interval(a,z,1.83,d=>b.face('column',d,side,.401,.084,1.453,Math.PI/2,ink))
    return
  }
  b.sweep('sleeper',a,z,[[1.32*s,-.228],[side,-.228],[side,-.321],[1.32*s,-.321]],0x876f58,1.62,1.537)
  for(const y of [.116,.518,1.044]){
    b.sweep('column',a,z,[[side-.034,y-.028],[side+.034,y-.028],[side+.034,y+.028],[side-.034,y+.028]],ink,1,1.719)
  }
  for(const y of [-.087,.027])b.sweep('rubber',a,z,
    [[side-.271*s,y],[side-.201*s,y+.067],[side-.133*s,y],[side-.201*s,y-.067]],0x313130,1,1.713)
  interval(a,z,1.83,(d,i)=>{
    b.box('column',d,side,.301,.062,1.568,.073,i%8?ink:oxide)
    b.box('column',d,s*(x+.921)*.5,-.46,x-.752,.191,.108,ink)
    if(i%3===0)b.box('steel',d,side-.177*s,-.121,.414,.069,.199,dk)
  })
}

function deck(w:Way){
  const {a,b,z,m,line,near,k,at,t,distant}=w
  const creek=fromCreek(line),west=line==='D',low=line==='F'
  const elevated=!creek||m<556||west&&m>895
  const bridge=creek&&m>=397&&m<475
  const ink=bridge?0x5a524b:creek?green:0x476355
  const activeCross=cross.some(r=>r.line===line&&m>r.start&&m<r.end)
  const side=k*(creek?1:-1)
  for(const east of [false,true]){
    const s=(east?1:-1)*side
    const border=creek?(west?!east:east)||m>382:m>=282||(low?!east:east&&m>218)
    const chainage=west&&near?(b.course.dir>0?b.course.length-(a+z)/2:(a+z)/2)-bay.mark:-Infinity
    const power=activeCross||creek&&m<338&&!border||chainage>(east?bay.east:bay.west)?0:s
    b.onRail(at(line,east),()=>{
      if(near)railsAt(b,a,z,false,elevated,true,undefined,power)
      else scenic(b,a,z,power,distant)
      if(elevated){
        for(const v of sides)beam(b,a,z,.827*v,bridge?1.198:.741,ink,distant)
        if(border&&!(east&&chainage>bay.d14))walk(b,a,z,s,!creek&&m<240?3.17:2.54,ink,distant)
        if(bridge){
          const x=s*1.78
          beam(b,a,z,x,1.434,ink)
          interval(a,z,1.524,(d,i)=>{
            b.box('column',d,x,-1.039,.31,1.411,.079,i%5?ink:rust)
            if(i%6===2)b.box('paint',d,x,-1.031,.223,1.23,.644,rust)
          })
        }
      }else{
        if(!near)b.sweep('stone',a,z,[[-1.93,-.379],[-1.333,-.26],[1.333,-.26],[1.93,-.379]],0xbbafa4,2.36)
        const deck=m<653||west&&m>807
        if(deck)b.sweep('cement',a,z,[[-2.13,-.392],[2.13,-.392],[2.13,-1.226],[-2.13,-1.226]],0x898274,2.17)
      }
    })
  }
  // D1 and D2 widen long before the centre track begins. Only the
  // inactive approach continues beyond the toe into the station.
  if(west&&near)bay50Scissors(b,a,z,x=>railsAt(b,a,z,false,true,true,x,0,true,'service'))
  if(west&&!near&&m>=bayLimit||line==='N'&&m>=1434){
    const count=west?1:2
    for(let j=0;j<count;j++){
      const east=j===1
      const x=(d:number)=>(east?-1:1)*side*(coneySpacing(line,t(d))-3.86)/count
      const joining=!west&&m<1567
      b.onRail(at(line,east),()=>{
        const power=joining?0:side*(east?1:-1)
        if(distant)scenic(b,a,z,power,true,weatheredRail(b.kit),x)
        else railsAt(b,a,z,false,elevated,true,x,power,joining,'service')
        if(joining){
          interval(a,z,.625,d=>{
            const v=x(d)
            if(Math.abs(v)>.16)b.box('sleeper',d,v*.5,-.254,Math.abs(v)+2.646,.151,.205,0x604b3a)
          })
        }
      })
    }
  }
}

function crossing(w:Way,line:ConeyLine,east:boolean,other:ConeyLine,across:boolean,lo:number,hi:number,single=false){
  const {b,a,z,m,t,d,at}=w
  if(m<=lo||m>=hi)return
  const rail=at(line,east),far=at(other,across)
  const first=d(lo),last=d(hi)
  b.onRail(rail,()=>{
    const gap=(u:number)=>{
      const p=rail(u),q=far(u)
      return (p.x-q.x)*p.dz+(q.z-p.z)*p.dx
    }
    const path=(u:number)=>gap(u)*smoothstep(lo,hi,t(u))
    const zero=()=>0
    railsAt(b,a,z,false,true,true,path,0,true)
    const wide=single&&m<194
    if(wide){
      // The first diagonal runs over the gap left by the island.
      // Carry its ties on two independent stringers until the merge.
      for(const s of sides)b.sweep('column',a,z,
        [[s*.819-.092,-.335],[s*.819+.092,-.335],[s*.819+.092,-1.047],[s*.819-.092,-1.047]],green,1,1.128,path)
      interval(a,z,.625,d=>{
        const x=path(d),z=gap(d)
        const left=Math.min(0,z),right=Math.max(0,z),closest=x<(left+right)*.5?left:right
        const w=Math.abs(closest-x)
        if(w<.143)return
        b.box('sleeper',d,w>3.47?x:(closest+x)/2,-.249,(w>3.47?0:w)+2.86,.161,.203,0x5c4835)
      })
    }
    turnoutGear(b,a,z,Math.min(first,last),Math.max(first,last),
      first<last?zero:gap,first<last?gap:zero,path,true,true,!wide&&(single||!east||line!==other))
  })
}

// Four short leads from the F and Q platforms meet the two inner
// running roads. Retain the double slip across the central pair.
function leads(w:Way){
  const {a,b,z,m,at,t,k}=w
  const creek=fromCreek(w.line)
  const stub=(line:ConeyLine,east:boolean,offset:(u:number)=>number,end:number)=>{
    if(m>=end)return
    const path=(d:number)=>offset(t(d))*k
    b.onRail(at(line,east),()=>{
      railsAt(b,a,z,false,true,true,path,0,true)
      interval(a,z,.625,d=>{
        const x=path(d)
        if(Math.abs(x)>.11)b.box('sleeper',d,x,-.248,2.821,.161,.204,0x6d5344)
      })
      for(const l of [-.824,.824])b.sweep('column',a,z,
        [[l-.08,-.332],[l+.08,-.332],[l+.08,-.914],[l-.08,-.914]],green,1,1.128,path)
    })
  }
  if(creek){
    stub('D',true,v=>3.86*(1-smoothstep(124,169,v)),169)
    stub('N',false,v=>-3.86*(1-smoothstep(124,191,v)),191)
    // Reference the two inner leads to the N southbound rail. Their
    // common toe curves away from the longitudinal station centerline.
    const middle=(u:number)=>mix(17.034,1.93,smoothstep(122,239,u))
    stub('N',false,v=>(-middle(v)-1.93)*(1-smoothstep(169,235,v)),235)
    stub('N',false,v=>-middle(v)+mix(1.93,-1.93,smoothstep(124,169,v)),169)
    crossing(w,'D',true,'N',false,243,281)
    crossing(w,'N',false,'D',true,243,281)
  }else{
    // Two Sea Beach leads on the inside of the turn continue onto the
    // Brighton viaduct as a single connection above Surf Avenue.
    stub('Q',true,v=>-3.86*(1-smoothstep(147,218,v)),218)
    stub('Q',true,v=>-3.86-11.244*(1-smoothstep(109,147,v)),147)
    if(m<218){
      const edge=(d:number)=>m<147?-3.86-11.244*(1-smoothstep(109,147,t(d))):-3.86*(1-smoothstep(147,218,t(d)))
      b.onRail(at('Q',true),()=>{
        const shift=(d:number)=>k*edge(d)
        b.sweep('sleeper',a,z,[[-1.328*k,-.243],[-2.553*k,-.243],[-2.553*k,-.342]],0x816744,1.53,1,shift)
        for(const y of [.19,.988])b.sweep('column',a,z,[[-2.519*k,y-.039],[-2.519*k,y+.021],
          [-2.415*k,y+.021]],green,1,1,shift)
        interval(a,z,1.83,d=>b.box('column',d,shift(d)-2.512*k,.282,.074,1.434,.074,dk))
        interval(a,z,4.572,(d,i)=>{
          const p=b.coord(d,shift(d)-1.576*k,-1.1)
          member(b,'column',p,b.coord(d,.413*k,-1.1),.307,.309,green)
          if(i%3!==0||m>=199)return
          b.box('column',d,shift(d)-1.174*k,-1.214-p.y*.5,.386,p.y,.367,dk)
        })
      })
    }
    if(m<101.574)for(const k of [false,true]){
      const x=()=>w.k*15.104
      b.onRail(at('F',k),()=>railsAt(b,a,z,false,true,true,x,0))
    }
  }
}

// West 8th is carried on a full-height double-deck viaduct. Each
// upper cap spans both levels as the Brighton pair moves sideways
// over the Culver pair. Keep all uprights outside both envelopes.
function aquariumSteel(w:Way){
  const {a,b,z,at,k}=w
  const lower=[at('F',false),at('F',true)],upper=[at('Q',false),at('Q',true)]
  interval(a,z,4.572,(d,i)=>{
    const shelf=(rails:Axis[],x:number,h:number)=>rails.map((r,j)=>coord(r(d),(j?-1:1)*k*x,h))
    const [fl,fr]=shelf(lower,1.261,-1.133),[ql,qr]=shelf(upper,1.283,-.983)
    member(b,'column',fl,fr,.221,.243,dk)
    member(b,'column',ql,qr,.227,.238,dk)
    if(i%3)return
    const left=lower[0](d),right=upper[0](d)
    const gap=(right.x-left.x)*left.dz-(right.z-left.z)*left.dx
    const span=(rails:Axis[],width:number)=>{
      const s=shelf(rails,width,-1.214)
      member(b,'column',s[0],s[1],.376,.369,green)
      for(let j=0;j<2;j++){
        const p=s[j],f=rails[j](d),foot=1.875
        b.block('column',p.x,(p.y+foot)*.5,p.z,.314,p.y-foot+.031,.396,green,f.yaw)
        b.block('cement',p.x,1.571,p.z,.944,.712,.946,0x908676,f.yaw)
      }
      return s
    }
    if(Math.abs(gap)>10.29){
      span(lower,1.311);span(upper,1.291)
      return
    }
    const high=shelf(upper,3.167,-.932)
    const low=shelf(lower,3.19,-1.29)
    for(let j=0;j<2;j++){
      const dx=high[j].x-low[j].x,dz=high[j].z-low[j].z
      if((left.dz*dx-left.dx*dz)*(j?1:-1)*k>0){
        low[j].x=high[j].x;low[j].z=high[j].z
      }else{
        high[j].x=low[j].x;high[j].z=low[j].z
      }
      const p=low[j],h=high[j].y
      b.block('column',p.x,(h+1.73)/2,p.z,.303,h-1.62,.363,green,left.yaw)
      b.block('cement',p.x,1.529,p.z,.918,.741,.942,0x9c9384,left.yaw)
    }
    member(b,'column',low[0],low[1],.389,.452,green)
    member(b,'column',high[0],high[1],.482,.246,green)
  })
}
function approach(w:Way,paired:boolean){
  const {b,a,z,m,line,at}=w,other=partner(line)
  deck(w)
  if(paired){
    deck({...w,line:other,near:false})
    leads(w)
  }
  for(const r of cross){
    if(r.line!==line&&(!paired||r.line!==other))continue
    if(r.single)crossing(w,r.line,r.single==='east',r.line,r.single==='west',r.start,r.end,true)
    else for(const east of [false,true])crossing(w,r.line,east,r.line,!east,r.start,r.end)
  }
  if(paired&&!fromCreek(line)&&m>=240)return aquariumSteel(w)
  if(m>=556&&!(line==='D'&&m>895))return
  // Floor beams and corner bents. Keep all posts below the rail seat.
  const first=fromCreek(line)?'D':'F',last=fromCreek(line)?'N':'Q'
  const steel=(line:ConeyLine,other:ConeyLine)=>{
    const left=at(line,false),right=at(other,true)
    interval(a,z,4.572,(d,i)=>{
      const l=left(d),r=right(d),s=w.k*(fromCreek(line)?1:-1)
      const bridge=fromCreek(line)&&m>397&&m<475
      const y=bridge?-1.783:-1.12
      member(b,'column',coord(l,-s*1.65,y),coord(r,s*1.65,y),.257,.28,green)
      if(i%3||bridge)return
      member(b,'column',coord(l,-s*1.635,y-.26),coord(r,s*1.635,y-.26),.434,.481,dk)
      if(fromCreek(line)&&m<212){
        const first=coord(l,-s*1.635,y-.26),last=coord(r,s*1.635,y-.26)
        const span=first.distanceTo(last)
        for(const t of span>32?[1/3,2/3]:span>18?[.5]:[]){
          const p=first.clone().lerp(last,t)
          b.block('column',p.x,p.y/2,p.z,.381,p.y,.381,green,l.yaw)
          for(const k of sides){
            const bottom=p.clone();bottom.y-=1.847
            member(b,'column',bottom,first.clone().lerp(last,t+k*2.173/span),.137,.213,green)
          }
        }
      }
      // The Portal Building carries the curved approaches above its
      // retail arcade, paid ramp and stair galleries. No piers through
      // the central aisle. The station supplies the outer columns here.
      if(!fromCreek(line)&&m<162)return
      for(const [j,q] of [l,r].entries()){
        const start=coord(q,s*(j?1:-1)*1.24,y-.33)
        const bottom=Math.min(start.y-.024,fromCreek(line)?2.47:1.92)
        b.block('column',start.x,(start.y+bottom)/2,start.z,.326,start.y-bottom,.398,green,q.yaw)
        b.block('cement',start.x,bottom-.079,start.z,.814,.693,.831,0x908c80,q.yaw)
      }
    })
  }
  if(fromCreek(line)&&m<382)steel(first,last)
  else if(line==='D'||line==='N'||line==='F'){
    steel(line,line)
    if(paired&&fromCreek(line))steel(other,other)
    if(paired&&line==='F'&&m<240)steel(other,other)
  }else if(paired){
    steel('F','F')
    if(m<240)steel('Q','Q')
  }
}
export function aquariumSection(b:Batch,a:number,z:number){
  const c=b.course,p=coneySite(c),st=p?.aquarium
  if(!p||!st)return false
  const mid=(a+z)/2,u=(st.d-mid)*c.dir
  if(u<st.half)return false
  if(u<=eastLimit||p.ocean)brightonRamps(b,p,a,z)
  // The two former express roads lead back to the third and fourth
  // tracks at Ocean Parkway. Detail their points in the common viaduct.
  if(u>eastLimit){
    if(u>oceanSwitch&&u<oceanSwitch+oceanLead&&p.ocean){
      const start=st.d-oceanSwitch*c.dir,end=start-c.dir*oceanLead
      for(const i of [0,3]){
        const local=(d:number)=>oceanRoads(c,d,mid)![i]
        const express=(d:number)=>oceanRoads(c,d,mid)![i?2:1]
        const forward=start<end
        railsAt(b,a,z,false,true,true,express,0,true,'service')
        turnoutGear(b,a,z,Math.min(start,end),Math.max(start,end),
          forward?local:express,forward?express:local,express,forward,!forward,true,'service')
      }
    }
    return false
  }
  const t=(d:number)=>(p.st.d-d)*c.dir,m=t(mid)
  const d=(s:number)=>p.st.d-s*c.dir
  const at=(line:ConeyLine,east:boolean)=>(d:number)=>coneyRail(c,p,d,line,east)
  const w={b,a,z,m,t,d,at,k:-c.dir,line:p.line,near:true}
  deck(w)
  deck({...w,line:partner(p.line),near:false})
  aquariumSteel(w)
  return true
}

export function coneySection(b:Batch,a:number,z:number,p:Coney){
  const c=b.course,u=(p.st.d-(a+z)/2)*c.dir
  if(u<=-p.st.half)return
  const t=(d:number)=>coneyT(p.line,p.east,(p.st.d-d)*c.dir)
  const d=(t:number)=>p.st.d-c.dir*coneyDistance(p.line,p.east,t)
  const at=(line:ConeyLine,east:boolean)=>(d:number)=>coneyRail(c,p,d,line,east)
  const m=t((a+z)/2)
  approach({b,a,z,m,t,d,at,k:-c.dir,line:p.line,near:true},!fromCreek(p.line)||m<overCreek)
}

// Static counterparts continue around the other end of the station.
// Use the same railway as a train would take in the other scenario.
export function inactiveApproach(b:Batch,p:Coney){
  const render=(line:ConeyLine,lo:number,hi:number,pair:boolean)=>{
    const at=(line:ConeyLine,east:boolean)=>(s:number)=>coneySurvey(line,east,s)
    const cuts=[lo,...(fromCreek(line)?north:south).filter(d=>d>lo&&d<hi),hi]
    const identity=(t:number)=>t
    for(let i=0;i<cuts.length-1;i++){
      const a=cuts[i],z=cuts[i+1],m=(a+z)/2
      // At the other end of the shed the train can never get closer
      // than the first fan. Keep the same rail centre, tie count and
      // traffic alignment, without spending vertices on hidden clips.
      const distant=m>(fromCreek(p.line)!==fromCreek(line)?285:895)
      approach({b,a,z,m,line,k:1,near:false,distant,t:identity,d:identity,at},pair)
    }
  }
  if(fromCreek(p.line)){
    render('F',99,515,true)
    const other=partner(p.line)
    render(other,overCreek,other==='D'?1317:1611,false)
  }else{
    render('D',99,overCreek,true)
    render('D',overCreek,1317,false)
    render('N',overCreek,1611,false)
  }
}
