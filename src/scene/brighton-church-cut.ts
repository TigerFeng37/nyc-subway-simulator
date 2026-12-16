import {type Batch,random} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {mapped,type Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {directions,spans,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {bridge,deck,excavation} from './brighton-cut.ts'
import {tree} from './streetscape.ts'
import {paving} from './curbs.ts'
import {southHall,northHall,church,caton,catonD,top,center,lobby,cutIn,wing} from './brighton-church-plan.ts'

const span=4.84,H=3.487,iron=0x473e35,column=0xe3cb9e,white=0xf8f6df,dark=0x303133
const offsets=(k:number)=>[center(k)-1.597,center(k)+1.597]

export function churchPosts(ctx:BayContext){
  const {plan,deck,north,blocks}=ctx
  const origin=(plan.a+plan.z)/2,mid=(plan.rails[0]+plan.rails.at(-1)!)/2
  for(let i=-19;i<=19;i++)for(const v of offsets(deck.uptown?1:-1)){
    const d=origin+i*span*north,x=mid+v*north
    blocks.push({a:d-.139,z:d+.139,l:x-.139,r:x+.139})
  }
}

function platform(state:Layout,b:Batch){
  const {main}=state
  const holes=main.flights.map(q=>mapped(main.axis,q.o,deck))
  for(const k of directions){
    const v=k*12.897
    // Each local is covered. The two canopy fascias face a strip
    // of daylight directly over the express roads.
    spans(-98.352,98.352,k<0?-13.121:3.129,k<0?-3.129:13.121,holes,(a,z,l,r)=>{
      b.sweep('cement',a,z,[[l,H+.189],[l,H],[r,H],[r,H+.189]],0xc9bca2,2.328)
      b.box('column',(a+z)/2,(l+r)/2,H+.199,r-l,.09,z-a,0x6b665f)
    })
    b.box('column',0,k*3.146,H+.063,.192,.457,196.715,iron)
    for(const h of [H-.169,H+.242])b.box('column',0,k*3.139,h,.277,.078,196.697,0x4a4843)
    for(const x of offsets(k)){
      girder(b,-98.365,98.365,x,H-.179,.255,.338,iron)
      for(let i=-19;i<=19;i++){
        const d=i*span,y=H-.329
        b.pole('column',d,x,y/2,.125,y,column)
        for(const h of [.106,.231,2.562,3.053])
          b.pole('paint',d,x,h,.153,h<.144?.224:.077,h<.15?iron:column)
        b.box('column',d,x,y-.146,.294,.299,.318,column)
        for(const s of directions)for(const v of [-.078,.078])
          b.box('steel',d+.162*s,x+v,y-.177,.036,.043,.023,0x8b7564)
      }
      const u=x+Math.sign(x-center(k))*.684
      for(let i=-40;i<40;i++){
        const d=(i+.5)*2.431
        b.box('column',d,u,H-.248,.239,.159,2.367,0x63594e)
        b.box('lamp',d,u,H-.329,.152,.039,2.332,0xfff4d9)
      }
    }
    for(let i=-38;i<=38;i++){
      const d=i*span/2
      const x=center(k)
      const cut=holes.some(q=>d>q.a-.199&&d<q.z+.199&&x>q.l&&x<q.r)
      if(!cut)b.box('column',d,x,H-.092,5.044,.184,.127,iron)
      b.box('column',d,10.44*k,H-.093,5.185,.188,.123,iron)
    }
    // Red and white diagonal marks run along each outer retaining wall.
    b.box('paint',0,v,1.627,.058,1.033,193.237,white)
    for(let i=-52;i<=52;i++){
      const d=i*1.827
      b.ribbon('paint',0x9e3c36,1,(t,j)=>[b.coord(d+.336*t+.621*j,v-k*.041,1.154+j*.966),t,j])
    }
    for(const y of [1.089,2.149])b.pipe('steel',-96.712,96.712,v-k*.066,y,.033,dark)
    for(const [a,z] of [[-66.849,-22.655],[1.141,80.091]]){
      const x=k*3.142
      b.sweep(exteriorSkin(b,'wire'),a,z,[[x,H+.285],[x,H+1.525]],dark,1.881)
      b.pipe('column',a,z,x,H+1.526,.047,iron)
      for(let d=a+.133;d<z;d+=2.616)b.pole('column',d,x,H+.914,.041,1.241,iron)
    }
  }
  for(const [a,z] of [[southHall.a,southHall.z],[northHall.a,northHall.z]]){
    for(let i=a+.213;i<z;i+=1.195)b.box('column',i,0,H-.136,6.159,.283,.171,iron)
    b.box('cement',(a+z)/2,0,H+.126,6.434,.234,z-a,0xb6a689)
  }
}

function endWalk(state:Layout,b:Batch){
  const base=paving(b.kit),end=caton.d-(caton.road+caton.walk)*Math.hypot(1,caton.slope)
  run(state,b,top,()=>{
    const l=-13.324,r=12.369
    for(const [key,h,shade] of [[base,0,0xc8b89f],['cement',-.524,0xa59276]] as const)
      b.ribbon(key,shade,12,(t,j)=>{
        const x=l+t*(r-l),d=j?end+x*caton.slope:catonD
        return [b.coord(d,x,h),x/2.12,d/2.12]
      })
    // Sidewalk continues around the corner beside the Caton deli.
    for(const k of directions){
      const u=k<0?l:northHall.r,x=k<0?northHall.l:r,a=northHall.a,z=catonD
      b.sweep(base,a,z,[[u,0],[x,0]],0xcabfa6,2.12)
      b.box('cement',(a+z)/2,(u+x)/2,-.178,x-u,.347,z-a,0x9c9184)
    }
  })
}

// East 18th Street runs obliquely across the tracks south of the
// central landing, beside the stair windows and through to Church Av.
function east18(state:Layout,b:Batch){
  run(state,b,top,()=>{
    const edge=(d:number)=>-24.332-.4812*d
    const key=paving(b.kit),a=-98.621,z=47.913,road=4.754,walk=8.16
    b.sweep('bed',a,z,[[-road,-.135],[road,-.135]],0x494747,5.424,2,edge)
    b.sweep('cement',a,z,[[-walk,-.444],[walk,-.444]],0x9d988c,3.332,2,edge)
    for(const k of directions){
      b.sweep(key,a,z,[[k*road,0],[k*walk,0]],0xb8ab94,2.288,2,edge)
      b.sweep('cement',a,z,[[k*road,-.183],[k*road,0]],0xa69986,2.443,2,edge)
      b.sweep('column',a,z,[[k*walk,0],[k*walk,-.523],[k*(walk-.291),-.523]],0x474241,1.658,2,edge)
    }
    for(const [x,l,r] of [[walk,-90.344,-42.93],[-walk,-87.746,-25.931]]){
      b.sweep(exteriorSkin(b,'wire'),l,r,[[x,.06],[x,1.641]],dark,1.672,1.919,edge)
      b.sweep('column',l,r,[[x,1.62],[x,1.709],[x-.066,1.711]],dark,1.745,1.971,edge)
      for(let d=l;d<r;d+=2.748)b.pole('column',d,edge(d)+x,.843,.054,1.693,dark)
    }
    // Sidewalk flares into the landing of the accessible entrance.
    const p=wing.a-3.225,q=wing.z+2.68
    b.ribbon(key,0xc9bda4,3,(t,j)=>{
      const d=p+t*(q-p),x=j?Math.max(cutIn,edge(d)+walk):edge(d)+road
      return [b.coord(d,x,.009),x/2.031,d/2.031]
    })
    const rng=random(5421)
    for(let d=-41.311;d<74;d+=7.216+rng()*6.384){
      if(Math.abs(d-lobby)<12.712)continue
      const pt=b.coord(d,-16.527-rng()*2.316,-.077)
      if(edge(d)<-24||d< -28)tree(b,pt.x,pt.y,pt.z,7.377+rng()*3.529,rng,'mid',7.34)
    }
  })
}

export function churchCut(state:Layout,b:Batch){
  excavation(state,b)
  run(state,b,deck,()=>platform(state,b))
  for(const q of [church,caton])bridge(state,b,q,'D28',true)
  endWalk(state,b)
  east18(state,b)
}
