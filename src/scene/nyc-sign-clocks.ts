import {routeLabel} from '../nyc-atlas.ts'
import {isMatrix,platformPlan,lineHeading,destination,regularRoutes,tripEnd,type AtlasPanelPlan} from './nyc-sign-atlas.ts'
import {drawBullet} from '../nyc-brand.ts'
import type {Batch} from './geometry.ts'
import {secondAvenue} from './atlas-sas-layout.ts'
import {canvasMap} from './materials.ts'
import {bespoke,destinations,serviceInfo,sharedIsland,type PlatformLevel} from './nyc-sign-content.ts'
import {drawLamps,lampHeight,lampWidth,matrix,nextTrainLamps} from './nyc-sign-led.ts'
import {updateInformation} from './nyc-sign-information.ts'

type Row={route:string,uptown:boolean,minutes:number,ordinal:number,terminalEdge?:number,end?:string,title?:string}
export type ClockArrivals=readonly string[]|{uptown:readonly string[];downtown:readonly string[]}
type Ctx=CanvasRenderingContext2D
const face='"Helvetica Neue",Helvetica,Arial,"Inter Variable",sans-serif'
const family=(route:string)=>route==='6X'||route==='7X'||route==='FX'?route[0]:route

// L services in opposite directions use the same route symbol. Keep their
// destination and boarding edge separate even on the shared island.
function heading(id:string,row:Row){
  const {route,uptown}=row
  if(route==='L'){
    if(id==='L01'&&uptown)return 'Last stop'
    if(id==='L10'||id==='L08')return uptown?'Manhattan':'Canarsie'
    return uptown?'8 Av':'Brooklyn'
  }
  if(uptown&&(id==='R11'||id==='R13'))return 'Queens'
  if(uptown)return route==='Q'?'Uptown':'Uptown & Queens'
  return route==='W'?'Downtown':'Downtown & Brooklyn'
}

export function platformLevel(b:Batch,id:string,level?:PlatformLevel){
  return id==='629'?level??(/^NYC[45]$/.test(b.course.line.code)?'lower':'upper'):undefined
}

// A shared island can have two trains bearing the same bullet but
// running in opposite directions. Interleave the two physical lists
// before taking the first two routes served by this particular sign.
function reports(arrivals:ClockArrivals|undefined,north:boolean,shared:boolean,player?:string,other?:string){
  if(!arrivals)return [{code:player,up:north},{code:other,up:shared?!north:north}]
  if(!('uptown' in arrivals))return arrivals.map(code=>({code,up:north}))
  const a=north?arrivals.uptown:arrivals.downtown
  if(!shared)return a.map(code=>({code,up:north}))
  const b=north?arrivals.downtown:arrivals.uptown
  const rows:{code:string;up:boolean}[]=[]
  for(let i=0;i<Math.max(a.length,b.length);i++){
    if(a[i])rows.push({code:a[i],up:north})
    if(b[i])rows.push({code:b[i],up:!north})
  }
  return rows
}

