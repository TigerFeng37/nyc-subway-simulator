import {inwoodDiamond} from '../nyc-ind-inwood.ts'
import {wtMerge,wtEnd} from '../nyc-wakefield.ts'
import {lastPair,relayLength} from '../nyc-dyre.ts'
// Distances are layout estimates in metres *past* the end of a platform.
// A route ending is distinct from the end of a physical rail. The vanishing
// point stays open for through tracks, yard leads and long storage tunnels.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {archerLength} from '../nyc-archer.ts'
import {relayEnd,relayCuts} from '../nyc-hillside.ts'
import {northRelay} from '../nyc-fort-washington.ts'
import {chain,eighthEnd} from '../nyc-trackwork.ts'
import {westHall,eastHall,bryantEnd} from './shuttle-plan.ts'

type Direction=1|-1
export type StopBeam={index:number;d:number}
export type Crossing={a:number;z:number;i:number;j:number;single:boolean}
export type Terminal={
  st:Platform;id:string;edge:number;k:Direction
  buffers:StopBeam[];crossings:Crossing[]
  count:number;end:number;concourse:boolean;loop:boolean
}
type Limits={start:number;end:number}
type Data={ends:Terminal[];limits:Limits;cuts:number[]}
const cache=new WeakMap<Course,Data>()

// Corrections and examples are listed in docs/nyc-stations/Terminals.md.
const depth:Record<string,number>={
  '101':2.83,'142':2.65,'201':2.02,'247':2.78,'301':1.96,'401':2.42,
  '501':relayLength-79.5,'601':2.41,'701':2.15,A02:4.94,A65:2.53,H11:3.54,
  D01:213.36,E01:2.32,L29:5.79,M01:2.74,R01:2.58,Q05:378,R45:4.81,
  H15:4.31,S01:1.54,S09:4.86,S31:1.46
}
// A crossover is on the approach for most two-track island terminals.
// The Concourse relay, by contrast, turns beyond the platform at 205 St.
const approaches=new Set(('142 201 247 301 401 501 601 726 A02 H11 E01 L01 L29 '+
  'M01 R01 Q05 R45 H15 S09').split(' '))
const walk=new Set(['247','301','701'])
const southEntry=new Set(['NYCQ','NYCF','NYCFX'])

function build(c:Course,st:Platform,k:Direction):Terminal{
  const id=st.nyc!.id
  const plan=section(st),count=plan.rails.length
  // D and N approach Stillwell from the north, F and Q from the south.
  // Only the two westernmost tracks have bumpers at the south end.
  if(id==='D43'&&southEntry.has(c.line.code))k=k===1?-1:1
  const edge=k>0?plan.z:plan.a
  const outward=(distance:number)=>edge+k*distance
  const buffers:StopBeam[]=[],crossings:Crossing[]=[]
  const cap=(i:number,distance:number)=>buffers.push({index:i,d:outward(distance)})
  let tail=depth[id]
  if(id==='G05')tail=archerLength(st)
  // The old North Shore pair at St George is out of service. Leave the
  // ballast and platform visible rather than implying another active berth.
  if(id==='S31'){
    for(let i=0;i<count;i++)if(c.dir>0?i<10:i>=2)cap(i,tail)
  }else if(id==='D43'){
    cap(k>0?0:count-1,2.574)
    cap(k>0?1:count-2,2.574)
  }else if(id==='901'||id==='902'){
    // At Times Square the remaining connection is on track 4, at Grand
    // Central on track 1. There is no switch between the shuttle's tracks.
    cap(k>0?count-1:0,1.612)
  }else if(tail){
    for(let i=0;i<count;i++){
      const short=id==='L29'&&i===(c.dir>0?1:0)
      cap(i,short?2.864:tail)
    }
  }
  const loop=c.cityHall?.station===st
  // Hudson Yards continues through a second scissors into two storage
  // tunnels to West 25th. Estimate seven short Manhattan blocks beyond
  // the switches. There are no stop beams at the passenger platform.
  const end=loop?edge:id==='F01'?st.d+k*relayEnd:id==='L01'?chain(c,eighthEnd):
    id==='726'?outward(122+7*80.4672):
    (buffers.length===count||id==='S31')?outward(tail):k*Infinity
  const next=c.scenery[c.scenery.indexOf(st)-k]
  const room=next?Math.abs(st.d-next.d)*.5-st.half-.82:160
  const add=(d0:number,d1:number,i=0,j=1,single=false)=>{
    if(i<0||j<0||i>=count||j>=count||Math.abs(d1-d0)<32)return
    crossings.push({a:Math.min(d0,d1),z:Math.max(d0,d1),i,j,single})
  }
  const approach=(i=0,j=1,single=false,far=117)=>{
    const outer=Math.min(far,room)
    const inner=Math.max(8,outer-74)
    add(outward(-outer-st.half*2),outward(-inner-st.half*2),i,j,single)
  }
  if(approaches.has(id)){
    // Chainage of D483/D485 measured north of the platform midpoint.
    if(id==='247')add(st.d-k*107.2,st.d-k*140.21)
    else if(id==='501')add(st.d-k*lastPair[0],st.d-k*lastPair[1])
    else if(id==='A02')add(st.d-k*inwoodDiamond[0],st.d-k*inwoodDiamond[1])
    else if(id==='201'){
      // 987 leaves the center track for the east berth as WM merges
      // into W2 on the other side. Both terminal switches are single.
      add(st.d-k*wtMerge,st.d-k*wtEnd,k>0?1:2,k>0?0:1,true)
    }
    else if(id==='601'){
      // Switch 1033 crosses PM from P2 to P3. All three roads are
      // still present here, although only the two outer rails berth.
      const near=st.d+c.dir*92.21,far=st.d+c.dir*161.96
      crossings.push({a:Math.min(near,far),z:Math.max(near,far),i:2,j:0,single:true})
    }
    else if(count===3){
      approach(0,1,true,94)
      if(room>150)add(outward(-Math.min(room,166)-st.half*2),outward(-98-st.half*2),1,2,true)
    }else approach()
  }
  if(id==='701'&&count===3){
    // West to east, approaching the two Main Street islands. Track 1
    // joins M, then 2 joins M, then M joins 2. The final scissors are
    // between 1 and M. Offsets are measured from the west platform end.
    // Reversing a journey changes both rail index and turnout direction.
    const west=k>0?plan.a:plan.z
    const at=(distance:number)=>west-k*distance
    const link=(far:number,near:number,from:number,to:number,single=true)=>{
      if(k>0)add(at(far),at(near),2-from,2-to,single)
      else add(at(near),at(far),to,from,single)
    }
    link(242,192,0,1)
    link(187,136,2,1)
    link(131,78.5,1,2)
    link(73.5,8.75,0,1,false)
  }
  if(id==='D43'){
    // The interlocking has its own curved turnouts. Only the selected
    // pair is indexed once the four islands end.
    if(southEntry.has(c.line.code))add(outward(132),outward(181),0,1)
    else approach(0,1,false,240)
  }
  if(id==='726'||id==='D01')add(outward(48),outward(122))
  if(id==='D40')add(outward(81.09),outward(126.07),1,2)
  if(id==='A09')add(st.d+k*northRelay.near,st.d+k*northRelay.far,1,2)
  if(id==='A55')add(outward(19),outward(85),1,2)
  if(id==='R27'&&count===3){
    add(outward(22),outward(86),0,1,true)
    add(outward(96),outward(156),1,2,true)
  }
  if(id==='A55'){
    add(outward(89),outward(152),0,1,true)
    add(outward(89),outward(152),count-2,count-1,true)
  }
  if(id==='M23'||id==='H04'||id==='250'||id==='257')add(outward(49),outward(120),0,1,id==='257')
  return {st,id,edge,k,buffers,crossings,count,end,concourse:walk.has(id),loop}
}

