// A straight three-line plan would flatten the curved Lexington Avenue
// platforms. Retain the route transform, then take two short, tapered
// vestibules from the actual tiled jambs to the 14/15 Street survey grid.
import {clamp} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {galleryCirculation} from './union-gallery-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {local,position,type Point,type Axis} from './hub-plan.ts'
import {at,blade,box,line,run,skin,wall,type XY} from './hub-room.ts'
import {flatGrid} from './hub-corridor.ts'
import {landingCut,linkHall} from './hub-paid.ts'
import {broadway,high,roof,type Plan,type SquareLine} from './square-plan.ts'
import {broadWall,westPortal} from './square-broadway.ts'
import {eastGate,eastGap} from './square-canarsie.ts'
import {towerView,towers} from './square-zeckendorf.ts'
import {passageFrames} from './square-fragments.ts'
import {elevatorArrow} from './square-concourse.ts'

const throat=3.24
const outer=(line:SquareLine)=>{
  const {left,right}=line.ctx[0].plan,dir=line.batch.course.dir
  return (dir>0?right:left)+dir*6.64
}

export function eye(state:Plan,flat:ReturnType<typeof flatGrid>['view']){
  return (d:number,x:number,h:number)=>{
    const straight=flat(d,x,h),lex=state.lines.get('635')
    if(!lex?.ctx.length)return straight
    const p=position(state.main.axis,d,x,h)
    const corner=towerView(state,p,straight)
    if(corner)return corner
    const {axis,batch:{course:c},ctx:[ctx]}=lex
    const q=local(axis,p),back=outer(lex),distance=(q.x-back)*c.dir
    if(p.h<-.27||distance>=throat||q.d<ctx.plan.a-1||q.d>ctx.plan.z+1)return straight
    // Immediately outside the curve the walls belong to the Canarsie
    // elevator hall. Only blend within the two permitted vestibules.
    const offset=(q.d-axis.d)*c.dir
    if(distance>-.01&&Math.min(Math.abs(offset+25.3),Math.abs(offset-25.3))>2.029)return straight
    const t=clamp(distance/throat,0,1)
    const point=c.place(q.d,t?back:q.x,ctx.f+q.height)
    const end=local(state.main.axis,position(axis,q.d,back+c.dir*throat,q.height))
    const target=flat(end.d,end.x,end.height)
    const yaw=straight.yaw+(point.yaw-c.frame(axis.d).yaw)*(1-t)
    return {...point,x:point.x+(target.x-point.x)*t,z:point.z+(target.z-point.z)*t,
      yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
}

function hinge(state:Plan,b:Batch,axis:Axis,lex:SquareLine,a:number,z:number){
  const {course:c}=lex.batch,ref=c.frame(axis.d),back=outer(lex),end=back+c.dir*throat
  function tile(d:number):XY{
    const p=c.place(d,back),x=p.x-ref.x,y=p.z-ref.z
    return at(axis,axis.d+ref.dx*x+ref.dz*y,ref.dx*y-ref.dz*x)
  }
  const points=[tile(a),tile(z),at(axis,z,end),at(axis,a,end)]
  const y=roof(high)
  skin(state,b,points,high)
  skin(state,b,points,high+y,[],true)
  for(const [i,j] of [[0,3],[1,2]])wall(state,b,points[i],points[j],high,y)
  const mid=(i:number,j:number):XY=>[(points[i][0]+points[j][0])/2,(points[i][1]+points[j][1])/2]
  line(state,b,mid(0,3),mid(1,2),high,len=>{
    b.box('column',len/2,0,y-.123,.211,.195,len,0x454b49)
    b.box('lamp',len/2,0,y-.238,.164,.047,len-.241,0xfff8ed)
  })
  state.rooms.push(box(axis,a,z,back-.666*c.dir,end+.611*c.dir))
  return points.slice(2).sort((a,b)=>a[1]-b[1])
}

// The paid bridge has two old transfer prompt rectangles. Keep those
// prompts and cut only the rear walls. Preserve the historic display
// partition, enclosed edges around the wells and the gate barriers.
function connect(state:Plan,lex:SquareLine){
  const g=galleryCirculation(lex.batch)!,axis={...lex.axis,h:high},x=outer(lex)
  for(const q of g.rooms)state.rooms.push(box(axis,q.a-.238,q.z+.238,q.l-.238,q.r+.238))
  for(const q of [...g.edges,...g.posts]){
    const cut=Math.abs(q.l-x)<.002&&Math.abs(q.r-x)<.002&&g.portals.find(p=>p.a>q.a&&p.z<q.z)
    // The east wall of the south passage continues into the street
    // room. The accessible lane and fixed gates have their own stops.
    if(q.l===q.r&&Math.abs((q.a+q.z)/2-lex.axis.d-lex.batch.course.dir*25.3)<.01
      &&(q.l-axis.x)*lex.batch.course.dir<0)continue
    if(cut)state.blocks.push(box(axis,q.a,cut.a,x,x),box(axis,cut.z,q.z,x,x))
    else state.blocks.push({...q,axis})
  }
  for(const q of lex.flights)landingCut(state,lex,q)
  return {g,axis}
}

export function lexingtonHalls(state:Plan,b:Batch){
  const lex=state.lines.get('635')!,{g,axis}=connect(state,lex),y=roof(high)
  towers(state,b,lex)
  const exit=(station:string)=>{
    const q=g.portals.find(p=>p.station===station)!
    return hinge(state,b,axis,lex,q.a,q.z)
  }
  const [bottom,top]=exit('L03')
  linkHall(state,b,[bottom,top,[eastGate,eastGap[1]],[eastGate,eastGap[0]]],high,y,
    undefined,undefined,0x47656c,true)
  const [south,north]=exit('R20')
  const low:XY=[-67.463,27.584],up:XY=[-67.463,35.915]
  linkHall(state,b,[south,north,up,low],high,y,undefined,undefined,0x3d6151,true)
  const start=at(broadway(high),westPortal[0],broadWall),end=at(broadway(high),westPortal[1],broadWall)
  passageFrames(state,b,low,start,1)
  passageFrames(state,b,up,end,-1)
  const link=linkHall(state,b,[low,up,end,start],high,y,
    connector(b,'R20'),connector(b,'635'),0x416054)
  run(state,b,link.axis,()=>blade(b,link.z/2,0,y,3.162,elevatorArrow(b,false),elevatorArrow(b,true)))
  return link
}

export function inLexington(state:Plan,p:Point){
  const lex=state.lines.get('635')!
  const {d,x}=local(lex.axis,p)
  return Math.abs(x-lex.axis.x)<28.93&&Math.abs(d-lex.axis.d)<151
}
