// Long Island Rail Road. These six permanent ways are scenery. Its
// platforms are public rooms, never spurious stops on a Flushing run.
import type {Layout,Room} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {HALF,type Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {glassLift} from './flushing-lift.ts'
import {spanFlight} from './hub-paid.ts'
import {across,spans,girder} from './outdoor-members.ts'
import {warningPanels} from './tactile.ts'
import {guard,tubes,slab} from './willets-point-steel.ts'
import {green,steel,black} from './willets-point-plan.ts'
import {lirr,curb,hall,railway,up,tracks} from './woodside-plan.ts'
import {rearStairs} from './woodside-street.ts'

const red=0xc34139,oxide=0x814333,concrete=0xa69d8b,blue=0x185789
const a=-158.262,z=144.673
type Platform=(typeof railway)[number]

function nameboard(b:Batch){
  return plate(b,'lirr-woodside',1192,264,(p,w,h)=>{
    p.fillStyle='#ecece5';p.fillRect(0,0,w,h)
    label(p,'Woodside',w/2,87,177,w-41,'#101010','center')
    p.fillStyle='#0d1114';p.fillRect(0,179,w,85)
    label(p,'LaGuardia Airport',w/2,222,73,w-83,'white','center')
  })
}

function trackLabel(b:Batch,title:string){
  return plate(b,'woodside-track-'+title,1200,228,(p,w,h)=>{
    p.fillStyle='#085485';p.fillRect(0,0,w,h)
    p.fillStyle='#ffda4b';p.fillRect(0,0,w,11)
    label(p,title,w/2,h*.532,128,w-63,'white','center')
  })
}

function boards(b:Batch,t:Platform,d:number,x:number){
  const marker=nameboard(b)
  for(const k of [-1,1]){
    b.box('column',d+k*1.328,x,1.188,.091,2.371,.089,green)
    b.box('steel',d+k*1.328,x,.117,.149,.226,.167,steel)
    b.face(marker,d,x+k*.061,2.015,2.61,.578,k*HALF)
  }
  b.box('column',d,x,2.015,.104,.674,2.672,0x43544e)
  b.box('paint',d,x,1.603,.096,.232,2.49,blue)
  for(const k of [-1,1])b.face(trackLabel(b,t.title),d,x+k*.051,1.603,2.421,.21,k*HALF)
}

// Main Line platforms flank the two through roads. The Port Washington
// pair has one face on the island and one on platform C.
function row(b:Batch,x:number,i:number){
  const y=-1.222,u=a-31,v=z+31,d=(u+v)/2
  b.box('cement',d,x,y-.485,4.491,.446,v-u,0x675d51)
  for(const k of [-1,1]){
    const q=x+k*.754
    b.box('steel',d,q,y-.089,.079,.149,v-u,0x765743)
    b.box('steel',d,q,y-.018,.084,.039,v-u,steel)
    b.box('column',d,q,y-.155,.154,.048,v-u,0x594739)
  }
  const side=i===0||i===3||i===5?-1:1
  b.box('column',d,x+side*1.164,y+.093,.164,.123,v-u,0x413529)
  b.box('paint',d,x+side*1.163,y+.222,.242,.062,v-u,0x81736a)
  for(let j=0;j<368;j++){
    const p=-139.948+j*.762
    b.box('base',p,x,y-.256,2.712,.178,.233,j%3?0x504238:0x614f40)
    if(j%4===0)b.box('rubber',p,x+side*1.166,y-.104,.236,.384,.199,black)
  }
}

function passengerPlatform(state:Layout,b:Batch,t:Platform){
  const {name,l,r,shaft}=t,center=(l+r)/2
  const side=name==='A'?1:name==='B'?0:-1
  const x=side?center+side*((r-l)/2-.422):center
  state.rooms.push(box(lirr,a+.216,z-.216,l+.327,r-.327))
  spans(a,z,l,r,[shaft],(a,z,l,r)=>slab(b,a,z,l,r,0,.376,concrete,0,'cement'))
  for(let i=0;i<=90;i++){
    const d=a+i*(z-a)/90
    if(d>shaft.a&&d<shaft.z)continue
    b.box('paint',d,center,0,r-l,.003,.018,0x6d6960)
  }
  for(const k of [-1,1]){
    const edge=k<0?r:l
    if(k===side||!side){
      warningPanels(b,a,z,edge,k,.008,a,4.572)
      b.box('paint',(a+z)/2,edge+k*.024,-.099,.076,.186,z-a,red)
      b.box('paint',(a+z)/2,edge+k*.331,.002,.661,.009,z-a,0xffb117)
      for(let i=-6;i<=6;i++){
        const key=plate(b,'lirr-gap',558,72,(p,w,h)=>{
          p.fillStyle='#f4ae24';p.fillRect(0,0,w,h)
          label(p,'WATCH THE GAP',w/2,38,58,w-16,'#21190f','center')
        })
        b.face(key,i*22.86,edge-k*.052,-.113,1.291,.159,-k*HALF)
      }
    }else{
      let lo=a
      for(const q of rearStairs.filter(q=>q.id===name)){
        guard(b,lo,Math.min(q.end,q.end+q.k*2.157),edge+k*.094,0,0,true,green)
        lo=Math.max(q.end,q.end+q.k*2.157)
      }
      guard(b,lo,z,edge+k*.094,0,0,true,green)
    }
    const end=k<0?a:z
    for(const y of [.174,.579,1.082])b.box('column',end,center,y,r-l,.064,.072,green)
    for(let i=0;i<=14;i++)b.box('column',end,l+i*(r-l)/14,.551,.043,1.113,.063,green)
  }
  // The canopies stop where the station house takes over overhead.
  for(const k of [-1,1]){
    const u=k<0?-88.74:22.951,v=k<0?-51.962:78.134
    for(const s of [-1,1]){
      b.sweep('column',u,v,[[center,3.892],[center+s*(r-l)*.566,3.427]],green,1.524)
      b.box('column',(u+v)/2,center+s*(r-l)*.565,3.409,.123,.249,v-u,0x3a4944)
      tubes(b,u,v,center+s*.727,3.302,3.048)
    }
    for(let d=u+1.139;d<v;d+=6.096){
      b.box('column',d,center,1.827,.203,3.647,.179,green)
      b.box('column',d,center,3.241,(r-l)*1.012,.172,.149,green)
      for(const s of [-1,1])b.rod('column',b.coord(d,center,2.426),
        b.coord(d,center+s*1.324,3.198),.066,green,.152)
      state.blocks.push(box(lirr,d-.131,d+.131,center-.119,center+.119))
    }
  }
  for(const d of [-139.296,-97.907,-48.386,9.95,20.04,86.247,126.22]){
    boards(b,t,d,x)
    state.blocks.push(box(lirr,d-1.431,d+1.431,x-.105,x+.105))
  }
  for(const d of [-144,-126,-108,-93,84,102,120,138]){
    b.pole('column',d,x,1.761,.062,3.523,green)
    b.pole('paint',d,x,3.462,.22,.087,green)
    b.pole('lamp',d,x,3.581,.181,.184,0xfff4d9)
    b.pole('column',d,x,3.679,.138,.034,green)
    state.blocks.push(box(lirr,d-.076,d+.076,x-.076,x+.076))
  }
  for(const d of [-100.51,-58.472,29.41,81.248,111.699]){
    const q=side?x-side*.342:x
    b.box('paint',d,q,.437,.511,.086,2.284,black)
    for(const k of [-1,1]){
      b.box('column',d+k*.922,q,.241,.321,.413,.104,green)
      b.box('column',d+k*.922,q,.576,.57,.061,.065,steel)
    }
    state.blocks.push(box(lirr,d-1.154,d+1.154,q-.272,q+.272))
  }
}

// The painted main girders stand outside the clearance envelope. Leave
// open air under the bridge at Roosevelt Avenue and around EL415X.
function bridge(b:Batch){
  const bed=-1.824
  spans(a-12,z+12,-14.429,23.064,[railway[0].shaft],(u,v,l,r)=>slab(b,u,v,l,r,bed,.233,0x52463f))
  for(const t of railway)for(const k of [-1,1]){
    const q=(k===1?t.r-.281:t.l+.281)
    girder(b,a,z,q,-.792,.264,.874,oxide)
    for(let d=a+1.524;d<z;d+=3.048)
      if(Math.abs(d-t.d)>1.496)b.box('column',d,q,-1.452,.242,.747,.215,0x65473e)
  }
  for(const x of [-14.213,-6.112,1.558,10.115,18.46,22.924]){
    girder(b,-65,65,x,bed-.558,.474,.853,oxide)
    for(let i=-42;i<=42;i+=2)
      b.box('paint',i,x,bed-.573,.384,.861,.052,0x703c2e)
  }
  for(const d of [-57,-36,-22,24,46,68]){
    across(b,d,-14.366,23.022,bed-.391,.527,.617,oxide)
    for(const x of [-13.977,-5.49,6.122,15.326,22.181]){
      const top=bed-.623,h=top+lirr.h-curb.h
      b.box('column',d,x,top-h/2,.446,h,.461,green)
      b.box('cement',d,x,top-h+.191,.687,.472,.772,0x7c766a)
    }
  }
}

export function railroad(state:Layout,b:Batch,holes:Room[]){
  run(state,b,lirr,()=>{
    bridge(b)
    tracks.forEach((x,i)=>row(b,x,i))
    for(const t of railway)passengerPlatform(state,b,t)
  })
  for(const t of railway){
    const {stair,x,title,name,shaft,code}=t
    const {high}=spanFlight(state,b,state.main,lirr,stair-up,x,1.926,hall.h,3.935,green)
    holes.push(high,shaft)
    const stops:Parameters<typeof glassLift>[4]=[
      [lirr.h,'Platform '+name,'Subway & LIRR','7',name==='A'],
      [hall.h,'Mezzanine','LIRR '+title,'',true]]
    if(name==='A')stops.unshift([curb.h,'61 Street','LIRR & Subway','7'])
    glassLift(state,b,shaft,code,stops,2.927,stops.length-1)
    run(state,b,lirr,()=>{
      blade(b,stair-up-.627,x,3.108,2.331,wayfinding(b,'Subway & Exit','7'),trackLabel(b,title))
      for(const k of [-1,1])b.box('column',stair-up-.627,x+k*1.165,1.469,.061,2.938,.094,green)
    })
    run(state,b,{...lirr,h:hall.h},()=>{
      blade(b,stair+.341,x,2.88,2.416,wayfinding(b,'Mezzanine','7'),trackLabel(b,title))
    })
  }
}
