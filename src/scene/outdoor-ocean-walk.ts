// Street stairs start one storey *below* the gallery. Keep their
// entrances separate from platform openings so neither the visual cut
// nor walking on the upper floors can see them as a platform staircase.
import type {Course,Platform} from '../course.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {section} from '../union.ts'
import {clamp} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {Lookout} from './nyc-lookouts.ts'
import {escalatorRate} from './union-gallery-layout.ts'
import type {concourse} from './outdoor-concourse.ts'
import {paving} from './curbs.ts'
import type {Axis} from './outdoor-frame.ts'
import {controlEntry} from './union-signs.ts'

export const drop=4.851,landing=1.19,curb=14.363,level=atlasGround('D41')+.179
export const entries=[
  {u:61.87,s:-1,lo:50.47,hi:73.27},
  {u:64.58,s:1,lo:53.1,hi:76.06},
  {u:-85.14,s:-1,lo:-93.29,hi:-76.99}
]
const pavingLimits:number[][]=[
  [45.733,81.252,-18.981,-11.984],
  [39.227,82.093,11.984,19.114],
  [32.297,39.227,13.164,19.114],
  [32.297,45.419,19.114,35.641],
  [-99.334,-70.845,-18.918,-11.984]
]
const flat=1.354
// D40 rail datum + 1.134 to platform, -8.021 to curb. ES346 links
// that curb to the unpaid landing with a recorded rise of 14 feet.
export const brightonDrop=4.8878,brightonLevel=atlasGround('D40')+.179,brightonLanding=1.319
export const brightonEntries=[
  {u:88.113,v:13.006,lo:78.46,hi:96.75},
  {u:88.853,v:-13.794,lo:78.48,hi:88.853},
  {u:-53.144,v:-14.315,lo:-62.72,hi:-42.41},
  {u:-54.492,v:11.731,lo:-65.45,hi:-43.58}
]
const brightonPads=[
  [75.241,112.716,-16.379,-11.984],[75.241,100.732,11.984,16.711],
  [-67.937,-39.103,-16.59,-11.984],[-69.53,-39.678,11.984,15.76]
]
const ocean={drop,level,landing,pads:pavingLimits,entries:entries.map(q=>({...q,v:q.s*curb}))}
const beach={drop:brightonDrop,level:brightonLevel,landing:brightonLanding,pads:brightonPads,entries:brightonEntries}
export const es346={foot:107.36,v:-13.389}
export const beltRun=(floor:number)=>(Math.ceil((floor-brightonDrop-brightonLevel)/.196)+6)*.35
type Model={origin:number;mid:number;north:number;floor:number;spec:typeof beach}
const models=new WeakMap<Batch,Model>()
export function streetFloors(b:Batch,site:ReturnType<typeof concourse>,north:number,floor:number){
  const spec=b.course.nearestScenery(site.origin).nyc?.id==='D40'?beach:ocean
  models.set(b,{mid:site.mid,origin:site.origin,north,floor,spec})
  // Continue the sidewalk at the landings instead of leaving the
  // stair toes below the edge of the adjacent street slabs.
  const {level}=spec
  for(const [start,end,left,right] of spec.pads){
    const {a,z,l,r}=site.rect(start,end,left,right)
    b.sweep(paving(b.kit),a,z,[[l,level-.33],[l,level],[r,level],[r,level-.33]],0xbcbdbc,1,1.95)
    for(const d of [a,z])b.box('cement',d,(l+r)/2,level-.167,r-l,.327,.029,0xb7b3ab)
  }
}

