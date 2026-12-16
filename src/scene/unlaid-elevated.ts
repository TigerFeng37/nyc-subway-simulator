// Unlike an idle service track, these elevated bays have no rail. Span
// the street with open bracing and put the short tie panels over the
// actual stair landings, where the station has a concrete trough.
import {vacantCenter} from '../nyc-unlaid.ts'
import {clamp} from '../lines.ts'
import {random,tint,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {across,bay,directions,girder} from './outdoor-members.ts'

function equipment(b:Batch,d:number,x:number){
  const zinc=0x82877d,steel=0x425651
  b.box('column',d,x,-.09,2.93,.411,8.84,steel)
  b.box('grime',d,x,1.217,2.54,2.224,8.202,zinc)
  b.box('column',d,x,2.381,2.786,.161,8.527,0x707165)
  for(const s of directions){
    const l=x+s*1.308
    b.box('column',d,l,.31,.109,.271,8.32,steel)
    for(let i=-3;i<=3;i++)b.box('steel',d+i*1.171,l,1.318,.053,1.986,.061,0x8c8f81)
    for(const z of [-2.924,2.924]){
      b.box('column',d+z,l,1.727,.086,.534,.782,0x303733)
      for(let j=0;j<6;j++)b.box('steel',d+z,l+s*.057,1.53+j*.079,.051,.028,.79,zinc)
    }
    b.box('column',d+s*4.12,x,1.143,1.071,2.09,.071,0x545e55)
    b.box('steel',d+s*4.197,x-.341,1.079,.162,.036,.077,0xac985d)
  }
}

// Short riveted webs between the Fulton Street running roads. The
// Chestnut incline used to leave this structure to the south. Its
// projecting span, like the rails at Van Siclen, has been dismantled.
export function fultonWeb(b:Batch,a:number,z:number,station:number,chestnut:boolean,rails:(d:number)=>number[]){
  const c=b.course,k=c.dir*(chestnut?1:-1),first=chestnut?123.5:146.8
  const count=chestnut?18:9,last=first+bay*count
  const lo=Math.max(first,k*((k>0?a:z)-station)),hi=Math.min(last,k*((k>0?z:a)-station))
  if(hi<=lo)return
  const edge=chestnut?0x70877e:0x55716c,steel=0x516d62,oxide=0x6a4834
  b.onRail(u=>{
    const d=station+k*u,[x,y]=rails(d),p=c.place(d,(x+y)/2)
    return {...p,dx:p.dx*k,dz:p.dz*k,yaw:p.yaw+(k<0?Math.PI:0)}
  },()=>{
    for(const s of directions)girder(b,lo,hi,1.128*s,-.684,.319,.86,edge)
    for(let i=0;i<count;i++){
      const u=first+bay*i
      if(u<lo||u>=hi)continue
      const x=1.127,h=-.36
      for(const s of directions){
        for(const t of [0,bay*.5]){
          const y=s*x
          b.rod('column',b.coord(u+t,y,h),b.coord(u+t+bay/2,-y,h-.034*s),.053,steel,.108)
          b.box('column',u+t,y,-.24,.327,.031,.384,i%7?edge:oxide)
          for(const j of directions)b.box('column',u+t+j*.127,y,-.219,.045,.036,.045,0x424a3a)
        }
      }
      if(i%3===0)across(b,u,-2.984,2.984,-.722,.288,.821,steel)
    }
  })
}

export function openCenter(ctx:BayContext,c:number){
  const {b,id,plan:{a,z,rails},north}=ctx
  const line=vacantCenter(id)
  if(!line||line==='classon')return
  const x=(rails[0]+rails[1])/2,h=-.65
  for(let i=0,d=a;d<z;i++,d+=bay){
    const next=Math.min(z,d+bay)
    if(next-d<.13)break
    b.box('column',d,x,h,6.317,.335,.186,c)
    for(const k of directions){
      const u=x+k*1.76
      b.rod('column',b.coord(d,u,h-.124),b.coord(next,2*x-u,h-.124),.047,c,.104)
      if(i%2===0)b.box('steel',d,u,h+.118,.416,.172,.371,0x685e46)
    }
  }
  // Locations are indexed from the physical ends, independent of direction.
  const panels:number[]=[]
  for(const o of ctx.openings){
    if(o.opening!=='down'||!o.ascent||o.entry===false)continue
    const d=clamp((o.ascent>0?o.a:o.z)-o.ascent*2.841,a+6.93,z-6.93)
    if(panels.every(n=>Math.abs(n-d)>14))panels.push(d)
  }
  if(!panels.length)panels.push((a+z)/2)
  const rng=random(13*id.charCodeAt(2))
  for(const d of panels){
    const lo=d-6.858,hi=d+6.858
    for(const k of directions)girder(b,lo,hi,x+k*1.28,h,.234,.539,c)
    b.sweep('cement',lo,hi,[[x-1.524,-.594],[x-1.524,-.251],[x+1.524,-.251],[x+1.524,-.594],
      [x-1.524,-.594]],0x8c8979,1.52)
    if(line==='livonia')for(let i=0;i<21;i++){
      const at=d+north*(i-10)*.645
      b.box('sleeper',at,x,-.237,2.73,.149,.213,tint(0x574331,.79+rng()*.54))
    }
    if(line==='jamaica')for(const k of directions)
      b.sweep('rubber',lo,hi,[[x+k*1.45,-.25],[x+k*1.45,-.135],[x+k*1.38,-.135]],0x41382d)
  }
  if(id==='253'||id==='255'){
    const d=(a+z)/2+north*(id==='253'?-51:45)
    if(panels.every(n=>Math.abs(n-d)>12))equipment(b,d,x)
  }
}