// Build the departure sequence from each actual boarding edge. On a
// shared island two trains with the same bullet travel in opposite
// directions. At a terminal both tracks can be used for the return trip.
function networkRows(plan:AtlasPanelPlan,north:boolean,time:number,player?:string,other?:string,
                     arrivals?:ClockArrivals):Row[]{
  const {id,edges,kind}=plan
  const names=edges.flatMap((edge,i)=>edge?regularRoutes(plan,edge).map(route=>{
    const end=tripEnd(edge,route)
    return {route,uptown:edge.north,end,terminalEdge:i?-1:1,minutes:1,ordinal:0,
    title:end==='Last stop'?'Last stop':route==='S'||route==='SIR'?edge.routes.length===1?
      edge.via:id[0]==='H'?'Rockaway Park Shuttle':'Franklin Av Shuttle':lineHeading(id,route,edge.north)
    }
  }):[])
  const branching=edges.find(edge=>edge?.alternateA)
  if(branching){
    const row=names.find(row=>row.route==='A'&&!row.uptown)!
    names.push({...row,end:destination(id,'A',false,'A2')})
  }
  // The Franklin Avenue shuttle has a single track through Park Place.
  if(id==='S03'){
    const row=names[0],up=!row.uptown
    names.push({...row,uptown:up,end:destination(id,'S',up),title:'Franklin Av Shuttle'})
  }
  const present:Row[]=[]
  for(const {code,up} of reports(arrivals,north,kind==='shared'||id==='S03',player,other)){
    if(!code)continue
    const token=routeLabel(code)
    // A permanent 7, 6 or F board may serve a peak diamond train too.
    // Match the exact service first when it has a separate track.
    let matches=names.filter(row=>row.route===token)
    if(arrivals&&id!=='702'&&!matches.length)matches=names.filter(row=>family(row.route)===family(token))
    if(!matches.length)continue
    const picked=kind==='shared'?matches.find(row=>row.terminalEdge===(up?-1:1)):
      matches.find(row=>row.uptown===up)
    const row=branching&&code.endsWith('A2')&&picked&&!up?matches.at(-1)!:picked??matches[0]
    const arriving=up!==row.uptown&&kind==='shared'
    present.push({...row,route:token,minutes:0,ordinal:present.length+1,
      title:arriving?'Last stop':row.title,end:arriving?'All passengers must leave the train':
        code.endsWith('A2')?destination(id,'A',row.uptown,'A2'):row.end})
    if(present.length===2)return present
  }
  // A train discharging passengers at the center track remains visible
  // while present. Use departure tracks for the rest of the countdown.
  const departures=names.filter(row=>row.end!=='Last stop')
  const service=departures.length?departures:names
  if(service.length===1)service.push({...service[0]})
  const headway=service[0].route==='SIR'?900:service[0].route==='S'?270:150
  const cycle=service.length*headway
  const future=service.map((row,j)=>{
    const seconds=(100+j*headway+cycle-Math.floor(time)%cycle)%cycle
    return {...row,minutes:1+Math.floor(seconds/60)}
  }).sort((a,b)=>a.minutes-b.minutes)
  if(present.length){
    const live=present[0]
    const replaced=future.findIndex(row=>family(row.route)===family(live.route)&&row.terminalEdge===live.terminalEdge&&(!branching||row.end===live.end))
    if(replaced>=0)future.splice(replaced,1)
  }
  const combined=present.concat(future)
  combined.forEach((row,i)=>row.ordinal=i+1)
  return [combined[0],combined[1+Math.floor(time/7)%(combined.length-1)]]
}

// Unscheduled trains are illustrative. Advance the minute display with
// simulation time and cycle lower rows at an interchange. A train actually
// at a platform takes priority, including two downtown trains at 635.
export function clockRows(id:string,uptown:boolean,elapsed:number,player?:string,parallel?:string,
                          level?:PlatformLevel,plan?:AtlasPanelPlan,arrivals?:ClockArrivals):Row[]{
  if(!bespoke(id))return networkRows(plan??platformPlan(id,uptown),uptown,elapsed,player,parallel,arrivals)
  const [first,second]=serviceInfo(id,uptown,level)
  const shared=sharedIsland(id)
  const sequence=shared?Array.from(first.routes,r=>r+r).join(''):(first.routes+(second?.routes??''))
  // A southbound 6 at Brooklyn Bridge unloads. Future service there only
  // leaves on the express track. Through trains bypass local platforms.
  const advertised=id==='640'&&!uptown?'45':sequence
  const services=advertised.length===1?advertised+advertised:advertised
  const now:Row[]=[]
  for(const {code,up} of reports(arrivals,uptown,shared,player,parallel)){
    if(!code)continue
    const route=routeLabel(code)
    if(sequence.includes(family(route)))now.push({
      route,uptown:up,minutes:0,ordinal:now.length+1
    })
    if(now.length===2)return now
  }
  const cycle=services.length*150
  const future:Row[]=Array.from(services,(route,i)=>({
    route,uptown:id==='L01'?false:shared?i%2===0:uptown,
    minutes:1+Math.floor(((100+i*150+cycle-Math.floor(elapsed)%cycle)%cycle)/60),
    ordinal:0
  }))
  // Both tracks at 8 Av turn back to Brooklyn. A terminating westbound
  // train and a new departure can show different arrows at the same time.
  if(id==='L01')future.forEach((row,i)=>row.terminalEdge=i?-1:1)
  future.sort((a,b)=>a.minutes-b.minutes)
  if(now.length){
    const same=future.findIndex(r=>id==='L01'?r.terminalEdge===(now[0].uptown?-1:1):
      r.route===family(now[0].route)&&r.uptown===now[0].uptown)
    if(same!==-1)future.splice(same,1)
  }
  const rows=now.concat(future)
  rows.forEach((row,i)=>row.ordinal=i+1)
  const other=1+Math.floor(elapsed/7)%(rows.length-1)
  return [rows[0],rows[other]]
}

function text(p:Ctx,str:string,x:number,y:number,size:number,w:number,
              color:string,align:CanvasTextAlign='left',weight=700){
  p.font=weight+' '+size+'px '+face
  p.textAlign=align;p.textBaseline='middle';p.fillStyle=color
  p.fillText(str,x,y,w)
}

