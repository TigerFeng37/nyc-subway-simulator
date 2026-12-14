import {tubeAt,tubeSections} from '../nyc-tubes.ts'
import {insideBore,portalView} from './nyc-bore.ts'
import {shuttleBores} from './shuttle-track.ts'
import {wilsonGround} from './wilson.ts'
import {aquariumSection,coneyCuts,coneySection} from './outdoor-coney-approach.ts'
import {coneyRunning} from '../nyc-coney.ts'
import {plazaCuts,plazaSection} from './queensboro.ts'
import {plazaRunning} from '../nyc-plaza.ts'
import {crossovers} from '../nyc-crossovers.ts'
import {crossingDetail} from './nyc-points.ts'
import {junctionAt,junctionPlan} from '../nyc-junctions.ts'
import {junctionTrack} from './nyc-junction.ts'
import {sump} from './nyc-cut-cover.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {citySpans,spanAt} from '../nyc-land.ts'
import {bridgeSection} from './nyc-bridges.ts'
import {openTrack,cityPortal,streetScene,elevatedTrack} from './nyc-open.ts'
import {terminalConcourse,terminalLimits,terminalCuts,terminalPowerGap,terminalRail} from './nyc-terminal.ts'
import {crossover,eighthEnd,innerVoid,outerRail,railElevation,splitBroadway,switchProgress,trackCuts,trunk} from '../nyc-trackwork.ts'
import {bridgeApproaches,section,trackOffsets} from '../union.ts'
import {forkDistance,forkRail} from '../nyc-canarsie-fork.ts'
import {Batch,tint} from './geometry.ts'
import {guardSurface,railSeat,runningSurface,slabChannel} from './rail-seats.ts'
import {ballastBed,tiePitch as pitch} from './track-ballast.ts'
import type {Surfaces} from './materials.ts'
import type {Course} from '../course.ts'
import {openDeck,viaduct} from './viaduct.ts'
import {drain,gapAt,interval,isTube,portal,proportions,returnBore,throatLength,tunnel} from './tunnels.ts'
export {gapAt,isTube,proportions,gateOfTunnel,tunnelLight} from './tunnels.ts'

type Offset=(d:number)=>number

