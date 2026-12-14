import {clamp,mix,smoothstep} from '../lines.ts'
import {waterLevel} from '../nyc-land.ts'
import shoreline from '../data/nyc-hydrography.json' with {type:'json'}
import {west,north,w,h,step,tideField} from './tidal-mask.ts'
import type {Surfaces} from './materials.ts'
import type {Terrain} from './nyc-terrain.ts'

const sea=waterLevel('northChannel'),below=sea-.62

// Building ground elevations stop at the last developed lot. Check the
// mapped shoreline before projecting them onto the railway district,
// particularly at narrow inlets between the homes on Broad Channel.
export class BayGround{
  private data:Uint8Array
  private terrain:Terrain
  private cache=new Map<number,number>()
  constructor(kit:Surfaces,terrain:Terrain){
    this.data=tideField(kit,shoreline.jamaica)
    this.terrain=terrain
  }
  private height(x:number,z:number){
    const u=Math.floor((x-west)/step),v=Math.floor((z-north)/step)
    if(u<4||v<4||u>=w-4||v>=h-4)return below
    const k=v*w+u
    const old=this.cache.get(k)
    if(old!==undefined)return old
    let level=below
    if(this.data[2*k]){
      // Leave the unpopulated salt marsh at sea level. A low fallback
      // naturally feathers the last few metres of developed frontage.
      const datum=this.terrain.height(x,z,-21)
      if(datum>below){
        let distance=4
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
          if(!this.data[2*(k+i*w+j)])distance=Math.min(distance,Math.max(Math.abs(i),Math.abs(j)))
        }
        const land=clamp(datum-.16,below,2.35)
        level=mix(below,land,smoothstep(1.85,4,distance))
      }
    }
    this.cache.set(k,level)
    return level
  }
  floor(x:number,z:number,base:number,radius:number){
    if(z<8120||z>16160||x<12350||x>17440)return base
    const atShore=smoothstep(8120,8580,z)*(1-smoothstep(15750,16160,z))
    const corridor=smoothstep(6.5,15,radius)
    return mix(base,mix(below,this.height(x,z),corridor),atShore)
  }
}
