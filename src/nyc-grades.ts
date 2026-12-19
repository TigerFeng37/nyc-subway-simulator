// Fit elevations over the entire system. A platform has the same datum on
// every route that uses it. Stacked levels share that datum and retain
// their vertical spacing even when a steep approach moves the whole site.
import {clamp,type Dir} from './lines.ts'
import type {Track} from './course.ts'
import {atlasGround,atlasStops,outdoorLevelRise,outdoorRailSource,streetElevation} from './nyc-atlas.ts'
import {citySites,deckNumber} from './nyc-decks.ts'
import {alignmentMarks,type Service as Corridor} from './nyc-alignment.ts'
import {lexingtonExpress,routes,type Service} from './nyc-services.ts'
import {tubePlans} from './nyc-tubes.ts'
import {junctionRise} from './nyc-broadway-junction.ts'
import {bridgeCrest} from './nyc-east-river.ts'
import {expressDrop} from './nyc-trackwork.ts'
import {battery} from './nyc-disused.ts'
import {manor} from './nyc-queens-branch.ts'
import type {Site} from './union.ts'

export const bridges:Record<string,[number,number,number]>={
  'D22/R30':[340,2540,1341],'Q01/R30':[390,2750,1558],'M16/M18':[0,2492,1349],'M18/M16':[262,2754,1405]
}
type Datum={height:number;weight:number;exposed:boolean}
type Anchor={d:number;node:Datum;offset:number;extent:number}
type Marks=Record<Service,{marks:[string,number][]}>
type Fit=Map<string,Anchor[]>
const elevations=new WeakMap<Record<string,Site>,Fit>()

