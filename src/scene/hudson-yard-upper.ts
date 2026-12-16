import {ShapeUtils,Vector2} from 'three'
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,corners,run,skin,line,type XY} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {helpPoint} from './nyc-furniture.ts'
import {enamel} from './hudson-yard-finish.ts'
import {lantern,dome,domeLoop} from './hudson-yard-mosaics.ts'
import {center,column,machines,turnstiles} from './hudson-yard-fares.ts'
import {blade,destination} from './hudson-yard-signs.ts'
import {cap,entrances,entry,second,top,start,head,otherHead,upper,streetLift,streetDepth,streetHalf,
  south,north,ramp,branch,steel,light,dark} from './hudson-yard-plan.ts'

const mainOutline:XY[]=[[start,39.972],[start,67.517],[85.78,73.131],[95.941,73.131],
  [head,66.717],[head,42.036],[96.2,35.011],[84.343,35.011]]
const northOutline:XY[]=[[start,-49.388],[start,-39.972],[86.71,-37.376],
  [otherHead,-50.111],[otherHead,-64.154],[94.16,-64.931]]

function shell(state:Layout,b:Batch,outline:XY[],primary:boolean){
  const xs=outline.map(q=>q[1]),r=Math.max(...xs),l=Math.min(...xs)
  const z=primary?head:otherHead,x=primary?south:north,w=primary?ramp:branch
  const volume=box(upper,start-.247,z+.195,l,r)
  const shape=outline.map<XY>(([u,v])=>[u,-v])
  // Clip the walker's room to the same folded wall lines as the floor.
  // The west end has a short overlap with the two high escalator mouths.
  const boundary:[number,number,number][]=[]
  const liner=(a:XY,e:XY)=>line(state,b,a,e,upper.h,len=>{
    b.sweep(porcelain(b,true),0,len,[[0,.187,.83],[0,1.837,1.187],[0,cap,1.026]],0xfffdf7,5.48)
    b.box('base',len/2,0,.11,.112,.22,len,dark)
    for(const h of [1.399,2.947])b.box('steel',len/2,0,h,.068,.039,len,steel)
    b.box('lamp',len/2,0,cap-.103,.169,.054,len,light)
  })
  for(let i=0;i<shape.length;i++){
    const a=shape[i],e=shape[(i+1)%shape.length]
    if(a[0]===start&&e[0]===start){
      if(primary)liner([start,-49.388],[start,-58.101])
      continue
    }
    if(a[0]===z&&e[0]===z){
      liner(a,[z,-x-w]);liner([z,-x+w],e)
      state.blocks.push(box(upper,z-.098,z+.211,-a[1],x+w),box(upper,z-.098,z+.211,x-w,-e[1]))
      continue
    }
    const len=Math.hypot(e[0]-a[0],e[1]-a[1]),u=(a[1]-e[1])/len,v=(e[0]-a[0])/len
    boundary.push([u,v,u*a[0]+v*a[1]])
    liner(a,e)
  }
  state.rooms.push({...volume,boundary})
  // Keep the shared part of the west wall solid between its two portals.
  if(primary)state.blocks.push(box(upper,start-.074,start+.074,49.388,58.101))
  const holes=primary?[box(streetLift,0,streetDepth,-streetHalf,streetHalf)]:[]
  skin(state,b,shape,upper.h,[],false,1.306)
  run(state,b,upper,()=>{
    const inside=(d:number,x:number)=>boundary.every(([u,v,c])=>d*u-x*v>c+.246)
    const tray=enamel(b)
    // Continue the enamel right to the wall returns and the curved edge
    // of the dome. Rectangular trays alone leave a stepped ring of concrete.
    const loop=(q:XY[])=>q.map(([d,v])=>new Vector2(d,-v))
    const perimeter=loop(shape),cuts=holes.map(q=>loop(corners(q)))
    if(primary)cuts.push(loop(domeLoop()))
    const triangles=ShapeUtils.triangulateShape(perimeter,cuts)
    const points=[...perimeter,...cuts.flat()]
    for(const [i,j,k] of triangles)b.ribbon(tray,0xe4e4e4,1,(t,s)=>{
      const {x:d,y:x}=points[t?k:s?j:i]
      return [b.coord(d,x,cap),d/1.524,x/1.524]
    })
    const within=(d:number,x:number)=>!primary||
      ((d-dome.d)/dome.a)**2+((x-dome.x)/dome.r)**2>1.009&&
      (Math.abs(d-streetLift.u)>streetHalf+.05||x<-streetLift.v-.05||x>-streetLift.v+streetDepth+.05)
    const m=Math.ceil((r-l)/1.524),n=Math.ceil((z-start)/1.524)
    const len=(z-start)/n,wid=(r-l)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const d=start+(i+.5)*len,x=l+(j+.5)*wid
      const points=[-1,1].flatMap(k=>[-1,1].map(s=>[d+k*len/2,x+s*wid/2]))
      if(points.every(([u,v])=>inside(u,v)&&within(u,v)))
        b.box(tray,d,x,cap-.011,wid-.015,.021,len-.015,0xe4e4e4)
      if(!(i%2||j%2)&&inside(d,x)&&within(d,x)){
        b.pole('steel',d,x,cap-.053,.145,.084,steel)
        b.pole('lamp',d,x,cap-.098,.101,.016,light)
      }
    }
    if(primary)lantern(b)
  })
}

export function upperHalls(state:Layout,b:Batch){
  for(const {x,r} of entrances){
    const q=box(upper,top,start,x-r,x+r)
    skin(state,b,corners(q),upper.h,[],false,1.26)
    run(state,b,upper,()=>{
      for(const k of [-1,1]){
        b.box('steel',(start+top)/2,x+k*r,cap/2,.128,cap,start-top,steel)
        helpPoint(b,start+.907,x+k*(r-.195),0,-k)
      }
    })
  }
  shell(state,b,mainOutline,true)
  shell(state,b,northOutline,false)
  run(state,b,upper,()=>{
    // Keep the broad passage on the line of EL603 and use the extra
    // width at the 34 St end for four more standard turnstiles.
    turnstiles(state,b,88.752,south-1.894,15,entry,35.011,59.838)
    center(state,b,88.752,61.882)
    state.blocks.push(box(upper,88.676,88.833,63.916,73.131))
    b.box('glass',88.752,68.529,1.259,9.205,2.518,.069,0xa9cdd5)
    for(const h of [.131,1.103,2.47])b.box('steel',88.752,68.529,h,9.205,.097,.113,steel)
    for(let i=0;i<=7;i++)b.pole('steel',88.752,63.926+i*1.312,1.249,.042,2.497,steel)
    for(const [d,x] of [[84.231,40.215],[84.231,53.395],[84.231,66.575],
      [94.416,40.215],[94.416,65.432],[99.753,43.34],[99.753,58.544]])
      column(state,b,d,x)
    machines(state,b,head-.682,62.313,2)
    blade(b,head-1.083,south,2.708,cap,4.149,1,destination(b,entry,true),destination(b,'',true))

    turnstiles(state,b,93.304,-54.83,11,second,-64.016,-42.661)
    center(state,b,93.304,-45.641)
    machines(state,b,otherHead-.87,-51.317,2)
    blade(b,otherHead-1.438,north,2.71,cap,3.935,1,destination(b,second,true),destination(b,'',true))
  })
  return [{axis:upper,a:start+.29,z:head-1,lanes:[45.801,south,53.819],spacing:8.319}]
}
