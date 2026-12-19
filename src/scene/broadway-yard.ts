import type {Batch} from './geometry.ts'
import {bent,frameStyle} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {plate} from './union-signs.ts'
import {parkedIRT} from './broadway-yard-stock.ts'
import {collegeCenter,collegeMerge,collegeYard,divergingRoad,outsideRoad,yardOffset,
  type UpperWest} from '../nyc-broadway-yard.ts'

type Axis=(d:number)=>number
export function collegePowerGap(p:UpperWest,d:number,i:number){
  if(collegeMerge(p,d))return i===(p.dir>0?1:0)
  if(i===1||!collegeYard(p,d))return false
  return divergingRoad(p,d,i===0?1:-1)?.number===1
}

export function collegeTracks(b:Batch,a:number,z:number,p:UpperWest,positions:(d:number)=>number[],
                              draw:(x:Axis,feed:number,diverging:boolean)=>void){
  const mid=(a+z)*.5,n=(p.mark-mid)*p.dir
  if(collegeMerge(p,mid)){
    // A switch blade is part of the turnout mesh, separate from the two
    // live centerlines used to drive the southbound and northbound trains.
    const center=(d:number)=>collegeCenter(p,d)
    const east=(d:number)=>positions(d)[p.dir>0?1:0]
    const west=(d:number)=>east(d)+p.dir*3.86
    draw(center,0,true)
    turnoutGear(b,a,z,p.shift[0],p.shift[1],p.dir>0?east:west,p.dir>0?west:east,center,p.dir>0,p.dir<0,true,'service')
    return
  }
  if(!collegeYard(p,mid))return
  for(const q of p.yard){
    if(n<=q.from||n>=q.to)continue
    const {sign,from,to,run,number}=q
    const axis=(d:number)=>yardOffset(p,q,d)
    const near=n<from+run,far=n>to-run
    if(near||far){
      const lo=p.mark-p.dir*(near?from:to),hi=lo-p.dir*(near?run:-run)
      const base=()=>outsideRoad(sign)+sign*3.86*(number-1)
      const road=()=>base()+sign*3.86
      draw(axis,0,true)
      turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),lo<hi?base:road,lo<hi?road:base,axis,lo<hi,lo>hi,true,'service')
    }else{
      const throat=!q.last&&(n<from+run*2||n>to-run*2)
      draw(axis,throat?0:sign,false)
      parkedIRT(b,a,z,p,q)
    }
  }
}

const irt=frameStyle('115')
export function collegeSupports(b:Batch,p:UpperWest,d:number,i:number,roof:number,bed:number){
  const n=(p.mark-d)*p.dir
  for(const q of p.yard){
    if(n<q.from+q.run+1.5||n>q.to-q.run-1.5)continue
    const x=yardOffset(p,q,d)-q.sign*1.93
    bent(b,d,i,x,4+q.number,roof,bed,irt)
    const letter=i%18===0
    if(letter){
      const key=plate(b,'137-layup-'+q.name,104,132,(c,w,h)=>{
        c.fillStyle='#2d2c29';c.fillRect(0,0,w,h)
        c.strokeStyle='#eeeace';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10)
        c.fillStyle='#faf6dc';c.font='bold 93px sans-serif';c.textAlign='center';c.fillText(q.name,52,98)
      })
      b.box('column',d,x,2.32,.309,.393,.327,0x292926)
      for(const s of [-1,1])b.face(key,d+s*.168,x,2.32,.305,.388,s<0?0:Math.PI)
    }
    if(i%8===0){
      const y=roof-.727
      b.box('steel',d,x,y,.18,.125,1.33,0x766c5b)
      b.box('lamp',d,x,y-.078,.119,.066,1.254,i%16?0xffdca5:0xd8edff)
    }
  }
}
