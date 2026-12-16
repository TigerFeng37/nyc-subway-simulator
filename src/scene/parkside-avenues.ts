// Parkside, Ocean and Woodruff avenues cross the same stretch of tunnel.
// Keep the sidewalk opening aligned with the top of the one-way stair.
import {type Batch,random} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions,spans} from './outdoor-members.ts'
import {tree} from './streetscape.ts'
import {paving} from './curbs.ts'
import {parkedCar} from './parked-car.ts'
import {streetBlade} from './street-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {bridge,type Bridge} from './brighton-cut.ts'
import {top,pass,reach,foot,head,front} from './parkside-plan.ts'

const parkside:Bridge={d:-32.271,slope:.777,road:6.167,walk:3.187}
const woodruff:Bridge={d:-139.764,slope:.779,road:4.895,walk:3.884}
const curb=0xad9981,iron=0x3d423d,stone=0xb49e85
const road=6.437

function ocean(b:Batch){
  const lo=-159.316,hi=38.927
  const line=(d:number)=>-40.141-.309*d
  const gap=[[-149.717,-125.031],[-55.161,-37.413]]
  for(const [a,z] of [[lo,gap[0][0]],[gap[0][1],gap[1][0]],[gap[1][1],hi]]){
    b.sweep('bed',a,z,[[-road,-.097],[road,-.097]],0x464648,4.574,2,line)
    for(const k of directions){
      const x=k*road
      b.sweep('paint',a,z,[[k*.052,-.083],[k*.136,-.083]],0xe7a63c,1.882,3,line)
      b.sweep('cement',a,z,[[x,.009],[x,-.138]],curb,1.914,2,line)
      const paths=k<0&&a<head&&z>foot?[[a,head],[foot,z]]:[[a,z]]
      for(const [u,v] of paths)
        b.sweep(paving(b.kit),u,v,[[x,.013],[x+k*2.306,.013]],0xbeb6a3,1.936,3,line)
      if(paths.length===2)b.ribbon(paving(b.kit),0xbeb6a3,3,(t,j)=>{
        const d=head+(foot-head)*t,u=j?pass+reach:line(d)-road
        return [b.coord(d,u,.013),u/1.936,d/1.936]
      })
      for(let d=a+.779;d<z-1.44;d+=5.743){
        b.sweep('paint',d,d+2,[[k*3.437,-.077],[k*3.551,-.077]],0xcac7ae,1.424,1,line)
      }
    }
  }
  for(let i=0;i<6;i++){
    const d=-108.286+i*7.394
    const v=i%2?-1:1
    parkedCar(b,d,line(d)+v*(road-1.314),-.092,b.frame(d).yaw+.29+(v<0?0:Math.PI),
      [0x41627a,0x948475,0x343834,0x731d19,0xb6bbb4,0x4a5e49][i],i===1,.63,true)
  }
  for(const [d,x,text] of [[-120.661,-10.814,'Woodruff Av'],[-18.394,-20.457,'Parkside Av']] as const){
    b.pole('column',d,x,1.929,.058,3.947,iron)
    const yaw=b.frame(d).yaw
    streetBlade(b,d,x,3.427,yaw-.229,text)
    streetBlade(b,d,x,3.727,yaw+1.458,'Ocean Av')
    b.pole('cement',d,x,.179,.131,.358,curb)
  }
}

function landscaping(b:Batch){
  const rng=random(1918)
  for(const k of directions){
    for(let d=1.145;d<98.255;d+=7.541+rng()*4.171){
      const x=k*(14.696+rng()*3.624)
      const pt=b.coord(d,x,-.157)
      tree(b,pt.x,pt.y,pt.z,7.056+rng()*5.118,rng,'mid',k<0?8.524:6.121)
    }
  }
  const wire=exteriorSkin(b,'picket')
  for(const [d,x] of [[-16.647,-12.561],[-12.461,-18.623],[-9.103,14.845]]){
    b.box('cement',d,x,.127,1.337,.258,1.412,curb)
    b.box('bed',d,x,.265,1.169,.044,1.267,0x5d563d)
    b.box('column',d,x,.321,1.207,.082,1.334,iron)
    const pt=b.coord(d,x,.211)
    tree(b,pt.x,pt.y,pt.z,8.851,rng,'mid',6.881)
  }
  b.sweep(wire,13.241,86.157,[[-19.986,.08],[-19.986,1.917]],iron,2.115)
  for(let d=13.243;d<86.151;d+=3.116)b.pole('column',d,-19.986,.919,.055,1.989,iron)
}

export function parkStreets(state:Layout,b:Batch){
  const lo=-154.672,hi=front
  run(state,b,top,()=>{
    const holes=[box(top,head,foot,pass-reach,pass+reach)]
    spans(lo,hi,-15.71,15.71,holes,(a,z,l,r)=>{
      b.box('cement',(a+z)/2,(l+r)/2,-.228,r-l,.193,z-a,0x716754)
    })
    const key=paving(b.kit)
    const edge=(d:number)=>-40.141-.309*d
    // Paved fan between the doors and the diagonal kerb.
    b.ribbon(key,0xbcb09c,12,(t,j)=>{
      const x=-28.723+t*40.45
      const d=j?front+.016:parkside.d+parkside.slope*x+(parkside.road+parkside.walk)*Math.hypot(1,parkside.slope)
      return [b.coord(d,x,0),x/1.927,d/1.927]
    })
    for(const [a,z,l,r] of [[head-8.111,head,-18.717,-10.629],[head,foot,-18.717,pass-reach],
      [foot,foot+4.124,-18.717,-10.692]]){
      b.sweep(key,a,z,[[l,0],[r,0]],0xc6baa5,1.938)
    }
    for(const [d,x] of [[-16.647,-12.561],[-12.461,-18.623],[-9.103,14.845]]){
      state.blocks.push(box(top,d-.68,d+.68,x-.663,x+.663))
    }
    b.sweep('bed',-97.561,-57.748,[[8.331,-.063],[29.551,-.063]],0x8f866b,2.541,2.38,edge)
    ocean(b)
    landscaping(b)
    for(const k of directions){
      const l=k<0?-15.739:11.232,r=k<0?-11.229:15.761
      b.sweep('cement',front,13.197,[[l,0],[r,0]],stone,1.953)
    }
  })
  for(const q of [parkside,woodruff])bridge(state,b,q,'D27')
}
