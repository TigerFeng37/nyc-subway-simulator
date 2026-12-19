// A covered lead descends in each gap between local and express.
// The top slabs and handrails follow the through road, while the lower
// slabs follow the yard grade. Both profiles are relative to the player.
import {mix} from '../lines.ts'
import {type Batch,HALF} from './geometry.ts'
import {slab} from './nyc-cut-cover.ts'
import {weatheredRail} from './rail-oxide.ts'

export type Axis=(d:number)=>number
const steel=0x48504d,sides=[-1,1]

export function yardWells(b:Batch,a:number,z:number,lead:(k:number)=>Axis,
                          west:Axis,east:Axis,bed:number,level:Axis,portal:number,
                          upper:Axis=()=>0,curb=1.93){
  const depth=(d:number)=>level(d)-upper(d)
  b.grade(upper,()=>wells(b,a,z,lead,west,east,bed,level,portal,depth,curb))
  return true
}

function wells(b:Batch,a:number,z:number,lead:(k:number)=>Axis,west:Axis,east:Axis,
               bed:number,level:Axis,portal:number,depth:Axis,curb:number){
  let from=west
  for(const k of sides){
    const x=lead(k),lo=(d:number)=>x(d)-curb,hi=(d:number)=>x(d)+curb
    slab(b,a,z,from,lo,bed,'bed',0x474444,2.6)
    b.grade(level,()=>slab(b,a,z,lo,hi,bed,'bed',0x423e3c,2.6))
    from=hi
    for(const j of sides){
      const edge=j>0?hi:lo
      b.ribbon('cement',0x8a8273,Math.ceil((z-a)/1.52),(t,side)=>{
        const d=mix(a,z,t),h=bed+side*depth(d)
        return [b.coord(d,edge(d),h),d/2.44,h/2.44,side?.32:.86]
      })
      b.sweep('column',a,z,[[-.078,bed],[.078,bed],[.078,.104],[-.078,.104],[-.078,bed]],steel,1,1.4,edge)
      for(const h of [.43,.88])b.sweep('steel',a,z,[[-.023,h],[0,h+.04],[.023,h]],0x7e7261,1,1.4,edge)
      for(let i=Math.ceil(a/3.048);i*3.048<z;i++){
        const d=i*3.048,u=edge(d),h=bed+depth(d)
        b.box('column',d,u,h/2,.126,-h,.157,steel)
        b.box('steel',d,u,.46,.055,.91,.055,0x827961)
        if(i%4===0&&j===k){
          const color=i%12===0?0xe59d56:0xc6d6d7
          b.box('rubber',d,u-j*.055,h+1.54,.083,.194,.792,0x48453f)
          b.box('lamp',d,u-j*.106,h+1.54,.039,.115,.63,color)
          b.face('reflection',d,u-j*.159,h+1.54,2.83,2.28,-j*HALF,color)
          b.face('reflection',d,u-j*1.86,h+.06,3.41,5.87,0,color,-HALF)
        }
      }
    }
    if(Math.min(Math.abs(portal-a),Math.abs(portal-z))<.0001){
      const h=-depth(portal)-.792
      b.box('cement',portal,x(portal),-.762,2*curb+.36,.785,.49,0x6a665d)
      b.box('column',portal,x(portal),-1.139,2*curb+.216,.174,.782,steel)
      for(const j of sides)b.box('column',portal,x(portal)+j*(curb-.003),-1.129-h/2,.176,h,.548,steel)
    }
  }
  slab(b,a,z,from,east,bed,'bed',0x474444,2.6)
}

// In the enclosed lower tunnel only the first part can be seen from
// above. Keep complete track geometry, using continuous support strips
// and a two-face running head past the first sets of points.
export function darkRoad(b:Batch,a:number,z:number,x:Axis){
  const gauge=(b.course.line.train.gauge+.068)/2
  for(const k of sides){
    const u=k*gauge
    b.sweep('grime',a,z,[[u-.23,-.385],[u-.14,-.16],[u+.14,-.16],[u+.23,-.385]],0x68635e,2.1,2.5,x)
    b.sweep(weatheredRail(b.kit),a,z,[[u-.03,-.16],[u-.03,-.012],[u+.03,-.012],[u+.03,-.16]],0xc2a995,1,2.5,x)
    b.sweep(weatheredRail(b.kit),a,z,[[u-.034,-.016],[u-.031,0],[u+.031,0],[u+.034,-.016]],0xffffff,1,2.5,x)
  }
}