// Values apply to the running rail above or below the reference deck.
// The separate local humps and Canal Street ramp are applied by Course.
export function levelRise(id:string,level?:string){
  if(level==='upper')return outdoorLevelRise(id)
  if(level!=='lower'||atlasStops[id].structure!=='Subway')return 0
  // The ES441 and ES443 pair differ by seventeen feet. ES436
  // gives the separate 17 ft 3 5/8 in inter-level rise at Sutphin.
  if(id==='G05')return -5.182
  if(id==='G06')return -5.274
  return id==='M22'?-9.1:id==='232'?-5.24:-5.7
}
// A constant grade between short vertical curves. This leaves room
// for one set of tracks to dive clear of another between platforms.
export function gradeProgress(a:number,z:number,ease:number,u:number){
  const d=clamp(u-a,0,z-a),left=z-a-d,length=z-a-ease
  return d<ease?d*d/(2*ease*length):left<ease?1-left*left/(2*ease*length):(d-ease/2)/length
}
function network(sites:Record<string,Site>,patterns:Marks,corridor:(r:Service)=>Corridor|undefined){
  const existing=elevations.get(sites)
  if(existing)return existing
  const fit:Fit=new Map()
  const nodes=new Map<string,Datum>()
  const datum=(id:string,height:number,weight:number,exposed=false)=>{
    const current=nodes.get(id)
    if(current)return current
    const node={height,weight,exposed}
    nodes.set(id,node)
    return node
  }
  const constraints:{a:Datum;b:Datum;min:number;max:number}[]=[]
  for(const route of routes){
    const family=corridor(route)
    const levels=new Map(family?alignmentMarks(family,true).map(([id,,h])=>[id,h]):[])
    const {marks}=patterns[route]
    for(const dir of [1,-1] as const){
      const anchors:Anchor[]=[]
      fit.set(route+'/'+dir,anchors)
      for(const [i,[id,mark]] of marks.entries()){
        const site=sites[id]??citySites[id]
        const stagger=site.stagger??0
        const d=mark+(site.generated?0:stagger/2)
        const level=deckNumber(id,route,dir)?'lower':'upper'
        const lower=id==='629'&&lexingtonExpress(route)
        const offset=site.generated?levelRise(id,level):0
        const model=levels.get(id)
        const altitude=model===undefined?streetElevation(id)-atlasGround(id):
          id==='Q01'?model+5.52:lower?model+expressDrop(-1430):model
        const key=id==='R09'?'718':lower?'629/express':id
        const source=outdoorRailSource(id)
        const exposed=source==='lidar'||source==='published'
        const node=datum(key,altitude,model!==undefined?160:exposed?10:1,exposed)
        anchors.push({d,node,offset,extent:(site.span+Math.abs(stagger))/2+4})
        if(i===marks.length-1)continue
        const link=id+'/'+marks[i+1][0]
        const pin=(s:number,h:number,extent:number,name=link)=>{
          anchors.push({d:d+s,node:datum(name,h,20),offset:0,extent})
        }
        const bridge=bridges[link]
        if(bridge){
          const man=id==='Q01'||id==='D22'
          pin(bridge[2],bridgeCrest(man),0,man?'Manhattan':'Williamsburg')
        }
        // Hold the old level through the loop junction, then dive under
        // the Battery in the separate approach to the 2009 terminal.
        if(link==='139/142')pin((battery.toe+battery.split)/2,altitude-.69,(battery.split-battery.toe)/2)
        if(link==='J14/J15'){
          pin(manor.crossing,manor.over,13.44,'Brooklyn Manor')
          pin(381,22.79,2,'Brooklyn Manor west')
        }
        if(link==='H03/H04')pin(1834,7.83,66)
        if(link==='H04/H06'||link==='H04/H12')pin(1450,7.83,66,'South Channel')
        const low=tubePlans[link]?.low
        if(low)pin(low[0],low[1],33,tubePlans[link].name)
        if(id==='L06')for(const [u,h,r] of [[1800,-5,12],[2650,-27.2,48],[3150,-26.9,33],[3762,-10,14]])
          pin(u-1464,h,r,'L/'+u)
        if(lower){
          pin(688,-17.32+expressDrop(-742),22,'Lexington/51')
          pin(1015,-7.8,14,'Lexington/47')
        }
      }
      for(let j=1;j<anchors.length;j++){
        const a=anchors[j-1],b=anchors[j]
        // On measured outdoor approaches, allow enough fall from the
        // Queensboro upper deck into the 60 St tunnel. Course.elevation
        // eases at most 14.5% of the run, keeping peak grade below 5%.
        const grade=(a.node.exposed||b.node.exposed||!a.extent||!b.extent) ? .042 : .033
        const limit=Math.max(0,b.d-a.d-a.extent-b.extent)*grade
        const diff=a.offset-b.offset
        constraints.push({a:a.node,b:b.node,min:diff-limit,max:diff+limit})
      }
    }
  }
  // The Jamaica Line passes directly beneath both L tracks just beyond
  // its station. Preserve steel and car clearance when fitting the steep
  // approach from Bushwick–Aberdeen, without moving either street datum.
  const jamaica=nodes.get('J27'),canarsie=nodes.get('L22')
  if(jamaica&&canarsie)constraints.push({a:jamaica,b:canarsie,min:junctionRise,max:Infinity})
  // Project the nearest station heights onto each grade limit. Weight the
  // surveyed core and water crossings above estimated station elevations.
  for(let pass=0;pass<192;pass++){
    let peak=0
    for(const {a,b,min,max} of constraints){
      const change=b.height-a.height,excess=change-clamp(change,min,max)
      if(Math.abs(excess)<.00001)continue
      peak=Math.max(peak,Math.abs(excess))
      const shift=excess*b.weight/(a.weight+b.weight)
      a.height+=shift
      b.height+=shift-excess
    }
    if(peak<.00001)break
  }
  elevations.set(sites,fit)
  return fit
}

export function cityProfile(sites:Record<string,Site>,patterns:Marks,corridor:(r:Service)=>Corridor|undefined,
                            route:Service,dir:Dir):Track['profile']{
  const anchors=network(sites,patterns,corridor).get(route+'/'+dir)!
  const start=dir>0?0:patterns[route].marks.at(-1)![1]
  const profile:Track['profile']=anchors.map(a=>[(a.d-start)*dir,a.node.height+a.offset,a.extent])
  return dir>0?profile:profile.reverse()
}
