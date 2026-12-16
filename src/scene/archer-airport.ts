// The Sutphin mezzanine has two paid approaches on opposite sides.
// The LIRR corridor and all three elevator landings are outside the array.
import type {BayContext} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {Gallery,overhead} from './archer-gallery.ts'
import {ArcherHall} from './archer-hall.ts'
import {airportArray} from './archer-gates.ts'
import {airportPlaque,ArcherExit} from './archer-exits.ts'
import {booth} from './atlas-stack-gates.ts'
import {sutphinHall} from './archer-finish.ts'
import {plate,label} from './union-signs.ts'
import {jamaicaBridge,bridgeFloor} from './archer-railroad.ts'
import {HALF} from './geometry.ts'

const rise=6.272
const north={at:17.856,pad:5.335},south={at:3.549,pad:8.724}
export const airportGates=(k:number)=>[
  {at:south.at,width:south.pad*2,side:k},{at:north.at,width:north.pad*2,side:-k}
]

function plaque(hall:ArcherHall){
  // The north wall carries a large flush tiled station name.
  hall.g.plane(hall.h,b=>{
    const panel=plate(b,'sutphin-mosaic',1608,252,(p,w,h)=>{
      p.fillStyle='#744138';p.fillRect(0,0,w,h)
      p.fillStyle='#e5cdae';p.fillRect(12,12,w-24,h-24)
      p.fillStyle='#813e2c';p.fillRect(27,27,w-54,h-54)
      label(p,'S U T P H I N',w/2,h/2,159,w-134,'#f8e3bf','center')
      for(let j=0;j<h;j+=12)for(let i=0;i<w;i+=12){
        p.fillStyle=(i*7+j*11)%17>8?'#533d2820':'#f8eac81e'
        p.fillRect(i,j,12,12)
        p.strokeStyle='#4c3e3291';p.lineWidth=.8;p.strokeRect(i,j,12,12)
      }
    })
    b.box('cement',16.083,-21.117,1.597,.128,.924,5.913,0x86372d)
    b.face(panel,16.083,-21.041,1.597,5.841,.89,HALF)
  })
}

function corner(hall:ArcherHall,west:boolean){
  const v=west?4.071:28.48
  const room=hall.room(v-5.154,v+5.154,-37.377,-21.161)
  const stair=new ArcherExit(hall,room,rise)
  stair.flight({cross:true,foot:-22.16,x:v,way:-1,width:2.526})
  stair.finish('open')
  hall.g.cross(hall.h,v,b=>overhead(b,-19.46,0,-1,west?'NW corner':'NE corner','Subway'))
}

// At the LIRR corner, the lifts continue through the street lobby to
// the overpass. The two street escalators stop under the railroad.
export function airportExits(ctx:BayContext){
  const g=new Gallery(ctx),h=sutphinHall.h,hall=new ArcherHall(g,h)
  for(const way of [-1,1]){
    const {at,pad}=way>0?south:north
    const u=way*8.846
    hall.portals.push(rect(at-pad,at+pad,u,u-way))
    g.level(h,[rect(at-pad+.267,at+pad-.267,u-.669,u+.669)])
    airportArray(hall,way>0)
  }
  hall.room(north.at-north.pad,north.at+north.pad,-14.881,-8.846)
  hall.room(-1.083,33.634,-21.161,-14.881)
  corner(hall,true);corner(hall,false)
  plaque(hall)
  hall.post(10.653,-18.814);hall.post(21.234,-18.814)
  hall.room(south.at-south.pad,south.at+south.pad,8.846,14.295)
  hall.room(-25.56,46.77,14.295,22.36)
  const west=new ArcherExit(hall,rect(-25.56,-.22,14.295,22.36),rise)
  west.flight({foot:-3.062,x:17.086,way:-1,width:2.276})
  west.finish('open')
  const east=new ArcherExit(hall,rect(25.305,46.77,14.295,22.36),rise)
  east.flight({foot:27.143,x:17.086,way:1,width:2.541})
  east.finish('open')
  g.plane(h,b=>{
    overhead(b,-1.16,17.086,-1,'SW corner','Subway')
    overhead(b,22.812,17.086,1,'SE corner','Subway')
    booth(ctx,10.326,12.548,1,0,'N605')
  })
  hall.block(10.326,12.548,1.952,1.654)
  hall.vendors(-4.698,12.071,-1,3)
  g.cross(h,south.at,b=>airportPlaque(b,18.811,0))
  const airport=hall.room(-18.833,14.22,22.36,44.671)
  const exit=new ArcherExit(hall,airport,rise)
  const openings=[]
  for(const [i,v] of [-8,-5.02,-2.04].entries())
    openings.push(exit.lift('EL'+(448+i)+'X',v,32.2,1,true,bridgeFloor))
  for(const k of [-1,1]){
    exit.flight({foot:25.21,cross:true,x:7.834+k*.896,way:1,width:1.679,
      motor:k,code:k>0?'ES432X':'ES433X'})
  }
  for(const v of [-12.712,2.428,11.7])hall.post(v,27.669,true)
  g.cross(h,-5.02,b=>airportPlaque(b,29.121,0))
  g.cross(h,7.834,b=>overhead(b,23.557,0,1,'LIRR Jamaica','Subway'))
  exit.finish('railroad')
  jamaicaBridge(new Gallery(ctx,ctx.station.street),openings)
  hall.finish(true)
}
