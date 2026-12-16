// The ends of the Brighton embankment have different railway widths.
// At Neck Road the side platforms end and the fill shrinks inwards.
// At Sheepshead Bay, follow the actual closing local tracks over the Belt.
import {trackOffsets} from '../union.ts'
import {brightonSites} from '../nyc-brighton-kings.ts'
import {type Batch,random} from './geometry.ts'
import {mapped,type Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {tree} from './streetscape.ts'
import {directions,center,spans,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {main,annex,neck,south,ground,silver,green,navy} from './sheepshead-plan.ts'

const concrete=0xb3ab9c,trim=0xc5b59a,stain=0x847d72
const rust=0x704937,cover=0x505b53
export type Bed={rail:number;lo:number;hi:number;edge:(d:number)=>number}

export function along(state:Layout,b:Batch,make:(s:Bed)=>void){
  const {axis,st,id,ctx}=state.main,c=b.course,k=axis.c
  const {lo,hi,island}=brightonSites[id],rail=axis.h-ctx[0].f
  const offsets=(u:number)=>trackOffsets(c,axis.d+k*u)
  const edge=(u:number)=>{
    const a=offsets(u)
    const outer=(a[0]-a.at(-1)!)/2+2.598
    if(island)return outer
    // The outside of the Neck Road house is just beyond the wall of
    // the stair. Ease back onto the narrow, four-track approach.
    const end=Math.max(0,Math.min(1,(Math.abs(u)-st.half)/19.948))
    return outer+(12.462-outer)*(1-end*end*(3-2*end))
  }
  const frame=(u:number)=>{
    const a=offsets(u)
    const p=c.place(axis.d+k*u,(a[0]+a.at(-1)!)/2,-rail)
    return {...p,dx:p.dx*k,dz:p.dz*k,yaw:p.yaw+(k<0?Math.PI:0),pitch:p.pitch*k}
  }
  b.onRail(frame,()=>make({rail,lo,hi,edge}))
}

export function bank(b:Batch,s:Bed,a:number,z:number,k:number){
  const {edge,rail}=s,y=rail-.399
  const u=(d:number)=>edge(d)*k
  b.sweep(exteriorSkin(b,'concrete'),a,z,[[0,y],[k*.177,y-.543],[k*.196,.239,.74],
    [k*.287,.195,.69],[k*.287,-.648,.55]],concrete,2.536,1.17,u)
  b.sweep('cement',a,z,[[k*.043,y-.561],[k*.262,y-.561],[k*.286,y-.764],[0,y-.764]],trim,2.131,1.65,u)
  const n=Math.ceil((z-a)/5.746)
  for(let i=0;i<=n;i++){
    const d=a+.199+(z-a-.398)*i/n,x=u(d)+k*.198
    b.box('cement',d,x,(y-.674)/2,.459,y-.63,.471,stain)
    b.box('cement',d,x,y-.844,.551,.492,.68,concrete)
    b.box('cement',d,x,.284,.653,.645,.674,stain)
  }
}

export function edgeCap(b:Batch,s:Bed,k:number){
  const {lo,hi,edge,rail}=s,u=(d:number)=>edge(d)*k
  const y=rail-.37
  b.sweep('cement',lo,hi,[[-k*.168,y-.431],[-k*.168,y+.09],[k*.474,y+.09],
    [k*.474,y-.142],[k*.264,y-.142],[k*.264,y-.432],[-k*.168,y-.431]],concrete,2.37,1.049,u)
  const fence=(d:number)=>u(d)+k*.263
  b.sweep(exteriorSkin(b,'wire'),lo,hi,[[0,y+.146],[0,y+1.765]],0x89847d,1.528,1.375,fence)
  for(const h of [.118,1.75])b.sweep('column',lo,hi,[[0,y+h],[k*.042,y+h+.027],[0,y+h+.059]],cover,1,1.66,fence)
  const n=Math.ceil((hi-lo)/2.74)
  for(let i=0;i<=n;i++){
    const d=lo+(hi-lo)*i/n
    b.pole('steel',d,fence(d),y+.878,.035,1.856,cover)
    if(i%9===0)b.box('steel',d,fence(d),y+.132,.176,.129,.155,stain)
  }
}

// Rolling stock is carried on the longitudinal girders. The narrow
// transverse members over each road sit clear of the opening headers.
export function crossing(b:Batch,s:Bed,a:number,z:number,wide:boolean,shallow=0){
  const {rail,edge}=s,w=edge(center(a,z)),bottom=rail-1.058+shallow
  const color=wide?green:cover
  b.sweep('cement',a,z,[[-1,rail-.411],[-1,rail-.653],[1,rail-.653],[1,rail-.411]],0x959184,2.15,1.9,
    undefined,undefined,undefined,edge)
  for(const k of directions){
    const outer=k*w
    girder(b,a,z,outer,bottom+.201-shallow/2,.482,.966-shallow,color)
    for(const u of [1.283,2.628,w*.48,w-3.166,w-1.448])
      girder(b,a,z,k*u,bottom+.128,.406,.559,cover)
    for(let d=a+.374,j=0;d<z;d+=1.158,j++){
      b.box('column',d,outer,bottom+.207-shallow/2,.486,.913-shallow,.06,color)
      if(j%2===0)for(const h of [-.043,.276-shallow/2,.479-shallow])
        b.box('steel',d,outer+k*.247,bottom+h,.023,.037,.039,0x999083)
    }
  }
  const n=Math.ceil((z-a)/3.71)
  for(let i=0;i<=n;i++){
    const d=a+.391+(z-a-.782)*i/n
    b.box('column',d,0,bottom+.124,2*w,.377,.169,color)
    if(i%2)continue
    for(const k of directions)for(const x of [3.88,9.828]){
      b.box('column',d,k*x,bottom-.126,.365,.131,1.902,navy)
      b.box('lamp',d,k*x,bottom-.21,.297,.057,1.685,0xffefcf)
      for(const side of directions)b.box('steel',d+side*.847,k*x,bottom+.013,.111,.237,.068,silver)
    }
  }
}

export function fullAbutment(b:Batch,s:Bed,d:number,k:number){
  const w=s.edge(d),h=s.rail-.453
  b.box('cement',d+k*.307,0,h/2,2*w,h,.608,stain)
  for(const x of [-.93,-.54,0,.54,.93]){
    b.box('cement',d,x*w,h/2,.684,h,.507,concrete)
    b.box('cement',d,x*w,.387,.847,.817,.579,trim)
  }
}

export function abutment(b:Batch,s:Bed,d:number,k:number,w:number){
  const end=s.edge(d),h=s.rail-.53
  for(const q of directions){
    const v=q*center(w,end)
    b.box('cement',d+k*.129,v,h/2,end-w+.034,h,.392,stain)
    b.box('cement',d+k*.093,q*(end-.158),h/2,.745,h,.729,concrete)
    b.box('cement',d,q*(end-.158),.393,.918,.832,.904,trim)
    b.box('paint',d-k*.122,v,1.584,Math.min(1.404,end-w-.18),.546,.148,0x55584d)
    b.pole('steel',d-k*.23,q*(w+.422),1.674,.064,3.385,rust)
  }
  b.box('cement',d+k*.178,0,(h+2.861)/2,2*w,h-2.861,.322,stain)
}

export function planting(b:Batch,s:Bed,a:number,z:number,k:number){
  const rng=random(Math.round((a+3288)*7324)+k*106)
  for(let d=a+2;d<z-3;d+=6.036+rng()*4.57){
    const p=b.coord(d,k*(s.edge(d)+4.69+rng()*4),-.26)
    tree(b,p.x,p.y,p.z,6.648+rng()*4.667,rng,'mid',7.872)
  }
}

export function railbed(state:Layout,b:Batch,make:(s:Bed)=>void){
  const {axis,flights,ctx}=state.main
  const holes=flights.filter(f=>!f.axis).map(f=>mapped(axis,f.o,ground))
  const {a,z}=ctx[0].plan,half=(z-a)/2
  along(state,b,s=>{
    const {lo,hi,rail,edge}=s
    // The approaches already own their track stone. In the station,
    // partition the full-width bed around every elevator and stair.
    const w=edge(0)
    run(state,b,ground,()=>{
      spans(-half,half,-w,w,holes,(a,z,l,r)=>{
        b.sweep('stone',a,z,[[l,rail-.395],[r,rail-.395]],0x917f70,2.6,1.813)
      })
    })
    // Match all four edges of the adjacent terrain including the
    // skew approach to the Belt. The asphalt sits above this apron.
    // The subway climbs over the Belt while the carriageways stay
    // level. Cancel that grade here so earth cannot rise through asphalt.
    const base=b.course.frame(axis.d).y
    b.grade(d=>base-b.course.frame(axis.d+axis.c*d).y,()=>{
      b.sweep('bed',lo,hi,[[-40,-.272],[40,-.272]],0x817d6e,3.314,2.162)
    })
    b.sweep('cement',lo,-half,[[-1,rail-.413],[1,rail-.413]],concrete,1.72,1.31,undefined,undefined,undefined,edge)
    b.sweep('cement',half,hi,[[-1,rail-.413],[1,rail-.413]],concrete,1.72,1.31,undefined,undefined,undefined,edge)
    for(const k of directions)edgeCap(b,s,k)
    make(s)
  })
}

export function embankment(state:Layout,b:Batch){
  const bay=state.main.id==='D39'
  railbed(state,b,s=>{
    const {lo,hi}=s
    for(const k of directions){
      const runs=bay?[[south.front,main.front],[annex.front,112.392],[134.087,hi]]:
        [[lo,-43.229],[neck.front,hi]]
      for(const [a,z] of runs){
        bank(b,s,a,z,k)
        if(bay||k<0)planting(b,s,a===south.front&&k>0?a+11.49:a,z,k)
      }
    }
    if(!bay){
      crossing(b,s,-43.229,neck.front,false)
      fullAbutment(b,s,-43.229,-1)
      abutment(b,s,neck.front,1,neck.half)
      return
    }
    crossing(b,s,main.front,annex.front,true)
    crossing(b,s,112.392,134.087,false)
    abutment(b,s,main.front,-1,main.half)
    abutment(b,s,annex.front,1,annex.half)
    fullAbutment(b,s,112.392,-1)
    fullAbutment(b,s,134.087,1)
    abutment(b,s,south.front,1,south.half)
  })
}
