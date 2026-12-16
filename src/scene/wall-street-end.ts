// The north end follows two different rail paths beyond the train doors.
// Use the same cross section to sweep the coping and constrain walking.
import {trackOffsets} from '../union.ts'
import {wallExtension} from '../nyc-dimensions.ts'
import {type BayContext} from './nyc-bay.ts'
import {includes,local,type Layout,type Point} from './hub-plan.ts'
import {ceramic} from './irt-surfaces.ts'
import {postPair} from './nyc-sign-placement.ts'
import {doNotEnter} from './union-signs.ts'
import {PI} from './geometry.ts'
import {wallExtensionTiles} from './wall-street-tiles.ts'

export function limits(ctx:BayContext,d:number){
  const {deck,north,station,b}=ctx
  const u=(d-deck.d)*north-station.st.half
  // Ease the last 255 mm back after the last sill. A car on the return
  // rail projects past its truck centres as it enters and leaves the bend.
  const retreat=.255*Math.max(0,Math.min(1,(u+3.64)/4.14))
  const [right,left]=u>0?trackOffsets(b.course,d,station.st):ctx.plan.rails
  const edge=station.st.edge+retreat,l=left+edge,r=right-edge
  return {u,left,right,l,r,x:(r+l)/2,width:r-l}
}

export function taperWalk({main}:Layout,p:Point){
  if(Math.abs(p.h)>.0005||p.v<main.st.half-3.64)return
  const q=local(main.axis,p),ctx=main.ctx[0]
  const {l,r,u}=limits(ctx,q.d)
  return u<wallExtension-.437&&q.x>=l+.405&&q.x<=r-.405&&
    !ctx.blocks.some(m=>includes(m,q.d,q.x,.25))
}

// Only the constant-width portion admits boarding. The 1960s addition
// narrows to a fenced end at the head of the two diverging track walls.
export function williamDeck(ctx:BayContext){
  const {deck,b,north,f,station:{st}}=ctx
  const at=(v:number)=>deck.d+north*v
  const tip=st.half+wallExtension,start=at(-st.half),end=at(tip)
  const a=Math.min(start,end),z=Math.max(start,end)
  const cache=new Map<number,ReturnType<typeof limits>>()
  const section=(d:number)=>{
    let q=cache.get(d)
    if(!q){q=limits(ctx,d);cache.set(d,q)}
    return q
  }
  const mid=(d:number)=>section(d).x
  const scale=(d:number)=>section(d).width/2
  const light=(d:number)=>.912+.194*Math.sin((d-deck.d)*Math.PI/4.572)**2
  const paver=ceramic(b,'paver')
  b.sweep(paver,a,z,[[-1,f],[0,f,1.085],[1,f]],0x9e9d97,1.2192,.251,mid,light,
    (d,x)=>[(x+4.014)/1.2192,(d-deck.d)/1.2192],scale)
  b.sweep('cement',a,z,[[-1,f-.16],[1,f-.16]],0x868278,1.89,.268,mid,undefined,undefined,scale)
  for(const s of [-1,1]){
    const edge=(d:number)=>s>0?section(d).l:section(d).r
    b.sweep('cement',a,z,[[s*.17,-.4,.26],[s*.17,f-.16,.48],[0,f-.16],[0,f]],0x948b7b,2,.254,edge)
    b.sweep('steel',a,z,[[-s*.004,f-.138],[-s*.004,f-.045]],0x625f57,1,.254,edge)
    b.sweep('paint',a,z,[[0,f-.026],[0,f+.009],[s*.028,f+.009]],0xe6a122,1,.254,edge)
    // Flat charcoal coping, a painted yellow lip and two inset stripes.
    // The outer yellow strip is much narrower than the tactile panels
    // one stop away at Fulton Street.
    b.sweep('cement',a,z,[[s*.028,f+.009],[s*.641,f+.003]],0x55565a,1.524,.254,edge)
    const narrowing=(d:number)=>Math.min(1,(scale(d)-.642)/.358)
    const stripe=(d:number)=>edge(d)+s*.64
    b.sweep(paver,a,z,[[0,f+.003],[s*.356,f+.003]],0x484e54,1.2192,.254,stripe,undefined,undefined,narrowing)
    for(const q of [.008,.209])b.sweep('paint',a,z,[[s*q,f+.006],[s*(q+.038),f+.006]],0xebaa45,
      1,.254,stripe,undefined,undefined,narrowing)
    for(let v=-st.half+.51;v<tip;v+=1.524){
      const d=at(v)
      b.box('steel',d,edge(d),f-.083,.02,.115,.036,0x3b3835)
      b.box('rubber',d,edge(d)+s*.333,f+.006,.604,.003,.011,0x363535)
    }
    const wall=(d:number)=>(s>0?section(d).left:section(d).right)-s*2.135
    wallExtensionTiles(ctx,s,wall,at(st.half),end)
    const lamp=(d:number)=>edge(d)+s*.579
    const lo=Math.min(at(st.half),end),hi=Math.max(at(st.half),end)
    b.sweep('column',lo,hi,[[-.148,ctx.y-.286],[-.148,ctx.y-.5],[.148,ctx.y-.5],[.148,ctx.y-.286]],
      0x364354,1,.251,lamp)
    for(const k of [-1,1])b.sweep('lamp',lo,hi,[[k*.051-.036,ctx.y-.514],[k*.051+.036,ctx.y-.514]],
      0xf8f8ed,1,.251,lamp)
    for(let j=0;j<4;j++){
      const d=at(st.half+2.534+4.572*j)
      const x=edge(d)+s*.453
      b.box('column',d,x,(ctx.y+f)/2,.219,ctx.y-f,.272,0x2c4050)
      for(const k of [-1,1])b.box('column',d+k*.139,x,(ctx.y+f)/2,.304,ctx.y-f,.029,0x385569)
      if(j%2===1)postPair(b,deck.panels.pole,d,x,f+1.688,.329,.289)
      ctx.blocks.push({a:d-.182,z:d+.182,l:x-.176,r:x+.176})
    }
  }
  const {x,width}=section(end)
  b.box('cement',end,x,f/2-.19,width,f+.38,.079,0x5b574d)
  for(const h of [.169,.572,1.155])b.box('paint',end,x,f+h,width-.062,.058,.064,0xe6b139)
  for(let i=-6;i<=6;i++)b.pole('column',end,x+i*(width-.128)/12,f+.587,i%6===0?.032:.013,1.172,0x3d4851)
  b.box('column',end-north*.048,x,f+.844,.391,.469,.031,0x3d4147)
  b.face(doNotEnter(b),end-north*.066,x,f+.844,.381,.448,north>0?0:PI)
}
