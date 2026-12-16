// Enclosed portions of the street approaches, up to the sidewalk rail.
import {type Batch,HALF,PI,type ProfilePoint} from './geometry.ts'
import type {Rect} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {center,slab} from './atlas-sas-layout.ts'
import type {Run} from './archer-gallery.ts'
import {type ArcherHall,segments} from './archer-hall.ts'
import {archerCanopy,archerMaterial} from './archer-materials.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'

const iron=0x33483f,silver=0xabaaa3,concrete=0x9e9c95
const sides=[-1,1]

function entrance(b:Batch,id:string){
  const terminal=id==='G05',airport=id==='G06'
  const name=terminal?'Jamaica Center –':airport?'Sutphin Blvd–Archer Av':'Jamaica–Van Wyck'
  const second=terminal?'York College Station':airport?'JFK Airport Station':'Station'
  return plate(b,'archer-street-'+id,960,421,(p,w,h)=>{
    p.fillStyle='#141619';p.fillRect(0,0,w,h)
    p.fillStyle='#f1f0eb';p.fillRect(0,23,w,6)
    label(p,name,28,94,91,w-53)
    label(p,second,28,188,91,w-53)
    for(const [i,r] of (airport||terminal?['E','J','Z']:['E']).entries())drawBullet(p,r,97+159*i,325,72)
  })
}

function guard(b:Batch,a:number,z:number,x:number,h:number,green=false){
  const n=Math.max(1,Math.ceil((z-a)/(green?.167:.193)))
  const color=green?iron:0x696b65
  for(let i=0;i<=n;i++){
    const w=i%9&&i!==n?.031:.071
    b.box('column',a+(z-a)*i/n,x,h+.581,w,1.162,w,color)
  }
  b.box('column',center(a,z),x,h+.126,.111,.181,z-a+.044,color)
  b.box(green?'column':'steel',center(a,z),x,h+1.172,.102,.097,z-a+.065,green?iron:silver)
}

// A translucent barrel canopy with individual ribs above the bus bays.
function canopy(b:Batch,q:Rect){
  const {a,z,l,r}=q,span=r-l,n=Math.ceil(span/4.82)
  for(let j=0;j<n;j++){
    const m=span/n/2,u=l+(j+.5)*span/n
    const profile:ProfilePoint[]=[]
    for(let i=0;i<=16;i++){
      const t=i*Math.PI/16
      profile.push([u-m*Math.cos(t),3.13+Math.sin(t)*1.549])
    }
    b.sweep(archerCanopy(b),a,z,profile,0xecefe6,2.13,2.54)
    for(let d=a;d<z+.01;d+=2.13){
      for(let i=1;i<profile.length;i++){
        const [x,y]=profile[i-1],[v,h]=profile[i]
        b.rod('column',b.coord(d,x,y-.054),b.coord(d,v,h-.054),.066,0x363b38)
      }
    }
    for(const k of sides){
      b.box('column',center(a,z),u+k*(m-.048),3.091,.137,.219,z-a,0x3a4041)
      for(let d=a+.71;d<z;d+=4.26)
        b.box('lamp',d,u+k*(m-.129),2.993,.112,.064,1.174,0xfff5cf)
    }
  }
}

function deck(b:Batch,q:Rect,holes:Rect[],stone:number){
  const tile=ceramic(b,'square')
  slab(q,holes,(a,z,l,r)=>{
    b.sweep(tile,a,z,[[l,0],[r,0]],stone,2.31)
    b.sweep('cement',a,z,[[l,-.181],[r,-.181]],0x8b887d)
  })
}

