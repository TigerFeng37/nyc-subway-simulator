// Queensboro Plaza is a pair of directional islands, not a double-track
// terminal. Local u increases toward Queens. The v axis points across
// the island from Astoria to Flushing. See Queensboro-Plaza.md for the
// measured BMT G and IRT C tangents and the estimated flyover grades.
import {clamp,mix,smoothstep} from './lines.ts'
import {elevation,type Course,type Frame,type Platform,type Track} from './course.ts'
import {atlasGround,outdoorLevelRise,streetElevation} from './nyc-atlas.ts'

export const plazaPitch=5.32+1.642+1.459
const rise=outdoorLevelRise('718')
const lower=streetElevation('718')-atlasGround('718')
export const isPlaza=(id?:string)=>id==='R09'||id==='718'
export type Division='718'|'R09'
export type Plaza={st:Platform;line:Division;upper:boolean;k:number;start:number;end:number}
const locations=new WeakMap<Course,Plaza|undefined>()
export function plazaSite(c:Course){
  if(!locations.has(c)){
    const st=c.scenery.find(s=>isPlaza(s.nyc?.id))
    if(st){
      const line=st.nyc!.id as Division
      locations.set(c,{st,line,upper:c.dir<0,k:-c.dir,
        start:line==='718'?-425:-610,end:662})
    }else locations.set(c,undefined)
  }
  return locations.get(c)
}

// Both directions share these heights before a normal running pair
// resumes. Preserve the vertical separation through the point where
// the road below can clear the outside girder of the higher deck.
const profiles=new Map<string,Track['profile']>()
export function plazaLevels(id:Division,upper:boolean){
  const key=id+Number(upper)
  let levels=profiles.get(key)
  if(levels)return levels
  const f=id==='718',rail=lower+(upper?rise:0)
  levels=[
    f?[-406,15.6,0]:[-434,7.68,0],
    f?[-248,rail,0]:[-356,10.8,0],
    [0,rail,96],
    [f?220:212,rail,0],
    f?[412,20.92,0]:[390,17.48,0]
  ]
  if(!f)levels.splice(2,0,[-185,rail-3.19,0])
  profiles.set(key,levels)
  return levels
}
export function plazaProfile(profile:Track['profile'],id:Division,mark:number,dir:number){
  const levels=plazaLevels(id,dir<0)
  for(const [s,h,r] of levels)if(s!==0)profile.push([mark-dir*s,h,r])
  profile.sort(([a],[b])=>a-b)
}

// Width between directions of a single division. At the west end the
// 7 turns south over the street, while the BMT moves to the former
// station throat before dropping into the two-track 60 St tunnel.
export function plazaSeparation(line:Division,u:number){
  const f=line==='718'
  if(u<0){
    // The upper 7 is directly over the lower 7 around the bend. The
    // Astoria tracks spread across the old north half, then join the
    // common ramp for the scissors leading to the 60 Street tunnel.
    if(f)return 3.86*smoothstep(192,253,-u)
    return 8.6*smoothstep(107,182,-u)-4.5*smoothstep(182,239,-u)-.24*smoothstep(398,433,-u)
  }
  // On the east side the Flushing pair widens before its double
  // crossover. The BMT pair stays close together around the 31 St
  // curve, clearing the end swing of 75 ft cars, and fans out later.
  if(f)return 4.12*smoothstep(97,167,u)+3.6*smoothstep(204,302,u)
  return 5.12*smoothstep(97,172,u)-.46*smoothstep(251,328,u)+3.06*smoothstep(475,581,u)
}
const astoria=[[-625,.004],[-228,.004],[-205,.039],[-180,.206],[-155,.278],[-141,.256],
  [-121,.122],[-107,0],[104,0],[130,.044],[181,.12],[235,.194],[253,.174],
  [270,.024],[283,-.143],[307,-.479],[329,-.81],[350,-1.076],[374,-1.344],
  [396,-1.417],[503,-1.428],[569,-1.35],[631,-1.231],[670,-1.261],[710,-1.423]]
const flushing=[[-615,1.301-Math.PI],[-579,1.301-Math.PI],[-553,-1.744],[-517,-1.633],
  [-485,-1.509],[-272,-1.509],[-233,-1.485],[-217,-1.411],[-200,-1.21],
  [-181,-.927],[-158,-.551],[-138,-.233],[-123,-.056],[-111,0],[103,0],
  [130,.064],[171,.113],[212,.186],[250,.288],[293,.373],[578,.39],[710,.376]]
function tangent(id:Division,u:number){
  const turns=id==='718'?flushing:astoria
  for(let i=1;i<turns.length;i++){
    const [b,h]=turns[i]
    if(b<u)continue
    const [a,g]=turns[i-1]
    return mix(g,h,clamp((u-a)/(b-a),0,1))
  }
  return turns.at(-1)![1]
}

