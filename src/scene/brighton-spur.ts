// The race track and sidings have gone. Only the different profiles of
// the two shoulders and the old strip between retaining walls remain.
import type {Batch} from './geometry.ts'
import {random,tint} from './geometry.ts'
import {mix} from '../lines.ts'
import {neckProfile} from '../nyc-brighton-spur.ts'
import {streetHeight} from '../nyc-land.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {plant} from './understory.ts'
import {tree} from './streetscape.ts'
import {interval} from './tunnels.ts'

// A track-relative axis keeps the same ledges and walls in view from
// both the local and express tracks, with u always increasing south.
export function brightonSpur(b:Batch,station:number,a:number,z:number,rails:(d:number)=>number[]){
  const c=b.course,k=c.dir
  const lo=k*((k>0?a:z)-station),hi=k*((k>0?z:a)-station)
  const at=(u:number)=>station+k*u
  const row=rails((a+z)/2),side=(row[0]-row.at(-1)!)/2+2.598
  b.onRail(u=>{
    const d=at(u),axes=rails(d)
    const f=c.place(d,(axes[0]+axes.at(-1)!)/2,0)
    return {...f,dx:f.dx*k,dz:f.dz*k,yaw:f.yaw+(k<0?Math.PI:0),pitch:f.pitch*k}
  },()=>{
    const concrete=exteriorSkin(b,'concrete'),wire=exteriorSkin(b,'wire')
    const steps=Math.ceil((hi-lo)/1.346)
    for(const sign of [-1,1]){
      const west=sign>0,edge=sign*side
      const profile=(u:number)=>{
        const {fade,inner,outer,drop}=neckProfile(u,west)
        const floor=streetHeight(c,at(u))
        const x=edge+inner*sign,far=edge+outer*sign
        const y=mix(floor,-drop,fade)
        // The low end of the western strip disappears into the trees
        // where the old crossing turned underneath the through tracks.
        return {x,far,y,floor,fade,drop}
      }
      // Draw each face of the changing section with its own UV scale.
      const section=(u:number)=>{
        const {x,far,y,floor,fade,drop}=profile(u)
        return [[edge,-.38],[x,-.38],[x,-.38+fade*.169],[x+sign*.283*fade,-.38+fade*.169],
          [x+sign*.304*fade,-.38-(drop-.38)*fade],[far-sign*.234*fade,y],
          [far-sign*.232*fade,y+.257*fade],[far,y+.255*fade],[far,floor-.518]]
      }
      const grass=b.kit.has('grass')
      for(const [j,surface,color,lit] of [
        [0,'stone',0x877664,.96],[1,concrete,0x786955,.67],[2,'cement',0xc4af91,1],
        [3,concrete,0x9e927e,.7],[4,grass?'grass':'bed',grass?0xf4ebc9:0x938b75,.93],
        [5,concrete,0x8d8067,.71],[6,'cement',0xafa08a,.81],[7,concrete,0x786959,.64]
      ] as const)b.ribbon(surface,color,steps,(t,bank)=>{
        const u=mix(lo,hi,t),n=west?bank:1-bank,[x,y]=section(u)[j+n]
        return [b.coord(u,x,y),(j%2?y:x)/2.332,u/2.332,n?lit:lit*.873]
      })
      // The fence stays at the live local. The worn parapet beyond it
      // follows the old ramp instead of the track.
      const fence=edge+sign*.263
      b.sweep(wire,lo,hi,[[fence,-.224],[fence,1.395]],0x89847d,1.528,1.61)
      b.pipe('column',lo,hi,fence,1.412,.034,0x51534f)
      interval(lo,hi,2.74,u=>b.pole('steel',u,fence,.508,.033,1.856,0x51534f))
      interval(lo,hi,3.048,(u,i)=>{
        const {x,fade,y}=profile(u)
        if(fade<.96)return
        const rng=random(11791*i+59*sign)
        if(i%3!==1)b.box('cement',u,x+sign*.142,-.217,.34,.103,2.968,tint(0xb4a68c,.72+.38*rng()))
        b.box('cement',u,x+sign*.318,(y-.325)*.5,.214,-y-.114,.319,0x817565)
      })
      // Keep the crowns on the disused grade, below the track-side
      // growth at the narrow ends. Scatter in survey order across cuts.
      if(!b.kit.has('cityWild'))continue
      interval(lo,hi,.731,(u,i)=>{
        const {x,far,y,fade}=profile(u),rng=random(45671*i+91*sign)
        if(fade<.92)return
        const patch=.76+.21*Math.cos(u*.228)+.26*Math.sin(u*.751)
        for(let j=0;j<5;j++){
          const v=mix(x+sign*.413,far-sign*.309,rng())
          const kind=rng()<.51?0:rng()<.32?1:rng()<.57?2:3
          plant(b,u,v,y-.05,.35+patch*rng()*(kind>=2?1.958:1.27),kind,rng)
        }
        if(rng()>.46)plant(b,u,x-sign*.196,-.409,.223+rng()*.39,i%2===0?0:1,rng)
        if(i%(west?15:31)===(west?1:3)){
          const p=b.coord(u,mix(x,far,.765),y-.091)
          tree(b,p.x,p.y,p.z,3.858+rng()*4.37,rng,'mid',4.597)
        }
      })
    }
  })
}