type Roof='brick'|'pavilion'|'terminal'|'railroad'|'open'
export class ArcherExit{
  readonly hall:ArcherHall
  readonly q:Rect
  readonly top:number
  private holes:Rect[]=[]
  private shafts:Rect[]=[]
  private returns:{area:Rect;h:number}[]=[]
  private stairHeads:{area:Rect;cross:boolean;way:number;upper:boolean}[]=[]
  constructor(hall:ArcherHall,q:Rect,rise:number){
    this.hall=hall;this.q=q
    hall.openings.push(q)
    this.top=hall.h+rise
  }
  flight(plan:Omit<Run,'from'|'rise'>,from=this.hall.h,to=this.top){
    const {area,finish}=this.hall.g.run({...plan,from,rise:to-from})
    this.holes.push(area)
    this.stairHeads.push({area,cross:!!plan.cross,way:plan.way,upper:to===this.top})
    return {area,finish}
  }
  lift(code:string,v:number,u:number,way:number,cross=false,loft?:number){
    const {g,h}=this.hall
    const opening=g.elevator(code,v,u,way,h,this.top-h,loft?'LIRR • AirTrain':'To street',cross,loft)
    this.holes.push(opening)
    this.shafts.push(opening)
    return opening
  }
  landing(q:Rect,h:number){
    const {g}=this.hall
    g.plane(h,b=>deck(b,q,[],concrete))
    g.level(h,[q])
    this.holes.push(q)
    this.returns.push({area:q,h})
  }
  // Walk the outside edges of the continuous opening. The landing must
  // have rails above and below, with gaps where either flight joins it.
  private perimeter(roof:Roof){
    const {top,hall:{g,h},stairHeads}=this
    const edges=stairHeads.map(s=>s.area).concat(this.returns.map(p=>p.area))
    const open=roof==='open',sutphin=g.ctx.id==='G06'
    const edge=(b:Batch,a:number,z:number,x:number,cap:boolean,mid:boolean)=>{
      if(open&&!mid){
        // The wall behind the entrance stops above the lower portal.
        const bottom=h-top+(cap?3.09:0)
        const high=sutphin?1.093:.146
        const tile=archerMaterial(b,sutphin?'check':g.ctx.id==='G07'?'amber':'bronze')
        b.sweep(tile,a,z,[[x,bottom,.69],[x,-.977,1.13],[x,high,.97]],0xfffcf1,1.2192)
        b.box('steel',center(a,z),x,high,.224,.079,z-a+.051,silver)
        if(sutphin){
          if(z-a>3){
            const key=entrance(b,'G06')
            for(const k of sides)b.face(key,center(a,z),x+k*.027,.608,1.793,.772,k*HALF)
          }
          return
        }
      }
      guard(b,a,z,x,0,open)
    }
    const rail=(area:Rect,y:number,mid:boolean)=>{
      const {a,z,l,r}=area
      const stair=stairHeads.find(p=>p.area===area)
      for(const k of sides){
        const u=k>0?r:l,v=k>0?z:a
        if(!stair?.upper||!stair.cross||stair.way!==k){
          const spans=edges.filter(q=>q!==area&&Math.abs((k>0?q.l:q.r)-u)<.001)
          for(const [p,t] of segments(a,z,spans.map(q=>[q.a,q.z])))
            g.plane(y,b=>edge(b,p,t,u,!!stair?.cross,mid))
        }
        if(!stair?.upper||stair.cross||stair.way!==k){
          const spans=edges.filter(q=>q!==area&&Math.abs((k>0?q.a:q.z)-v)<.001)
          for(const [p,t] of segments(l,r,spans.map(q=>[q.l,q.r])))
            g.cross(y,v,b=>edge(b,p,t,0,!stair?.cross,mid))
        }
      }
    }
    for(const area of edges)rail(area,top,false)
    for(const {area,h} of this.returns)rail(area,h,true)
  }
  finish(roof:Roof){
    const {q,top,hall:{g,h}}=this
    const {a,z,l,r}=q,mid=center(a,z),id=g.ctx.id
    const color=id==='G06'?'check':id==='G07'?'amber':'bronze'
    const base=h+3.19,height=top-base
    const wall=(b:Batch,lo:number,hi:number,at:number,k:number)=>{
      b.sweep(archerMaterial(b,color),lo,hi,[[at,0,.822],[at,height,1.138]],0xfefae9,1.2192,1.92)
      b.box('cement',center(lo,hi),at,.139,.21,.278,hi-lo,0xa6a39a)
      b.box('base',center(lo,hi),at,height-.121,.21,.252,hi-lo,0x58534a)
      const n=Math.ceil((hi-lo)/1.524)
      for(let i=0;i<n;i++)b.box('lamp',lo+(i+.5)*(hi-lo)/n,at-k*.109,.027,.161,.092,(hi-lo)/n-.112,0xffefce)
    }
    const topBlocks:Rect[]=[...this.holes]
    for(const k of sides){
      const u=k<0?l:r,v=k<0?a:z
      g.plane(base,b=>wall(b,a,z,u,k))
      g.cross(base,v,b=>wall(b,l,r,0,-k))
      if(roof==='pavilion'||roof==='terminal')g.plane(top,b=>guard(b,a,z,u,0))
      if(roof==='pavilion')g.cross(top,v,b=>guard(b,l,r,0,0))
    }
    this.perimeter(roof)
    const openings=this.stairHeads.filter(p=>p.upper)
    // Remove the padding only across the head of a stair. The shaft
    // registry already guards the two side walls at the top landing.
    for(const {area} of openings)topBlocks.splice(topBlocks.indexOf(area),1)
    g.plane(top,b=>{
      deck(b,q,this.holes,0xaea8a0)
      if(roof==='pavilion'||roof==='terminal')canopy(b,q)
      if(roof==='railroad'){
        slab(q,this.shafts,(p,t,x,u)=>{
          b.sweep('cement',p,t,[[x,4.215],[u,4.215]],0x867f73,2.243)
          for(let d=p+.752;d<t-.244;d+=2.185){
            b.box('column',d,center(x,u),4.027,u-x,.389,.097,0x4b513e)
            for(const y of [3.813,4.199])b.box('steel',d,center(x,u),y,u-x,.047,.327,0x656e5d)
          }
        })
      }
      if(roof==='brick')return
      const sign=entrance(b,id)
      for(const k of sides){
        const x=k<0?l:r
        if(roof==='open')continue
        b.box('column',mid,x,.719,.082,.886,2.024,iron)
        for(const j of sides)b.face(sign,mid,x+j*.048,.723,1.971,.855,j*HALF)
        const n=Math.ceil((z-a)/3.246)
        for(let i=0;i<=n;i++){
          const d=a+(z-a)*i/n
          b.box('column',d,x,1.562,.119,3.124,.126,0x474e49)
          b.box('steel',d,x,.208,.184,.416,.181,silver)
          if(i<n&&roof==='pavilion')b.box('glass',d+(z-a)/n/2,x,2.089,.036,1.863,(z-a)/n-.113,0xb8d2d4)
        }
      }
    })
    g.level(top,[rect(a+.296,z-.296,l+.296,r-.296)],topBlocks)
  }
}

export function airportPlaque(b:Batch,d:number,x:number){
  const key=plate(b,'archer-jfk-link',1430,242,(p,w,h)=>{
    p.fillStyle='#202122';p.fillRect(0,0,w,h)
    p.fillStyle='#fdcf42';p.fillRect(0,0,253,h)
    p.fillStyle='#2a5280'
    p.beginPath()
    for(const [x,y] of [[19,116],[66,110],[89,46],[111,46],[101,109],[173,102],[204,67],[216,67],
      [207,120],[216,163],[204,163],[173,136],[100,131],[111,198],[89,198],[65,128],[19,121]])p.lineTo(x,y)
    p.fill()
    label(p,'AirTrain JFK',285,68,101,w-303)
    label(p,'LIRR Jamaica Station',285,175,101,w-305)
  })
  b.box('rubber',d,x,2.629,3.147,.561,.119,0x202020)
  b.face(key,d-.064,x,2.629,3.113,.526,0)
  b.face(key,d+.064,x,2.629,3.113,.526,PI)
}
