import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {type Batch,tint} from './geometry.ts'
import {paint,green,trim,steel,bright,black,concrete} from './willets-point-plan.ts'

// All of these pieces use the current rail frame. Grades are given as the
// true height change in increasing d, including on the west-facing ramps.
export function slab(b:Batch,a:number,z:number,l:number,r:number,y:number,h:number,
  color=concrete,rise=0,key='base'){
  const pitch=Math.atan2(rise,z-a)
  b.box(key,(a+z)/2,(l+r)/2,y+rise*.5-h/(2*Math.cos(pitch)),r-l,h,
    Math.hypot(z-a,rise),color,0,pitch)
}

export function floor(state:Layout,b:Batch,q:Axis,a:number,z:number,l:number,r:number,color=concrete){
  const rect=box(q,a,z,l,r)
  state.rooms.push(rect)
  a=rect.a;z=rect.z;l=rect.l;r=rect.r
  run(state,b,q,()=>{
    slab(b,a,z,l,r,0,.223,color)
    const n=Math.max(1,Math.round((z-a)/2.032))
    for(let i=1;i<n;i++)b.box('paint',a+i*(z-a)/n,(l+r)*.5,-.003,r-l,.008,.015,0x635e56)
    for(const x of [l+.14,r-.14])b.box('column',(a+z)/2,x,-.306,.22,.292,z-a,green)
  })
}

export function column(b:Batch,d:number,x:number,y:number,h:number,fine=false,thick=.26){
  const mid=y+h/2
  b.box('column',d,x,mid,thick,h,.042,green)
  for(const k of [-1,1]){
    b.box('column',d+thick*k*.428,x,mid,thick,h,.043,paint)
    b.box('paint',d+thick*k*.428,x+thick*.461,mid,.023,h,.049,trim)
    if(fine)for(const edge of [-1,1])for(let i=0;i<6;i++)
      b.box('steel',d+thick*k*.519,x+edge*thick*.304,y+.447+i*(h-.83)/5,.038,.041,.016,trim)
  }
  b.box('column',d,x,y+.15,thick+.052,.304,thick+.043,paint)
  for(const k of [y+.298,y+.03,y+h-.095])b.box('steel',d,x,k,thick+.086,.046,thick+.098,trim)
  b.box('column',d,x,y+h-.036,thick+.174,.082,thick+.203,paint)
}

export function brace(b:Batch,d:number,x:number,y:number,to:number,color=paint){
  const a=b.coord(d,x,y-.62),z=b.coord(d,x+to,y-.067)
  b.rod('column',a,z,.048,color,.12)
  b.rod('steel',a.clone().setY(a.y+.083),z.clone().setY(z.y+.083),.021,trim,.147)
}

export function tubes(b:Batch,a:number,z:number,x:number,h:number,pitch=2.438,shade=0xfff9e9){
  b.box('column',(a+z)*.5,x,h+.026,.2,.083,z-a,black)
  const n=Math.ceil((z-a)/pitch)
  const w=(z-a)/n
  for(let i=0;i<n;i++){
    const d=a+w*i
    for(const k of [-1,1])b.box('lamp',d+w*.5,x+k*.042,h-.045,.061,.046,w-.11,
      i%7===3?0xf0f9ff:shade)
    b.box('paint',d+.024,x,h-.03,.179,.116,.054,steel)
  }
}

// Tubular handrail with toe board and pickets. The stair and gallery
// parapets have two rows of thinner rails between them.
export function guard(b:Batch,a:number,z:number,x:number,y=0,rise=0,pickets=false,color=steel){
  const n=Math.ceil((z-a)/(pickets?.245:1.504))
  for(let i=0;i<=n;i++){
    const d=a+(z-a)*i/n,h=y+rise*i/n
    b.pole('paint',d,x,h+.573,i%6===0||!pickets?.038:.018,1.128,color)
  }
  for(const h of pickets?[.153,1.11]:[.146,.469,.807,1.11])
    b.rod('paint',b.coord(a,x,y+h),b.coord(z,x,y+h+rise),h>1?.046:.024,color)
}

export function handrail(b:Batch,a:number,z:number,x:number,y:number,rise:number){
  const n=Math.ceil((z-a)/1.524)
  for(let i=0;i<=n;i++)b.pole('steel',a+(z-a)*i/n,x,y+rise*i/n+.464,.032,.961,steel)
  for(const h of [.48,.949])b.rod('steel',b.coord(a,x,y+h),b.coord(z,x,y+h+rise),.033,bright)
}

// Each lane has its own width in the walk mesh so that cross-traffic
// cannot pass through one of the brass or stainless-steel divider rails.
export function flight(state:Layout,b:Batch,q:Axis,a:number,z:number,x:number,w:number,
  y:number,rise:number,count=1,steps=false,color=concrete){
  const {main}=state
  const l=x-w*.5,r=x+w*.5,ascent=Math.sign(rise),height=Math.abs(rise)
  for(let i=0;i<count;i++)main.flights.push({axis:q,ctx:main.ctx[0],from:q.h+y,to:q.h+y+rise,
    o:{a,z,l:l+w*i/count,r:l+w*(i+1)/count,rise:height,ramp:!steps,ascent,opening:'up'}})
  run(state,b,q,()=>{
    const n=Math.round(height/.33)
    const rail=(s:number,t:number,h:number,dh:number)=>{
      for(let i=0;i<=count;i++)handrail(b,s,t,l+w*i/count,h,dh)
    }
    if(!steps){
      slab(b,a,z,l,r,y,.255,color,rise)
      rail(a,z,y,rise)
      for(let d=a+.23;d<z;d+=.412){
        const h=y+rise*(d-a)/(z-a)
        b.box('paint',d,x,h,w,.009,.017,tint(color,.626),0,Math.atan2(rise,z-a))
      }
    }else{
      const part=(z-a-1.16)/2
      for(const k of [0,1]){
        const p=a+k*(part+1.16),base=y+k*rise/2
        for(let i=0;i<n;i++){
          const d=p+part*i/n,h=base+(i+(rise>0?1:0))*rise/(2*n)
          slab(b,d,d+part/n,l,r,h,.202,color)
          b.box('steel',d+part/n*(rise>0?.132:.868),x,h+.002,w,.005,.048,black)
        }
        rail(p,p+part,base,rise/2)
        slab(b,p,p+part,l,r,base-.055,.235,green,rise/2)
      }
      slab(b,a+part,z-part,l,r,y+rise/2,.303,color)
      rail(a+part,z-part,y+rise/2,0)
    }
    for(const edge of [l,r]){
      slab(b,a,z,edge-.12,edge+.12,y-.213,.49,paint,rise,'column')
      guard(b,a,z,edge,y,rise,true,paint)
    }
  })
}
