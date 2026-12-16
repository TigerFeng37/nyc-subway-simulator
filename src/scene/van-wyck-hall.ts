import type {Batch} from './geometry.ts'
import {HALF,PI} from './geometry.ts'
import {Gallery,overhead} from './archer-gallery.ts'
import {ArcherHall,segments} from './archer-hall.ts'
import {ArcherExit} from './archer-exits.ts'
import {archerMaterial} from './archer-materials.ts'
import {vanWyckNorth,vanWyckSouth} from '../nyc-archer-site.ts'
import {slab} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {ceramic} from './irt-surfaces.ts'
import {clearLane} from './archer-gates.ts'
import {pickets,turnstiles,ticketMachine} from './verdi-gates.ts'
import {plate,label,transferFace} from './union-signs.ts'
import {balcony,balconyEdge,galleryStart,galleryEnd,mezz,outsideWall} from './van-wyck-cavern.ts'
import {vanWyckHouse} from './van-wyck-street.ts'

const steel=0xa8a69f,iron=0x272428,sides=[-1,1]
const gate=4.093
const southEdge=2.149

// A silver facade, deep blue waist rail and raised lettering on the
// fascia were installed in the booth renovation. The operator window
// faces the line of approach from the 89 Av landing.
function booth(b:Batch,d:number,u:number){
  const sign=plate(b,'van-wyck-n604',1218,105,(p,w,h)=>{
    p.fillStyle='#16233a';p.fillRect(0,0,w,h)
    label(p,'Jamaica-Van Wyck',22,53,87,943)
    label(p,'N604',w-24,55,54,165,'white','right')
  })
  const logo=plate(b,'van-wyck-insignia',295,258,(p,w,h)=>{
    p.fillStyle='#c2c1bb';p.fillRect(0,0,w,h)
    p.fillStyle='#173463';p.beginPath();p.arc(95,85,74,0,2*PI);p.fill()
    label(p,'MTA',92,89,71,146,'white','center')
    label(p,'New York City',21,186,39,248,'#172c41')
    label(p,'Transit',21,228,39,247,'#172c41')
  })
  b.box('steel',d,u,.49,1.648,.98,2.797,0xbcb7a9)
  b.box('rubber',d,u,.039,1.676,.082,2.814,iron)
  b.box('column',d,u,1.062,1.671,.184,2.826,0x16345b)
  b.box('steel',d,u,1.181,1.708,.083,2.846,steel)
  b.box('glass',d,u,1.723,1.648,1.067,2.768,0x839098)
  b.box('column',d,u,2.332,1.751,.194,2.876,0x1a293e)
  b.face(sign,d,u-.881,2.332,2.847,.173,-HALF)
  b.face(logo,d+.851,u-.831,.57,.451,.403,-HALF)
  b.box('steel',d,u-.879,1.113,.182,.112,.713,steel)
  b.box('column',d,u-.546,1.428,.131,.411,.536,0x1b2129)
  for(const k of sides){
    b.box('lamp',d,u+k*.465,2.206,.121,.056,2.1,0xfff6dc)
    for(const j of sides)b.box('steel',d+k*1.384,u+j*.788,1.731,.14,1.103,.102,steel)
    b.box('steel',d+k*.824,u-.803,1.694,.068,1.109,.07,steel)
  }
}

// N604 is a single control area. Split the five current tripod lanes
// into two groups around the paid balcony, retaining a clear passage
// through the fare line at either end.
function fare(g:Gallery,s:number){
  const north=s<0,v=north?23.477:86.872,count=north?2:3
  g.plane(mezz,b=>{
    turnstiles(b,v,s,count,gate-.942-count*.3915)
    clearLane(b,v,gate,s)
    pickets(b,v,balconyEdge,gate-1.036-count*.783,0,3.124)
    pickets(b,v,gate+.803,outsideWall,0,3.124)
    pickets(b,v,gate-1.034-count*.783,gate+.803,2.347,3.129)
    overhead(b,v-s*1.093,gate,s,north?'Metropolitan Av & Jamaica Av':'89 Av • Jamaica Hospital',
      'Manhattan & Jamaica','E',3.19,4.381,!north)
    if(!north){
      booth(b,v+1.692,6.172)
      ticketMachine(b,91.998,-.827,-1)
      ticketMachine(b,91.998,.091,-1)
    }else ticketMachine(b,10.468,6.449,1)
  })
  const blocks=[rect(v-.71,v+.71,balconyEdge,gate-.503),rect(v-.71,v+.71,gate+.503,outsideWall)]
  if(north)blocks.push(rect(10.176,10.767,5.987,6.913))
  else blocks.push(rect(v+.274,v+3.111,5.271,7.013),rect(91.691,92.27,-1.282,.551))
  g.level(mezz,[],blocks)
}

function parapet(b:Batch,a:number,z:number,x:number){
  const n=Math.ceil((z-a)/.14)
  for(let i=0;i<=n;i++){
    const w=i%11?.023:.053
    b.box('column',a+i*(z-a)/n,x,.56,w,1.123,w,iron)
  }
  b.box('column',(a+z)/2,x,.062,.093,.124,z-a,iron)
  b.box('column',(a+z)/2,x,1.107,.117,.074,z-a,iron)
  b.pipe('steel',a,z,x,1.162,.039,steel)
}

