// Remains over Van Sinderen and Snediker. Measure south from L22, on
// the Manhattan-bound running road, even when the player is on the
// other arm of the Y. Negative x is east on both journeys.
import {forkRail,forkStation} from '../nyc-canarsie-fork.ts'
import type {Course,Frame} from '../course.ts'
import {streetHeight} from '../nyc-land.ts'
import {smoothstep} from '../lines.ts'
import {oppositeOffset} from '../union.ts'
import {type Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {skeleton,bent} from './old-el.ts'
import {across,directions,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {spray} from './disused-finish.ts'

const iron=0x345355,web=0x486361,oxide=0x805435,rail=0xe5b446,stone=0x9c8973
const middle=-7.63,oldEdge=-13.49,liveEdge=-2.184

function island(b:Batch,a:number,z:number,x:number,h:number,fenced:boolean){
  const rng=random(Math.floor(a)),end=x+2.08
  const count=Math.ceil((z-a)/3.048)
  for(const k of directions){
    const v=x+k*2.03
    girder(b,a,z,v,.216,.246,1.378,iron)
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*(z-a)/count
      b.box('column',u,v,.247,.263,1.289,.084,i%7?iron:oxide)
    }
    if(fenced){
      const n=count*2
      for(let i=0;i<=n;i++)b.box('column',a+i*(z-a)/n,v,h+.473,.048,.946,.048,i%7?rail:0xb6883f)
      for(const y of [.41,.936])
        b.sweep('column',a,z,[[v-.026,h+y],[v,h+y+.026],[v+.026,h+y],[v,h+y-.026],[v-.026,h+y]],rail)
    }
  }
  for(let i=0;i<count;i++){
    const u=a+(i+.5)*(z-a)/count,l=(z-a)/count
    b.box('cement',u,x,h-.12,4.29,.24,l-.01,tint(stone,.76+.34*rng()))
    for(const k of directions)b.box('grime',u,x+k*1.95,h+.004,.33,.008,l-.012,i%6?0x998369:0x756553)
    across(b,u-l/2,x-2.07,end,.334,.264,1.048,iron)
  }
  across(b,z,x-2.07,end,.334,.264,1.048,iron)
}

function cabin(b:Batch,d:number,x:number,w:number,l:number){
  const y=1.105
  b.box(exteriorSkin(b,'siding'),d,x,y+1.238,w,2.476,l,0xcfc9b6)
  b.box('grime',d,x,y+2.564,w+.153,.196,l+.153,0x807e72)
  b.box('column',d,x,y+.108,w+.044,.203,l+.077,iron)
  for(const k of directions){
    b.box('column',d+k*l/2,x+w/2,y+1.415,.108,2.239,.112,web)
    b.box('column',d,x+k*w/2,y+2.411,.074,.109,l+.015,0xb1b0a2)
  }
  b.box('steel',d-l/2-.027,x,y+1.129,.996,2.202,.075,0x756f66)
  for(let i=0;i<7;i++)b.box('grime',d-l/2-.07,x,y+1.56+i*.038,.569,.029,.053,iron)
}

// A portion of the windscreen and its black station board are still
// visible beyond the centre island. The name predates today's "Av".
function screen(b:Batch){
  const key='snediker-fence'
  b.ownSign(key)
  if(!b.kit.has(key))b.kit.sign(key,canvasMap(3072,256,(p,w,h)=>{
    p.fillStyle='#2d3532';p.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      p.save();p.translate(i*512+16,-89+i%2*37);p.scale(.916,.79)
      spray(p,7048+i*947,i===4?.51:.85);p.restore()
    }
    for(let x=0;x<w;x+=13){
      p.fillStyle='#101b2199';p.fillRect(x,0,5,h)
      p.fillStyle='#677c703f';p.fillRect(x+1,0,2,h)
    }
    p.fillStyle='#08090c';p.fillRect(1229,57,398,81)
    p.fillStyle='#c6c5b9';p.fillRect(1231,63,394,2)
    p.font='bold 44px Helvetica, Arial, sans-serif'
    p.textAlign='center';p.fillText('Atlantic Avenue',1428,118)
  }),.85)
  const x=-1.883,y=2.55
  b.sweep('steel',325,363,[[x-.08,1.108],[x-.08,4.008],[x+.075,4.008],[x+.075,1.108]],iron,1,1.9)
  b.ribbon(key,0xffffff,20,(t,j)=>[b.coord(325+38*t,x+.084,1.112+j*2.876),t,j])
  for(let i=0;i<15;i++){
    const u=325+i*38/14
    b.box('column',u,x+.058,y,.18,2.989,.112,web)
  }
  for(const h of [1.238,2.152,4.043])
    b.sweep('column',325,363,[[x+.029,h-.041],[x+.136,h-.041],[x+.136,h+.041],[x+.029,h+.041]],web)
}

function east(c:Course,origin:number,u:number){
  const d=origin+c.dir*u
  return u<307?forkRail(c,d,true):c.dir<0?c.frame(d):c.place(d,oppositeOffset(c,d))
}

// Follow the bend around Atlantic Avenue on the outside of the new
// curve. The cut girders end in mid-air at the old south abutment.
const snediker=(u:number)=>-24.27-.127*(u-311)-.00104*Math.max(0,u-314)**2
  -6.16*(1-smoothstep(145,242,u))