// The cover is a separate board, held clear of the conductor on brackets.
// Mirror the entire assembly on the opposing line to stay off both platforms.
function thirdRail(b:Batch,a:number,z:number,x0:Offset,side:number,slab:boolean){
  const x=1.135*side
  b.sweep('grime',a,z,[[x-.065,-.018],[x-.065,.003],[x-.013,.019],[x-.012,.072],
    [x-.055,.084],[x-.055,.114],[x+.055,.114],[x+.055,.084],[x+.012,.072],
    [x+.013,.019],[x+.065,.003],[x+.065,-.018]],0x887260,1,2,x0)
  b.sweep(slab?'column':'sleeper',a,z,[[x-.118,.181,.7],[x-.118,.223],[x-.11,.23],
    [x+.109,.23],[x+.118,.223],[x+.118,.181,.7],[x-.118,.181,.48]],slab?0x544e48:0x867e69,1,2,x0)
  b.sweep('rubber',a,z,[[x+.11*side,.213],[x+.123*side,.204],[x+.123*side,.067]],
    0x524636,1,2,x0)
  interval(a,z,4*pitch,(d,i)=>{
    const u=x0(d)+x
    b.box('steel',d,u,-.15,.225,.04,.165,0x614735)
    b.pole('paint',d,u,-.074,.061,.12,0xb0a187)
    b.pole('paint',d,u,-.05,.079,.033,0x8d806c)
    b.box('column',d,u+side*.135,.033,.031,.395,.062,0x564636)
    b.box('steel',d,u,.236,.307,.015,.067,0x6c5844)
    if(b.course.line.nyc)for(const s of [-1,1])
      b.box('steel',d,u+s*.091,.25,.031,.016,.029,i%6?0x8d755c:0x685443)
    if(i%3===1)b.box('rubber',d+.137,u,.231,.237,.005,.018,0x372c24)
  })
}
function roadbed(b:Batch,a:number,z:number,x0:Offset,deck:boolean,outside:boolean,rail:number){
  if(deck){
    for(const s of [-1,1]){
      const guard=s*(rail-.214)
      b.sweep('grime',a,z,[[guard-.055,-.167],[guard-.048,-.077],[guard+.046,-.077],[guard+.054,-.167]],
        0x79523a,.71,2,x0)
      b.sweep(b.course.line.nyc?guardSurface(b.kit):'steel',a,z,[[guard-.046,-.077,.68],
        [guard-.037,-.058],[guard+.037,-.058],[guard+.046,-.077,.68]],0x886045,1,2,x0)
    }
    return
  }
  const lum=(d:number)=>outside?1:.53+.25*Math.cos((d-1.25)*Math.PI/7.5)**4
  if(outside){
    ballastBed(b,a,z,x0)
  }else{
    const nyc=b.course.line.nyc
    const bed=nyc?tunnelFinish(b.kit,'invert'):{key:'bed',tile:1.74}
    b.sweep(bed.key,a,z,[[-1.82,-.362,.4],[-1.5,-.248],[-.76,-.246,.6],[-.193,-.276],[-.172,-.349,.44],
      [.172,-.349,.44],[.193,-.276],[.76,-.246,.6],[1.5,-.248],[1.82,-.362,.4]],nyc?0x99958d:0x928a80,bed.tile,2,x0,lum)
    if(nyc)sump(b,a,z,x0)
    const wet=drain(b.kit)
    b.sweep(nyc?slabChannel(b.kit,wet):wet,a,z,[[-.184,-.317,.32],[-.12,-.317],[.118,-.317],[.184,-.317,.32]],nyc?0xb09e89:0x5a6060,1.67,2,x0,
      d=>nyc?.71+.27*Math.sin(d*.41)+.12*Math.sin(d):.72+.26*Math.sin(d*.41))
  }
  b.sweep('rubber',a,z,[[-1.82,-.361],[1.82,-.361]],0x211e1b,1,2,x0)
}
export function railsAt(b:Batch,a:number,z:number,second:boolean,deck:boolean,outside:boolean,offset?:Offset,powerSide?:number,diverging=false){
  const c=b.course,mid=(a+z)*.5
  const x0=offset??(second?(d:number)=>gapAt(c,d):()=>0)
  // Gauge is measured between the inside faces, not between rail centres.
  const rail=(c.line.train.gauge+.068)*.5
  if(!diverging)roadbed(b,a,z,x0,deck,outside,rail)
  for(const s of [-1,1]){
    const x=rail*s
    b.sweep('grime',a,z,[[x-.073,-.15,.4],[x-.072,-.132],[x-.012,-.112],[x-.011,-.052],[x-.034,-.044],[x-.034,-.019],
      [x+.034,-.019],[x+.034,-.044],[x+.011,-.052],[x+.012,-.112],[x+.072,-.132],[x+.073,-.15,.4]],
      0xa88468,.65,2,x0)
    b.sweep(runningSurface(b.kit),a,z,[[x-.034,-.019,.52],[x-.034,-.008,.79],[x-.029,-.0024],
      [x-.022,0],[x+.022,0],[x+.029,-.0024],[x+.034,-.008,.79],[x+.034,-.019,.52]],
      0xe9e8e3,1,2,x0,undefined,(d,u)=>[(u-x0(d)-x)*s,d-s*.62])
    interval(a,z,11.887,d=>{
      const joint=x0(d)+x+s*.028
      b.box('grime',d,joint,-.085,.038,.066,.59,0x865338)
      for(const off of [-.219,-.075,.075,.219]){
        b.box('steel',d+off,joint+s*.025,-.088,.026,.038,.041,0x645340)
      }
    },s*.62)
  }
  if(diverging)return
  const side=powerSide??(c.nearest(mid).side>0?-1:1)*(second?-1:1)
  const slab=!!c.line.nyc&&!outside&&!deck
  interval(a,z,pitch,(d,i)=>{
    const x=x0(d),dark=.79+.23*Math.sin(i*25.79)
    if(slab){
      // The central trough stays open except for occasional gauge bars.
      if(i%5===0)b.box('steel',d,x,-.203,rail*2-.42,.054,.105,tint(0x473c32,dark))
    }else{
      const height=deck?.17:.142
      b.box('sleeper',d,x,-.17-height/2,deck?2.77:2.61,height,.225,
        tint(deck?0x514239:outside?0x6b6055:0x54473c,dark))
    }
    for(const s of [-1,1]){
      const q=x+s*rail
      if(c.line.nyc){
        if(deck&&i%2===0){
          const shoe=x+s*(rail-.278)
          b.box('column',d,shoe,-.15,.083,.052,.103,tint(0x684333,dark))
          b.box('steel',d,shoe-s*.018,-.12,.039,.026,.042,tint(0x8b745d,dark))
        }
        railSeat(b,d,q,i,s,slab,side)
        continue
      }
      b.box('steel',d,q,-.16,.255,.024,.173,0x513b30)
      for(const clip of [-1,1]){
        b.box('base',d,q+clip*.087,-.131,.055,.052,.086,0x6d4c36,0,0,.21*clip)
      }
    }
  })
  if(side)thirdRail(b,a,z,x0,side,slab)
}
// Both Broadway routes pass the same installation. The outer straight
// track carries the R. N trains follow the turnout to the inside pair.
function broadwaySwitch(b:Batch,a:number,z:number){
  const c=b.course
  for(const left of [false,true]){
    const at=(d:number)=>{
      const t=switchProgress(trunk(c,d)),relative=c.line.code==='NYCN'?t:0
      return 3.86*(relative+(left?t-3:-t))
    }
    railsAt(b,a,z,false,false,false,at,0,true)
    interval(a,z,pitch,(d,i)=>{
      const t=switchProgress(trunk(c,d))
      if(t<.06||t>.94)return
      const x=at(d)
      b.box('sleeper',d,x,-.246,2.74,.14,.195,i%4===0?0x534233:0x49392f)
      for(const s of [-1,1])b.box('steel',d,x+s*.752,-.16,.249,.022,.207,0x6e6054)
    })
    for(const side of [-1,1]){
      for(let i=0;i<2;i++){
        const [first,last]=i?[.555,.628]:[.372,.445],k=left?side:-side
        const start=c.dir*(crossover[0]+(crossover[1]-crossover[0])*first-trunk(c,0))
        const end=c.dir*(crossover[0]+(crossover[1]-crossover[0])*last-trunk(c,0))
        const u=Math.max(a,Math.min(start,end)),v=Math.min(z,Math.max(start,end))
        if(v<=u)continue
        const x=k*.645
        b.sweep('grime',u,v,[[x-.034,-.142],[x-.032,-.022],[x+.032,-.022],[x+.034,-.142]],0x736253,1,.8,at)
      }
    }
  }
}

