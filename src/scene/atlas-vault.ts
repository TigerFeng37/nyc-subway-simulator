import {indRoof,indLift,fiftyThirdRise} from './atlas-fifty-third.ts'
import {flushingCrown} from './times-platform.ts'
import {TorusGeometry} from 'three'
import {atlasStops} from '../nyc-atlas.ts'
import {HALF,PI,type ProfilePoint} from './geometry.ts'
import {secondAvenue,sharedPlan} from './atlas-sas-layout.ts'
import {rooseveltRoof} from './atlas-roosevelt.ts'
import {lexingtonCeiling,lexingtonRise} from './atlas-lexington.ts'
import {deepPlan,fortGeorge} from './atlas-deep-layout.ts'
import {deepRoof} from './atlas-deep-roof.ts'
import {wilsonRoof} from './atlas-wilson.ts'
import {fifthRoof,fifthLift,fifthCrown} from './atlas-fifth.ts'
import {lowerHall,railDuct} from './atlas-sas-gallery.ts'
import {concourse} from './atlas-sas-hall.ts'
import {centerWall,lightRails} from './atlas-linear.ts'
import {arch,ceilingSpans,montroseInfill} from './bmt-arch.ts'
import {isOld} from './atlas-tiles.ts'
import type {BayContext} from './nyc-bay.ts'
import {houston,indShell,shellRoof,crossingHeight} from './second-system.ts'

const bay=4.572
const iron=0x343637
const rise:Record<string,number>={
  '111':4.925,'112':4.29,'222':1.52,'302':.934,'723':2.819,'725':flushingCrown,'726':.811,
  A05:1.563,A06:3.693,A40:.868,F18:.746,B06:3.59,B04:1.124,M21:2.984,
  Q03:.42,Q04:.42,Q05:.42,B08:lexingtonRise,F12:fifthCrown,
  // The 53 St column signs use vaultHeight. Read their roof dimension
  // only when building a station, after both modules have initialized.
  get F11(){return fiftyThirdRise}
}
export function vaultRise(id:string){return id==='F14'?houston.height:indShell(id)?.height??rise[id]??0}

const flat=new Set(['M21','B04','Q03','Q04','Q05','726','725','B08','F14','F16','A48'])
const tube=new Set(['A05','A40','F18'])
const westSide=fortGeorge
const ring=new TorusGeometry(1,.056,6,32)

type Bounds=Pick<BayContext['plan'],'a'|'z'|'left'|'right'>
const samples=(id:string)=>flat.has(id)?2:tube.has(id)?40:28
const limitOf=(plan:Bounds)=>Math.min(47.3,(plan.z-plan.a)*.411)
function crown(id:string,plan:Bounds,d:number){
  const offset=Math.abs(d-(plan.a+plan.z)*.5)
  return westSide(id)&&offset>limitOf(plan)+.001?0:vaultRise(id)
}
function unit(id:string,i:number,n:number){
  const u=i/n*2-1
  const t=tube.has(id)?2*Math.abs(u)-1:u
  // At 181 Street the lateral openings to the lift banks pass below
  // the springing of the vault. Keep full headroom at the outer wall.
  const spring=fortGeorge(id)?.43:id==='A06'?.659:0
  return flat.has(id)?1:spring+(1-spring)*Math.sqrt(Math.max(0,1-t*t))
}
function factor(id:string,{left,right}:Bounds,x:number){
  const n=samples(id)
  const pos=Math.max(0,Math.min(n,(x-left)*n/(right-left)))
  const i=Math.min(Math.floor(pos),n-1)
  return unit(id,i,n)*(1-pos+i)+unit(id,i+1,n)*(pos-i)
}
export function vaultHeight(id:string,plan:Bounds,d:number,x:number,north=-1){
  if(id==='F14'||indShell(id))return crossingHeight(id,plan,d,x,north)
  if(id==='F11')return indLift(plan,x)
  if(id==='F12')return fifthLift(plan,x)
  const h=crown(id,plan,d)
  return h?h*factor(id,plan,x):0
}