export function vanWyckMezzanine(g:Gallery){
  const hall=rect(galleryStart,galleryEnd,balconyEdge,outsideWall)
  const {a,z,l,r}=hall
  const stair=g.run({foot:34.51,x:0,way:-1,width:2.273,from:0,rise:mezz})
  const escalators=sides.map(k=>g.run({foot:57.296,x:k*.839,way:1,width:1.678,from:0,
    rise:mezz,motor:k,code:k>0?'ES429':'ES428'}))
  const lift=g.elevator('EL408',80.583,0,1,0,mezz,'Mezzanine')
  const notches=balcony.filter(q=>q[2]>l).map(([v,w,u])=>rect(v,w,l,u))
  const holes=[stair.area,...escalators.map(q=>q.area),lift,...notches]
  // The crowd planner also needs the footprints, including the
  // full-length space under each escalator stringer.
  for(const item of [stair,...escalators])g.ctx.openings.push(item.opening)
  g.ctx.blocks.push(g.bounds(lift))
  g.plane(mezz,b=>{
    slab(hall,holes,(p,t,x,u)=>{
      b.sweep(ceramic(b,'square'),p,t,[[x,0],[u,0]],0xd7ccb6,1.2192)
      b.sweep(archerMaterial(b,'slat'),p,t,[[x,-.526],[u,-.526]],0x9a907d,1.2192)
    })
    b.sweep(archerMaterial(b,'slat'),a,z,[[0,3.19],[r,3.19]],0xc6ba9d,1.2192)
    const brown=0x463737
    for(const [i,[v,w,x]] of balcony.entries()){
      b.box('column',(v+w)/2,x,-.359,.248,.554,w-v,brown)
      b.box('steel',(v+w)/2,x,-.086,.266,.134,w-v,0x59483e)
      parapet(b,v,w,x+.081)
      const start=i?l:x,stop=i?Math.max(x,balcony[i-1][2]):r
      b.box('column',v,(start+stop)/2,-.238,stop-start,.476,.168,brown)
      g.cross(mezz,v,m=>parapet(m,start,stop,0))
    }
    for(const q of [stair.area,rect(escalators[0].area.a,escalators[0].area.z,-1.678,1.678)]){
      for(const x of [q.l,q.r]){
        b.box('column',(q.a+q.z)/2,x,-.251,.067,.54,q.z-q.a,brown)
        parapet(b,q.a,q.z,x)
      }
      g.cross(mezz,q===stair.area?q.z:q.a,m=>parapet(m,q.l,q.r,0))
    }
    const tile=archerMaterial(b,'amber')
    for(const [v,w] of segments(a,z,[[galleryStart,21.683]])){
      b.sweep(tile,v,w,[[r,0,.67],[r,1.429,1.203],[r,3.19,.63]],0xfffdde,1.2192)
      for(let d=galleryStart+5*3.048;d<w;d+=6.096)b.box('column',d,r,1.614,.324,3.228,.392,0x463935)
    }
  })
  g.cross(mezz,z,b=>{
    b.sweep(archerMaterial(b,'amber'),l,southEdge,[[0,0,.796],[0,3.19,1.108]],0xfff5dd,1.2192)
  })
  g.level(mezz,[rect(a+.305,z,l+.311,r)],[
    rect(21.683,z,r-.139,r),rect(z-.101,z,l,southEdge),...notches
  ])
  for(const s of sides)fare(g,s)
  for(const [d,s,name] of [[35.437,-1,'Metropolitan Av'],[56.224,1,'89 Av']] as const)
    g.plane(0,b=>overhead(b,d,0,s,name,'Manhattan & Jamaica','E',3.438,2.717))
  g.plane(mezz,b=>{
    const dir=plate(b,'van-wyck-down',1377,215,transferFace('Trains to Manhattan & Jamaica','E'))
    for(const [v,k] of [[25.7,-1],[67.94,1]]){
      b.box('rubber',v,.531,2.386,3.553,.588,.103,iron)
      b.face(dir,v+k*.058,.531,2.386,3.518,.536,k>0?PI:0)
      for(const s of sides)b.box('column',v,.531+s*1.296,2.902,.039,.534,.032,iron)
    }
  })
}

// The two approaches use different civil elevations. The elevator
// and both escalators open on the hospital side of 89 Avenue.
export function vanWyckEntrances(g:Gallery){
  const hall=new ArcherHall(g,mezz)
  hall.portals.push(rect(galleryStart,21.683,balconyEdge,outsideWall),
    rect(86.872,galleryEnd,southEdge,outsideWall))
  hall.room(galleryStart,21.683,outsideWall,vanWyckNorth[3])
  hall.room(galleryEnd,131.888,southEdge,13.744)
  hall.room(131.888,vanWyckSouth[0],southEdge,vanWyckSouth[3])
  const end=(north:boolean)=>{
    const [a,z,l,r]=north?vanWyckNorth:vanWyckSouth
    const q=hall.room(a,z,l,r),rise=north?7.9248:8.5344
    const exit=new ArcherExit(hall,q,rise)
    if(north){
      exit.flight({foot:7.727,x:22.242,way:-1,width:1.735,motor:1,code:'ES427'})
      exit.flight({foot:7.727,x:24.723,way:-1,width:2.439})
      g.cross(mezz,15.007,b=>overhead(b,15.61,0,1,'Metropolitan Av & Jamaica Av','Trains','E'))
    }else{
      exit.lift('EL409',152.55,10.72,-1)
      for(const k of sides)exit.flight({foot:143.31,x:17.5+k*.942,way:1,width:1.822,
        motor:k>0?1:-1,code:k>0?'ES430':'ES431'})
      exit.flight({foot:143.31,x:20.65,way:1,width:2.401})
      for(let v=98.04;v<130;v+=6.096)hall.post(v,11.693)
      for(const v of [100.217,126.153])g.plane(mezz,b=>overhead(b,v,6.184,1,
        '89 Av • Jamaica Hospital','Trains','E',3.19,4.371,true))
    }
    exit.finish('brick')
    vanWyckHouse(new Gallery(g.ctx,g.ctx.station.street),q,exit.top,north)
  }
  end(true);end(false)
  hall.finish(false)
}