const vanSinderen=()=>middle
function path(c:Course,origin:number,offset:(u:number)=>number,drop?:(u:number)=>number){
  const at=(u:number)=>{
    const p=east(c,origin,u),x=c.dir*offset(u)
    return {x:p.x-p.dz*x,z:p.z+p.dx*x,y:p.y-(drop?.(u)??0)}
  }
  return (u:number):Frame=>{
    const a=at(u-.228),z=at(u+.228),x=z.x-a.x,v=z.z-a.z,r=Math.hypot(x,v)
    return {...at(u),dx:x/r,dz:v/r,yaw:Math.atan2(-x,-v),pitch:Math.atan2(z.y-a.y,r)}
  }
}

// Retained crossheads carry two bands of open truss. The intervening
// turnouts and active yard leads are rendered by the Broadway hub.
function approaches(b:Batch,origin:number,lo:number,hi:number){
  const c=b.course
  const run=(start:number,stop:number,width:number,offset:(u:number)=>number,drop?:(u:number)=>number)=>{
    const a=Math.max(lo,start),z=Math.min(hi,stop)
    if(a>=z)return
    b.onRail(path(c,origin,offset,drop),()=>{
      skeleton(b,a,z,-width/2,width/2,web)
      for(let d=start+5;d<z;d+=13.716)if(d>=a){
        const y=streetHeight(c,origin+c.dir*d)+(drop?.(d)??0)
        if(d>206)bent(b,d,-width*.415,width*.415,y,iron)
        else across(b,d,-width*.66,width*.66,-1.428,.609,.636,iron)
      }
    })
  }
  run(146,311,7.72,snediker)
  run(225,311,3.86,u=>snediker(u)+5.79)
  run(217,311,3.86,()=>-4.114)
  run(254,311,3.86,()=>-7.974)
  run(275,311,3.86,()=>-11.834)
  // Descending chord visible in the vee, west of the high road.
  run(109,236,7.72,u=>6.14+11.39*(1-smoothstep(117,235,u)),u=>4.8*(1-smoothstep(93,236,u)))
}

export function fultonEl(b:Batch,a:number,z:number){
  const c=b.course,st=forkStation(c)
  if(!st)return
  const origin=st.d,lo=(c.dir>0?a-origin:origin-z),hi=lo+z-a
  if(hi<=109||lo>=842)return
  const at=(u:number)=>origin+c.dir*u>=a&&origin+c.dir*u<z
  const floor=(u:number)=>streetHeight(c,origin+c.dir*u)
  if(lo<311)approaches(b,origin,lo,hi)
  if(hi>311&&lo<378)b.onRail(path(c,origin,snediker),()=>{
    const start=Math.max(lo,311),end=Math.min(hi,378)
    for(const k of directions)skeleton(b,start,end,k*3.86-1.93,k*3.86+1.93,web,true)
    for(const d of [313,319,366,377])if(at(d))bent(b,d,-5.6,5.6,floor(d),iron)
    if(at(344)){
      island(b,315,377.8,0,1.108,false)
      screen(b)
      cabin(b,363.8,0,1.818,5.531)
      for(const d of [317.2,376.9])for(const k of directions){
        const x=k*2.044
        b.box('column',d,x,1.607,.051,.99,.055,rail)
        b.box('column',d,x,2.086,.051,.055,1.97,rail)
      }
    }
  })
  if(hi<=311)return
  b.onRail(path(c,origin,vanSinderen),()=>{
    const start=Math.max(lo,311),end=Math.min(hi,842)
    const panel=(a:number,z:number,l:number,r:number)=>{
      if(z>start&&a<end)skeleton(b,Math.max(start,a),Math.min(end,z),l-middle,r-middle,iron,true)
    }
    panel(311,478,oldEdge,oldEdge+3.86)
    panel(311,478,liveEdge-3.86,liveEdge)
    panel(478,842,oldEdge+3.86,liveEdge)
    for(let u=315;u<end;u+=13.716)if(u>=start){
      if(u>319&&u<367)continue
      bent(b,u,(u<478?oldEdge:oldEdge+3.86)-middle+.43,liveEdge-middle-.437,floor(u),iron)
    }
    if(at(343)){
      island(b,310.8,381,0,1.108,true)
      // Closed fare control over the avenue, below the exposed platforms.
      b.box('column',343.6,-6.2,-1.94,24.53,.23,64.8,web)
      b.box('cement',344,-6.15,-3.658,24.24,3.134,63.4,0x867b6b)
      for(const u of [313.5,374.4])b.box('column',u,-6.15,-5.166,24.65,.55,1.317,iron)
    }
    if(at(407)){
      island(b,381,435,0,1.108,true)
      cabin(b,395,0,2.87,5.902)
    }
    if(at(462)){
      island(b,435,477,0,1.108,true)
      for(let i=0;i<7;i++){
        const u=477.15+.298*i,y=1.108-(i+1)*.186
        b.box('grime',u,0,y-.084,3.962,.169,.305,0x956646)
        for(const k of directions){
          const x=k*1.923
          b.box('column',u,x,y+.393,.056,1.032,.061,rail)
          b.rod('column',b.coord(u-.15,x,y+.997),b.coord(u+.15,x,y+.811),.036,rail)
          b.rod('column',b.coord(u-.15,x,y-.085),b.coord(u+.15,x,y-.271),.148,iron,.197)
        }
      }
      b.box('steel',480,0,-.278,3.962,.168,1.82,web)
      for(const h of [.215,.737])b.box('column',480.88,0,h,3.951,.051,.059,rail)
      for(const k of directions){
        const x=k*1.923
        b.box('column',480.88,x,.191,.063,1.116,.063,rail)
        b.box('column',479.91,x,.737,.059,.051,1.947,rail)
      }
    }
  })
}
