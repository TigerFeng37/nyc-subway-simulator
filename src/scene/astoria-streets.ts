import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random} from './geometry.ts'
import {tree} from './streetscape.ts'
import {type Parkway,roadEnd} from './astoria-alignment.ts'

const steel=0x868988,rail=0xa8a8a1,post=0x596269,concrete=0xccc7b9
const sides=[-1,1]

function regulatorySigns(b:Parkway){
  const paint=(key:string,background:string,ink:string,lines:string[])=>{
    if(!b.kit.has(key)){
      const map=canvasMap(180,240,(p,w,h)=>{
        p.fillStyle=background
        p.fillRect(0,0,w,h)
        p.strokeStyle=ink
        p.lineWidth=4
        p.strokeRect(6,6,w-12,h-12)
        p.fillStyle=ink
        p.textAlign='center'
        for(const [i,line] of lines.entries()){
          p.font='bold '+(i===2?98:39)+'px Arial'
          p.fillText(line,w*.5,i===2?209:57+i*45,w-32)
        }
      })
      b.kit.keep(map)
      b.kit.set(key,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x43403b,roughness:.63}))
    }
    return key
  }
  const limit=paint('astoriaLimit','#f5f3eb','#1c2225',['SPEED','LIMIT','40'])
  const guide=paint('astoriaGuide','#12634f','#edf3e9',['RFK','BRIDGE','↑'])
  for(const [d,x,h,face] of [[76,0,3.8,limit],[66,16.31,3.16,guide],[-131,-15.83,3.12,limit]] as const){
    const sign=()=>{
      b.box('base',d,x,h*.5,.094,h,.13,post)
      b.box('base',d,x,h,1.05,1.4,.092,steel)
      b.face(face,d-.054,x,h,1.046,1.397,0)
    }
    if(x)b.onHoyt(sign)
    else sign()
  }
}

// The first pale tubular portal is a conspicuous horizontal line from
// the Astoria platform. The lattice gantries stand further up the ramp.
function portals(b:Parkway){
  b.onHoyt(()=>{
    const d=113
    for(const s of sides){
      const x=s*17.96
      b.box('cement',d,x,.405,1.03,.787,1.23,concrete)
      for(const v of [-.37,.37]){
        b.pole('base',d+v,x,3.49,.182,5.9,rail)
        b.box('base',d+v,x,.86,.58,.072,.61,steel)
        b.rod('base',b.coord(d+v,x,5.57),b.coord(d+v,x-s*1.61,6.03),.096,steel)
      }
      b.box('base',d,x,3.27,.36,.26,1.14,steel)
      b.box('base',d,x,6.13,.46,.95,1.19,post)
    }
    for(const y of [5.95,6.43]){
      b.rod('base',b.coord(d-.37,-18.04,y),b.coord(d-.37,18.04,y),.225,0xd4d4cd)
      b.rod('base',b.coord(d+.37,-18.04,y),b.coord(d+.37,18.04,y),.225,rail)
    }
    for(let x=-17.8;x<18;x+=2.16){
      b.box('base',d,x,6.19,.062,.72,1.2,steel)
      b.box('base',d+.66,x,5.74,.32,.18,.4,post)
    }
  })
  for(const d of [-158,171,312,457]){
    const half=d<0?14.3:15.18
    for(const s of sides){
      b.box('base',d,half*s,3.91,.31,7.7,.46,post)
      b.box('base',d,half*s,.49,.79,.98,.84,concrete)
    }
    for(const y of [6.16,7.48])b.box('base',d,0,y,half*2+.53,.17,.34,rail)
    for(let i=0;i<14;i++){
      const a=(i/7-1)*half,z=((i+1)/7-1)*half
      for(const s of sides)
        b.rod('base',b.coord(d,a,6.82+s*.66),b.coord(d,z,6.82-s*.66),.062,rail,.136)
    }
    // Unpainted backs of the signs for the eastbound lanes.
    for(const x of [-10.74,-4.24]){
      b.box('base',d,x,6.88,5.69,2.02,.16,0x777d7a)
      for(const y of [6.23,6.88,7.53])b.box('base',d-.121,x,y,5.65,.087,.11,0xabb1af)
    }
  }
}

