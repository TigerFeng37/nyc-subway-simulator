// Stabling fan northeast of East 180 Street. Surveyed switch knots
// (metres along and right of the station) are shared at each merge.
// The running lines themselves remain under the course renderer.
import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {estate} from './bronx-180-plan.ts'
import {active,rail,road,switchRoute,through,yardHeight,type Curve,type Knot} from './bronx-180-tracks.ts'

// 19 storage roads from west to east. The two longer tails have a
// different end point from the short berths between them.
export const storage:Knot[][]=[
  [[291.64,10.55],[315.24,18.28],[327.48,21.51],[335.93,22.74],[348.89,21.79],[357.61,19.52],
    [378.57,11.7],[387.16,5.54],[400.94,-7.87],[411.64,-19.14],[418.14,-24.28],[424.42,-28.22],[561.6,-93.45]],
  [[407.86,-10.67],[424.4,-21.7],[431.4,-27.2],[585.1,-100.52]],
  [[387.16,5.54],[395.32,-.67],[407.86,-10.67],[419.71,-17.6],[588.83,-98.06]],
  [[415.77,-5.6],[433.24,-17.8],[439.4,-22.01],[597.17,-97.13],[663.31,-128.58]],
  [[398.38,5.71],[409,-.41],[415.77,-5.6],[426.91,-12.13],[603.13,-95.95]],
  [[375.57,15.51],[388.45,10.34],[398.38,5.71],[431.92,-10.01],[579.93,-80.48]],
  [[395.22,10.47],[433.81,-6.62],[581.44,-76.71]],
  [[357.61,19.52],[375.57,15.51],[395.22,10.47],[419.63,4.15],[425.31,1.97],[583.54,-73.36]],
  [[401.38,22.07],[415.91,13.13],[423.54,7.24],[427.02,5.53],[645.09,-98.47]],
  [[378.62,32],[401.38,22.07],[439.13,4.29],[586.93,-66.02]],
  [[398.28,25.98],[418.27,18.22],[440.67,7.82],[589.51,-62.8]],
  [[330.67,29.55],[353.77,34.25],[367.14,34.02],[378.62,32],[398.28,25.98],[419.51,20.98],
    [427.46,18.57],[442.54,11.26],[590.97,-59.1]],
  [[395.68,36],[423.42,24.8],[444.21,14.77],[592.39,-55.64]],
  [[378.49,39.26],[392.01,37.37],[395.68,36],[421.81,29.48],[427.18,27.49],[445.94,18.29],[593.29,-51.28]],
  [[415.85,35.44],[447.65,21.75],[600.94,-50.66]],
  [[449.59,25.4],[600.76,-46.49]],
  [[385.68,44.88],[413.45,43.9],[424.05,41.16],[431.19,38.43],[450.99,28.97],[601.48,-42.34]],
  [[424.19,44.97],[440.27,38.74],[452.96,32.58],[605.17,-39.68]],
  [[258.68,24.53],[273.94,20.65],[280.15,20.48],[286.1,20.72],[294.66,22.44],[313.07,28.02],
    [337.58,36.56],[347.41,39.77],[378.68,44],[385.68,44.88],[405.59,47.41],[416.44,46.92],
    [424.19,44.97],[438.89,41.14],[449.39,38.25],[494.55,16.84],[607.56,-36.8]]
]
const throat:Knot[][]=[
  [[146.12,47.1],[198.9,35.06],[233.88,25.68],[241.47,23.76],[261.89,19.02],[277.67,16.24],[288.05,15.88]],
  [[288.05,15.88],[306.9,18.69],[327.48,21.51]],
  [[291.64,10.55],[306.9,18.69],[324.65,27.57]],
  [[288.05,15.88],[300.17,18.94],[324.65,27.57],[330.67,29.55],[347.25,34.68],[364.42,40.03],[378.68,44]],
  [[347.25,34.68],[371,38.67],[378.49,39.26],[389.04,39.12],[404,37.59],[415.85,35.44],
    [428.5,32.24],[440.84,29.44],[449.59,25.4]]
]

export function fanFit(up:Curve){
  // Course splines at the approach bend can differ by several metres
  // between the 2 and 5. Shift the entire fan together to keep the track
  // centres and every turnout intact, even near the far buffers.
  const fit:Knot[]=[]
  const approach=yardHeight(up,rail)
  for(let d=102;d<=672;d+=6){
    const [x,h]=up(d)
    const envelope=-28.22-(d-424.42)*.476
    fit.push([d,Math.max(0,x+4.376-envelope),d<258?approach(d):h-.174*smoothstep(342,461,d)*(h-rail)])
  }
  const shift=through(fit)
  return (points:Knot[]):Curve=>{
    const path=through(points)
    return d=>{
      const [x,h]=shift(d)
      return [path(d)[0]+x,h]
    }
  }
}

function base(b:Batch,fit:ReturnType<typeof fanFit>){
  const west=fit([[237,25],[262,17],[291.64,10.55],...storage[0].slice(1),[610,-116.45],[664,-131]])
  const east=fit([[237,30],[258.68,24.53],...storage.at(-1)!.slice(1),[616,-58],[629,-84],[664,-112]])
  const edge=(d:number,k:number)=>{
    const [x,h]=(k?east:west)(d)
    return {x:x+(k?2.71:-2.71),h:h-.347}
  }
  b.ribbon('stone',0x887e6e,138,(t,k)=>{
    const d=237+t*427,{x,h}=edge(d,k)
    return [b.coord(d,x,h),x/2.14,d/2.14]
  })
  const l=edge(664,0),r=edge(664,1)
  b.box('cement',664,(l.x+r.x)/2,l.h-4.766,r.x-l.x,9.532,.32,0x887d6e)
  b.box('cement',664,(l.x+r.x)/2,l.h+.045,r.x-l.x+.4,.201,.674,0x9f978c)
  for(const k of [0,1]){
    b.ribbon('cement',0x8c8274,138,(t,j)=>{
      const d=237+t*427,{x,h}=edge(d,k)
      return [b.coord(d,x,h-9.53*j),d/2.76,3*j]
    })
    for(let d=264;d<660;d+=8.626){
      const a=edge(d,k),z=edge(d+8.626,k)
      b.box('column',d,a.x,a.h+.563,.081,1.209,.097,0x3e514b)
      b.rod('column',b.coord(d,a.x,a.h+1.109),b.coord(d+8.626,z.x,z.h+1.109),.041,0x42524a,.084)
      b.box('cement',d,a.x,a.h-3.499,.596,7.09,.681,0x938578)
    }
  }
}

export function unionport(state:Layout,b:Batch){
  run(state,b,estate,()=>{
    const up=active(state,b,2),fit=fanFit(up)
    base(b,fit)
    for(const points of [...throat,...storage]){
      const curve=fit(points),a=points[0][0],end=points.at(-1)![0]
      road(b,a,end,curve,'far')
      if(end<540)continue
      const [x,h]=curve(end)
      b.box('column',end,x,h+.387,2.18,.244,.511,0xae5036,.445)
    }
    const entry=fit([[261.74,4.27],[275.79,6.14],[291.64,10.55]])
    switchRoute(b,261.74,291.64,up,entry)
  })
}
