// The diagonal intersections on New Utrecht Avenue determine the
// position and heading of each street flight independently.
import {PI,type Batch} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {position,roomFrame,type Layout,type Point} from './hub-plan.ts'
import {directions} from './outdoor-members.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {stairs} from './west-end-entrances.ts'
import {hall,house,pavement,green,cream,pine,roof} from './west-end-plan.ts'
import type {WestHouse} from '../nyc-west-end.ts'

const site=(v:number,u:number,h=0):Point=>({u,v,h})
type Entry=[v:number,u:number,angle:number,north?:boolean]
export function localLegs(p:WestHouse){
  const foot=p.foot[0],x=p.x
  const rows:Entry[]=p.id==='B19'?[[-23.5,-16.24,2.466],[-40.22,17.76,-.779],[-7.91,10.84,PI]]:
    p.id==='B15'?[[8.2,-16,.564],[-1.07,19.29,-1.101],[31.89,10.556,PI]]:
    p.id==='B17'?[[-87.45,-x,0],[-94.08,x,0],[-55.06,-20.88,PI/2],[-75.12,19.67,-PI/2]]:
    p.id==='B14'?[[foot,-x,0],[foot,x,0],[p.foot[1],-x,PI],[p.foot[1],x,PI]]:
    [[foot,-x,0],[foot,x,0]]
  if(p.annex)for(const s of directions)rows.push([p.annex.foot,s*p.annex.x,PI,true])
  const h=pavement(p).h,run=stairRun(-h)
  return rows.map(([d,u,angle,north=false])=>{
    const axis=roomFrame(u,d,h,angle)
    const bottom=position(axis,-1.364,0),top=position(axis,run,0,-h)
    const landing=position(axis,run+1.038,0,-h)
    const s=Math.sign(u)
    const front=north||p.front!==undefined&&angle===0&&p.id!=='B14'
    let route:Point[]
    if(north)route=[site(d-18.082,u)]
    else if(front)route=[site(p.mid,u),site(p.mid,0)]
    else if(p.id==='B14')route=[site(landing.v,p.front!*s),site(p.mid,p.front!*s),site(p.mid,0)]
    else route=[site(p.mid,landing.u),site(p.mid,0)]
    return {axis,d,u,north,angle,top,landing,bottom,front,route,s,run}
  })
}

function slab(state:Layout,b:Batch,a:number,z:number,l:number,r:number,legs:ReturnType<typeof localLegs>=[]){
  const q=box(hall,a,z,l,r)
  if(q.z-q.a<.025||q.r-q.l<.025)return
  state.rooms.push(box(hall,q.a-.563,q.z+.563,q.l-.243,q.r+.243))
  const mid=(a+z)/2,len=q.z-q.a,w=q.r-q.l,x=(l+r)/2
  // End the gallery floor at the skew of the final riser. Each
  // inclined run has its own rotated landing plate inside this edge.
  const skew=legs.filter(q=>Math.abs(q.axis.s)>.01)
  const side=Math.sign(x),inner=Math.min(Math.abs(l),Math.abs(r))
  const edge=(d:number)=>{
    let limit=inner+w
    for(const {top,axis} of skew){
      const across=(d-top.v)*axis.c/Math.abs(axis.s)
      limit=Math.min(limit,Math.abs(top.u)+Math.max(across,-1.118*Math.abs(axis.c)))
    }
    return limit
  }
  const n=skew.length?Math.ceil(len/.132):1
  let from=0
  for(let i=1;i<=n;i++){
    const f=a+len*from/n,t=a+len*i/n,e=edge(f),g=edge(t)
    if(i<n&&Math.abs(g-e)<.001&&Math.abs(edge(a+len*(i+1)/n)-g)<.001)continue
    const width=Math.max(.127,(e+g)*.5-inner)
    const u=side*(inner+width/2)
    b.box('cement',(f+t)/2,u,-.11,width,.219,t-f,0x9c9a8a)
    b.box('column',(f+t)/2,u,-.269,width,.167,t-f,pine)
    from=i
  }
  b.box('paint',mid,x,roof+.107,w+.139,.18,len+.132,cream)
  b.box('lamp',mid,x,roof-.067,.136,.053,Math.max(.181,Math.min(len-.136,2.41)),0xfff6d7)
}
function fence(b:Batch,a:number,z:number,x:number){
  if(z-a<.016)return
  const n=Math.ceil((z-a)/.128),d=(a+z)/2
  for(const h of [.164,.563,1.115])b.box('column',d,x,h,.075,.073,z-a,green)
  for(let i=0;i<=n;i++)b.box('column',a+(z-a)*i/n,x,.625,.041,.993,.038,green)
  for(const h of [-.175,roof-.034])b.box('column',d,x,h,.169,.209,z-a+.129,pine)
  const laps=Math.ceil((z-a)/3.422)
  for(let i=0;i<=laps;i++)b.box('column',a+(z-a)*i/laps,x,1.296,.118,roof,.147,green)
}

