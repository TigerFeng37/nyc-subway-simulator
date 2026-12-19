import {yardLimits,east180Junction} from '../nyc-bronx-180.ts'
import {huntersBridge,huntersEnd} from '../nyc-hunters-point.ts'
import {leadHeel,westLead} from '../nyc-avenue-x.ts'
import {avenueXTurnouts} from './avenue-x-leads.ts'
import {tubeAt,tubeSections} from '../nyc-tubes.ts'
import {insideBore,portalView} from './nyc-bore.ts'
import {shuttleBores} from './shuttle-track.ts'
import {wilsonGround} from './wilson.ts'
import {aquariumSection,coneyCuts,coneySection} from './outdoor-coney-approach.ts'
import {bay50Power} from '../nyc-west-end.ts'
import {coneyRunning} from '../nyc-coney.ts'
import {flatbushCuts,flatbushBores} from './flatbush-tunnel.ts'
import {hillsideSection} from './hillside-relay.ts'
import {archerTail} from './archer-tails.ts'
import {archerCuts,archerSection} from './archer-junction.ts'
import {lex63Cuts,lex63Section} from './lex63-tunnel.ts'
import {lex125Cuts,lex125Section} from './lex125-tunnel.ts'
import {dekalbCuts,dekalbSection} from './dekalb-junction.ts'
import {columbusCuts,columbusSection} from './columbus-fork.ts'
import {queensPlazaCuts,queensPlazaSection} from './queens-plaza-fork.ts'
import {parkCuts,parkSection} from './central-park-tunnel.ts'
import {rogersCuts,rogersSection} from './rogers-junction.ts'
import {bedfordCuts,bedfordSection} from './bedford-park.ts'
import {coronaSection} from './willets-point-yard.ts'
import {inwoodSwitch} from './broadway-el-points.ts'
import {alley} from '../nyc-ind-harlem-rails.ts'
import {harlemSection} from './ind-harlem-rails.ts'
import {indInwoodSection} from './ind-inwood-track.ts'
import {yardSpurs} from './broadway-el-spur.ts'
import {upperShops} from './broadway-el-yard.ts'
import {upperWest} from '../nyc-broadway-yard.ts'
import {collegePowerGap,collegeTracks} from './broadway-yard.ts'
import {jeromeJunction,jeromeGap} from '../nyc-jerome-yard.ts'
import {jeromeTracks} from './jerome-yard.ts'
import {yard as westchesterYard,here,switchGap} from '../nyc-westchester-yard.ts'
import {westchesterTracks} from './pelham-yard.ts'
import {wakefield,wtDivide,wtTower} from '../nyc-wakefield.ts'
import {dyre} from '../nyc-dyre.ts'
import {dyreGap,dyreTracks} from './dyre-junction.ts'
import {dyrePortal,irtSubway} from './dyre-tunnel.ts'
import {nereidTower} from './wakefield-tower.ts'
import {wakefieldFan} from './wakefield-fan.ts'
import {wakefieldGap,wakefieldRails} from './wakefield-el.ts'
import {yardFan} from './pelham-storage.ts'
import {plazaCuts,plazaSection} from './queensboro.ts'
import {plazaRunning} from '../nyc-plaza.ts'
import {crossovers} from '../nyc-crossovers.ts'
import {disused} from '../nyc-disused.ts'
import {oldElevated} from './old-el.ts'
import {fultonEl} from './fulton-el.ts'
import {jamaicaRails} from './jamaica-yard.ts'
import {churchAt,churchCuts} from '../nyc-church-yard.ts'
import {churchRails,churchPowerGap} from './church-yard.ts'
import {descent,jamaicaCuts,yardRamp} from '../nyc-jamaica-yard.ts'
import {bedfordFork} from './ind-tails.ts'
import {pitkinAt} from '../nyc-pitkin.ts'
import {pitkinFork} from './pitkin.ts'
import {libertyLeads} from './liberty-leads.ts'
import {rockawayJunction} from './rockaway-junction.ts'
import {bedfordLevel} from '../nyc-ind-tails.ts'
import {culverCuts,culver,culverDistance} from '../nyc-culver.ts'
import {culverTracks} from './culver-cut.ts'
import {provisions} from '../nyc-provisions.ts'
import {emptySeaBeachRoad,stationPoints} from '../nyc-station-points.ts'
import {crossingDetail,stationPointDetail} from './nyc-points.ts'
import {brightonCuts,emptyBrightonRoad,prospectMouth,shuttleCross} from '../nyc-brighton.ts'
import {beachCuts,beachPowerGap} from '../nyc-brighton-yard.ts'
import {prospectBores,shuttleTurnout} from './brighton-tunnel.ts'
import {sidingAt,sidingCuts,sidingGap} from '../nyc-sidings.ts'
import {sidingDetail} from './nyc-sidings.ts'
import {fortSection} from './fort-washington-tracks.ts'
import {washington} from '../nyc-fort-washington.ts'
import {junctionAt,junctionPlan,branchLevel} from '../nyc-junctions.ts'
import {junctionTrack} from './nyc-junction.ts'
import {sump} from './nyc-cut-cover.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {citySpans,spanAt} from '../nyc-land.ts'
import {bridgeSection} from './nyc-bridges.ts'
import {openTrack,cityPortal,streetScene,elevatedTrack} from './nyc-open.ts'
import {terminalConcourse,terminalLimits,terminalCuts,terminalPowerGap,terminalRail} from './nyc-terminal.ts'
import {broadwayGap,crossover,eighthEnd,innerVoid,outerRail,railElevation,splitBroadway,switchProgress,trackCuts,trunk} from '../nyc-trackwork.ts'
import {bridgeApproaches,section,trackOffsets} from '../union.ts'
import {forkDistance,forkRail} from '../nyc-canarsie-fork.ts'
import {ayToe,ayAnchor,canarsieU} from '../nyc-canarsie-yard.ts'
import {canarsieFan} from './canarsie-yard.ts'
import {batteryAt,ferryLeads} from './battery-junction.ts'
import {Batch,tint} from './geometry.ts'
import {railUse,type RailUse} from '../nyc-rail-use.ts'
import {weatheredRail} from './rail-oxide.ts'
import {guardSurface,railSeat,runningSurface,slabChannel} from './rail-seats.ts'
import {ballastBed,tiePitch as pitch} from './track-ballast.ts'
import type {Surfaces} from './materials.ts'
import type {Course} from '../course.ts'
import {openDeck,viaduct} from './viaduct.ts'
import {drain,gapAt,interval,isTube,portal,proportions,returnBore,throatLength,tunnel} from './tunnels.ts'
export {gapAt,isTube,proportions,gateOfTunnel,tunnelLight} from './tunnels.ts'