// Build one longitudinal surface for each clear portion of the ceiling.
// Neighboring cuts reuse the same sample points on the vault. No plank,
// rib, hanger or bridge is allowed to run through a stair or elevator.
function roof(ctx:BayContext){
  const {b,y,plan:{left,right,a,z},id}=ctx
  const holes=deepPlan(b)?[]:ctx.openings.filter(q=>q.opening!=='down')
  const spans=(lo:number,hi:number,draw:(l:number,r:number)=>void)=>{
    let start=left
    for(const h of holes.filter(h=>h.a<hi&&h.z>lo&&h.l<right&&h.r>left).sort((p,q)=>p.l-q.l)){
      if(h.l>start+.001)draw(start,h.l)
      start=Math.max(start,h.r)
    }
    if(start<right-.001)draw(start,right)
  }
  const blocked=(d:number,x:number,r:number)=>holes.some(h=>h.a<d+r&&h.z>d-r&&x>h.l-r&&x<h.r+r)
  const irt=westSide(id)
  const height=vaultRise(id),mid=(left+right)*.5,center=(a+z)*.5
  // The northern IRT bores give way to low additions at both ends.
  const limit=limitOf(ctx.plan),shell=indShell(id)
  const reserve=id==='F14'?houston:shell
  const changes=reserve?[reserve.south,reserve.north].map(u=>center+ctx.north*u):[]
  const sections=irt?[a,center-limit,center+limit,z]:
    [a,...changes.filter(d=>d>a&&d<z),z].sort((x,y)=>x-y)
  // The skewed crossing fits between the stair groups. On a shorter
  // section, or where a shaft cuts the reserve, keep the slab clipped to
  // the actual holes, using the individual track and island heights.
  const whole=shell&&sections.length===4&&!holes.some(h=>h.a<sections[2]&&h.z>sections[1])
  const custom=(d:number)=>whole&&d>=sections[1]&&d<=sections[2]
  if(whole)shellRoof(ctx,shell)
  else if(shell){
    for(const u of [shell.start,...shell.parts.map(p=>p.limit)]){
      const d=center+ctx.north*u
      if(d>a&&d<z)sections.push(d)
    }
    sections.sort((x,y)=>x-y)
  }
  const lift=(d:number)=>reserve?crossingHeight(id,ctx.plan,d,mid,ctx.north):crown(id,ctx.plan,d)
  const span=right-left
  const flatTop=flat.has(id)
  const count=samples(id)
  const at=(x:number,h:number)=>y+h*factor(id,ctx.plan,x)
  const arc=(l:number,r:number,h:number)=>{
    const points:ProfilePoint[]=[]
    const point=(x:number)=>{
      const yp=at(x,h)
      points.push([x,yp,.78+.22*(yp-y)/height])
    }
    point(l)
    for(let i=1;i<count;i++){
      const x=left+span*i/count
      if(x>l+.001&&x<r-.001)point(x)
    }
    point(r)
    return points
  }
  const cuts=[...sections,...holes.flatMap(h=>[h.a,h.z]).filter(d=>d>a&&d<z)].sort((a,b)=>a-b)
  const color=irt?0xe5dfcf:id==='726'?0xd3c9b9:id==='B06'?0xc2c5c2:0xafaa97
  for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i]
    if(hi-lo<.001||custom((lo+hi)/2))continue
    const h=lift((lo+hi)/2)
    spans(lo,hi,(l,r)=>{
      b.sweep(id==='B06'?'steel':'cement',lo,hi,arc(l,r,h),h?color:0x79756f,
        2.4384,1.53,undefined,d=>.925+.125*Math.cos(PI*(d-center)/bay)**2)
      if(flatTop){
        for(const x of [left,right]){
          if(x<l||x>r)continue
          b.sweep('cement',lo,hi,[[x,y-.015,.73],[x,y+h,.43]],color,2.4384)
        }
        if(id==='726')for(let j=1;j<span/1.524;j++){
          const x=left+1.524*j
          if(x<=l+.021||x>=r-.021)continue
          b.sweep('steel',lo,hi,[[x-.019,y+h-.021],[x+.019,y+h-.021]],0x77776e)
        }
      }
    })
  }
  // Return walls over the lower tunnel portals. A small overlap up into the
  // shell closes the triangular slivers at the spring of a curved arch.
  for(const d of sections){
    if(custom(d))continue
    const h=Math.max(d>a?lift(d-.004):0,d<z?lift(d+.004):0)
    if(!h)continue
    spans(d-.089,d+.089,(l,r)=>{
      const points=arc(l,r,h)
      for(let j=1;j<points.length;j++){
        const [x0,h0]=points[j-1],[x1,h1]=points[j]
        const tall=Math.max(h0,h1)-y
        b.box('cement',d,(x0+x1)/2,y+tall*.5,x1-x0+.006,tall+.037,.154,irt?0xc5a888:0x767268)
        if(!flatTop)b.rod('column',b.coord(d,x0,h0-.082),b.coord(d,x1,h1-.082),.089,0x928b7a,.159)
      }
    })
  }
  const interval=irt?bay*2:id==='726'?1.524:bay
  for(let i=0,d=a+.65;d<z;d+=interval,i++){
    if(custom(d))continue
    const h=lift(d)
    spans(d-.119,d+.119,(l,r)=>{
      const width=r-l,x=(l+r)*.5
      if(!h||flatTop){
        const finished=(id==='726')&&i%3!==0
        const drop=finished?.043:id==='726'?.133:.235
        b.box('column',d,x,y+h-drop*.5,width,drop,finished?.04:.137,finished?0x908c85:0x716f66)
        if(!finished)b.box('column',d,x,y+h-drop,width,.035,.193,0x8a867d)
        return
      }
      const points=arc(l,r,h)
      for(let j=1;j<points.length;j++){
        const [x0,h0]=points[j-1],[x1,h1]=points[j]
        b.rod('column',b.coord(d,x0,h0-.022),b.coord(d,x1,h1-.022),irt?.018:.042,
          irt?0xb7aea1:id==='B06'?0x7d8587:0x797363,irt?.036:.073)
      }
    })
    if((id==='726')&&i%3!==0)continue
    for(const x of ctx.plan.rails){
      if(irt||id==='B06'||blocked(d,x,.108))continue
      const tall=at(x,h)-y+.321
      b.pole('column',d,x,y-.321+tall/2,.023,tall,iron)
    }
  }
  if(irt){
    for(let i=0;i<6;i++){
      const d=center+limit*(2*i-5)/6
      if(blocked(d,mid,1.121))continue
      const crown=y+height-.15
      b.box('cement',d,mid,crown,1.77,.167,1.77,0xceb087)
      b.pole('paint',d,mid,crown-.112,.789,.081,0x516764)
      for(const [r,c] of [[.81,0xaa753d],[.682,0xceb870],[.503,0xbe7137],[.277,0xe7d8be]]){
        b.place(ring,'column',d,mid,crown-.152,r,r,r,c,0,HALF)
      }
      for(let k=0;k<12;k++){
        const angle=k*PI/6
        b.pole('paint',d+Math.cos(angle)*.569,mid+Math.sin(angle)*.569,crown-.165,.061,.062,0xd4ac79)
      }
    }
    if(!deepPlan(b))for(const sign of [-1,1]){
      const offset=[.84,.75,.65,.58].find(t=>{
        const d=center+sign*limit*t
        return holes.every(h=>h.a>d+1.471||h.z<d-1.471)
      })
      if(!offset)continue
      const d=center+sign*limit*offset
      b.box('cement',d,mid,y+.151,span,.294,2.729,0x979383)
      for(const side of [-1,1]){
        const u=d+side*1.339
        b.box('column',u,mid,y+.047,span,.441,.129,0x4c473f)
        b.box('steel',u,mid,y+1.4,span,.064,.069,0x8b877b)
        for(let x=left+.135;x<right-.11;x+=.201)b.box('steel',u,x,y+.841,.032,1.114,.041,0x504d46)
      }
    }
  }
  if(id==='726'||id==='B06'){
    for(const s of [-1,1]){
      const x=mid+s*(span/2-.429)
      const crown=at(x,height)
      for(let i=1;i<cuts.length;i++){
        const l=cuts[i-1],r=cuts[i]
        if(r-l<.001||holes.some(h=>h.l-.36<x&&h.r+.36>x&&h.a<r&&h.z>l))continue
        b.sweep('steel',l,r,[[x-.183,crown-.173],[x-.183,crown-.297],[x+.183,crown-.297],
          [x+.183,crown-.173]],id==='B06'?0x97272e:0x5b5955)
        b.sweep('lamp',l,r,[[x-.125,crown-.302],[x+.125,crown-.302]],0xf8f6ec)
      }
    }
  }
}