export function localGalleries(state:Layout,b:Batch){
  const p=house(state),legs=localLegs(p)
  for(const q of legs){
    const {axis,top,north,front,run:distance,s}=q
    run(state,b,axis,()=>stairs(state,b,p,0,0,1,axis,s))
    state.rooms.push(box({...axis,h:0},distance-.263,distance+1.118,-1.043,1.043))
    if(front){
      const edge=north?p.annex!.foot-10.095:p.start
      const l=q.u-1.122,r=q.u+1.122
      const a=Math.min(edge,top.v),z=Math.max(edge,top.v)
      run(state,b,hall,()=>{
        slab(state,b,a,z,l,r)
        for(const x of [l,r])fence(b,a,z,x)
      })
    }else if(q.angle!==0&&q.angle!==PI){
      run(state,b,{...axis,h:0},()=>{
        b.box('cement',distance+.544,0,-.124,2.103,.226,1.092,0x9f998c)
        b.box('paint',distance+.546,0,roof+.132,2.324,.169,1.096,cream)
      })
    }
  }
  run(state,b,hall,()=>{
    if(p.id==='B14'){
      for(const s of directions){
        const a=legs[0].top.v,z=legs[2].top.v,inner=p.front!-1.152
        slab(state,b,a,z,inner*s,(p.x+1.155)*s)
        slab(state,b,z,p.start,inner*s,(p.front!+1.152)*s)
        fence(b,a,p.start,inner*s)
        fence(b,z,p.start,(p.front!+1.152)*s)
        fence(b,a,z,(p.x+1.155)*s)
      }
      return
    }
    for(const s of directions){
      const active=legs.filter(q=>!q.front&&q.s===s)
      if(!active.length)continue
      const a=Math.min(p.mid-2.291,...active.map(q=>q.landing.v-1.034))
      const z=Math.max(p.mid+2.291,...active.map(q=>q.landing.v+1.034))
      const inner=p.half,outer=Math.max(...active.map(q=>Math.abs(q.landing.u)+1.145))
      slab(state,b,a,z,s*inner,s*outer,active)
      state.rooms.push(box(hall,p.mid-2.273,p.mid+2.273,s*(p.half-.432),s*(inner+.422)))
      const gaps=active.filter(q=>q.angle!==PI).map(q=>[q.landing.v-2.916,q.landing.v+2.916])
      let at=a
      for(const [start,end] of gaps){
        if(start>at)fence(b,at,start,outer*s)
        at=Math.max(at,end)
      }
      if(at<z)fence(b,at,z,outer*s)
      for(let v=a+2;v<z;v+=3.39){
        b.box('column',v,s*(inner+outer)/2,-.419,outer-inner+.403,.211,.23,green)
        b.box('column',v,s*(inner+outer)/2,roof-.11,outer-inner+.029,.158,.17,green)
      }
    }
  })
}