// Measure the curve once at one metre intervals. Use the same bearing
// table for the player's integrated track, the other line and its train.
const alignments=new Map<string,Float64Array>()
const span=1110
function survey(id:Division,upper:boolean){
  const key=id+Number(upper)
  let a=alignments.get(key)
  if(a)return a
  a=new Float64Array((span*2+1)*3)
  const v=id==='718'?5.32/2+1.459:-5.32/2-1.642
  a[span*3+1]=v
  for(const sign of [-1,1]){
    for(let s=1;s<=span;s++){
      const u=s*sign,j=(span+u)*3,i=j-sign*3
      const slope=(plazaSeparation(id,u+1)-plazaSeparation(id,u-1))*.25
      const heading=tangent(id,u)+Math.atan(slope)*(upper?1:-1)
      const half=(heading+a[i+2])*.5
      a[j]=a[i]+sign*Math.cos(half)
      a[j+1]=a[i+1]+sign*Math.sin(half)
      a[j+2]=heading
    }
  }
  alignments.set(key,a)
  return a
}
function sample(id:Division,upper:boolean,u:number){
  const p=clamp(u+span,0,2*span-.001),i=Math.floor(p),t=p-i,a=survey(id,upper),j=i*3
  return {u:mix(a[j],a[j+3],t),v:mix(a[j+1],a[j+4],t),yaw:mix(a[j+2],a[j+5],t)}
}
export function plazaBearing(id:Division,dir:number,u:number,heading:number){
  const finish=u<0?id==='718'?426:566:id==='718'?562:521
  const w=1-smoothstep(finish,finish+113,Math.abs(u))
  if(!w)return heading
  const delta=.51943+(dir===1?Math.PI:0)+sample(id,dir<0,u).yaw-heading
  return heading+w*Math.atan2(Math.sin(delta),Math.cos(delta))
}

// Express a frame on any of the four running roads in the driver's
// direction. The active alignment stays authoritative for its own rail
// and the reverse train. Adjacent stock takes the branch's own tangent.
export function plazaRail(c:Course,p:Plaza,d:number,line:Division,upper:boolean):Frame{
  const u=(d-p.st.d)*p.k
  if(line===p.line&&upper===p.upper)return c.frame(d)
  const levels=plazaLevels(line,upper)
  const height=(v:number)=>elevation(levels,v)
  const pitch=Math.atan((height(u+.5)-height(u-.5))*p.k)
  if(line===p.line){
    const q=c.place(d,-plazaSeparation(line,u))
    const add=(plazaSeparation(line,u+.5)-plazaSeparation(line,u-.5))*p.k
    const yaw=q.yaw+Math.atan(add)
    const shared=u<=levels[0][0]||u>=levels.at(-1)![0]
    return {...q,y:shared?q.y:height(u),yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw),pitch:shared?q.pitch:pitch}
  }
  const center=c.frame(p.st.d)
  // Survey the adjacent pair by its nearer running direction. Their
  // inner and outer curves have different arc lengths, so integrating
  // both at equal chainage alone would pinch the inside of a bend.
  const other=sample(line,p.upper,u)
  const side=other.v-sample(p.line,p.upper,0).v
  const base=center.yaw-other.yaw,opposite=upper!==p.upper
  const across=opposite?plazaSeparation(line,u):0
  const yaw=base+(opposite?Math.atan((plazaSeparation(line,u+.5)-plazaSeparation(line,u-.5))*p.k):0)
  const x=center.x+p.k*(other.u*center.dx-side*center.dz)-Math.cos(base)*across
  const z=center.z+p.k*(other.u*center.dz+side*center.dx)+Math.sin(base)*across
  const east=u>levels.at(-1)![0],west=u<levels[0][0]
  // Continue the scenic division beyond the final measured turnout.
  // The primary line takes its full elevation profile from the course.
  if(east||west){
    const end=east?levels.at(-1)!:levels[0]
    const to=line==='718'?east?966:-637:east?776:-610
    const target=line==='718'?east?24.4:12.8:east?17.6:1.1
    const slope=(t:number)=>mix(end[1],target,clamp((t-end[0])/(to-end[0]),0,1))
    return {x,y:slope(u),z,dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch:Math.atan((slope(u+.5)-slope(u-.5))*p.k)}
  }
  return {x,y:height(u),z,dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch}
}
export function plazaRunning(c:Course,d:number){
  const p=plazaSite(c)
  if(!p)return
  const u=(d-p.st.d)*p.k
  if(u>=p.start&&u<=p.end)return p
}
export function oppositeDivision(p:Plaza):Division{return p.line==='718'?'R09':'718'}

// The district renderer normally checks the player's line. Check the
// other viaduct too, in world space after the survey has been fitted to
// the local curve. Move only conflicting rectangular building proxies,
// by the smallest distance along their own facade normals.
export function plazaClearance(c:Course){
  const p=plazaSite(c)
  if(!p)return
  const line=oppositeDivision(p),steps:Frame[]=[]
  for(const upper of [false,true]){
    for(let u=line==='718'?-654:-561;u<=1090;u+=2){
      if(Math.abs(u)>p.st.half)steps.push(plazaRail(c,p,p.st.d+p.k*u,line,upper))
    }
  }
  const at=c.frame(p.st.d)
  return (x:number,z:number,w:number,l:number,yaw:number,top:number)=>{
    if((x-at.x)**2+(z-at.z)**2>(1150+w+l)**2)return
    const a=w*.5+3.25,b=l*.5+3.25
    const sn=Math.sin(yaw),cs=Math.cos(yaw)
    let left=0,right=0,front=0,back=0,hit=false
    for(const f of steps){
      const dx=f.x-x,dz=f.z-z
      if(Math.abs(dx)>a+b||Math.abs(dz)>a+b||top<f.y-1.3)continue
      const r=dx*cs-dz*sn,s=dz*cs+dx*sn
      if(Math.abs(r)<a&&Math.abs(s)<b)hit=true
      if(Math.abs(r)<a&&Math.abs(s)<b+14){
        front=Math.min(front,s-b);back=Math.max(back,s+b)
      }
      if(Math.abs(s)<b&&Math.abs(r)<a+14){
        left=Math.min(left,r-a);right=Math.max(right,r+a)
      }
    }
    if(!hit)return
    const r=right< -left?right:left,s=back< -front?back:front
    if(Math.min(Math.abs(r),Math.abs(s))>14)return null
    return Math.abs(r)<Math.abs(s)?{x:x+cs*r,z:z-sn*r}:{x:x+sn*s,z:z+cs*s}
  }
}
