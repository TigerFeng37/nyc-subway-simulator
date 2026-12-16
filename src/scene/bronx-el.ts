// Work on the southward axis, midway between the running tracks. The
// older junctions have opposite profiles. The Westchester steel rises above
// the subway incline. The Ninth Av leads drop under the Jerome locals.
import type {Batch} from './geometry.ts'
import {elGap,elGapTracks,gunHillOrigin,gunHillPitch} from '../nyc-unlaid.ts'
import {jackson} from '../nyc-white-plains.ts'
import {streetHeight} from '../nyc-land.ts'
import {mix,smoothstep} from '../lines.ts'
import {across,center,directions,girder,knee} from './outdoor-members.ts'

const green=0x3b655f,shadow=0x2f4c4c,oxidized=0x724634,accent=0x5a7974
const spacing=15.24

function westchester(b:Batch,ground:(u:number)=>number){
  const {start:a,end:z}=jackson
  const head=(u:number)=>-.227+.043*(u-a)
  // Exposed, deep green plate webs. Stiffeners are raised off the
  // face. Narrow missing sections reveal the cross members behind.
  b.grade(head,()=>{
    for(const k of directions)for(const x of [k*1.132,k*2.656]){
      girder(b,a,z,x,-.522,.406,1.044,green)
      for(let j=0;j<=54;j++){
        const u=a+(z-a)*j/54
        b.box('column',u,x,-.506,.316,.998,.073,j%9===2?shadow:accent)
        b.box('column',u,x,-.437,.347,.875,.039,green)
        for(const v of [-.21,-.804])
          b.rivet(u,x+.164*k,v,j%7===1?oxidized:shadow,0,.029)
      }
    }
    for(let i=0;i<27;i++){
      const lo=a+i*5.08,hi=lo+5.08
      if(i%3)across(b,lo,-2.784,2.784,-.706,.189,.43,shadow)
      for(const k of directions)
        b.rod('column',b.coord(lo,k*2.531,-.49),b.coord(hi,-k*2.531,-.592),.054,shadow,.087)
    }
  })
  for(let i=0;i<=9;i++){
    const d=a+i*spacing,h=head(d)-.843
    const low=Math.min(-.37,ground(d))-.381
    // A frame over each pair of posts, with a deep curved haunch.
    across(b,d,-3.143,3.143,h,.454,.751,green)
    for(const k of directions){
      const x=2.891*k
      b.box('column',d,x,center(low,h),.353,h-low,.441,green)
      b.box('column',d,x,h-.28,.453,.763,.593,accent)
      b.box('column',d,x,low+.25,.61,.409,.683,shadow)
      if(h-low>1.1)knee(b,d,x,x-k*1.641,h-.144,Math.min(1.39,h-low-.52),green,true)
      // Battered splice plates facing the passing trains.
      for(const j of directions){
        b.box('column',d+j*.217,x,center(low,h),.425,h-low,.045,shadow)
        b.box('column',d+j*.158,x+k*.188,h-.033,.042,.855,.175,green)
        for(let t=0;t<4;t++)b.rivet(d+j*.169,x+k*.209,h+.254-t*.186,shadow,0,.029)
      }
    }
  }
}

function polo(b:Batch,lo:number,hi:number,ground:(u:number)=>number){
  const a=Math.max(255,lo),z=Math.min(697,hi)
  if(z-a<.001)return
  const top=(u:number)=>-.397-4.975*smoothstep(296,598,u)
  for(const k of directions){
    // An open slot on either side of the centre road. Its empty
    // stringers descend in the shadow of the heavy cross girders.
    const x=k*3.86
    b.grade(top,()=>{
      for(const j of directions)girder(b,a,z,x+j*.778,-.331,.297,.641,shadow)
      for(let i=Math.ceil((a-255)/4.572);255+i*4.572<z;i++){
        const u=255+i*4.572
        across(b,u,x-1.28,x+1.28,-.47,.219,.337,i%5?green:oxidized)
        if(u+4.572<=697)b.rod('column',b.coord(u,x-.794,-.416),b.coord(u+4.572,x+.794,-.473),.058,shadow,.086)
      }
    })
    // A grated walk along the void, separate from the side catwalks
    // of the operational line. Taper in before the local rails turn.
    const end=Math.min(651,z)
    if(end>a){
      const v=x-k*1.765
      for(let j=-1;j<=1;j++){
        const u=v+j*.192
        b.sweep('steel',a,end,[[u-.085,-.13],[u+.085,-.13],[u+.085,-.172]],0x8c9388,1,2)
      }
      for(const y of [.37,.881]){
        const t=v+k*.331
        b.sweep('column',a,end,[[t-.027,y],[t,y+.033],[t+.027,y],[t,y-.033],[t-.027,y]],green)
      }
      for(let i=Math.ceil((a-255)/3.048);255+i*3.048<end;i++){
        const d=255+i*3.048
        b.box('column',d,v+k*.331,.21,.063,1.392,.066,i%11?green:oxidized)
        b.box('column',d,v-k*.41,-.393,1.78,.163,.147,shadow)
      }
    }
  }
  for(let i=Math.ceil((a-255)/spacing);255+i*spacing<z;i++){
    const u=255+i*spacing,y=top(u)-.824,floor=ground(u)-.17
    across(b,u,-5.481,5.481,y,.443,.477,green)
    for(const k of directions){
      const x=k*5.122
      b.box('column',u,x,center(floor,y),.359,y-floor,.389,green)
      b.box('cement',u,x,floor+.309,.699,.811,.772,0x888278)
      knee(b,u,x,x-k*1.329,y-.081,Math.min(1.24,y-floor-.19),shadow)
    }
  }
  // The last bent is skewed round towards the stadium at River Av.
  if(a<=696&&z>696)for(const k of directions){
    for(const j of directions)b.rod('column',b.coord(696,k*3.86+j*.778,-5.685),
      b.coord(717.53,k*3.86+j*.778+2.56,-5.697),.337,shadow,.312)
    across(b,717.53,k*3.86+1.32,k*3.86+3.8,-5.983,.5,.55,green)
  }
}

