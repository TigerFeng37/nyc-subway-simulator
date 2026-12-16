// Local survey coordinates. v increases towards Jamaica Center, u towards
// the LIRR, h upwards from the E platform. Only the final conversion
// depends on which train and direction opened the station.
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {registerFlight,registerLevel,stackLift} from './atlas-levels.ts'
import {archerPlace} from '../nyc-archer-site.ts'
import {roomFrame} from './hub-plan.ts'
import {center} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {accessBay} from './union-stairs.ts'
import {plate,exitBoard,transferFace} from './union-signs.ts'

export type Run={
  foot:number;cross?:boolean;way:number;x:number;width:number;rise:number
  from:number;motor?:number;code?:string;run?:number
}

export class Gallery{
  readonly ctx:BayContext
  readonly b:Batch
  readonly d:number
  readonly x:number
  readonly k:number
  readonly delta:number
  constructor(ctx:BayContext,b:Batch=ctx.b){
    this.ctx=ctx;this.b=b;this.k=ctx.north
    this.d=ctx.deck.d;this.x=center(ctx.plan.left,ctx.plan.right)
    // A street batch has no inherited grade from the secondary deck.
    this.delta=ctx.b===b?0:ctx.b.frame(this.d).y-b.frame(this.d).y
  }
  frame(v:number,u:number,h:number,across=false){
    const p=archerPlace(this.b.course,this.d,this.d+this.k*v,this.x+this.k*u,this.ctx.f+h+this.delta)
    const yaw=p.yaw+(this.k>0?0:PI)-(across?HALF:0)
    return {...p,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  plane(h:number,build:(b:Batch)=>void){
    this.b.onRail(v=>this.frame(v,0,h),()=>build(this.b))
  }
  cross(h:number,v:number,build:(b:Batch)=>void){
    this.b.onRail(u=>this.frame(v,u,h,true),()=>build(this.b))
  }
  bounds=({a,z,l,r}:Rect)=>rect(this.d+this.k*a,this.d+this.k*z,this.x+this.k*l,this.x+this.k*r)
  level(h:number,rooms:Rect[],blocks:Rect[]=[]){
    registerLevel(this.ctx,h,rooms.map(this.bounds),blocks.map(this.bounds))
  }
  run({foot,cross=false,way,x,width,rise,from,motor,code,run}:Run){
    const span=motor?(run??(Math.ceil(rise/.196)+6)*.35):2*Math.round(rise/.33)*.284+1.16
    const finish=foot+way*span,mid=center(foot,finish)
    const build=(b:Batch)=>{
      const steps=accessBay(b,mid,cross?0:x,0,rise+3.48,1,this.ctx.labels,
        this.ctx.plan.site.post,false,false,true,true)
      if(motor)steps.escalator(0,way,code!,rise,0,width,undefined,motor<0,undefined,span)
      else steps.stair(0,way,width,'',rise,0,false,undefined,'openBelow')
    }
    if(cross)this.cross(from,x,build)
    else this.plane(from,build)
    const area=cross?rect(x-width/2,x+width/2,foot,finish):rect(foot,finish,x-width/2,x+width/2)
    const o:Opening={...this.bounds(area),ascent:this.k*way,opening:'up',motor,rise}
    registerLevel(this.ctx,from,[],[],[o])
    registerLevel(this.ctx,from+rise,[],[],[o])
    registerFlight(this.ctx,o,from,from+rise,undefined,cross)
    return {area,finish,opening:o}
  }
  elevator(code:string,v:number,u:number,way:number,from:number,rise:number,to:string,cross=false,loft?:number){
    const depth=2.423,width=2.265
    const d=cross?u:v,x=cross?0:u,hall=d-way*depth/2
    const plane=(h:number,build:(b:Batch)=>void)=>cross?this.cross(h,v,build):this.plane(h,build)
    const doors=(h:number,destination:string)=>plane(h,b=>{
      const lift=accessBay(b,d,x,0,3.175,1,this.ctx.labels,this.ctx.plan.site.post)
      lift.elevator(0,way,code,0,width,depth,destination,true)
      b.box('lamp',hall-way*.236,x,2.957,1.599,.045,.122,0xfff6d6)
    })
    const stops=loft?[from,from+rise,loft]:[from,from+rise]
    doors(from,to);doors(from+rise,loft?'LIRR • Subway':'Subway')
    if(loft)doors(loft,'Street • Subway')
    for(let i=1;i<stops.length;i++){
      const span=stops[i]-stops[i-1]
      if(span<=3.175)continue
      plane(stops[i-1],b=>{
        const h=(span+3.175)/2,t=span-3.175
        for(const k of [-1,1]){
          b.box(i===1?'cement':'glass',d+k*depth/2,x,h,width+.084,t,.096,0x949188)
          b.box(i===1?'cement':'glass',d,x+k*width/2,h,.112,t,depth,0x989487)
          if(i>1)for(const j of [-1,1])b.box('steel',d+j*depth/2,x+k*width/2,h,.118,t,.118,0xb2b4ae)
        }
      })
    }
    const axis=roomFrame(this.x+this.k*(cross?hall:u),this.d+this.k*(cross?v:hall),from,
      cross?this.k*way*HALF:this.k*way>0?0:PI)
    stackLift(this.ctx,{code,axis,depth,width:width-.366,door:1.208,rise:loft?loft-from:rise,
      glazed:!!loft,intermediate:loft?[{height:rise}]:undefined,
      labels:loft?['Subway mezzanine','Sutphin Blvd','LIRR & AirTrain JFK']:undefined})
    const block=cross?rect(v-width/2,v+width/2,u-depth/2,u+depth/2):rect(v-depth/2,v+depth/2,u-width/2,u+width/2)
    for(const h of stops)this.level(h,[],[block])
    return block
  }
}

export function overhead(b:Batch,d:number,x:number,way:number,street:string,back:string,
                         routes='EJZ',h=3.187,w=3.171,ada=false){
  const front=plate(b,'archer-exit-'+street+ada,1768,212,exitBoard(street,'',0,ada))
  const rear=plate(b,'archer-line-'+back+routes,1768,212,transferFace(back,routes))
  b.box('rubber',d,x,h-.632,w+.066,.426,.11,0x212225)
  for(const k of [-1,1]){
    b.box('steel',d,x+k*.408*w,h-.22,.037,.481,.036,0x5d5e59)
    b.face(k===way?front:rear,d-k*.061,x,h-.632,w,.386,k>0?0:PI)
  }
}
