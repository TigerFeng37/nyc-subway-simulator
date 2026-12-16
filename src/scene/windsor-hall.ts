// On both sides of Windsor Terrace the concourse bends with the
// platforms. Its d,x are northing and easting measured along that arc.
import {HALF,type Batch} from './geometry.ts'
import {local,position,type Axis,type Layout,type Line} from './hub-plan.ts'
import {crossAxis,curvedAvenue} from './hub-curve.ts'
import {at,skin,run,strip,blade} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {streetSteps} from './bergen-street.ts'
import {wayfinding} from './union-stairs.ts'

export const height=4.56,roof=2.724,pitch=4.572
export const floor=0xb7b3aa,tile=0xf7f4ed
export type Gap=[number,number]

export {crossAxis}
export const windsorAxis=(line:Line)=>curvedAvenue(line,height)

// Triangulate the continuous floor in world space. Only the doors are
// straight chords. No beam or long wall bridges across the island arc.
export function shell(state:Layout,b:Batch,axis:Axis,a:number,z:number,l:number,r:number,
                      ends:{south?:Gap;north?:Gap}={}){
  const n=Math.ceil((z-a)/3.048)
  const {holes}=cuts(state,axis.h,(line,{o})=>{
    const {d}=local(axis,position(line.axis,(o.a+o.z)/2,(o.l+o.r)/2))
    return d>a&&d<z
  })
  const edge=(x:number)=>Array.from({length:n+1},(_,i)=>at(axis,a+i*(z-a)/n,x))
  const shape=[...edge(l),...edge(r).reverse()]
  skin(state,b,shape,axis.h,holes)
  run(state,b,axis,()=>{
    b.sweep('base',a,z,[[r,roof],[l,roof]],0xe6e0d6,2.13)
    for(const d of [a,z]){
      const gap=d===a?ends.south:ends.north
      for(const [x,u] of gap?[[l,gap[0]],[gap[1],r]]:[[l,r]]){
        b.box('base',d,(x+u)/2,roof/2,u-x,roof,.089,0xece7dd)
        b.box('base',d,(x+u)/2,.113,u-x,.226,.121,0x54514d)
      }
    }
    for(let i=Math.ceil(a/pitch);i*pitch<z;i++){
      b.box('base',i*pitch,(l+r)/2,roof-.082,r-l,.164,.308,0xe0ddd5)
    }
  })
}

export function wall(b:Batch,a:number,z:number,x:number,s:number,gaps:Gap[]=[]){
  const face=porcelain(b)
  let lo=a
  for(const [hi,next] of [...gaps,[z,z]]){
    if(hi-lo>.02){
      b.sweep(face,lo,hi,[[x,0,.63],[x,1.36,1.12],[x,roof,.863]],tile,1.829)
      const u=x+s*.02
      b.sweep('cement',lo,hi,[[u,0],[u,.184]],0x625e58)
      b.sweep('base',lo,hi,[[u,roof-.196],[u,roof]],0xdad5c9)
    }
    lo=next
  }
}

export function lights(b:Batch,a:number,z:number,rows:number[]){
  for(let d=a;d<z;d+=pitch){
    const end=Math.min(z,d+pitch)
    for(const x of rows)strip(b,d+.053,end-.036,x,roof-.169)
  }
}

export function door(b:Batch,d:number,x:number,s:number){
  b.box('column',d,x,1.078,.111,2.156,1.219,0x434039)
  b.box('paint',d,x+s*.061,1.048,.052,2.096,1.127,0x737474)
  for(let i=0;i<7;i++)b.box('rubber',d,x+s*.091,.198+i*.058,.016,.027,.764,0x343637)
  b.box('steel',d+.439,x+s*.102,1.016,.069,.184,.101,0xd8d8d4)
  b.box('column',d,x+s*.093,1.644,.027,.169,.504,0x232629)
}

export function posters(b:Batch,x:number,s:number,centres:number[]){
  for(const [j,d] of centres.entries()){
    for(const k of [-1,1]){
      const v=d+k*.718
      b.box('column',v,x,1.365,.113,1.539,1.409,0x323538)
      b.box('steel',v,x+s*.059,1.379,.044,1.488,1.365,0x767b7a)
      b.face('ad'+(j*2+(k+1)/2)%4,v,x+s*.092,1.379,1.315,1.429,s*HALF)
    }
    b.box('lamp',d,x+s*.141,2.181,.193,.054,2.74,0xfff8e8)
  }
}

// Street stairs are visible beyond fare control. Each is drawn up to
// the first landing only. No public room extends past the turnstiles.
export function streetFlight(b:Batch,d:number,x:number,s:number,stone=false){
  for(const k of [-1,1]){
    b.box('base',d+s*2.34,x+k*1.115,2.586,.092,5.176,4.705,tile)
    if(stone)b.box('cement',d+s*3.58,x+k*1.009,1.144,.116,2.288,2.102,0x998c78)
  }
  b.box('cement',d+s*4.753,x,2.596,2.26,5.192,.075,0xcac6bb)
  b.rod('strip',b.coord(d,x,2.616),b.coord(d+s*4.688,x,5.054),.078,0xfffee8)
  streetSteps(b,d+s*4.689,x,s)
}

export function spur(state:Layout,b:Batch,axis:Axis,d:number,x:number,s:number,
                     length:number,name:string,stone=false){
  const branch=crossAxis(axis,d,x)
  run(state,b,branch,()=>{
    const a=s<0?-length:0,z=s<0?0:length
    b.sweep(ceramic(b,'granite'),a,z,[[-1.139,0],[1.139,0]],floor,1.829)
    b.sweep('cement',a,z,[[-1.139,roof],[1.139,roof]],tile,1.829)
    for(const k of [-1,1])wall(b,a,z,k*1.139,-k)
    lights(b,a,z,[0])
    const sign=wayfinding(b,'Exit '+name),back=wayfinding(b,'Trains','FG')
    blade(b,s*.971,0,roof-.131,2.131,s>0?sign:back,s>0?back:sign)
    streetFlight(b,s*length,0,s,stone)
  })
}
