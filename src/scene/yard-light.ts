import * as T from 'three'
import {footprintShadow} from './city-shade.ts'
import type {Footprint} from './city-ground.ts'
import type {solarPosition} from './solar.ts'

type Sun=ReturnType<typeof solarPosition>
type End={x:number;z:number}
type Span=[End,End,number,number,number]
type Box=[number,number,number,number,number,number]
export type Buildings=ReadonlyMap<number,{footprints:Footprint[]}>

// The full yard is over two kilometres wide. The near shadow map cannot
// cover that area at rail resolution. Store sun visibility, contact dirt
// and the diffuse pools under the floodlights in separate linear channels.
export class YardLight{
  readonly map:T.CanvasTexture
  readonly night=new T.Uniform(0)
  members:Span[]=[]
  boxes:Box[]=[]
  lamps:End[]=[]
  trails:[End,End][]=[]
  private last?:Sun
  private district=-1
  constructor(){
    const canvas=document.createElement('canvas')
    canvas.width=1536;canvas.height=768
    this.map=new T.CanvasTexture(canvas)
    this.map.flipY=false
    this.map.anisotropy=4
  }
  update(night:number,sun?:Sun,buildings?:Buildings){
    this.night.value=night
    const prior=this.last,id=buildings?.keys().next().value??-1
    if(!sun||prior&&id===this.district&&Math.abs(prior.direct-sun.direct)<.15&&
      (!sun.direct||prior.x*sun.x+prior.y*sun.y+prior.z*sun.z>.994))return
    this.last=sun
    this.district=id
    const c=this.map.image.getContext('2d')!
    const scale=1536/2112
    c.setTransform(scale,0,0,scale,-3800*scale,1900*scale)
    c.fillStyle='#ffff00'
    c.fillRect(3800,-1900,2112,1056)
    const dx=-sun.x/Math.max(.19,sun.y),dz=-sun.z/Math.max(.19,sun.y)
    c.globalCompositeOperation='multiply'
    const shadow=new Path2D(),feet=new Path2D()
    function box(x:number,z:number,w:number,l:number,yaw:number,height:number){
      footprintShadow(feet,shadow,x,z,w,l,yaw,dx,dz,sun?.direct?height:0)
    }
    for(const car of this.boxes)box(...car)
    if(buildings)for(const {footprints} of buildings.values())for(const [x,z,w,l,angle,h] of footprints){
      if(x>3650&&x<6040&&z> -2150&&z< -700)box(x,z,w,l,angle,Math.min(h,110))
    }
    box(4574,-1376,30,416,.665,9.7)
    const dim=Math.round(255-214*sun.direct)
    c.fillStyle='rgb('+dim+',255,0)';c.fill(shadow)
    c.strokeStyle='#ff8b00';c.lineWidth=1.06
    c.beginPath()
    for(const [a,b] of this.trails){c.moveTo(a.x,a.z);c.lineTo(b.x,b.z)}
    c.stroke()
    c.strokeStyle='#ff8b00';c.lineJoin='round';c.lineWidth=5;c.stroke(feet)
    c.fillStyle='#ff6c00';c.fill(feet)
    if(sun.direct){
      c.strokeStyle='rgb('+dim+',255,0)'
      for(const [p,q,h1,h2,w] of this.members){
        c.beginPath();c.moveTo(p.x+dx*h1,p.z+dz*h1)
        c.lineTo(q.x+dx*h2,q.z+dz*h2);c.lineWidth=w;c.stroke()
      }
    }
    c.globalCompositeOperation='lighter'
    for(const {x,z} of this.lamps){
      const gradient=c.createRadialGradient(x,z,1,x,z,42)
      gradient.addColorStop(0,'#0000ff');gradient.addColorStop(.31,'#00008a');gradient.addColorStop(1,'#000000')
      c.fillStyle=gradient;c.fillRect(x-42,z-42,84,84)
    }
    c.globalCompositeOperation='source-over'
    this.map.needsUpdate=true
  }
}
