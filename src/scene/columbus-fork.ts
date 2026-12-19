// The Eighth Avenue tunnel fans into six separate passages. The middle
// passage on each side slopes down to 53 Street and the Seventh Av stack.
import type {Course} from '../course.ts'
import {columbus,columbusAt,columbusDelta,columbusLead,columbusRoute,columbusX,
  divide,heel,queens,queensSide,stack,toes,type Road,type Through} from '../nyc-columbus-fork.ts'
import type {Batch} from './geometry.ts'
import {indBoreHalf,irtBore} from './irt-bore.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Draw=(x:Axis,power:number,points:boolean)=>void

export function columbusCuts(c:Course,a:number,z:number,split:number[]){
  const p=columbus(c)
  if(p)for(const s of [...Object.values(toes),heel,divide,stack,queens,664,p.end]){
    const d=p.d+s*p.dir
    if(s<=p.end&&a<d&&d<z)split.push(d)
  }
}

export function columbusSection(b:Batch,a:number,z:number,draw:Draw){
  const mid=(a+z)/2,p=columbusAt(b.course,mid)
  if(!p)return false
  const k=p.dir,s=(d:number)=>(d-p.d)*k,t=s(mid)
  const own=(d:number)=>columbusRoute(p,s(d),k>0)
  const x=(r:Road)=>(d:number)=>(columbusX(p,s(d),r)-own(d))*k
  const grade=(r:Road)=>(d:number)=>columbusDelta(p,s(d),r)
  const web=(d:number,one:Axis,two:Axis)=>{
    const i=one(d),j=two(d)
    b.box('liner',d,(i+j)/2,2.22,Math.abs(i-j)-2*indBoreHalf+.02,5.25,.17,0x6c6054)
  }
  const cap=(u:number,axis:Axis)=>{
    const d=p.d+k*u
    if(a<=d&&d<=z)b.box('gloom',d,axis(d),2.22,2*indBoreHalf+.02,5.25,.14,0x0b0908)
  }
  if(t<heel){
    // Keep the full width of each switch chamber clear of wall posts.
    const connect=(r:Through,target:Road)=>{
      if(t<toes[r])return
      const from=x(r),to=x(target),lead=(d:number)=>(columbusLead(p,s(d),r)-own(d))*k
      draw(lead,0,true)
      const start=p.d+k*toes[r],end=p.d+k*heel
      if(k>0)turnoutGear(b,a,z,start,end,from,to,lead,true,false)
      else turnoutGear(b,a,z,end,start,to,from,lead,false,true)
    }
    for(const [local,express,branch] of [['A1','A3','B3'],['A2','A4','B4']] as const){
      irtBore(b,a,z,x(local),x(express),false)
      draw(x(local),0,false)
      draw(x(express),0,false)
      connect(local,branch)
      connect(express,branch)
      const d=p.d+k*heel
      if(a<=d&&d<=z){
        web(d,x(local),x(branch))
        web(d,x(express),x(branch))
      }
    }
    return true
  }
  if(t<divide||!p.sixth)b.grade(grade('A1'),()=>{
    for(const r of ['A1','A3','A4','A2'] as const){
      draw(x(r),k*(r==='A1'||r==='A4'?1:-1),false)
      if(t<divide){
        irtBore(b,a,z,x(r),x(r),false)
        if(p.sixth)cap(divide,x(r))
      }
    }
    if(t>divide){
      irtBore(b,a,z,x('A1'),x('A2'),true)
      const d=p.d+k*divide
      if(a<=d&&d<=z){
        web(d,x('A1'),x('A3'))
        web(d,x('A3'),x('A4'))
        web(d,x('A4'),x('A2'))
      }
    }
  })
  if(t<divide||p.sixth)for(const r of ['B3','B4'] as const)b.grade(grade(r),()=>{
    const axis=x(r),e=(d:number)=>axis(d)+queensSide(p,s(d))
    draw(axis,k,false)
    if(!p.sixth)cap(divide,axis)
    if(t<664)irtBore(b,a,z,axis,axis,false)
    else{
      irtBore(b,a,z,axis,e,false)
      const d=p.d+k*664
      if(a<=d&&d<=z)web(d,axis,e)
    }
    if(t>queens){
      cap(queens,e)
      draw(e,-k,false)
      if(t<664)irtBore(b,a,z,e,e,false)
    }
  })
  return true
}
