// At Broadway Junction the two southern platform ends of the L are
// separate. The eastern road swings away around the yard leads before
// returning to the island at Atlantic Avenue. A perpendicular section
// of a curve is not the same as a fixed offset from its other road.
import type {Course,Frame,Platform} from './course.ts'
import {clamp,mix,smoothstep} from './lines.ts'

export const forkStart=16.82
export const armInset=(east:boolean)=>east?1.719:1.657
const west=5.522,angle=.430236,entry=1.338438,n=324
const gap:[number,number,number][]=[
  [forkStart,11.044,0],[84,26.12,.282],[138,35.566,.008],
  [202,25.114,-.297],[250,11.138,-.174],[273,8.394/Math.cos(angle),0]
]
// Transverse sections measured on 1546637703 / 46343173 and 108848230.
// Ease the two arms onto the same tangent at either end of the turnout.
function separation(u:number){
  if(u<forkStart)return 2*west
  for(let i=1;i<gap.length;i++){
    const [z,b,n]=gap[i]
    if(u>z)continue
    const [a,v,m]=gap[i-1]
    const t=(u-a)/(z-a)
    return mix(v,b,t*t*(3-2*t))+(z-a)*t*(1-t)*(m*(1-t)-n*t)
  }
  return gap.at(-1)![1]
}

type Pair={x:number;u:number;theta:number;gap:number}
const eastSide:Pair[]=[],westSide:Pair[]=[]
function path(){
  const w=[west],e=[-west]
  for(let u=1;u<=n;u++){
    const v=angle*smoothstep(85,247,u-.5)
    w.push(w[u-1]+Math.tan(v))
    e.push(w[u]-separation(u))
  }
  for(const arm of [w,e]){
    const isEast=arm===e,other=isEast?w:e,out=isEast?eastSide:westSide
    const xAt=(lane:number[],u:number)=>{
      const i=clamp(Math.floor(u),0,n-1)
      return mix(lane[i],lane[i+1],u-i)
    }
    let u=0
    for(let d=0;d<=n;d++){
      const x=xAt(arm,u),slope=(xAt(arm,u+2)-xAt(arm,u-2))/4
      const theta=Math.atan(slope)
      // Intersect a normal to this arm with the opposite centerline.
      let v=u
      for(let j=0;j<12;j++)v=u-(xAt(other,v)-x)*slope
      const dist=Math.abs(xAt(other,v)-x)/Math.cos(theta)
      out.push({u,x,theta,gap:dist})
      u+=Math.cos(theta)
    }
  }
}
path()

function sample(dir:number,d:number,field:keyof Pair){
  const list=dir>0?westSide:eastSide
  const s=clamp(d,0,n),i=Math.min(n-1,Math.floor(s))
  return mix(list[i][field],list[i+1][field],s-i)
}
export function forkBearing(dir:number,d:number,bearing:number){
  if(d<0||d>=318)return bearing
  const aim=entry+sample(dir,d,'theta')+(dir===1?0:Math.PI)
  return aim+Math.atan2(Math.sin(bearing-aim),Math.cos(bearing-aim))*smoothstep(304,318,d)
}

const byCourse=new WeakMap<Course,Platform|null>()
export function forkStation(c:Course){
  if(c.line.code!=='NYCL')return
  if(!byCourse.has(c))byCourse.set(c,c.scenery.find(p=>p.nyc?.id==='L22')??null)
  return byCourse.get(c)
}
export function forkDistance(c:Course,d:number){
  const st=forkStation(c)
  if(st)return (d-st.d)*c.dir
}
export function forkOffsets(c:Course,d:number,branch:number){
  const u=forkDistance(c,branch)
  if(u===undefined||u<0||u>396)return
  return [0,-sample(c.dir,u+(d-branch)*c.dir,'gap')]
}
export function forkRail(c:Course,d:number,east:boolean):Frame{
  if(east===(c.dir<0))return c.frame(d)
  const u=forkDistance(c,d)!
  const at=(t:number)=>c.place(d+t,-sample(c.dir,u+t*c.dir,'gap'))
  const p=at(0),a=at(-.34),z=at(.34)
  const x=z.x-a.x,v=z.z-a.z,r=Math.hypot(x,v)
  return {...p,dx:x/r,dz:v/r,yaw:Math.atan2(-x,-v),pitch:Math.atan2(z.y-a.y,r)}
}

// Space beyond today's easternmost girder. The Snediker spans end over
// Atlantic Avenue. The other empty beds bend alongside the L to Sutter.
export function fultonReach(c:Course,d:number,pad:number){
  const u=forkDistance(c,d)
  if(u===undefined||u<128-pad||u>844+pad)return 0
  if(u<378+pad)return u>310-pad?45:30
  return u<483+pad?13:10
}
