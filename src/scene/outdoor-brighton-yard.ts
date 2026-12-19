// Two double-ended fans west of Brighton Beach feed blind layups,
// one inside each local/express pair. Cars are scenery, off the four
// revenue tracks. The inner pair also has independent scissors.
import {truckChord} from '../course.ts'
import {brightonScissors,brightonLayups} from '../nyc-brighton-yard.ts'
import {trackOffsets} from '../union.ts'
import {stopBeam,turnout} from './nyc-terminal-track.ts'
import {railsAt} from './way.ts'
import {stabledSets} from './outdoor-coney-stock.ts'
import {center,directions} from './outdoor-members.ts'
import type {BayContext} from './nyc-bay.ts'

const steel=0x35534d,iron=0x725442

// Ease both sets of switch points. Between the toes and the common
// heel the outside leg takes the longer, shallower path.
function leg(t:number){
  const r=.235
  if(t<r)return .5*t*t/(r*(1-r))
  if(t>1-r)return 1-.5*(1-t)**2/(r*(1-r))
  return (t-.5*r)/(1-r)
}

function layup({station:{st},b}:BayContext,side:number){
  const c=b.course,k=c.dir
  const at=(u:number)=>st.d+k*u
  const u=(d:number)=>(d-st.d)*k
  const [local,express,merge,end]=brightonLayups[side]
  const outer=side===(k>0?0:1)?0:3,inner=outer===0?1:2
  const rails=(d:number)=>trackOffsets(c,d,st)
  const line=(d:number)=>{
    const r=rails(d)
    return center(r[outer],r[inner])
  }
  const span=(x:number,y:number):[number,number]=>k>0?[at(x),at(y)]:[at(y),at(x)]
  const [a,z]=span(merge,end)
  const tint=0x836858
  for(const [points,index] of [[local,outer],[express,inner]]){
    const toward=outer===index?inner:outer
    const path=(d:number)=>{
      const r=rails(d),t=.5*leg((u(d)-points)/(merge-points))
      return r[index]+t*(r[toward]-r[index])
    }
    const [l,r]=span(points,merge)
    railsAt(b,l,r,false,true,true,path,0,true,'service')
    // Switch timbers run through both routes. The supplement between
    // the neighbouring beds is kept below the top of the rail seats.
    for(let i=Math.ceil(points/.625);i*.625<merge;i++){
      const d=at(i*.625),away=rails(d)[index],near=path(d)
      b.box('sleeper',d,center(away,near),-.257,Math.abs(away-near)+2.144,.159,.203,iron)
    }
    const [m,n]=span(points+12.197,points+19.669)
    const x=(index===0||index===2?1:-1)*.635
    b.sweep('steel',m,n,[[x-.023,-.12],[x-.023,-.018],[x+.023,-.018],[x+.023,-.12]],tint,1,.689,path)
    const d=at(points+3.68),s=Math.sign(rails(d)[index]-line(d))
    const motor=path(d)+s*1.246
    b.box('steel',d,path(d),-.092,2.429,.043,.156,0x8e887a)
    b.box('column',d,motor,.022,.478,.182,.776,0x454746)
    b.box('steel',d,motor,.126,.439,.044,.726,tint)
    b.box('paint',d,motor,.153,.275,.012,.147,0xf1c249)
  }
  // Open steelwork in the gap left between the regular girders.
  // Use the normal railhead and tie pitch, with a lighter set of
  // fasteners than the four active tracks alongside.
  railsAt(b,a,z,false,true,true,line,0,true,'service')
  const [start,finish]=span(local,end)
  for(const s of directions){
    const x=s*.78,q=s*.533
    b.sweep('column',start,finish,[[x-.161,-.355],[x+.161,-.355],[x+.161,-.407],
      [x+.036,-.407],[x+.036,-1.064],[x+.165,-1.064],[x+.165,-1.115],
      [x-.165,-1.115],[x-.165,-1.064],[x-.036,-1.064],[x-.036,-.407],[x-.161,-.407]],steel,1,3,line)
    b.sweep('grime',a,z,[[q-.051,-.167],[q-.044,-.063],[q+.044,-.063],[q+.051,-.167]],iron,1,2,line)
  }
  const s=outer===0?1:-1,x=s*1.135
  const [feed,cut]=span(merge+7.61,end-3.697)
  b.sweep('steel',feed,cut,[[x-.057,-.029],[x-.057,.108],[x+.057,.108],[x+.057,-.029]],tint,1,2,line)
  b.sweep('sleeper',feed,cut,[[x-.12,.182],[x-.12,.227],[x+.12,.227],[x+.12,.182]],0xa29a7f,1,2,line)
  for(let i=Math.ceil(merge/.625);i*.625<end;i++){
    const d=at(i*.625),v=line(d)
    b.box('sleeper',d,v,-.255,2.738,.17,.214,i%4?0x514239:0x675348)
    if(i%4===0&&d>feed&&d<cut){
      b.box('paint',d,v+x,-.079,.141,.12,.148,0xb6a78b)
      b.box('column',d,v+x+s*.131,.04,.039,.391,.064,iron)
      b.box('steel',d,v+x,.235,.296,.015,.058,0x6a5740)
    }
  }
  stopBeam(b,'D40',at(end),line(at(end)),k,true)
  // Offset the two train ends. One road holds a full eight-car consist,
  // the other a four-car unit. Neither occupies a switch or running line.
  const place=(distance:number)=>{
    const d=at(distance)
    return c.place(d,line(d))
  }
  const frame=(d:number,look:number)=>truckChord(place(d-look),place(d+look))
  return {line:{frame},start:side?338.372:214.426,type:side?2:1,count:side?4:8}
}

export function brightonYard(ctx:BayContext){
  const {b,station:{st}}=ctx,c=b.course,k=c.dir
  const terminal=c.line.code==='NYCB'
  for(const [start,end,i,j] of brightonScissors){
    // The B already has the west crossover from its terminal plan.
    if(start<0&&terminal)continue
    const a=st.d-k*start,z=st.d-k*end
    turnout(ctx,{st},{a:Math.min(a,z),z:Math.max(a,z),i:k>0?i:3-j,j:k>0?j:3-i,single:false})
  }
  // The B's timetable ends at the station. Its pre-sampled geometry
  // runs out just before the bumpers, so extend the remaining tangent.
  const limit=st.d+k*489
  b.onRail(d=>{
    if(!terminal||k*(d-limit)<0)return c.frame(d)
    const f=c.frame(limit)
    return {...f,x:f.x+f.dx*(d-limit),z:f.z+f.dz*(d-limit)}
  },()=>stabledSets(b,[layup(ctx,0),layup(ctx,1)]))
}