export function terminalPlan(c:Course){
  let data=cache.get(c)
  if(data)return data
  const ends:Terminal[]=[],limits:Limits={start:-Infinity,end:Infinity},cuts:number[]=[]
  if(c.line.nyc&&c.stations.length>1){
    for(const k of [-1,1] as const){
      const st=k<0?c.stations[0]:c.stations.at(-1)!
      if(!st.nyc)continue
      const q=build(c,st,k)
      ends.push(q)
      if(q.id==='F01')for(const s of relayCuts)cuts.push(st.d+k*s)
      if(q.id==='901'||q.id==='902'){
        const {a,z}=section(st),mid=(a+z)/2
        // A short part of each surviving lead is inside the station.
        const lobby=mid+c.dir*(q.id==='901'?eastHall:westHall)
        cuts.push(lobby)
        if(q.id==='902')cuts.push(mid+c.dir*bryantEnd)
        // Each open track still reaches its own dark lead. Beyond the
        // return walls an ordinary two-road tube would intrude into
        // the Seventh Avenue or Lexington Avenue transfer lobby.
        if(k<0)limits.start=lobby
        else limits.end=lobby
      }
      if(q.k===k&&Number.isFinite(q.end)){
        if(k<0)limits.start=q.end
        else limits.end=q.end
      }
      for(const {d} of q.buffers)cuts.push(d,d-q.k*3.57)
      for(const {a,z} of q.crossings)cuts.push(a-1.03,z+1.03)
    }
  }
  data={ends,limits,cuts:[...new Set(cuts)].sort((a,b)=>a-b)}
  cache.set(c,data)
  return data
}
export function terminalLimits(c:Course){return terminalPlan(c).limits}
export function terminalCuts(c:Course){return terminalPlan(c).cuts}
export function terminalConcourse(c:Course,d:number){
  return terminalPlan(c).ends.some(q=>q.concourse&&(d-q.edge)*q.k>=-.005&&(d-q.end)*q.k<=.005)
}
export function terminalRail(c:Course,d:number,i:number){
  const {ends,limits}=terminalPlan(c)
  if(d<limits.start||d>limits.end)return false
  for(const q of ends){
    const u=(d-q.edge)*q.k
    // Do not cut an approach track from an adjacent station whose running
    // tracks share an index but have already changed their lateral order.
    if(q.id==='S31'&&(c.dir>0?i>=10:i<2)&&c.nearestScenery(d)===q.st)return false
    if(u<=0||q.id==='D43'&&u>0&&c.nearestScenery(d)!==q.st)continue
    for(const h of q.buffers)if(i===h.index&&(d-h.d)*q.k>0)return false
  }
  return true
}
export function terminalPowerGap(c:Course,d:number,i:number){
  for(const q of terminalPlan(c).ends){
    for(const h of q.buffers)if(i===h.index&&Math.abs(d-h.d)<3.57)return true
    for(const x of q.crossings)if((i===x.i||i===x.j)&&d>x.a-1.03&&d<x.z+1.03)return true
  }
  return false
}