export function formerIrt(b:Batch,a:number,z:number){
  const c=b.course,site=elGap(c)
  const hill=gunHillOrigin(c)
  if(hill!==undefined)thirdAvenue(b,hill,a,z)
  if(!site)return
  const {mark,kind}=site,k=c.dir
  const lo=((k>0?a:z)-mark)*k,hi=((k>0?z:a)-mark)*k
  const west=kind==='westchester'
  if(west?lo>jackson.center||hi<=jackson.center:lo>=697||hi<=255)return
  const along=(u:number)=>mark+k*u
  const frame=(u:number)=>{
    const d=along(u),p=c.frame(d),roads=elGapTracks(c,d,d)!
    const x=mix(roads[0],roads[roads.length-1],.5)
    return {...p,x:p.x-p.dz*x,z:p.z+p.dx*x,dx:p.dx*k,dz:p.dz*k,yaw:p.yaw+(k<0?Math.PI:0)}
  }
  const floor=(u:number)=>streetHeight(c,along(u))
  b.onRail(frame,()=>west?westchester(b,floor):polo(b,lo,hi,floor))
}

// Exposed green diaphragms at the north ends of the Gun Hill platforms.
// The stairs, station house and rebuilt crossunder occupy the old lower
// platform area. End the surviving longitudinal steel below the islands.
function thirdAvenue(b:Batch,origin:number,lo:number,hi:number){
  const c=b.course,k=-c.dir,along=(u:number)=>origin+k*u
  const start=Math.max(64,((k>0?lo:hi)-origin)*k)
  const end=Math.min(362,((k>0?hi:lo)-origin)*k)
  if(end<=start)return
  const web=0x42675e,brace=0x81978a,plate=0x36564f,ochre=0xceb276
  const level=(u:number)=>-.392-5.33*(1-smoothstep(70,280,u))
  const frame=(u:number)=>{
    const p=c.frame(along(u)),x=-gunHillPitch(u)
    return {...p,x:p.x-p.dz*x,z:p.z+p.dx*x,dx:p.dx*k,dz:p.dz*k,yaw:p.yaw+(k<0?Math.PI:0)}
  }
  b.onRail(frame,()=>{
    for(const side of directions){
      const x=side*3.924
      b.grade(level,()=>{
        for(const j of directions)girder(b,start,end,x+j*.802,-.411,.321,.822,plate)
        // The inclined faces are bare. Transverse stiffeners continue
        // under the later open grating at the top.
        for(let i=Math.ceil((start-64)/4.572);64+i*4.572<end;i++){
          const u=64+i*4.572
          across(b,u,x-1.317,x+1.317,-.349,.236,.451,i%7?web:oxidized)
          if(u+4.572<362)b.rod('column',b.coord(u,x-.72,-.327),b.coord(u+4.572,x+.72,-.327),.059,brace,.093)
        }
      })
      const a=Math.max(start,80.05)
      if(a>=end)continue
      for(const j of directions){
        const v=x+j*1.847
        girder(b,a,end,v,-.644,.32,1.077,web)
        b.sweep('column',a,end,[[v-.133,-.062],[v+.133,-.062],[v+.133,-.117],[v-.133,-.117]],brace)
      }
      for(let i=Math.ceil((a-80.05)/4.572);80.05+i*4.572<end;i++){
        const u=80.05+i*4.572,v=Math.min(u+4.572,362)
        const color=i%9?brace:oxidized
        across(b,u,x-1.891,x+1.891,-.323,.171,.421,web)
        for(const j of directions){
          b.rod('column',b.coord(u,x+1.809*j,-.158),b.coord(v,x-1.809*j,-.158),.153,color,.058)
          b.box('column',u,x+1.736*j,-.15,.376,.116,.366,color)
        }
        b.box('steel',(u+v)/2,x,-.11,.368,.064,.372,web)
        if(i%3===2&&u<242){
          const h=level(u)-1.024
          across(b,u,Math.min(0,side*7.796),Math.max(0,side*7.796),h,.574,.571,plate)
          for(const j of directions){
            const v=x+j*2.187
            b.box('column',u,v,(h-1.237)/2,.236,-h-1.139,.333,web)
            b.rod('column',b.coord(u,v,h+.59),b.coord(u,v-j*1.46,h+.056),.116,plate,.212)
          }
        }
      }
      if(a<=80.06){
        // Yellow stair down to the trackside walk and the striped red
        // end marker visible from the opposing local's front window.
        const p=x-side*1.198
        for(let i=0;i<7;i++){
          const u=80.108+.28*i,y=.996-i*.178
          b.box('grime',u,p,y,.98,.092,.284,0x73644f)
          b.box('column',u+.119,p,y+.046,.983,.022,.047,ochre)
          for(const j of directions){
            const v=p+j*.475
            b.box('column',u,v,y+.49,.043,.95,.041,ochre)
            b.rod('column',b.coord(u-.146,v,y+1.058),b.coord(u+.146,v,y+.88),.026,ochre)
          }
        }
      }
      if(start<=356.1&&end>356.1){
        b.box('column',356.1,x,.292,.077,.96,.072,plate)
        b.box('paint',356.1,x,.609,.751,.302,.048,0x9b3425)
        for(let i=-2;i<=2;i++)b.box('paint',356.1,x+i*.138,.607,.067,.281,.053,0xf3ecd7,0,0,.411)
      }
    }
  })
}
