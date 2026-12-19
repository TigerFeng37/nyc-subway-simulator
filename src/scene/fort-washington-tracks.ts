// The two A roads stay underneath the C. The route helper interpolates
// the centres of the moving trains. Here we sweep each actual bore down
// its own centreline so the flyunder has no flat frogs or crossing ties.
import type {DrawRail} from './way.ts'
import type {Batch} from './geometry.ts'
import {trackOffsets} from '../union.ts'
import type {StationPoint} from '../nyc-station-points.ts'
import {washington,fortLevels,fortSections,overpass,southOf168} from '../nyc-fort-washington.ts'
import {stationPointDetail} from './nyc-points.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {interval} from './tunnels.ts'

type Shift=(d:number)=>number
function caseway(b:Batch,a:number,z:number,x:Shift,wide:boolean,side:number){
  const wall=tunnelFinish(b.kit,'wall'),r=wide?3.851:1.925
  const top=4.925
  const light=(d:number,_x:number,y:number)=>(.474+.384*Math.cos((d-1)*Math.PI/15)**6)*(.597+.403*Math.min(1,Math.max(y,0)))
  b.sweep(wall.key,a,z,[
    [-r,-.387],[-r,.153],[-r,top-.365],[-r+.306,top],[r-.306,top],[r,top-.365],[r,.153],[r,-.387]
  ],0xafaaa2,wall.tile,1.79,x,light)
  b.sweep('bed',a,z,[[-r,-.387],[r,-.387]],0x484443,2.381,1.79,x)
  const rim=r-.054
  for(const h of [.721,1.148,1.346,2.442]){
    const u=side*rim
    b.sweep('rubber',a,z,[[u,h-.022],[u-side*.074,h],[u-side*.074,h+.058],[u,h+.078]],0x292725,1.219,1.904,x)
  }
  interval(a,z,4.572,(d,i)=>{
    const center=x(d)
    b.box('column',d,center,top-.122,2*r,.249,.088,0x4c4036)
    b.box('column',d,center,top-.235,2*r,.056,.246,0x514139)
    for(const k of [-1,1])b.box('column',d,center+k*(r-.04),2.234,.087,4.998,.119,0x4a3d33)
    if(i%3)return
    const u=center-side*(r-.115)
    b.box('steel',d,u,2.811,.156,.243,.679,0x564d43)
    b.box('lamp',d,u+side*.082,2.79,.082,.134,.542,0xf3cb9d)
    b.face('reflection',d,u+side*.134,2.79,.953,.56,side*Math.PI/2,0xffe2bf)
  })
}

// The C camera's terminus is the station itself. Keep the centre
// tracks at berth height beyond it, with their second scissors above
// the falling A. The through A view uses the normal upper-branch box.
export function fortSection(b:Batch,a:number,z:number,points:StationPoint[],draw:DrawRail){
  const q=washington(b.course),mid=(a+z)/2
  if(!q||!fortLevels(q,southOf168(q,mid)))return false
  const rows=new Map<number,number[]>(),st=b.course.nearestScenery(mid)
  const positions=(d:number)=>{
    let xs=rows.get(d)
    if(!xs){
      xs=fortSections(q,d,trackOffsets(b.course,d,st,mid))
      rows.set(d,xs)
    }
    return xs
  }
  const exits=points.filter(p=>p.a<mid&&mid<p.z)
  for(let i=0;i<4;i++){
    const position=(d:number)=>positions(d)[i]
    const inner=i===1||i===2
    const paint=()=>{
      const side=i<2?1:-1
      if(q.local&&inner){
        if(i===1)caseway(b,a,z,d=>(positions(d)[1]+positions(d)[2])*.5,true,side)
      }else caseway(b,a,z,position,false,side)
      draw(position,exits.some(p=>p.i===i||p.j===i)?0:side,false,q.local&&inner?'service':'running')
    }
    if(q.local!==inner)b.grade(d=>overpass(q,d),paint)
    else paint()
  }
  for(const p of exits)stationPointDetail(b,a,z,p,positions,draw,true,q.local?'service':'running')
  return true
}
