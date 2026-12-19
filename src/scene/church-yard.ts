// The upper four roads continue above the G relay. Each open well
// receives two leads, but only one road descends in each well.
import {mix} from '../lines.ts'
import {pointProgress,trackPitch} from '../nyc-crossovers.ts'
import {churchAt,churchLevel,churchMark,churchSouth,ditmasJoin,storageCross,storageEnd,
  storageSplit,yardCover,yardFork,yardToe,type Church} from '../nyc-church-yard.ts'
import {type Batch,HALF} from './geometry.ts'
import {slab} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {type Axis,darkRoad,yardWells} from './yard-well.ts'

type Draw=(x:Axis,power:number,diverging:boolean)=>void
type Row=(d:number)=>number[]
const sides=[-1,1]
const half=trackPitch/2
const lead=(row:Row,k:number):Axis=>d=>{
  const i=k>0?0:2
  return (row(d)[i]+row(d)[i+1])/2
}

export function churchFloor(b:Batch,a:number,z:number,row:Row,west:Axis,east:Axis,bed:number){
  const q=churchAt(b.course,(a+z)/2)
  if(!q)return
  const s=churchSouth(q,(a+z)/2)
  if(s<yardToe||s>=yardCover)return
  if(s<yardFork)slab(b,a,z,west,east,bed,'bed',0x474444,2.6)
  else yardWells(b,a,z,k=>lead(row,k),west,east,bed,d=>churchLevel(q,d),churchMark(q,yardCover))
  return true
}

function fork(b:Batch,a:number,z:number,q:Church,row:Row,draw:Draw){
  const p=churchMark(q,yardToe),r=churchMark(q,yardFork)
  const points={a:Math.min(p,r),z:Math.max(p,r)}
  for(const k of sides){
    const ramp=lead(row,k)
    for(const i of k>0?[0,1]:[2,3]){
      const stock=(d:number)=>row(d)[i],from=q.dir>0?stock:ramp,to=q.dir>0?ramp:stock
      const x=(d:number)=>mix(from(d),to(d),pointProgress(points,d))
      draw(x,0,true)
      turnoutGear(b,a,z,points.a,points.z,from,to,x,q.dir>0,q.dir<0,true,'service')
    }
  }
}

// Below the mouth the two leads open out into B5 / B7 / B8 / B6.
// Keep the covered storage roads inexpensive beyond the last sightline.
function storage(b:Batch,a:number,z:number,q:Church,row:Row,s:number){
  const center=(d:number)=>(row(d)[1]+row(d)[2])/2
  const lane=(v:number):Axis=>d=>center(d)+v*half
  const west=lane(-4),east=lane(4)
  slab(b,a,z,west,east,-.39,'bed',0x4a433e,2.68,2.5)
  slab(b,a,z,west,east,4.17,'liner',0x62594e,2.68,2.5)
  for(const x of [west,east])b.sweep('cement',a,z,[[0,-.39,.45],[0,2.14],[0,4.17,.43]],0x564e48,2.6,2.5,x)
  const end=churchMark(q,storageEnd)
  const last=Math.min(Math.abs(a-end),Math.abs(z-end))<.0001
  for(const k of sides){
    const outer=lane(k*3),inner=lane(k)
    darkRoad(b,a,z,outer)
    if(s>=storageSplit)darkRoad(b,a,z,inner)
    const link=s<storageSplit?{a:yardCover,z:storageSplit}:{a:storageSplit,z:storageCross}
    if(s<storageCross){
      const from=s<storageSplit?outer:lane(-k)
      darkRoad(b,a,z,d=>mix(from(d),inner(d),pointProgress(link,churchSouth(q,d))))
    }
    if(last)for(const x of [outer,inner]){
      b.box('column',end,x(end),1.89,trackPitch,4.56,.182,0x302f2a)
      b.box('paint',end-q.dir*.842,x(end),.61,2.127,.316,.223,0x955324)
      for(const j of sides)b.box('steel',end-q.dir*.782,x(end)+j*.75,.183,.213,1.026,.274,0x4f4b45)
      b.box('lamp',end-q.dir*.981,x(end),.676,.104,.101,.067,0xfb4927)
    }
  }
  for(let i=Math.ceil(a/15.24);i*15.24<z;i++){
    const d=i*15.24,k=i%2?1:-1,u=center(d)+k*(4*half-.109)
    b.box('lamp',d,u,2.446,.111,.152,.684,i%5?0xb9ccd2:0xffc580)
    b.face('reflection',d,u-k*.095,2.46,2.05,2.49,-k*HALF,0xdce2e6)
  }
}

function ditmas(b:Batch,a:number,z:number,q:Church,row:Row,draw:Draw){
  // B4 stays continuous. B3 approaches it from the west. Carry the
  // extra rail on its own tapered girder until the common ties begin.
  const through=(d:number)=>row(d)[1]
  const rail=(d:number)=>through(d)+q.dir*trackPitch*(1-pointProgress(ditmasJoin,churchSouth(q,d)))
  const lo=churchMark(q,ditmasJoin.a),hi=churchMark(q,ditmasJoin.z)
  draw(rail,0,true)
  turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),q.dir>0?rail:through,
    q.dir>0?through:rail,rail,q.dir<0,q.dir>0,true,'service')
  for(const k of sides){
    const u=k*.777
    b.sweep('column',a,z,[[u-.183,-.352],[u+.183,-.352],[u+.053,-.432],[u+.053,-1.019],
      [u+.146,-1.083],[u-.146,-1.083],[u-.053,-1.019],[u-.053,-.432]],0x384d47,1.172,2,rail)
  }
}

export function churchRails(b:Batch,a:number,z:number,q:Church,row:Row,draw:Draw){
  const s=churchSouth(q,(a+z)/2)
  if(s<yardToe)return
  if(s<yardFork)return fork(b,a,z,q,row,draw)
  if(s<storageEnd){
    b.grade(d=>churchLevel(q,d),()=>{
      if(s<yardCover)for(const k of sides)draw(lead(row,k),k,false)
      else storage(b,a,z,q,row,s)
    })
  }else if(q.end!==Infinity&&s>=ditmasJoin.a&&s<ditmasJoin.z)ditmas(b,a,z,q,row,draw)
}

export function churchPowerGap(q:Church,d:number,i:number){
  const s=churchSouth(q,d)
  return s>yardToe&&s<yardFork||i===1&&s>ditmasJoin.a&&s<ditmasJoin.z
}