type Offset=(d:number)=>number
export type DrawRail=(x:Offset,feed:number,points?:boolean,use?:RailUse)=>void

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
function roadbed(b:Batch,a:number,z:number,x0:Offset,deck:boolean,outside:boolean,rail:number,oxide?:string){
  if(deck){
    for(const s of [-1,1]){
      const guard=s*(rail-.214)
      b.sweep(oxide??'grime',a,z,[[guard-.055,-.167],[guard-.048,-.077],[guard+.046,-.077],[guard+.054,-.167]],
        oxide?0x968375:0x79523a,.71,2,x0)
      b.sweep(oxide??(b.course.line.nyc?guardSurface(b.kit):'steel'),a,z,[[guard-.046,-.077,.68],
        [guard-.037,-.058],[guard+.037,-.058],[guard+.046,-.077,.68]],oxide?0xb3a296:0x886045,1,2,x0,
        undefined,oxide?(d,u)=>[u-x0(d),d+s*.87]:undefined)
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
export function railsAt(b:Batch,a:number,z:number,second:boolean,deck:boolean,outside:boolean,
                        offset?:Offset,powerSide?:number,diverging=false,use:RailUse='running'){
  const c=b.course,mid=(a+z)*.5
  const x0=offset??(second?(d:number)=>gapAt(c,d):()=>0)
  // Gauge is measured between the inside faces, not between rail centres.
  const rail=(c.line.train.gauge+.068)*.5
  const oxide=use==='running'?undefined:weatheredRail(b.kit)
  const crown=oxide??runningSurface(b.kit)
  const color=use==='disused'?0xdab9a0:oxide?0xffffff:0xe9e8e3
  if(!diverging)roadbed(b,a,z,x0,deck,outside,rail,oxide)
  for(const s of [-1,1]){
    const x=rail*s
    b.sweep(oxide??'grime',a,z,[[x-.073,-.15,.4],[x-.072,-.132],[x-.012,-.112],[x-.011,-.052],[x-.034,-.044],[x-.034,-.019],
      [x+.034,-.019],[x+.034,-.044],[x+.011,-.052],[x+.012,-.112],[x+.072,-.132],[x+.073,-.15,.4]],
      oxide?0x948478:0xa88468,.65,2,x0)
    b.sweep(crown,a,z,[[x-.034,-.019,.52],[x-.034,-.008,.79],[x-.029,-.0024],
      [x-.022,0],[x+.022,0],[x+.029,-.0024],[x+.034,-.008,.79],[x+.034,-.019,.52]],
      color,1,2,x0,undefined,(d,u)=>[(u-x0(d)-x)*s,d-s*.62])
    interval(a,z,11.887,d=>{
      const joint=x0(d)+x+s*.028
      b.box(oxide??'grime',d,joint,-.085,.038,.066,.59,oxide?0xab9989:0x865338)
      for(const off of [-.219,-.075,.075,.219]){
        b.box(oxide??'steel',d+off,joint+s*.025,-.088,.026,.038,.041,oxide?0xbdb8a6:0x645340)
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
      const u=trunk(c,d),t=switchProgress(u),relative=c.line.code==='NYCN'?t:0
      return broadwayGap(u)*(relative+(left?t-2:-t))-(left?3.86:0)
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
  if(c.line.code==='NYC1')upperShops(b,a,z)
  const split:number[]=[a,z]
  if(c.line.code==='NYCL'){
    const base=c.dir>0?c.length:0
    const toe=base+c.dir*ayToe,anchor=base+c.dir*ayAnchor
    if(toe>a&&toe<z)split.push(toe)
    if(a<=anchor&&anchor<z)canarsieFan(b)
  }
  const transitions:number[]=[]
  const points=stationPoints(c).filter(p=>p.a<z&&a<p.z)
  const bedford=bedfordCuts(b,a,z,split)
  const limits=c.line.nyc?terminalLimits(c):undefined
  const harlem=alley(c)
  if(harlem)for(const d of harlem.cuts)if(a<d&&d<z)split.push(d)
  const fort=washington(c)
  if(fort)for(const d of fort.cuts)if(a<d&&d<z)split.push(d)
  const jerome=jeromeJunction(c)
  if(jerome)for(const d of jerome.cuts)if(a<d&&d<z)split.push(d)
  const westchester=westchesterYard(c)
  const nereid=wakefield(c)
  const branch5=dyre(c)
  if(branch5)for(const d of branch5.cuts)if(a<d&&d<z)split.push(d)
  if(nereid){
    for(const d of nereid.cuts)if(a<d&&d<z)split.push(d)
    const d=nereid.mark-nereid.k*wtDivide
    if(a<=d&&d<z)wakefieldFan(b,nereid)
    const tower=nereid.mark-nereid.k*wtTower
    if(a<=tower&&tower<z)nereidTower(b,nereid)
  }
  if(westchester)for(const d of westchester.cuts)if(a<d&&d<z)split.push(d)
  if(westchester){
    const d=westchester.mark-westchester.k*336
    if(a<=d&&d<z)yardFan(b,westchester)
  }
  if(limits){
    for(const d of provisions(c).cuts)if(d>a&&d<z)split.push(d)
    sidingCuts(c,a,z,split)
    beachCuts(c,a,z,split)
    lex63Cuts(c,a,z,split)
    lex125Cuts(c,a,z,split)
    dekalbCuts(c,a,z,split)
    columbusCuts(c,a,z,split)
    queensPlazaCuts(c,a,z,split)
    parkCuts(c,a,z,split)
    rogersCuts(c,a,z,split)
    archerCuts(c,a,z,split)
    jamaicaCuts(c,a,z,split)
    churchCuts(c,a,z,split)
    flatbushCuts(c,a,z,split)
    coneyCuts(c,a,z,split)
    plazaCuts(c,a,z,split)
    for(const d of junctionPlan(c).cuts)if(d>a&&d<z)split.push(d)
    for(const section of [...crossovers(c),...points])for(const d of [section.a,section.z])if(d>a&&d<z)split.push(d)
    for(const u of [limits.start,limits.end,...terminalCuts(c)])if(u>a&&u<z)split.push(u)
    for(const {cut} of bridgeApproaches(c))if(cut>a&&cut<z)split.push(cut)
    for(const span of citySpans(c))for(const u of [span.from,span.to,span.shore,span.farShore])
      if(u>a&&u<z)split.push(u)
  }
  for(const {from,to,begin,end} of tubeSections(c))for(const u of [begin,from,from+portalView,to-portalView,to,end])
    if(u>a&&u<z)split.push(u)
  if(c.stations[0].nyc)for(const u of trackCuts(c))if(u>a&&u<z)split.push(u)
  if(c.stations[0].nyc)for(const u of disused(c).cuts)if(u>a&&u<z)split.push(u)
  for(const [index,st] of c.scenery.entries()){
    if(st.nyc){
      const {a:start,z:end}=section(st)
      const next=c.scenery[index+1]
      if(st.nyc.id==='D26')brightonCuts(st,c,a,z,split)
      if(st.nyc.id==='B12')culverCuts(c,st,a,z,split)
      if(st.nyc.id==='720')for(const u of [huntersBridge,huntersEnd]){
        const d=st.d-c.dir*u
        if(d>a&&d<z)split.push(d)
      }
      if(st.nyc.id==='F38')for(const s of [westLead,leadHeel]){
        const d=st.d+c.dir*s
        if(a<d&&d<z)split.push(d)
      }
      if(st.nyc.id==='213')for(const u of yardLimits){
        const d=st.d-c.dir*u
        if(d>a&&d<z)split.push(d)
      }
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
      const tracks=(deck:boolean,outside:boolean,defaultUse:RailUse='running'):DrawRail=>
        (x,feed,points,use=defaultUse)=>railsAt(b,start,end,false,deck,outside,x,feed,points,use)
      if(st.nyc.id==='G05'&&c.archer&&c.archer.k*(mid-c.archer.edge)>0){
        archerTail(b,c.archer,st.nyc.level==='upper',start,end,
          (a,z,x,feed)=>railsAt(b,a,z,false,false,false,x,feed,false,'service'))
        continue
      }
      if(st.nyc.id==='F01'&&!platform&&hillsideSection(b,start,end,tracks(false,false,'service')))continue
      if((st.nyc.id==='A02'||st.nyc.id==='A03')&&indInwoodSection(b,start,end,points,tracks(false,false)))continue
      if(harlem&&harlemSection(b,harlem,start,end,points,tracks(false,false)))continue
      if(bedford&&bedfordSection(b,bedford,start,end,points,tracks(false,false)))continue
      if(fort&&fortSection(b,start,end,points,tracks(false,false)))continue
      if(archerSection(b,start,end,tracks(false,false)))continue
      if(lex63Section(b,start,end,tracks(false,false)))continue
      if(lex125Section(b,start,end,tracks(false,false)))continue
      if(dekalbSection(b,start,end,tracks(false,false)))continue
      if(columbusSection(b,start,end,tracks(false,false)))continue
      if(queensPlazaSection(b,start,end,tracks(false,false)))continue
      if(parkSection(b,start,end,tracks(false,false)))continue
      if(rogersSection(b,start,end,tracks(false,false)))continue
      if((c.line.code==='NYC7'||c.line.code==='NYC7X')&&coronaSection(b,start,end,tracks(true,true))){
        streetScene(b,start,end,false)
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
      const ramp=yardRamp(c,mid)
      const church=churchAt(c,mid)
      const turnout=ramp&&descent(ramp,mid)<0
      const siding=sidingAt(c,mid)
      const shuttle=shuttleCross(c,st,mid)
      const empty=st.nyc.id[0]==='N'?emptySeaBeachRoad(st.nyc.id,(st.d-mid)*c.dir-st.half,c.dir):
        emptyBrightonRoad(c,st,mid)
      const yard=east180Junction(st.nyc.id,(st.d-mid)*c.dir)
      const college=st.nyc.id==='115'||st.nyc.id==='114'?upperWest(c):undefined
      const extras=points.filter(q=>q.a<mid&&mid<q.z)
      // Inside Carroll the station itself encloses the rising pair.
      const arms=platform&&st.nyc.id==='F21'?[]:junctionAt(c,mid)
      // Planks, ballast, rails and fittings project onto the same few
      // cross-sections. Resolve junctions once for each distance in a span.
      const axes=new Map<number,number[]>([[mid,rails]])
      const positions=(d:number)=>{
        let row=axes.get(d)
        if(!row){row=trackOffsets(c,d,st,mid);axes.set(d,row)}
        return row
      }
      if((st.nyc.id==='A61'||st.nyc.id==='A63'||st.nyc.id==='H01')&&
        rockawayJunction(b,start,end,positions,tracks(true,true))){
        streetScene(b,start,end,false)
        continue
      }
      const yardTrack=tracks(true,true,'service')
      const serviceTrack=tracks(deck,outside,'service')
      let northern=st.nyc.id==='101'||st.nyc.id==='109'?inwoodSwitch(b,start,end,positions,
        x=>yardTrack(x,0,true)):0
      if(c.line.code==='NYC1')northern|=yardSpurs(b,start,end,yardTrack)
      const tube=tubeAt(c,mid)
      const enclosed=tube&&insideBore(tube,mid)
      const battery=batteryAt(c,mid)
      if(battery)ferryLeads(b,battery,start,end,proportions(c).roof,tracks(false,false,'disused'))
      const westEnd=st.nyc.id==='B12'&&culverDistance(c,st,mid)
      if(westEnd&&westEnd>st.half&&westEnd<culver.points)
        culverTracks(b,st,start,end,positions,(x,points)=>railsAt(b,start,end,false,false,true,x,0,points,'service'))
      const leads=pitkinAt(c,mid)
      const extension=leads&&pitkinFork(b,leads,start,end,positions,
        x=>railsAt(b,start,end,false,false,false,x,0,true,'disused'))
      const forked=st.nyc.id==='G33'&&bedfordFork(b,st,start,end,positions,
        x=>railsAt(b,start,end,false,false,false,x,0,true,'service'))
      const avenueX=st.nyc.id==='F38'&&avenueXTurnouts(b,start,end,st,yardTrack)
      if(st.nyc.id==='A57'||st.nyc.id==='A65')northern|=libertyLeads(b,start,end,positions,serviceTrack)
      const usage=(i:number)=>railUse(c,st,mid,i,rails.length)
      for(let i=0;i<rails.length;i++){
        if(enclosed&&rails[i]!==0||forked&&(i===1||i===2)||extension&&(i===2||i===3))continue
        const offset=(d:number)=>positions(d)[i]
        if(limits&&!terminalRail(c,mid,i))continue
        // The third road continues into the storage fan on its own
        // alignment once it leaves the pair of running tracks.
        if(st.nyc.id==='L28'&&i===(c.dir>0?2:0)&&canarsieU(c,mid)>=ayToe)continue
        if(i===empty){
          roadbed(b,start,end,offset,deck,outside,(c.line.train.gauge+.068)*.5)
          continue
        }
        const branch=jerome&&i===(c.dir>0?0:2)&&jeromeGap(jerome,mid)||
          branch5&&dyreGap(branch5,mid)||
          nereid&&wakefieldGap(nereid,mid,i)||
          westchester&&switchGap(here(westchester,mid),i,c.dir)||
          avenueX&&i===(c.dir>0?0:rails.length-1)
        const noPower=bay50Power(c,mid,i)||(northern&(1<<i))!==0||battery?.switches||turnout||yard||branch||shuttle||church&&churchPowerGap(church,mid,i)||
          college&&collegePowerGap(college,mid,i)||beachPowerGap(c,mid,i)||siding&&sidingGap(siding,mid,i)||arms.some(p=>p.kind==='merge'&&p.target===i)||extras.some(q=>q.i===i||q.j===i)
        const splitCulver=westEnd&&westEnd>culver.fork&&westEnd<culver.points
        const power=crossoverHere||cross||noPower||splitCulver||extension||limits&&terminalPowerGap(c,mid,i)?0:side?(i===0?-1:1):i%2===0?1:-1
        if(!outerRail(i)&&innerVoid(c,mid))continue
        const connection=arms.find(p=>p.index===i)
        const use=connection?.kind==='siding'?'service':usage(i)
        if(connection){
          if(connection.kind==='merge'&&connection.into*(mid-connection.cut)>0)
            roadbed(b,start,end,offset,deck,outside,(c.line.train.gauge+.068)*.5)
          const build=()=>junctionTrack(b,connection,start,end,positions,tracks(deck,outside,use),outside,power,proportions(c).roof,use)
          if(connection.key==='G32/G33')b.grade(d=>bedfordLevel(c,st,d,mid),build)
          else build()
          continue
        }
        const fork=i===1?forkDistance(c,mid):undefined
        if(fork!==undefined&&fork>0&&fork<395){
          // Sweep the opposite road about its own normal. Its gauge
          // must not narrow as the L viaducts curve apart.
          b.onRail(d=>forkRail(c,d,c.dir>0),()=>railsAt(b,start,end,false,deck,outside,()=>0,power))
          continue
        }
        const draw=()=>railsAt(b,start,end,false,deck,outside,offset,power,false,use)
        if(railElevation(c,start,i,mid)||railElevation(c,end,i,mid)||railElevation(c,mid,i))
          b.grade(d=>railElevation(c,d,i,mid),draw)
        else draw()
      }
      if(!outside)jamaicaRails(b,start,end,ramp,positions,tracks(false,false,'service'))
      if(church)churchRails(b,start,end,church,positions,serviceTrack)
      if(college)collegeTracks(b,start,end,college,positions,tracks(false,false,'service'))
      if(jerome)jeromeTracks(b,start,end,jerome,yardTrack)
      if(westchester)westchesterTracks(b,start,end,westchester,yardTrack)
      if(nereid)wakefieldRails(b,start,end,nereid,yardTrack)
      if(branch5)dyreTracks(b,start,end,branch5,tracks(deck,outside))
      if(!platform&&!outside&&flatbushBores(b,start,end,positions))continue
      if(shuttle)shuttleTurnout(b,start,end,shuttle,positions,tracks(deck,outside))
      if(!outside&&st.nyc.id==='D26'&&prospectBores(b,start,end,st,positions,tracks(deck,outside)))continue
      if(siding)sidingDetail(b,start,end,siding,positions,serviceTrack,
        x=>roadbed(b,start,end,x,deck,outside,(c.line.train.gauge+.068)*.5),
        extras.some(p=>Math.min(p.i,p.j)===siding.pair))
      // The full city model has both halves of the scissors on every
      // Broadway service. Retain the running legs on the short preview.
      if(crossoverHere&&!c.line.nyc)broadwaySwitch(b,start,end)
      if(cross)crossingDetail(b,start,end,cross,x=>railsAt(b,start,end,false,deck,outside,x,0,true))
      // A second diagonal through the same pair of rails uses the
      // first leg's long ties. This includes the two running F moves.
      for(const [j,q] of extras.entries()){
        const shared=cross&&cross.a===q.a&&cross.z===q.z||
          extras.some((p,i)=>i<j&&p.i===q.j&&p.j===q.i&&p.a===q.a&&p.z===q.z)
        // A route can own a set of switches beyond its last berth,
        // including the C relays at 168 St and Euclid. Follow the rails.
        const first=usage(q.i)
        const use=first==='running'?usage(q.j):first
        const draw=()=>stationPointDetail(b,start,end,q,positions,tracks(deck,outside),!shared,use)
        const relay=q.id==='A09'&&arms.find(p=>p.key==='A07/A09'&&p.index===q.i)
        if(q.id==='204')b.grade(d=>railElevation(c,d,1),draw)
        else if(relay)b.grade(d=>branchLevel(relay,d),draw)
        else draw()
      }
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
      }else if(!platform&&(st.nyc.id==='504'||st.nyc.id==='505')){
        irtSubway(b,start,end,positions)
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
  if(c.line.nyc)oldElevated(b,a,z)
  if(c.line.code==='NYCL')fultonEl(b,a,z)
  for(const d of transitions){
    if(c.line.nyc){
      const st=c.nearestScenery(d)
      if(st.nyc?.id==='504'||st.nyc?.id==='505'){
        dyrePortal(b,d,st.nyc.id==='505')
        continue
      }
      if(st.nyc?.id==='D26'&&Math.abs((st.d-d)*c.dir-prospectMouth)<.01)continue
      cityPortal(b,d)
    }
    else portal(b,d,isTube(c,d))
  }
  return b.finish(!c.tunnel(a)||!c.tunnel(z-.001)||transitions.length>0)
}
