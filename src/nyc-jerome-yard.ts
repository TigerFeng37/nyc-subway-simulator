// Northing from Bedford Park Boulevard is positive toward Mosholu.
// Dimensions for the elevated switches follow IRT-J, projected on JM
// (the center track) in the MTA DOS track survey.
import type {Course,Platform} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import type {Branch} from './nyc-junctions.ts'
import {mix,smoothstep} from './lines.ts'

const kingsEnd=80.615
// S391 south of 138 St. The JM fork projects to 72.89 m, inside
// the modeled 79.5 m platforms. Move the nose past the platform end
// and keep the two distinct tie points on J1 (251) and J4 (255).
const fork=81.5,west=116.07,east=135.06
export const jeromePoints:PointPlan[]=[
  {id:'416',end:-1,pair:0,midpoint:true,near:fork,far:west,single:'west'},
  {id:'406',end:1,pair:1,near:177.7-kingsEnd,far:200.35-kingsEnd,single:'west'},
  {id:'406',end:1,pair:0,near:223.43-kingsEnd,far:246.12-kingsEnd},
  {id:'405',end:1,pair:1,midpoint:true,near:227.4,far:249.94,single:'west'},
  {id:'405',end:1,pair:0,midpoint:true,near:276.32,far:299.45,single:'west'},
  {id:'405',end:1,pair:0,midpoint:true,near:349.9,far:372.67,single:'east'},
  {id:'402',end:-1,pair:1,midpoint:true,near:251.48,far:274.12,single:'west'},
  {id:'401',end:-1,pair:1,midpoint:true,roads:3,near:274.83,far:309.74,single:'east'},
  {id:'401',end:-1,pair:0,midpoint:true,roads:3,near:233.77,far:270.47,single:'west'},
  {id:'401',end:-1,pair:0,midpoint:true,roads:3,near:161.23,far:190.77,single:'east'}
]

const toe=130.05,heel=160.3,pitch=3.86
// J1 continues straight while J4 moves in toward the river. Leave
// room for the center road through the fork before reaching tube pitch.
export function grandGap(s:number){
  return mix(2*pitch,5.19,smoothstep(100,168,s))
}
export function grandTracks(c:Course,st:Platform,d:number,branch:number){
  const gap=grandGap((d-st.d)*c.dir)
  return (branch-st.d)*c.dir>east?[0,-gap]:[0,-gap/2,-gap]
}
export function grandMerge(c:Course):Branch|undefined{
  if(c.line.code!=='NYC4'&&c.line.code!=='NYC5')return
  const stop=c.scenery.find(st=>st.nyc?.id==='416')
  if(!stop)return
  const cut=stop.d+c.dir*east,heel=stop.d+c.dir*fork
  return {key:'416/621',kind:'merge',stop,cut,limit:cut,index:1,target:1+c.dir,into:-c.dir,
    gap:-c.dir*grandGap(east)/2,a:Math.min(cut,heel),z:Math.max(cut,heel),run:east-fork}
}

// JM folds into J4 beside the cemetery. The middle road reaches this
// throat, rather than ending halfway between Mosholu and Woodlawn.
export function woodlawnTracks(c:Course,st:Platform,d:number,branch:number,pair:number[]){
  if((branch-st.d)*c.dir>toe)return [0,-pitch,-2*pitch]
  return [0,mix(pair[1],-2*pitch,smoothstep(st.half+4,toe,(d-st.d)*c.dir))]
}
export function woodlawnMerge(c:Course):Branch|undefined{
  if(c.line.code!=='NYC4')return
  const stop=c.scenery.find(s=>s.nyc?.id==='401')
  if(!stop)return
  const cut=stop.d+c.dir*toe,end=stop.d+c.dir*heel
  return {key:'401/402',kind:'merge',stop,cut,limit:cut,index:1,target:c.dir>0?2:0,into:c.dir,
    gap:-c.dir*pitch,a:Math.min(cut,end),z:Math.max(cut,end),run:heel-toe}
}

// Westing is measured from JM. Hermite tangents follow the approach
// and the departure of each curve, in metres west per metre north.
type Control=[north:number,west:number,slope:number]
const ramp:Control[]=[
  [-467.11,pitch,0],[-444.78,6.47,.176],[-422.73,10.94,.24],[-402.06,16.83,.32],
  [-371.32,28.22,.422],[-350.81,37.59,.472],[-231.8,89.11,.29],[-147.17,108.99,.18],
  [-110,115.27,.137],[-55.27,121.28,.09]
]
// The south end of the storage road and switch 341 move together
// by 4 m to clear the square north end of the platform.
const outer:Control[]=[
  [82.1,8.05,0],[111.32,8.88,0],[169.75,8.37,0],[255.07,9.36,0],
  [277.54,9.31,-.012],[305.94,7.9,0],[320.7,8.23,.062],
  [338.57,10.59,.19],[365.21,16,.177],[393.25,20.31,.157],
  [423.4,27.2,.34],[435.49,32.45,.529],[448.47,41.88,.895],[461.42,54.61,1.24]
]
const inner:Control[]=[
  [324.61,pitch,0],[366.56,11.77,.19],[394.19,16.69,.159],[424.85,23.15,.314],
  [438.38,28.84,.536],[456.74,42.92,.984],[461.42,48.71,1.29]
]
export const jeromeRoads={Y5:ramp,JM13:outer,JM12:inner}
export type Lead=keyof typeof jeromeRoads
type Connection=[from:number,to:number,first:'J1'|Lead,last:Lead,scissors:boolean]
export const jeromeConnections:Connection[]=[
  [83.81,111.32,'J1','JM13',false],
  [254.65,277.54,'J1','JM13',true],
  [366.56,393.25,'JM12','JM13',true]
]
export function westing(name:'J1'|Lead,u:number){
  if(name==='J1')return pitch
  const plan=jeromeRoads[name]
  if(u<=plan[0][0])return plan[0][1]
  for(let i=1;i<plan.length;i++){
    const [z,vz,sz]=plan[i]
    if(u>z)continue
    const [a,va,sa]=plan[i-1],length=z-a,t=(u-a)/length
    return mix(va,vz,t*t*(3-2*t))+t*(1-t)*length*((1-t)*sa-t*sz)
  }
  return plan.at(-1)![1]
}
export function jeromeLevel(name:Lead,u:number){
  return name==='Y5'&&u> -403?-7.64*smoothstep(-403,-105,u):0
}
export type JeromeJunction={mark:number;dir:number;cuts:number[]}
const cache=new WeakMap<Course,JeromeJunction>()
export function jeromeJunction(c:Course){
  if(c.line.code!=='NYC4')return
  const known=cache.get(c)
  if(known)return known
  const stop=c.scenery.find(s=>s.nyc?.id==='405')
  if(!stop)return
  const mark=stop.d,dir=c.dir
  const cuts=[...Object.values(jeromeRoads).flatMap(nodes=>nodes.map(n=>n[0])),
    ...jeromeConnections.flatMap(([a,z])=>[a,z]),-438.6,-427,-142,374,412,441].map(u=>mark-u*dir)
  const plan={mark,dir,cuts}
  cache.set(c,plan)
  return plan
}
export function jeromeGap(p:JeromeJunction,d:number,walk=false){
  const u=(p.mark-d)*p.dir
  return walk?u> -467.11&&u< -427||u>82.1&&u<374:
    u> -467.11&&u< -438.6||u>83.81&&u<111.32||u>254.65&&u<277.54||u>324.61&&u<366.56
}
