// The uncompleted four-track extension east of Euclid is visible on
// both sides of the train. The two routes to Grant ascend between the
// original pairs. Their inner rails peel away from the old express roads.
import {pitkin,pitkinLevel} from '../nyc-pitkin.ts'
import type {Batch} from './geometry.ts'
import {slab,frameStyle,bent} from './nyc-cut-cover.ts'
import {stopBeam} from './nyc-junction.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Rows=(d:number)=>number[]
type Site={base:number;dir:number}

export function pitkinFork(b:Batch,q:Site,a:number,z:number,at:Rows,draw:(x:Axis)=>void){
  const k=q.dir,point=q.base+k*pitkin.points,heel=q.base+k*pitkin.heel
  if(((a+z)/2-heel)*k>0)return false
  for(const i of [2,3]){
    const sign=i===2?1:-1
    const main=(d:number)=>at(d)[i-sign]
    const route=(d:number)=>at(d)[i]
    const to=(d:number)=>main(d)-sign*3.86
    draw(route)
    if(k>0)turnoutGear(b,a,z,point,heel,main,to,route,true,false,false,'disused')
    else turnoutGear(b,a,z,heel,point,to,main,route,false,true,false,'disused')
    for(let d=Math.ceil(a/.625)*.625;d<z-.0001;d+=.625){
      const gap=Math.abs(route(d)-main(d))
      if(gap>.38)b.box('sleeper',d,route(d),-.247,2.67,.141,.219,0x6e5648)
    }
  }
  return true
}

export function pitkinPost(b:Batch,q:Site,tracks:number[],d:number,i:number,roof:number,bed:number){
  const h=pitkinLevel((d-q.base)*q.dir),style=frameStyle('A55')
  for(let j=1;j<tracks.length;j++){
    // No post in either diverging turnout. Lengthen the centre web
    // down to the old track level through the length of the trench.
    if(tracks[j-1]-tracks[j]<3.8||j!==3&&i%2)continue
    const x=(tracks[j-1]+tracks[j])/2,base=j===3?h:0
    b.grade(()=>base,()=>bent(b,d,i,x,j,roof-base,bed,style))
    if(j===3||i%12!==0||h>-.014)continue
    const s=j===1||j===4?1:-1
    const light=(i%24===0?0xffca8a:0xffe8bf)
    b.box('steel',d,x-s*.153,2.67,.139,.312,.691,0x574f42)
    b.box('lamp',d,x-s*.252,2.619,.087,.132,.546,light)
    b.face('reflection',d,x-s*.324,2.608,2.79,1.41,-s*Math.PI/2,light)
    if(h<-.68){
      b.box('column',d,x+s*.172,h+.917,.192,.294,.563,0x57453e)
      b.box('lamp',d,x+s*.292,h+.87,.086,.136,.472,0xffb457)
      b.face('reflection',d,x+s*.356,h+.868,3.08,1.85,s*Math.PI/2,0xffb457)
      b.face('reflection',d,x+s*1.93,h-.106,3.49,6.4,0,0xf49e4a,-Math.PI/2)
    }
  }
}

export function pitkinFloor(b:Batch,q:Site,a:number,z:number,at:Rows,
                            west:Axis,east:Axis,bed:number,roof:number){
  const k=q.dir
  if(((a+z)/2-q.base)*k<pitkin.heel)return false
  const end=q.base+k*pitkin.wall
  const h=(d:number)=>pitkinLevel((d-q.base)*k)
  b.grade(h,()=>slab(b,a,z,west,east,bed,'bed',0x413d38,2.6))
  for(const i of [1,4]){
    const center=(d:number)=>at(d)[i]
    slab(b,a,z,d=>center(d)-1.942,d=>center(d)+1.942,bed+.002,'bed',0x504842,2.6)
    for(const s of [-1,1]){
      const edge=(d:number)=>center(d)+s*1.93
      b.ribbon('cement',0x6b5e4b,Math.ceil((z-a)/1.41),(t,j)=>{
        const d=a+t*(z-a),y=j?.159:h(d)+bed-.048
        return [b.coord(d,edge(d),y),d/1.8,y/1.8]
      })
      b.sweep('column',a,z,[[-.094,-.405],[-.095,.211],[.095,.211],[.095,-.405]],0x665348,1.8,1.56,edge)
      b.grade(h,()=>{
        for(const y of [.514,.686])b.sweep('rubber',a,z,[[0,y],[s*.074,y+.062],[s*.15,y],[s*.074,y-.067],[0,y]],
          0x302820,1.2,1.5,d=>edge(d)+s*.03)
      })
    }
  }
  // Extend both outside walls to meet the lower slab. The last upper
  // span closes only the two outer bays. Nothing obstructs the A pair.
  for(const side of [-1,1]){
    const wall=side<0?west:east
    b.ribbon('liner',0x72654e,Math.ceil((z-a)/1.41),(t,j)=>{
      const d=a+t*(z-a),y=j?-.237:h(d)+bed-.068
      return [b.coord(d,wall(d)-side*.281,y),d/2.1,y/2.1]
    })
    b.grade(h,()=>{
      const x=(d:number)=>wall(d)-side*.54
      for(const y of [.68,.79,1.034])
        b.sweep('rubber',a,z,[[-.06,y],[0,y+.058],[.06,y],[0,y-.058],[-.06,y]],0x504537,1.1,1.4,x)
      for(let i=Math.ceil(a/3.048);i*3.048<z;i++){
        const d=i*3.048,v=x(d),lamp=(i%12===4?0xfdb556:0xffdfa1)
        b.box('column',d,v+side*.134,.64,.188,1.906,.123,0x594434)
        b.box('steel',d,v,.839,.222,.593,.068,0x74654c)
        if(i%6!==4||h(d)>-.51)continue
        b.box('steel',d,v,1.447,.206,.288,1.112,0x574f42)
        b.box('lamp',d,v-side*.145,1.398,.089,.161,.897,lamp)
        b.face('reflection',d,v-side*.19,1.395,3.11,2.03,-side*Math.PI/2,lamp)
        b.face('reflection',d,v-side*2.11,-.139,4.23,7.22,0,lamp,-Math.PI/2)
      }
    })
  }
  if(Math.min(Math.abs(a-end),Math.abs(z-end))>.001)return true
  const tracks=at(end),bottom=h(end)+bed
  for(const i of [0,2,3,5]){
    const x=tracks[i],top=i===0||i===5?roof+.133:bed
    const outer=i===0?1:i===5?-1:0
    b.box('cement',end,x+outer*.516,(top+bottom)*.5,outer?4.934:3.869,top-bottom+.01,.223,0x71695d)
    b.grade(h,()=>{
      stopBeam(b,end-k*3.4,-k,x)
      for(const s of [-1,1])b.box('column',end-k*.168,x+s*1.849,1.93,.159,4.648,.161,0x4e4136)
      for(const y of [.48,.74,3.548])b.box('rubber',end-k*.154,x,y,3.868,.066,.063,0x463a32)
      b.face('reflection',end-k*.211,x,2.176,2.89,2.26,k>0?0:Math.PI,0xf83a0b)
    })
  }
  return true
}
