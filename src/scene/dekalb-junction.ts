// The Brighton and Fourth Avenue roads exchange sides in two stages.
// Keep each lower bore separate until it clears the upper switchwork.
import type {Course} from '../course.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {bypass,dekalb,dekalbAt,dekalbHeight,dekalbRise,dekalbRoute,dekalbX,fork,
  join,montague,over,splitLevel,wye,type Road} from '../nyc-dekalb.ts'
import {ruinAt} from '../nyc-disused.ts'
import type {Batch} from './geometry.ts'
import {oldChamber} from './disused-chambers.ts'
import {bmtBore,irtBore} from './irt-bore.ts'
import {turnoutGear} from './nyc-points.ts'
import {proportions} from './tunnels.ts'

type Axis=(d:number)=>number
type Draw=(axis:Axis,feed:number,points:boolean)=>void

export function dekalbCuts(c:Course,a:number,z:number,cuts:number[]){
  const p=dekalb(c)
  if(!p)return
  for(const s of [montague,fork.a,fork.z,bypass.a,bypass.z,over.a,wye.a,
    over.z,wye.z,splitLevel,join.a,join.z,760]){
    const d=p.d-s*p.dir
    if(d>a&&d<z)cuts.push(d)
    if(p.code==='NYCR')break
  }
}

export function dekalbSection(b:Batch,a:number,z:number,draw:Draw){
  const mid=(a+z)/2,p=dekalbAt(b.course,mid)
  if(!p)return false
  const k=p.dir,chain=(u:number)=>p.d-k*u,s=(d:number)=>(p.d-d)*k
  const t=s(mid),tube=p.code==='NYCR'
  const x=(r:Road)=>(d:number)=>(dekalbX(p,s(d),r)-dekalbRoute(p,s(d),k>0))*k
  const grade=(r:Road)=>(d:number)=>dekalbRise(s(d),r)-dekalbHeight(p,s(d),k>0)
  if(t<montague){
    const d=chain(montague-.06)
    const hidden:Road[]=tube?['A3','F3','F4','A4']:['B1','B2']
    if(d>=a&&d<z)for(const r of hidden)b.box('gloom',d,x(r)(d),2.24,3.87,5.4,.092,0x0b0908)
    return false
  }
  if(tube||t>join.z||t>splitLevel&&t<join.a)return false

  const bore=(one:Road,two:Road,posts=false)=>irtBore(b,a,z,x(one),x(two),posts)
  const single=(r:Road,feed:number)=>b.grade(grade(r),()=>{
    draw(x(r),feed*k,false)
    bore(r,r)
  })
  const connect=(points:typeof fork,from:Road,to:Road,lead=true,trail=true)=>{
    if(t<points.a||t>points.z)return
    const one=x(from),two=x(to)
    const at=(d:number)=>mix(one(d),two(d),pointProgress(points,s(d)))
    draw(at,0,true)
    const lo=chain(points.a),hi=chain(points.z)
    if(lo<hi)turnoutGear(b,a,z,lo,hi,one,two,at,lead,trail)
    else turnoutGear(b,a,z,hi,lo,two,one,at,trail,lead)
  }
  if(t<bypass.z){
    bore('H1','F3')
    bore('F4','A4',true)
    draw(x('H1'),k,false)
    draw(x('F3'),-k,false)
    draw(x('F4'),k,false)
    draw(x('A4'),-k,false)
    if(t>fork.z)draw(x('H3'),k,false)
    connect(fork,'H1','H3',true,false)
    connect(bypass,'F3','H3')
  }else if(t<wye.z){
    single('H3',1)
    if(t<over.a)single('H1',1)
    b.grade(grade('F3'),()=>{
      const roads:Road[]=['F3','F4','A4']
      if(t>over.a)roads.unshift('H1')
      const old=ruinAt(b.course,mid)
      if(old?.kind==='myrtle'){
        // Keep the blank wall on the F3 bore line alongside H3. Once
        // H3 has dropped under the room, H1 has the full station width.
        const side=t<over.a?bmtBore.half:proportions(b.course).side
        const axes=(k>0?roads:roads.slice().reverse()).map(x)
        oldChamber(b,old,a,z,bmtBore.roof,side,d=>axes.map(at=>at(d)))
      }else bore(roads[0],'A4')
      for(const r of roads)draw(x(r),r==='A4'||r==='F3'?-k:k,false)
      connect(over,'H1','F3')
      connect(wye,'A4','H2',true,false)
      connect(wye,'F4','H2',true,false)
    })
  }else if(t<splitLevel){
    for(const r of ['H1','H3','F3','F4','H2','A4'] as const)single(r,r==='F4'||r==='H2'||r==='A4'?-1:1)
  }else{
    const one=p.south?'H1':'F3',two=p.south?'H2':'F4'
    bore(one,p.south?two:'A4')
    draw(x(one),k,false)
    draw(x(two),p.south?-k:k,false)
    if(p.south)connect(join,'H3','H1',false,true)
    else connect(join,'A4','F4',false,true)
  }
  return true
}
