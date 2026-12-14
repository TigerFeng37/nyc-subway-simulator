// The two L tracks run one above the other beside Most Holy Trinity
// Cemetery. Positive u runs toward Bushwick Av. The upper road is in the
// open from u = −424 to +470. The Bay Ridge freight tracks cross below
// at the short bridge south of the station (OSM ways 179970300–303).
import type {Platform} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {wilsonRise} from '../nyc-land.ts'
import {type Batch,random,tint} from './geometry.ts'
import {fence} from './outdoor-walls.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {tree} from './streetscape.ts'
import {interval} from './tunnels.ts'

const steel=0x3e4b45
const stones=[0xb6b2a9,0x8d9191,0xd3cebd,0xc9b9aa,0x909086,0x70635c]
const lawn=-4.61

// Called from the main track streamer or the alternate station batch.
// Both pass a frame with the upper rail already at height zero.
export function wilsonApproach(b:Batch,a:number,z:number){
  const k=b.course.dir,st=b.course.nearestScenery((a+z)/2)
  const u=((a+z)*.5-st.d)*k
  const bridge=u>231&&u<259
  b.sweep('bed',a,z,[[-2.42,-.35],[2.42,-.35]],0x706956,2.17)
  for(const s of [-1,1]){
    const x=s*2.22
    b.sweep('cement',a,z,[[x-s*.349,-.36],[x-s*.349,-.101],[x+s*.222,-.101],
      [x+s*.222,-.68],[x-s*.349,-.68]],0x888376,2.1)
    b.sweep('column',a,z,[[x-.13,-.591],[x+.13,-.591],[x+.13,-.685],
      [x+.038,-.685],[x+.038,-1.16],[x+.13,-1.16],[x+.13,-1.221],[x-.162,-1.221]],steel)
    if(!bridge)b.sweep(exteriorSkin(b,'concrete'),a,z,[[x,-.649],[x,-6.32]],0x99968c,2.65)
    if(s===-k&&u<235&&u> -306)fence(b,a,z,x,-.12,3.15,steel,true)
    else{
      for(const y of [.37,.85])
        b.sweep('column',a,z,[[x-.026,y-.02],[x+.026,y-.02],[x+.026,y+.02],[x-.026,y+.02]],steel,1,1.72)
      interval(a,z,1.821,d=>b.box('column',d,x,.38,.054,1.033,.067,steel))
    }
    for(const h of [-.051,.059,.169]){
      const x=s*1.96
      b.sweep('rubber',a,z,[[x-.042,h],[x,h+.042],[x+.042,h],[x,h-.042],[x-.042,h]],0x463c30,1,1.54)
    }
    interval(a,z,3.048,d=>{
      b.box('column',d,s*1.95,.046,.086,.38,.082,steel)
      b.box('paint',d,x,-.091,.18,.052,.171,0x6e6d69)
    })
  }
}

function cemetery(b:Batch,a:number,z:number,st:Platform){
  const sign=b.course.dir
  // Offsets of the fence and breaks in the rows follow way 306813111.
  // Individual monuments are scenery, with varied stone and silhouettes.
  interval(a,z,2.72,(d,i)=>{
    const u=(d-st.d)*sign
    if(u< -309||u>221||Math.abs(u-96)<2.4||Math.abs(u+101)<2.4)return
    const rng=random(i*84019)
    const setback=4.5+18*smoothstep(146,231,u)+8*smoothstep(192,310,-u)
    for(let j=0;j<26;j++){
      const t=1.91*j
      if(rng()<.225||j===7||j===18)continue
      const x=-(setback+t+.26*rng())*sign
      const along=d+(.37*rng()-.18)
      const height=.28+rng()**2*.87,width=.32+.42*rng()
      const v=rng(),theta=.18*(rng()-.5)
      const color=stones[Math.floor(rng()*stones.length)]
      b.box('cement',along,x,lawn+.073,width+.19,.169,.39,tint(color,.81),theta)
      b.box('cement',along,x,lawn+.14+height*.5,width,height,.196,color,theta)
      if(v>.72)b.box('cement',along,x,lawn+.15+height,width+.052,.112,.258,color,theta)
      if(v>.864&&j<15){
        b.box('cement',along,x,lawn+.436+height,.1,.572,.091,color,theta)
        b.box('cement',along,x,lawn+.53+height,.342,.106,.099,color,theta)
      }
    }
  })
  for(const h of [25.6,49.2])b.sweep('cement',a,z,[[(-h-1.1)*sign,lawn+.014],[(-h+1.1)*sign,lawn+.014]],0x968e80,3.5)
}

function freight(b:Batch,a:number,z:number,st:Platform){
  const sign=b.course.dir
  // Curve the two visible freight tracks into the lower cut and through
  // the gap in the upper deck. Keep a common datum at the crossing.
  const axis=(d:number)=>{
    const u=(d-st.d)*sign
    return sign*(17.9-23*smoothstep(48,268,u)-42*smoothstep(262,455,u))
  }
  b.sweep('stone',a,z,[[-4.67,lawn+.09],[-4.08,lawn+.185],[4.08,lawn+.185],[4.67,lawn+.09]],0x766954,2.8,2,axis)
  for(const r of [-2.07,2.07]){
    const x=(d:number)=>axis(d)+r
    for(const rail of [-.751,.751]){
      b.sweep('grime',a,z,[[rail-.057,lawn+.267],[rail-.029,lawn+.432],[rail+.032,lawn+.432],
        [rail+.057,lawn+.267]],0x904d31,1,2,x)
      b.sweep('steel',a,z,[[rail-.039,lawn+.433],[rail+.039,lawn+.433]],0xa39181,1,2,x)
    }
    interval(a,z,.69,d=>b.box('sleeper',d,x(d),lawn+.223,2.57,.123,.208,0x584433))
  }
}

export function wilsonGround(b:Batch,a:number,z:number,st:Platform,platform:boolean){
  const sign=b.course.dir
  const u=((a+z)*.5-st.d)*sign
  if(!platform)wilsonApproach(b,a,z)
  // Approach cut sidewalls terminate the open view at the tunnel.
  const cut=u>259||u< -309
  if(cut)for(const s of [-1,1]){
    const x=s*2.86
    b.sweep(exteriorSkin(b,'concrete'),a,z,[[x,-5],[x,.44]],0x8e8474,2.62)
  }
  const grass=b.kit.has('grass')
  const elevation=sign===1?0:5.7
  b.grade(d=>elevation+wilsonRise((d-st.d)*sign),()=>{
    for(const s of [-1,1]){
      const x=s*2.79
      b.sweep(grass?'grass':'bed',a,z,[[x,lawn-1.64],[x,lawn],[s*96,lawn]],
        grass?0xe8e3b5:0x61704b,5.8,2,undefined,(d,x)=>.89+.11*Math.cos(d*.3+x*.2))
    }
    if(u<=259&&u>=-320)cemetery(b,a,z,st)
    if(u> -326&&u<330)freight(b,a,z,st)
    if(!b.kit.has('cityTree'))return
    interval(a,z,5.27,(d,i)=>{
      const rng=random(651933*i)
      for(const s of [-1,1]){
        const grave=s===-sign&&!cut
        const x=s*(grave?13+rng()*58:cut?7+rng()*17:26+rng()*8)
        if(grave&&rng()<.42)continue
        const p=b.coord(d,x,lawn)
        tree(b,p.x,p.y,p.z,5.2+rng()*9.1,rng)
      }
    })
  })
}