// The two stair inclines share the exact 1.354 m landing in streetStair.
// A side step may never admit a player through the handrail, including
// from the sidewalk right beside a stair.
export function beachWalk(b:Batch,d:number,x:number,height:number,forward:number,across:number,dt=0){
  const site=models.get(b)
  if(!site)return
  const {spec,mid,origin,north,floor}=site
  const {drop,level,landing,entries,pads}=spec,low=level-floor
  if(height> -drop+.00001)return
  let u=(d-origin)*north,v=(x-mid)*north
  const motor=spec===beach,head=es346.foot-beltRun(floor)
  const riding=motor&&u>head&&u<es346.foot&&Math.abs(v-es346.v)<.4
  const du=riding?Math.min(0,forward*north)-dt*escalatorRate:forward*north,dv=across*north
  const entry=entries.find(e=>Math.abs(v-e.v)<.806&&u>e.lo-.003&&u<e.hi+.003)
  const onTop=height>=-drop-.00001
  // galleryWalk is responsible for the entire level, including the
  // control lanes and the flat balconies up to the first riser.
  if(onTop&&!riding&&(!entry||Math.max(Math.abs(u-entry.u),Math.abs(u+du-entry.u))<.941))return
  const valid=(u:number,v:number)=>pads.some(([l,r,a,z])=>u>=l&&u<=r&&v>=a&&v<=z)||
    motor&&u> -69.51&&u< -39.771&&v>10.854&&v<12.516
  const n=Math.ceil(Math.hypot(du,dv)/.06)
  const step=(p:number,q:number)=>{
    if(motor&&p>=head&&p<es346.foot+.331&&Math.abs(q-es346.v)<1.449){
      // A flat return precedes and follows the moving steps. Entry
      // from the upper gallery is closed even when the belt is at rest.
      if(Math.abs(q-es346.v)>.361||u<head-.001||u<es346.foot&&p>u)return
      const t=clamp((es346.foot-p-1.05)/(es346.foot-head-2.1),0,1)
      height=low+(-drop-low)*t;u=p;v=q
      return
    }
    if(motor&&height>=-drop-.001&&u>=89.421&&u<es346.foot&&p<head&&Math.abs(q-es346.v)<.367){
      u=p;v=q;height=-drop;return
    }
    const e=entries.find(e=>Math.abs(q-e.v)<1.404&&p>e.lo-.283&&p<e.hi+.283)
    if(e){
      const outward=p>e.u?1:-1,foot=outward>0?e.hi:e.lo
      const along=Math.abs(p-e.u),end=Math.abs(foot-e.u),delta=Math.abs(q-e.v)
      if(along<=landing){
        if(height> -drop-.306&&delta<.789){u=p;v=q;height=-drop}
        return
      }
      if(delta>.709)return
      // A player on the pavement can enter only across a toe, and a
      // player in a lobby can enter only across a head.
      const was=(u-e.u)*outward
      if(height<low+.00001&&was<end-.0001||height> -drop-.00001&&was>landing+.001)return
      const run=(end-landing-flat)/2,t=along-landing
      const fraction=(clamp(t/run,0,1)+clamp((t-run-flat)/run,0,1))*.5
      height=-drop+(low+drop)*fraction
    }else{
      if(height>low+.00001||!valid(p,q))return
      height=low
    }
    u=p;v=q
  }
  for(let i=0;i<n;i++){
    if(du)step(u+du/n,v)
    if(dv)step(u,v+dv/n)
  }
  return {d:origin+north*u,x:mid+north*v,height}
}

export function beachLookouts(c:Course,st:Platform):Lookout[]{
  const {rails,decks,site}=section(st),mid=(rails[0]+rails.at(-1)!)/2,k=-c.dir
  const deck=decks.find(q=>!q.opposite)!,v=((deck.left+deck.right)/2-mid)*k
  const brighton=st.nyc?.id==='D40'
  const ground=(brighton?brightonLevel:level)-site.floor
  function shot(name:string,u:number,v:number,height:number,r:number,w:number,tilt:number,fov:number){
    const offset=k*u,x=mid+k*v
    const a=c.place(st.d+offset,x),z=c.place(st.d+k*r,mid+k*w)
    const bearing=(Math.atan2(z.x-a.x,a.z-z.z)*180/Math.PI+360)%360
    return {name,offset,x,height,bearing,tilt,fov}
  }
  if(brighton)return [
    shot('Brighton 7 Street',112.361,-13.384,ground,104.326,-13.385,6.33,56.791),
    shot('Brighton Beach waiting room',63.97,-5.151,-brightonDrop,76.44,-3.17,.148,51.4),
    shot('Brighton Beach platform',16.482,v*.97,0,11.374,v*.982,13.79,53)
  ]
  return [
    shot('Ocean Parkway viaduct',34.156,30.132,ground,18.118,12.157,10.22,48.96),
    shot('Brighton Beach Avenue',45.918,17.528,ground,54.175,14.293,8.53,46.72),
    shot('Ocean Parkway platform',58.722,v*.87,0,30.034,-v*.058,1.018,51.62)
  ]
}

// A signed lane with optical readers beside the physical gate bank.
// The walking bounds are narrower than the clear gap between pedestals.
export function readerLane({b,box,sign}:Axis,pass:number,routes:string,exit:string,entry=controlEntry(b,routes)){
  const ink=0x272f30
  for(const k of [-1,1]){
    const v=pass+k*.564
    box('steel',0,v,.522,.167,1.033,1.345,0xaca995)
    box('paint',0,v,1.108,.183,.176,1.414,ink)
    box('steel',.538,v,1.242,.157,.214,.273,0xa5a193)
    box('rubber',.673,v,1.265,.155,.234,.043,ink)
    box('strip',.697,v,1.236,.085,.092,.013,0x4bcdb1)
    box('strip',-.72,v,1.116,.099,.077,.023,0x71de9d)
  }
  box('column',0,pass,2.274,1.233,.185,.091,ink)
  sign(entry,.056,pass,2.274,1.214,.228,1)
  sign(exit,-.054,pass,2.274,1.214,.221,-1)
}