function arrow(p:Ctx,x:number,y:number,side:number){
  p.save();p.translate(x,y);p.scale(side,1)
  p.fill(new Path2D('M-28 -6H4L-5 -16L4 -25L29 0L4 25L-5 16L4 6H-28Z'))
  p.restore()
}

// The Second Avenue stair headers have their own red/green LED insert.
// Use the same timetable and edge selection as the LCDs. At 96 St the
// arriving train first discharges passengers, so point to a departure.
export function nextIndicator(rows:Row[],local:number){
  const next=rows.find(r=>r.title!=='Last stop'&&r.end!=='Last stop')??rows[0]
  return {next,side:next.terminalEdge===1?local:-local}
}

function sasLed(p:Ctx,rows:Row[],local:number,second:number){
  const {next,side}=nextIndicator(rows,local)
  drawLamps(p,nextTrainLamps(side,next.end!,next.minutes,second))
}

function paint(p:Ctx,w:number,h:number,id:string,rows:Row[],local:number){
  // These terminals have a single destination and two possible tracks.
  // Prioritize the next departing shuttle even while the other unloads.
  if(id==='901'||id==='902'){
    const {next,side}=nextIndicator(rows,local)
    const name=id==='901'?'Times Sq–42 St':'Grand Central'
    const track=next.terminalEdge===1?'1':'4'
    const when=next.minutes?next.minutes+' min':'Now'
    const matrixCabinet=id==='901'
    const ink=matrixCabinet?'#ff5642':'#f2faff',accent=matrixCabinet?'#93ff73':'#9cddb9'
    p.fillStyle=matrixCabinet?'#0c110c':'#0b151f';p.fillRect(0,0,w,h)
    p.fillStyle=ink
    arrow(p,55,134,side)
    drawBullet(p,'S',141,134,52)
    text(p,name,221,137,76,544,ink)
    text(p,when,w-27,137,82,287,ink,'right')
    text(p,'Track '+track,w-27,41,38,326,accent,'right',500)
    p.fillStyle=matrixCabinet?'#19251b':'#395373'
    p.fillRect(29,218,w-58,5)
    if(matrixCabinet)matrix(p,w,h)
    return
  }
  const led=isMatrix(id),green='#93ff73'
  p.fillStyle=led?'#0c130d':'#090f17';p.fillRect(0,0,w,h)
  rows.forEach((row,i)=>{
    const {route,minutes,ordinal,uptown}=row
    const end=row.end??destinations[family(route)][Number(uptown)]
    const y=h*(.25+i*.5)
    const localTrain=row.terminalEdge?row.terminalEdge>0:sharedIsland(id)?!uptown:
      id==='R14'||id==='R16'?route!=='Q':'RW6'.includes(family(route))
    const direction=localTrain?local:-local
    const x=local?150:90
    if(led){
      p.fillStyle=green
      if(local)arrow(p,35,y,direction)
      text(p,ordinal+'.',x-73,y+2,74,64,green)
      const diamond=route.endsWith('X')
      p.beginPath()
      if(diamond){
        p.moveTo(x+41,y-51);p.lineTo(x+92,y);p.lineTo(x+41,y+51);p.lineTo(x-10,y)
      }else p.arc(x+41,y,43,0,Math.PI*2)
      p.fill()
      text(p,route[0],x+41,y+3,diamond?62:79,75,'#060c08','center')
      text(p,end,x+103,y+3,77,w-x-379,green)
      text(p,minutes?minutes+'min':'Now',w-16,y+3,74,228,green,'right')
    }else{
      const white='#f8faff',pale='#dce5ee'
      p.fillStyle=i?'#1e364b':'#223e58'
      p.fillRect(60,y-h/4+3,w-63,h/2-6)
      text(p,String(ordinal),29,y+4,60,45,pale,'center')
      if(local)arrow(p,99,y,direction)
      drawBullet(p,route,x+54,y,51)
      text(p,row.title??heading(id,row),x+123,y-15,67,w-x-308,white)
      const detail=!row.end&&route==='L'&&uptown?['L01','L08','L10'].includes(id)?'8 Av, Manhattan':'West Side':end
      text(p,detail,x+125,y+35,34,w-x-304,pale,'left',500)
      if(minutes){
        text(p,String(minutes),w-76,y-9,85,120,white,'center')
        text(p,'MIN',w-76,y+42,24,95,pale,'center')
      }else text(p,'Now',w-15,y+3,62,141,white,'right')
    }
  })
  if(led)matrix(p,w,h)
}

