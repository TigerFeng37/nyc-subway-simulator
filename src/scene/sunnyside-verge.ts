import yard from '../data/nyc-sunnyside.json' with {type:'json'}
import {random,tint,type Batch} from './geometry.ts'
import {tree} from './streetscape.ts'
import {level} from './sunnyside-ground.ts'
import type {YardLight} from './yard-light.ts'

// Narrow retaining walls with a planted lip soften the joint where the
// lower ballast plane meets the street-height terrain.
export function perimeter(b:Batch,light:YardLight){
  const rng=random(3557)
  for(let i=0;i<yard.edges.length-2;i++){
    const x=3830+20*Math.floor(i/2),z=(yard.edges[i]+yard.edges[i+2])/2
    const dz=yard.edges[i+2]-yard.edges[i],width=Math.hypot(20,dz)
    const yaw=Math.atan2(-dz,20),k=i%2?-1:1
    if(Math.abs(dz)>22)continue
    const wall=.93+Math.min(1.92,Math.abs(x-4730)*.006)
    b.block('cement',x,level(x)+.5*wall-.36,z,width+.21,wall+.86,.63,0xb5a998,yaw)
    b.block('column',x,level(x)+wall+.13,z,width+.22,.23,.83,0x807971,yaw)
    light.boxes.push([x,z,width,.83,yaw,wall])
    if(!b.kit.has('cityTree')||rng()>.76)continue
    for(let j=0;j<6;j++){
      const t=rng()-.5,px=x+t*20,pz=z+t*dz+k*(1.07+rng()*1.12)
      const h=1.9+rng()**2*4.84
      tree(b,px,level(px)-.37,pz,h,rng)
      light.boxes.push([px,pz,h*.42,h*.5,yaw,h*.73])
    }
  }
}

// These service strips stay within the wider gaps between fans. The two
// wheel paths are painted into the contact texture with the same alignment.
export function service(b:Batch,light:YardLight){
  const rng=random(5729)
  function lane(a:number,end:number,slope:number,offset:number){
    const yaw=.665-Math.atan(slope),co=Math.cos(yaw),si=Math.sin(yaw)
    const at=(u:number,lateral:number)=>{
      const v=u*slope+offset
      return {x:4623+.787*u+.617*v+si*lateral,z:-1313-.617*u+.787*v+co*lateral}
    }
    for(const v of [-.94,.94])light.trails.push([at(a,v),at(end,v)])
    for(let i=0,u=a+9;u<end-5;i++,u+=9+rng()*17){
      const sign=rng()>.49?1:-1,side=(i%3===0?4.38:3.19)*sign
      const {x,z}=at(u,side)
      const box=(mat:string,dx:number,y:number,dz:number,w:number,h:number,l:number,color:number)=>
        b.block(mat,x+co*dx+si*dz,level(x)+y,z-si*dx+co*dz,w,h,l,color,yaw)
      if(i%5===0){
        // Short-wheelbase maintenance van, with a roof beacon.
        box('base',0,.56,0,4.63,.41,1.87,0x282525)
        box('paint',-.05,1,0,4.62,.76,1.91,i%2?0xc5bca2:0xcf8c31)
        box('paint',.64,1.69,0,3.28,.74,1.93,0xd5d2c1)
        box('steel',-.59,1.66,0,1.04,.57,1.97,0x242b2f)
        box('steel',.05,2.1,0,.34,.2,.78,0xc46317)
        for(const k of [-1,1])box('rubber',1.49*k,.45,0,.74,.71,2.02,0x272726)
        light.boxes.push([x,z,4.66,1.93,yaw,2.09])
      }else if(i%3===0){
        box('cement',0,.19,0,3.28,.37,1.47,0xafa79b)
        for(let j=-1;j<=1;j++){
          box('column',j*.94,1.25,0,.91,1.89,.86,0x858686)
          box('column',j*.94,1.8,-.44*sign,.6,.32,.04,0x323639)
        }
        box('column',0,2.26,0,3.03,.14,1.16,0x474642)
        light.boxes.push([x,z,2.96,1.1,yaw,2.27])
      }else{
        const len=4+rng()*3.5
        for(let j=0;j<4;j++)box('column',0,.29+j*.206,0,len,.184,1.21,tint(0x713e22,.62+.72*rng()).getHex())
        light.boxes.push([x,z,len,1.21,yaw,1])
      }
    }
  }
  lane(-226,-53,.273,-18)
  lane(85,368,.403,-39)
  lane(76,363,-.09,-80)
}
