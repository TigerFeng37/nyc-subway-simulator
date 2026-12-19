import type {Course} from '../course.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {commonBox,crosstown,gd1,gd2,plazaHeight,plazaOffset,queensPlaza,queensPlazaAt,
  separate,s273,type PlazaRoad} from '../nyc-queens-plaza.ts'
import type {Batch} from './geometry.ts'
import {bmtBore,indBoreHalf,irtBore} from './irt-bore.ts'
import {bay,bent,frameStyle} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'
import type {DrawRail} from './way.ts'

export function queensPlazaCuts(c:Course,a:number,z:number,split:number[]){
  const p=queensPlaza(c)
  if(!p)return
  for(const s of [gd1.a,gd1.z,gd2.a,gd2.z,...s273.flatMap(q=>[q.a,q.z]),separate,crosstown,commonBox]){
    const d=p.d+p.dir*s
    if(a<d&&d<z)split.push(d)
  }
}

export function queensPlazaSection(b:Batch,a:number,z:number,draw:DrawRail){
  const mid=(a+z)/2,p=queensPlazaAt(b.course,mid)
  if(!p)return false
  const k=p.dir,s=(d:number)=>(d-p.d)*k,t=s(mid)
  if(t>commonBox)return false
  const at=(u:number)=>p.d+k*u
  const x=(r:PlazaRoad)=>(d:number)=>plazaOffset(p,s(d),r)
  const grade=(r:PlazaRoad)=>(d:number)=>plazaHeight(p,s(d),r)
  const cap=(u:number,r:PlazaRoad)=>{
    const d=at(u)
    if(a<=d&&d<=z)b.box('gloom',d,x(r)(d),2.22,2*indBoreHalf+.02,5.25,.14,0x0b0908)
  }
  const web=(u:number,r:PlazaRoad,q:PlazaRoad)=>{
    const d=at(u)
    if(a>d||d>z)return
    const l=x(r)(d),h=x(q)(d)
    b.box('liner',d,(l+h)/2,2.22,Math.abs(h-l)-2*indBoreHalf+.02,5.25,.17,0x6c6054)
  }

  if(t<gd1.z)b.grade(grade('D1'),()=>{
    // One open chamber through S273. The two GD leads diverge on the
    // outsides of the four stock rails at different chainages.
    irtBore(b,a,z,x('GD1'),x(t<gd2.z?'GD2':'D2'),false)
    const scissors=t>=s273[0].a&&t<=s273[0].z
    draw(x('D1'),scissors||t>=gd1.a?0:k)
    draw(x('D3'),scissors?0:-k)
    draw(x('D4'),k)
    draw(x('D2'),t>=gd2.a&&t<=gd2.z?0:-k,false,t>gd2.z?'service':'running')
    interval(a,z,bay,(d,i)=>{
      if(i%2)return
      const post=(j:number,r:PlazaRoad,q:PlazaRoad)=>{
        bent(b,d,i,(x(r)(d)+x(q)(d))/2,j,bmtBore.roof,-.397,frameStyle('G21'))
      }
      if(!scissors)post(1,'D1','D3')
      post(2,'D3','D4')
      post(3,'D4','D2')
    })
    const connect=(q:{a:number;z:number},source:PlazaRoad,target:PlazaRoad,branch=false)=>{
      if(t<q.a||t>q.z)return
      const from=x(source),to=x(target)
      const path=branch?to:(d:number)=>mix(from(d),to(d),pointProgress(q,s(d)))
      draw(path,0,true)
      if(k>0)turnoutGear(b,a,z,at(q.a),at(q.z),from,to,path,true,!branch)
      else turnoutGear(b,a,z,at(q.z),at(q.a),to,from,path,!branch,true)
    }
    connect(gd2,'D2','GD2',true)
    connect(s273[0],'D3','D1')
    connect(s273[1],'D1','D3')
    connect(gd1,'D1','GD1',true)
    web(gd2.z,'D2','GD2')
    web(gd1.z,'GD1','D1')
    web(gd1.z,'D1','D3')
    web(gd1.z,'D4','D2')
  })

  // Continue inactive routes in their own passages until the walls
  // separate them from the selected route. No switch across a wall.
  if(t<separate||p.local){
    for(const r of ['GD1','GD2'] as const)if(t>=(r==='GD1'?gd1.z:gd2.z))b.grade(grade(r),()=>{
      irtBore(b,a,z,x(r),x(r),false)
      draw(x(r),r==='GD1'?k:-k)
      if(!p.local)cap(separate,r)
    })
  }
  if(t>=gd1.z&&(t<separate||!p.local)){
    b.grade(grade('D3'),()=>{
      irtBore(b,a,z,x('D3'),x('D4'),true)
      for(const r of ['D3','D4'] as const){
        draw(x(r),r==='D3'?k:-k)
        if(p.local)cap(separate,r)
      }
    })
    if(t<crosstown)b.grade(grade('D1'),()=>{
      for(const r of ['D1','D2'] as const){
        irtBore(b,a,z,x(r),x(r),false)
        draw(x(r),r==='D1'?k:-k,false,'service')
        cap(p.local?separate:crosstown,r)
      }
    })
  }
  return true
}