// Store one canvas per visible orientation. Arrows have to exchange sides
// on the reverse face of the cabinet, without reversing the lettering.
function localSide(b:Batch,id:string,uptown:boolean){
  if(sharedIsland(id))return b.course.dir
  if(id==='629'||!serviceInfo(id,uptown)[1])return 0
  return (b.course.dir<0)===uptown?1:-1
}

type Display={plan?:AtlasPanelPlan;second:number;active?:string;other?:string;reported?:string;rows:Row[];level?:PlatformLevel}
const states=new WeakMap<HTMLCanvasElement,Display>()

const arrowSide=(plan:AtlasPanelPlan)=>plan.kind==='side'?0:plan.firstRight?1:-1

export function makeClocks(b:Batch,id:string,uptown:boolean,queue?:(()=>string)[],level?:PlatformLevel,plan?:AtlasPanelPlan){
  const local=plan?arrowSide(plan):localSide(b,id,uptown),led=isMatrix(id)
  const suffix=plan?'-'+plan.key:sharedIsland(id)?'':uptown?'-uptown':'-downtown'
  const key='union-'+id+(level?'-'+level:'')+suffix+'-clock'
  const back=local?key+'-reverse':key
  for(const k of local?[key,back]:[key]){
    const draw=()=>{
      if(!b.kit.has(k)){
        const rows=clockRows(id,uptown,0,undefined,undefined,level,plan)
        const tex=canvasMap(1152,led?228:276,(p,w,h)=>paint(p,w,h,id,rows,k===key?local:-local))
        if(k===key)states.set(tex.image,{second:0,rows,level,plan})
        b.kit.sign(k,tex,led?1.61:1.22)
        if(secondAvenue(id)){
          const light=canvasMap(lampWidth,lampHeight,p=>sasLed(p,rows,k===key?local:-local,0))
          b.kit.sign(k+'-led',light,1.59)
        }
      }
      return k
    }
    if(queue)queue.push(draw)
    else draw()
    b.ownSign(k)
    if(secondAvenue(id))b.ownSign(k+'-led')
  }
  return {clock:key,clockReverse:back}
}

export function updateClock(b:Batch,id:string,uptown:boolean,key:string,present:boolean,parallel=false,
                            elapsed=0,opposite=false,arrivals?:ClockArrivals){
  const tex=b.kit.material(key).map!
  const canvas=tex.image as HTMLCanvasElement
  const last=states.get(canvas)
  const plan=last?.plan
  const player=b.course.line.code.slice(3)
  // An empty measured list clears all Now rows. Keep the fallback for
  // stations outside the traffic simulation. Compare values because the
  // world can reuse its array or create an equal one on the next frame.
  const reported=arrivals&&'uptown' in arrivals?
    arrivals.uptown.join(',')+'|'+arrivals.downtown.join(','):arrivals?.join(',')
  const active=arrivals===undefined&&present?player:undefined
  const shared=plan?plan.kind==='shared'||id==='S03':sharedIsland(id)
  const other=arrivals?undefined:opposite&&shared?player:
    parallel&&id==='635'&&!uptown?(family(player)==='6'?'4':'6'):undefined
  // Evaluate the physical schedule only at a possible state boundary.
  const second=Math.floor(elapsed)
  if(last&&last.second===second&&last.active===active&&last.other===other&&last.reported===reported)return
  const level=last?.level??platformLevel(b,id)
  const rows=clockRows(id,uptown,elapsed,active,other,level,plan,arrivals)
  states.set(canvas,{second,active,other,reported,rows,level,plan})
  const secondAv=secondAvenue(id)
  const changed=!last||!rows.every(({route,minutes,ordinal,uptown,terminalEdge,title,end},i)=>{
    const was=last.rows[i]
    return route===was.route&&minutes===was.minutes&&ordinal===was.ordinal&&uptown===was.uptown&&terminalEdge===was.terminalEdge&&title===was.title&&end===was.end
  })
  if(!changed&&(!secondAv||Math.floor(last!.second/5)===Math.floor(second/5)))return
  const local=plan?arrowSide(plan):localSide(b,id,uptown)
  if(id==='R15')updateInformation(b,key,rows)
  for(const k of local?[key,key+'-reverse']:[key]){
    if(secondAv){
      const led=b.kit.material(k+'-led').map!
      const screen=led.image as HTMLCanvasElement
      sasLed(screen.getContext('2d')!,rows,k===key?local:-local,second)
      led.needsUpdate=true
    }
    if(!changed)continue
    const texture=k===key?tex:b.kit.material(k).map!
    const target=texture.image as HTMLCanvasElement
    paint(target.getContext('2d')!,target.width,target.height,id,rows,k===key?local:-local)
    texture.needsUpdate=true
  }
}