export function trackSection(c:Course,kit:Surfaces,a:number,z:number){
  const b=new Batch(c,kit,'Track '+Math.round(a))
  const split:number[]=[a,z]
  const transitions:number[]=[]
  const limits=c.line.nyc?terminalLimits(c):undefined
  if(limits){
    coneyCuts(c,a,z,split)
    plazaCuts(c,a,z,split)
    for(const d of junctionPlan(c).cuts)if(d>a&&d<z)split.push(d)
    for(const section of crossovers(c))for(const d of [section.a,section.z])if(d>a&&d<z)split.push(d)
    for(const u of [limits.start,limits.end,...terminalCuts(c)])if(u>a&&u<z)split.push(u)
    for(const {cut} of bridgeApproaches(c))if(cut>a&&cut<z)split.push(cut)
    for(const span of citySpans(c))for(const u of [span.from,span.to,span.shore,span.farShore])
      if(u>a&&u<z)split.push(u)
  }
  for(const {from,to,begin,end} of tubeSections(c))for(const u of [begin,from,from+portalView,to-portalView,to,end])
    if(u>a&&u<z)split.push(u)
  if(c.stations[0].nyc)for(const u of trackCuts(c))if(u>a&&u<z)split.push(u)
  for(const [index,st] of c.scenery.entries()){
    if(st.nyc){
      const {a:start,z:end}=section(st)
      const next=c.scenery[index+1]
      if(st.nyc.id==='L20')for(const u of [-424,-326,-320,-309,231,259,330,470]){
        const d=st.d+c.dir*u
        if(d>a&&d<z)split.push(d)
      }
      for(const d of [start,end,next?c.sceneryBoundary(st,next):Infinity])if(d>a&&d<z)split.push(d)
      continue
    }
    // Change power rail side midway between unlike platforms. The switch
    // point stays fixed if the streamer regenerates differently sized chunks.
    const next=c.scenery[index+1]
    if(next&&next.side!==st.side){
      const change=(st.d+next.d)*.5
      if(change>a&&change<z)split.push(change)
    }
    for(const side of [-1,1]){
      const gate=st.d+side*st.half
      if(gate>a&&gate<z)split.push(gate)
      const end=gate+side*throatLength
      if(end>a&&end<z&&!st.outside&&st.layout!=='stacked'&&isTube(c,gate))split.push(end)
    }
  }
  for(let i=1;i<c.track.zones.length;i++){
    const d=c.track.zones[i][0]
    if(d>=a&&d<z&&c.track.zones[i-1][1]!==c.track.zones[i][1]){
      if(d>a)split.push(d)
      transitions.push(d)
    }
  }
  split.sort((x,y)=>x-y)
  for(let j=0;j<split.length-1;j++){
    const start=split[j],end=split[j+1],mid=(start+end)/2
    if(end-start<.0001)continue
    const st=c.nearestScenery(mid),inPlatform=Math.abs(st.d-mid)<st.half
    if(st.nyc){
      const u=trunk(c,mid)
      if(c.line.code==='NYCL'&&u<eighthEnd)continue
      const {a,z,site}=section(st),rails=trackOffsets(c,mid,st)
      const platform=mid>=a&&mid<=z
      const outside=!c.tunnel(mid)
      const edge=limits&&(mid<limits.start||mid>limits.end)
      if(edge){
        if(outside)streetScene(b,start,end,true)
        continue
      }
      const coney=coneyRunning(c,mid)
      if(coney&&Math.abs(mid-coney.st.d)>coney.st.half){
        coneySection(b,start,end,coney)
        continue
      }
      if(aquariumSection(b,start,end)){
        if(st.nyc?.id!=='D42'||Math.abs(mid-st.d)>202)streetScene(b,start,end,false)
        continue
      }
      const plaza=plazaRunning(c,mid)
      if(plaza&&(mid-plaza.st.d)*plaza.k>=-435){
        plazaSection(b,start,end,plaza)
        streetScene(b,start,end,false)
        continue
      }
      const deck=outside&&elevatedTrack(c,mid)
      const crossoverHere=splitBroadway(c)&&u>crossover[0]&&u<crossover[1]&&c.line.code!=='NYCQ'&&(!!c.line.nyc||c.line.stops[0].code==='R11')
      const side=site.section[0]==='S'
      const cross=crossovers(c).find(x=>x.a<mid&&mid<x.z)
      const arms=junctionAt(c,mid)
      // Planks, ballast, rails and fittings project onto the same few
      // cross-sections. Resolve junctions once for each distance in a span.
      const axes=new Map<number,number[]>([[mid,rails]])
      const positions=(d:number)=>{
        let row=axes.get(d)
        if(!row){row=trackOffsets(c,d,st,mid);axes.set(d,row)}
        return row
      }
      const tube=tubeAt(c,mid)
      const enclosed=tube&&insideBore(tube,mid)
      for(let i=0;i<rails.length;i++){
        if(enclosed&&rails[i]!==0)continue
        const offset=(d:number)=>positions(d)[i]
        if(limits&&!terminalRail(c,mid,i))continue
        const noPower=arms.some(p=>p.kind==='merge'&&p.target===i)
        const power=crossoverHere||cross||noPower||limits&&terminalPowerGap(c,mid,i)?0:side?(i===0?-1:1):i%2===0?1:-1
        if(!outerRail(i)&&innerVoid(c,mid))continue
        const connection=arms.find(p=>p.index===i)
        if(connection){
          if(connection.kind==='merge'&&connection.into*(mid-connection.cut)>0)
            roadbed(b,start,end,offset,deck,outside,(c.line.train.gauge+.068)*.5)
          junctionTrack(b,connection,start,end,positions,
            (x,feed,points)=>railsAt(b,start,end,false,deck,outside,x,feed,points),outside,power,proportions(c).roof)
          continue
        }
        const fork=i===1?forkDistance(c,mid):undefined
        if(fork!==undefined&&fork>0&&fork<395){
          // Sweep the opposite road about its own normal. Its gauge
          // must not narrow as the L viaducts curve apart.
          b.onRail(d=>forkRail(c,d,c.dir>0),()=>railsAt(b,start,end,false,deck,outside,()=>0,power))
          continue
        }
        const draw=()=>railsAt(b,start,end,false,deck,outside,offset,power)
        if(railElevation(c,start,i,mid)||railElevation(c,end,i,mid)||railElevation(c,mid,i))
          b.grade(d=>railElevation(c,d,i,mid),draw)
        else draw()
      }
      if(crossoverHere)broadwaySwitch(b,start,end)
      if(cross)crossingDetail(b,start,end,cross,x=>railsAt(b,start,end,false,deck,outside,x,0,true))
      const atWilson=(mid-st.d)*c.dir
      if(st.nyc.id==='L20'&&atWilson> -424&&atWilson<470){
        if(outside)wilsonGround(b,start,end,st,platform)
        else{
          // Include the daylight view when climbing the stairs from below.
          b.grade(()=>5.7,()=>wilsonGround(b,start,end,st,true))
          if(!platform)tunnel(b,start,end,false)
        }
      }else if(outside){
        if(platform||!bridgeSection(b,start,end)){
          if(!platform)openTrack(b,start,end,positions)
          const span=spanAt(c,mid)
          // West 8 crosses a private right-of-way. The measured streets
          // and station foot ramps occupy the ground under both decks.
          if(!(platform&&(st.nyc.id==='D42'||st.nyc.id==='D43'))&&
             (!span||span.kind!=='gowanus'||mid<span.shore||mid>span.farShore))streetScene(b,start,end,false)
        }
      }else if(!platform&&(!limits||!terminalConcourse(c,mid))&&!shuttleBores(b,start,end,st))tunnel(b,start,end,false)
      continue
    }
    const underground=c.tunnel(mid),tube=isTube(c,mid)
    const deck=!inPlatform&&!underground&&openDeck(c,mid)
    railsAt(b,start,end,false,deck,!underground)
    const stub=underground&&tube&&!inPlatform&&!st.outside&&st.layout!=='stacked'&&Math.abs(st.d-mid)<st.half+throatLength
    if((!underground||!tube||inPlatform||stub)&&!(inPlatform&&st.layout==='stacked'))railsAt(b,start,end,true,deck,!underground)
    if(stub)returnBore(b,start,end,st)
    if(!inPlatform){
      if(underground)tunnel(b,start,end,tube)
      else viaduct(b,start,end,gapAt)
    }
  }
  for(const d of transitions){
    if(c.line.nyc)cityPortal(b,d)
    else portal(b,d,isTube(c,d))
  }
  return b.finish(!c.tunnel(a)||!c.tunnel(z-.001)||transitions.length>0)
}