export function atlasSoffit(ctx:BayContext){
  if(ctx.station.st.outside)return false
  if(ctx.id==='L20'&&ctx.station.st.nyc){
    wilsonRoof(ctx)
    return true
  }
  if(ctx.id==='F11'){indRoof(ctx);return true}
  if(ctx.id==='F12'){
    fifthRoof(ctx)
    return true
  }
  const deep=deepPlan(ctx.b)
  if(deep){
    if(fortGeorge(ctx.id))roof(ctx)
    deepRoof(ctx,deep,(d,x)=>ctx.y+vaultHeight(ctx.id,ctx.plan,d,x))
    return true
  }
  if(secondAvenue(ctx.id)){
    lowerHall(ctx)
    railDuct(ctx)
    concourse(ctx)
    return true
  }
  if(ctx.id==='B06'&&sharedPlan(ctx.b).wells.length){
    rooseveltRoof(ctx,x=>ctx.y+vaultHeight(ctx.id,ctx.plan,ctx.deck.d,x))
    return true
  }
  if(ctx.id==='B08'){
    lexingtonCeiling(ctx)
    return true
  }
  centerWall(ctx)
  if(!vaultRise(ctx.id))return false
  roof(ctx)
  return true
}

export function ceilingDetails(ctx:BayContext){
  const {deck:{left,right,a,z,island,inward},plan:{site},openings,id,b,y}=ctx
  const h=vaultRise(id)
  if(!h){
    const stop=atlasStops[id]
    if(id!=='128'&&!isOld(stop)&&stop.line!=='Canarsie'&&stop.line!=='Nassau')return
    for(let d=a;d<z;d+=1.524){
      const end=Math.min(d+1.524,z)
      ceilingSpans(ctx,d,end,(l,r)=>{
        if(r-l<.01||id==='L13'&&montroseInfill(ctx,d,end,l,r))return
        const x=(l+r)*.5,w=r-l
        b.place(arch,'cement',(d+end)/2,x,y-.047,w,.102,end-d,id==='128'?0xe3e0d8:0xc2bca7)
        b.box('column',d,x,y-.186,w,.114,.078,id==='128'?0xbcbab3:0x8c887f)
      })
    }
    return
  }
  lightRails(ctx,h)
  const irt=westSide(id)
  const mid=(left+right)*.5
  for(const s of island?[-1,1]:[inward]){
    const edge=s>0?left:right
    for(let d=a+1.11;d<z;d+=bay){
      if(!vaultHeight(id,ctx.plan,d,mid,ctx.north))continue
      for(const x of [edge+s*site.inset,edge+s*.57]){
        if(openings.some(q=>q.opening!=='down'&&q.a<d+.19&&q.z>d-.19&&x>q.l-.12&&x<q.r+.12))continue
        const tall=vaultHeight(id,ctx.plan,d,x,ctx.north)+.319
        b.pole('column',d,x,y-.317+tall*.5,irt?.019:.037,tall,irt?0x584a37:0x6b6660)
      }
      if(id==='A48'&&s>0&&openings.every(q=>q.a>d+.38||q.z<d-.38||q.l>mid+.38||q.r<mid-.38)){
        b.pole('steel',d,mid,y+.481,.032,1.502,0x474438)
        b.pole('column',d,mid,y-.227,.278,.113,0x594f3f)
        b.pole('light',d,mid,y-.332,.179,.125,0xffe5b2)
      }
    }
  }
}

export const omitCenterPosts=(id:string)=>['A42','B04','R32','R33','R34','R35','721','111','112','A06'].includes(id)
export const omitInnerConduits=(id:string)=>['111','112','Q03','Q04','Q05','726','B06','F25','F26'].includes(id)