function lightPoles(b:Parkway){
  const lamp=b.kit.has('cityLamp')?'cityLamp':'light'
  const glint=0xffdfae
  const arm=(d:number,x:number,y:number,diff:number)=>{
    const a=b.coord(d,x,y),end=b.coord(d,x+diff,y+1.02)
    b.rod('base',a,end,.046,rail,.112)
    b.rod('base',b.coord(d,x,y+.93),end,.044,post,.094)
    b.box('base',d,x+diff,y+1.04,.91,.13,.36,steel)
    b.box(lamp,d,x+diff,y+.94,.77,.1,.31,glint)
  }
  for(let d=41;d<840;d+=42){
    b.box('base',d,0,4.61,.152,8.22,.167,post)
    b.box('base',d,0,1.27,.3,.61,.328,rail)
    for(const s of sides)arm(d,0,7.62,s*2.39)
  }
  for(let d=847;d<roadEnd;d+=38){
    for(const s of sides){
      b.box('base',d,s*15.61,4.21,.154,8.42,.16,post)
      b.box('base',d,s*14.22,8.35,2.96,.139,.177,post)
      b.box(lamp,d,s*12.8,8.22,1.05,.251,.58,glint)
    }
  }
  b.onHoyt(()=>{
    for(const s of sides){
      for(let d=-337;d<293;d+=42){
        if(Math.abs(d)<14)continue
        const x=s===1&&d>20&&d<110?42.79:34.79*s
        b.box('base',d,x,4.31,.171,8.67,.164,post)
        b.box('base',d,x,.56,.36,1.06,.34,steel)
        arm(d,x,7.21,-3.21*s)
      }
      for(const d of [70,192,-99]){
        const x=s===1&&d===70?42.62:34.62*s
        b.box('base',d,x,3.35,.15,6.73,.161,steel)
        b.box('base',d,x-s*3.53,6.25,7.18,.137,.15,post)
        b.rod('base',b.coord(d,x,6.68),b.coord(d,x-s*6.98,6.24),.045,rail,.101)
        // The two frontage lanes have continuous, free-flowing traffic.
        // Keep these distant heads in the same batches as the gantry and lights.
        for(const offset of [4.66,6.84]){
          const u=x-s*offset
          b.box('base',d,u,5.61,.39,1.14,.31,0xe79b25)
          for(const h of [5.27,5.61,5.95]){
            b.rod('base',b.coord(d-s*.14,u,h),b.coord(d-s*.21,u,h),.156,0x202324)
            b.box('base',d-s*.279,u,h+.144,.305,.029,.175,0x222526)
          }
          b.box(lamp,d-s*.215,u,5.27,.198,.199,.016,0x19ff89)
        }
      }
    }
  })
}

function plantings(b:Parkway){
  if(!b.kit.has('cityTree'))return
  const rng=random(8317)
  const plant=(d:number,x:number,y:number,h:number)=>{
    const p=b.coord(d,x,0)
    tree(b,p.x,y,p.z,h,rng)
  }
  b.onHoyt(()=>{
    for(const side of sides){
      // Breaks at crossings preserve a clear view along the cross streets.
      for(let d=-187;d<290;d+=7.1+12*rng()){
        if(Math.abs(d)<32||Math.abs(d+84)<14||Math.abs(d-69)<9||Math.abs(d-186)<11)continue
        if(d<70&&d>0&&side<0)continue
        const x=side===1&&d>20&&d<110?46.35:side*(35.45+rng()*.45),h=6.7+rng()*6.6
        plant(d,x,b.frame(d).y,h)
        b.face('shadow',d,x,.215,h*1.15,h*.97,0,0xffffff,-Math.PI/2)
      }
      for(let d=179;d<293;d+=4.6+6*rng())
        plant(d,side*(17.6+rng()),b.frame(d).y,3.1+rng()*6.8)
    }
  })
  for(const side of sides){
    for(let d=-402;d< -195;d+=6+5*rng())
      plant(d,side*(29+9*rng()),4.32,8.2+10.65*rng())
  }
  // The rise crosses the broad tree canopy at Astoria Park. Let the
  // tree line continue under the span to the Queens landing.
  for(const side of sides){
    for(let d=291;d<705;d+=4.4+6*rng()){
      const x=side*(19.5+26*rng())
      plant(d,x,-4,9+12*rng())
    }
    for(let i=0;i<155;i++){
      const d=679+rng()*439,x=side*(17+153*rng())
      plant(d,x,-7.9,11+16*rng())
    }
  }
}

export function roadside(b:Parkway){
  regulatorySigns(b)
  portals(b)
  lightPoles(b)
  plantings(b)
}
