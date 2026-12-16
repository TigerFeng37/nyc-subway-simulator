// Detached structures use the same coordinates for the ironwork and the
// neighbouring building setbacks. A tilted track can clear the running
// line yet end up inside a block after the atlas alignment is smoothed.
import type {Course,Frame} from './course.ts'
import {streetHeight} from './nyc-land.ts'
import {section} from './union.ts'

type Extent={a:number;z:number;left:number;right:number}
// The street centre in the NYC street atlas is 41 m toward Kosciuszko
// (40 m in the M alignment). Its skew is measured from the cross axis.
export const myrtleSpan={west:-64.008,east:77.724,rim:6.124,sine:Math.cos(.779),cosine:Math.sin(.779)}
export function myrtleCrossing(c:Course,plan:Extent){
  const k=c.line.code==='NYCM'?-c.dir:c.dir
  const x=(plan.left+plan.right)/2,d=(plan.a+plan.z)/2-k*(c.line.code==='NYCM'?40:41)
  const {sine,cosine}=myrtleSpan
  const p=c.frame(d),dx=-k*(cosine*p.dx+sine*p.dz),dz=k*(sine*p.dx-cosine*p.dz)
  const frame=(v:number):Frame=>({x:p.x-p.dz*x+v*dx,y:p.y,z:p.z+p.dx*x+v*dz,dx,dz,yaw:Math.atan2(-dx,-dz),pitch:0})
  return {x,d,frame}
}

// The reference tangent runs in the direction of increasing station
// numbers, with the Jamaica line fixed towards Manhattan on all services.
// Branches have their own bearing so they don't follow the bend that
// replaced them. Measurements are scenic fits, in metres from the stop.
const branches=[
  {id:'214',kind:'bronx-park',a:-171.37,z:-106.68,x:1.93,width:3.86},
  {id:'M16',kind:'ferry',a:139.45,z:209.55,x:0,width:5.79},
  {id:'A59',kind:'liberty',a:-213.36,z:-147.83,x:-5.08,width:3.86},
  {id:'F29',kind:'culver',a:-153.318,z:97.536,x:11.14,width:1.93},
  {id:'J30',kind:'lexington',a:178.308,z:222.504,x:0,width:3.86}
] as const
type Branch=typeof branches[number]
export type OldEl=Branch&{d:number;frame:(u:number)=>Frame;ground:number}
const cache=new WeakMap<Course,OldEl[]>()
export function oldEls(c:Course){
  const known=cache.get(c)
  if(known)return known
  const result:OldEl[]=[]
  for(const st of c.scenery){
    const span=branches.find(s=>s.id===st.nyc?.id)
    if(!span)continue
    const {kind,a,z}=span
    const k=kind==='ferry'&&c.line.code==='NYCM'?-c.dir:c.dir
    const {rails}=section(st)
    const p=c.frame(st.d),mx=(rails[0]+rails[rails.length-1])/2
    const dx=p.dx*k,dz=p.dz*k
    const frame=(u:number)=>{
      // At Ditmas two empty roads still start the turn to the west.
      const bend=kind==='culver'?Math.min(0,u+96.3)/118:0
      const cross=kind==='lexington'?-(u-a)*.122:span.x+59*bend*bend
      const slope=kind==='lexington'?-.122:bend
      const scale=1/Math.hypot(1,slope)
      const vx=(dx-dz*slope)*scale,vz=(dz+dx*slope)*scale
      const y=kind==='liberty'?Math.max(-2.15,.034*(u+109)):
        kind==='bronx-park'?-.167+.0047*(u+106):
        kind==='ferry'?.0058*(u-a):kind==='lexington'?.15:0
      return {x:p.x-p.dz*mx+u*dx-dz*cross,z:p.z+p.dx*mx+u*dz+dx*cross,
        y:p.y+y,dx:vx,dz:vz,pitch:0,yaw:Math.atan2(-vx,-vz)}
    }
    result.push({...span,d:st.d+k*(a+z)/2,frame,ground:streetHeight(c,st.d)})
  }
  cache.set(c,result)
  return result
}

type Reserve={p:Frame;half:number;width:number}
export function oldElClearance(c:Course){
  const spaces:Reserve[]=[]
  for(const st of c.scenery)if(st.nyc?.id==='M11'){
    const {west,east,rim}=myrtleSpan
    const {frame}=myrtleCrossing(c,section(st))
    spaces.push({p:frame((west+east)/2),half:(east-west)/2+1,width:rim+1.08})
  }
  for(const {kind,frame,a,z,width} of oldEls(c)){
    if(kind==='lexington')continue
    // A short chord at a time follows the turn at Cortelyou Road.
    const n=kind==='culver'?16:1
    for(let i=0;i<n;i++){
      const mid=a+(z-a)*(i+.5)/n
      spaces.push({p:frame(mid),half:(z-a)/(2*n)+1,width:width+.72})
    }
  }
  if(!spaces.length)return
  // Project both rectangles onto their four axes. Keep buildings near
  // diagonal street corners if just their bounding boxes overlap.
  return (x:number,z:number,w:number,l:number,yaw:number)=>spaces.some(({p,half,width})=>{
    const u=x-p.x,v=z-p.z
    if(Math.max(Math.abs(u),Math.abs(v))>half+width+(w+l)/2)return false
    const cos=Math.cos(yaw),sin=Math.sin(yaw)
    const a=Math.abs(cos*p.dx-sin*p.dz),b=Math.abs(cos*p.dz+sin*p.dx)
    return Math.abs(u*p.dx+v*p.dz)<half+(w*a+l*b)/2&&Math.abs(v*p.dx-u*p.dz)<width+(w*b+l*a)/2&&
      Math.abs(cos*u-sin*v)<w/2+half*a+width*b&&Math.abs(sin*u+cos*v)<l/2+half*b+width*a
  })
}
