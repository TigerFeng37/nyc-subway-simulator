// Cross passages outside the main crossover. The lift, ticket machines,
// stair openings and guard walls use the same footprints as the walk.
import {CylinderGeometry} from 'three'
import {type Batch,HALF,PI} from './geometry.ts'
import type {Rect} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {slab,center} from './atlas-sas-layout.ts'
import {Gallery} from './archer-gallery.ts'
import {archerMaterial} from './archer-materials.ts'
import {ceramic} from './irt-surfaces.ts'
import {ticketMachine} from './verdi-gates.ts'

const trim=0x77756b
const round=new CylinderGeometry(.355,.355,3.174,24)
const uv=round.attributes.uv
for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.9,uv.getY(i)*2.697)
const sides=[-1,1],eps=.001
export function segments(a:number,z:number,holes:number[][]){
  const spans:number[][]=[]
  for(const [p,q] of holes.sort((a,b)=>a[0]-b[0])){
    if(q<=a||p>=z)continue
    if(p>a+eps)spans.push([a,p])
    a=Math.max(a,q)
  }
  if(z>a+eps)spans.push([a,z])
  return spans
}

export function hallWall(b:Batch,tile:string,a:number,z:number,x:number,height:number,scale=1.2192){
  b.sweep(tile,a,z,[[x,0,.41],[x,.284,.78],[x,1.935,1.194],[x,height,.72]],
    0xfffdf7,scale,1.758)
  b.box('base',center(a,z),x,.078,.052,.156,z-a,0x423c35)
  b.box('steel',center(a,z),x,height-.09,.069,.18,z-a,trim)
}

// Neighbouring rectangles share a through opening. A non-walkable
// recess can also be drawn outside the scene through one of these cuts.
export class ArcherHall{
  rooms:Rect[]=[]
  portals:Rect[]=[]
  blocks:Rect[]=[]
  openings:Rect[]=[]
  g:Gallery
  h:number
  constructor(g:Gallery,h:number){
    this.g=g;this.h=h
  }
  room(a:number,z:number,l:number,r:number){
    const q=rect(a,z,l,r)
    this.rooms.push(q)
    return q
  }
  block(v:number,u:number,length:number,width:number){
    this.blocks.push(rect(v-length/2,v+length/2,u-width/2,u+width/2))
  }
  post(v:number,u:number,circular=false){
    const width=circular?.72:.479
    this.block(v,u,width,width)
    this.g.plane(this.h,b=>{
      const key=archerMaterial(b,'turned')
      if(circular){
        b.place(round,key,v,u,1.589,1,1,1)
        b.pole('steel',v,u,.059,.367,.118,0xa5a499)
        b.pole('steel',v,u,3.14,.371,.092,0x717469)
        return
      }
      b.box('steel',v,u,1.589,.442,3.178,.442,0xaeaca7)
      for(const k of sides){
        b.face(key,v+k*.223,u,1.601,.424,3.086,k===1?PI:0)
        b.face(key,v,u+k*.223,1.601,.424,3.086,k*HALF)
      }
      b.box('column',v,u,.079,.47,.158,.47,0x5c5b58)
      b.box('steel',v,u,3.061,.526,.25,.526,0x797a78)
    })
  }
  vendors(v:number,u:number,way:number,n:number){
    this.g.plane(this.h,b=>{
      for(let i=0;i<n;i++)ticketMachine(b,v,u+(i-(n-1)/2)*.907,way)
    })
    this.block(v,u,.497,n*.907)
  }
  finish(sutphin:boolean){
    const g=this.g
    const all=this.rooms.concat(this.portals)
    const walk:Rect[]=[]
    for(const q of this.rooms){
      const {a,z,l,r}=q
      walk.push(q)
      g.plane(this.h,b=>{
        const floor=ceramic(b,sutphin?'granite':'square')
        b.sweep(floor,a,z,[[l,0,.783],[center(l,r),0,1.11],[r,0,.783]],
          sutphin?0xb4b0a5:g.ctx.id==='G07'?0xdbcfb5:0xb59c7e,1.829,1.42)
        const roof=archerMaterial(b,sutphin?'panel':'slat')
        slab(q,this.openings,(d,e,x,u)=>{
          if(e-d<eps||u-x<eps)return
          b.sweep(roof,d,e,[[x,3.19],[u,3.19]],sutphin?0xaaa9a8:0xc4b9a3,sutphin?2.4384:1.2192,2.81)
        })
        // Light panels are mounted in a grid. Clip against the high
        // entrance wells so a fitting cannot hang across a staircase.
        const across=Math.max(1,Math.round((r-l)/3.658)),along=Math.max(1,Math.round((z-a)/4.267))
        for(let i=0;i<along;i++)for(let j=0;j<across;j++){
          const v=a+(z-a)*(i+.5)/along,u=l+(r-l)*(j+.5)/across
          if(this.openings.some(p=>p.a<v+.65&&p.z>v-.65&&p.l<u+.382&&p.r>u-.382))continue
          if(r-l<.78||z-a<1.26)continue
          b.box('column',v,u,3.15,sutphin?.64:.34,.093,1.246,0x53514a)
          b.box('lamp',v,u,3.098,sutphin?.58:.248,.019,1.179,sutphin?0xf3f5fa:0xfff3dc)
          b.face('reflection',v,u,.008,.937,2.548,0,0xf4e8ca,-HALF)
        }
      })
      for(const k of sides){
        const u=k>0?r:l,v=k>0?z:a
        const lateral=all.filter(p=>p!==q&&Math.abs((k>0?p.l:p.r)-u)<eps)
        const forward=all.filter(p=>p!==q&&Math.abs((k>0?p.a:p.z)-v)<eps)
        const lining=(b:Batch)=>archerMaterial(b,sutphin?'check':g.ctx.id==='G07'?'amber':'bronze')
        for(const [p,t] of segments(a,z,lateral.map(p=>[p.a,p.z]))){
          g.plane(this.h,b=>hallWall(b,lining(b),p,t,u,3.19))
          this.block((p+t)/2,u,t-p,.081)
        }
        for(const [p,t] of segments(l,r,forward.map(p=>[p.l,p.r]))){
          g.cross(this.h,v,b=>hallWall(b,lining(b),p,t,0,3.19))
          this.block(v,(t+p)/2,.081,t-p)
        }
      }
    }
    g.level(this.h,walk,this.blocks)
  }
}
