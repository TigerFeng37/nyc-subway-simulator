// Jamaica Center bus boarding area. The roofs and the railroad wall
// converge towards Parsons. Measurements in the subway's local grid.
import {centerGrade} from '../nyc-archer-site.ts'
import {clamp,smoothstep} from '../lines.ts'
import {type Batch,type ProfilePoint,PI} from './geometry.ts'
import type {Gallery} from './archer-gallery.ts'
import {plate,label} from './union-signs.ts'
import {rect} from './atlas-deep-layout.ts'
import {archerCanopy} from './archer-materials.ts'
import {registerSlope} from './atlas-levels.ts'
import {cityBus} from './city-bus.ts'

const red=0x8a3730,lightRed=0xb75744,bronze=0x534e47
const sides=[-1,1],street=11.9638
const curb=(v:number)=>9.987-.0447*clamp(v,-37,105)
const verge=(v:number)=>14.866-.0499*clamp(v,-34,107)
const wall=(v:number)=>17.957+10.62*smoothstep(48,-81,v)+8.76*smoothstep(-75,-171,v)

function railroad(b:Batch){
  // Wall high enough to see the second storey of a bi-level coach.
  // Keep the railroad level while the grade of the busway climbs.
  const a=-209,z=176
  b.sweep('cement',a,z,[[0,-3.32,.567],[0,.31,.861],[0,2.76,1.192],[0,4.718,.895],
    [.411,4.718],[.411,4.216],[23.613,4.216]],0x928982,3.042,2.52,wall)
  b.sweep('steel',a,z,[[-.07,4.754],[.46,4.754],[.46,4.618]],0x777774,.96,2.52,wall)
  for(const y of [4.994,5.658])b.sweep('paint',a,z,[[.115,y-.035],[.115,y+.036]],0xc7c7bd,1,2.52,wall)
  for(let d=a;d<z;d+=3.144){
    b.box('paint',d,wall(d)+.115,5.193,.064,.94,.066,0xd6d9cf)
    b.box('base',d,wall(d)-.026,1.91,.051,5.421,.026,0x60594f)
  }
  for(const d of [-149.378,-77.329,-8.44,70.35,134.44]){
    const x=wall(d)+1.374
    b.pole('steel',d,x,8.355,.112,8.18,bronze)
    for(let i=0;i<4;i++)b.box('column',d,x,9.343+i*.898,.76,.057,.124,0xb3aba6)
  }
  for(const h of [9.49,10.41,11.25,12.16]){
    for(let d=a;d<z;d+=6.17)
      b.rod('rubber',b.coord(d,wall(d)+1.575,h),b.coord(d+6.17,wall(d+6.17)+1.575,h),.016,0x373832)
  }
}

function flag(b:Batch,d:number,x:number,bay:string,route:string,terminus:string){
  const key=plate(b,'archer-bus-flag-'+bay,857,169,(p,w,h)=>{
    p.fillStyle='#1e447f';p.fillRect(0,0,w,h)
    label(p,bay,61,85,126,99,'white','center')
    p.fillStyle='#5375a9';p.fillRect(131,19,3,131)
    label(p,route,244,88,83,199,'white','center')
    label(p,terminus,363,60,49,365)
    label(p,'Jamaica Center',363,118,39,368)
    p.fillStyle='#fcfcf1';p.beginPath();p.arc(789,84,57,0,2*Math.PI);p.fill()
    p.fillStyle='#234a87';p.fillRect(760,53,58,61)
    p.fillStyle='#fcfcf1';p.fillRect(765,61,48,31);p.fillRect(765,99,9,7);p.fillRect(804,99,9,7)
    p.fillStyle='#234a87';p.fillRect(764,111,7,9);p.fillRect(805,111,7,9)
  })
  b.box('paint',d,x,2.611,2.351,.484,.098,0x212835)
  for(const k of sides)b.face(key,d-k*.051,x,2.611,2.327,.451,k>0?0:PI)
}

// Repeated steel bents carry a shallow translucent vault over the
// boarding islands. The paired round posts stop at either side of the queue.
function shelter(b:Batch,a:number,z:number,axis:(v:number)=>number){
  const n=Math.ceil((z-a)/4.62)
  const rib:ProfilePoint[]=[]
  for(let j=0;j<=10;j++){
    const t=(j-5)/5
    rib.push([t*2.212,3.418+.625*(1-t*t)])
  }
  b.sweep(archerCanopy(b),a,z,rib,0xf6f3e7,1.4,2.12,axis)
  b.sweep('column',a,z,[[-.204,3.966],[-.204,3.747],[.204,3.747],[.204,3.966]],bronze,1,2.122,axis)
  for(const k of sides){
    const edge=(v:number)=>axis(v)+k*2.179
    b.sweep('column',a,z,[[-.055,3.502],[.055,3.502],[.055,3.225],[-.055,3.225],[-.055,3.502]],red,1,2.152,edge)
  }
  for(let i=0;i<=n;i++){
    const d=a+(z-a)*i/n,x=axis(d)
    for(let j=1;j<rib.length;j++){
      const [p,h]=rib[j-1],[q,y]=rib[j]
      b.rod('column',b.coord(d,x+p,h-.039),b.coord(d,x+q,y-.039),.052,red)
    }
    b.box('column',d,x,3.058,2.713,.18,.112,red)
    if(i===n)continue
    for(const k of sides){
      b.pole('column',d,x+k*1.268,1.666,.097,3.332,red)
      b.pole('steel',d,x+k*1.268,.065,.131,.13,bronze)
      b.rod('column',b.coord(d,x+k*1.268,2.819),b.coord(d,x+k*2.156,3.474),.083,lightRed)
    }
    b.box('lamp',d+1.65,x,3.732,.177,.076,1.209,0xffefd7)
  }
}

const bays:[number,string,string,string][]=[
  [104.6,'A','Q5','Merrick Blvd'],[95.6,'B','Q86 Q87','Merrick Blvd'],
  [79.4,'C','Q85 Q89','Conduit Av'],[40.1,'D','Q4','Cambria Heights'],[7.7,'E','Q83','Cambria Heights'],
  [-125.1,'H','Q42','Addisleigh Park'],[-145.7,'I','Q84','Laurelton'],
  [-166.8,'F','Q25','College Point'],[-188.3,'G','Q65','Flushing']
]

function avenue(b:Batch){
  const a=-197.64,z=112.418
  const sidewalk=(a:number,z:number,edge:(v:number)=>number)=>{
    b.sweep('cement',a,z,[[0,0,.894],[1,0,1.134]],0xb1afa6,2.312,2.412,edge,undefined,
      (d,x)=>[d/2.3,x/2.3],v=>wall(v)-edge(v))
    for(let d=a+.842;d<z;d+=2.861){
      const w=wall(d)-edge(d)
      b.box('base',d,edge(d)+w/2,.002,w,.005,.017,0x686258)
    }
    b.sweep('cement',a,z,[[.17,.006],[0,.006],[0,-.28]],0x89877c,2.43,2.562,edge)
  }
  sidewalk(a,-116.234,westCurb)
  sidewalk(-96.06,-64.14,westCurb)
  sidewalk(-34.539,z,curb)
  b.sweep('cement',a,z,[[-3.644,-.118],[-.023,-.118],[0,-.162]],0x94453e,2.157,3.1,roadside)
  b.sweep('paint',a,z,[[-3.652,-.116],[-3.559,-.116]],0xefeadd,2.43,2.43,roadside)
  for(let v=a;v<z;v+=7.152){
    b.box('paint',v,roadside(v)-6.78,-.131,.093,.009,2.564,0xf1efe6,.042)
  }
  for(let i=0;i<13;i++){
    b.box('paint',-31.66,10.029-1.712*i,-.094,1.162,.012,3.126,0xf0ead6)
    b.box('paint',138.16,8.1-1.716*i,-.094,1.115,.014,3.147,0xe6e2d3)
  }
  shelter(b,-33.847,111.92,verge)
  shelter(b,-195.897,-117.23,west)
  for(const [v,letter,route,dest] of bays){
    const u=(v< -100?west:verge)(v)
    flag(b,v,u,letter,route,dest)
    b.pole('cement',v+2.007,u+1.462,.361,.238,.722,0x8a7e71)
    b.pole('rubber',v+2.007,u+1.462,.718,.176,.019,0x343430)
    for(const k of sides){
      b.box('cement',v+3.98+k*.833,u+1.728,.187,.416,.369,.255,0x726b60)
    }
    b.box('cement',v+3.98,u+1.728,.449,.523,.133,2.241,0xb39d7e)
  }
}

const west=(v:number)=>wall(v)-2.96
const westCurb=(v:number)=>west(v)-3.393
const roadside=(v:number)=>v< -70?westCurb(v):curb(v)

// The west turnback lane and the eastbound curb queue point east.
// Reflect both axes so the front doors line up with the waiting areas.
export function jamaicaBuses(g:Gallery){
  const {b}=g
  g.plane(street,railroad)
  b.onRail(v=>g.frame(v,0,street+centerGrade(v)),()=>avenue(b))
  // Pass between the two entrances under the covered line of bays.
  // The posts stand outside each walkable strip. Overlap the landings
  // so a westbound walk can return down ES440 or the adjacent stair.
  const passage=[]
  for(let v=-35.49;v<113.41;v+=1.551){
    const u=verge(v)
    passage.push(rect(v,v+1.643,u-.827,u+.827))
  }
  g.level(street,passage)
  registerSlope(g.ctx,street,g.bounds(rect(-36,115,6.8,18.533)),(_x,d)=>centerGrade((d-g.d)*g.k))
  const queue:[number,string,string,boolean][]=[
    [96.84,'Q5','LAURELTON',true],[32.87,'Q4','CAMBRIA HTS',false],
    [-84.193,'','NOT IN SERVICE',false],[-152.85,'Q84','LAURELTON',true]
  ]
  for(const [v,number,headsign,blue] of queue){
    const x=v===-84.193?13.283:roadside(v)-1.658
    const angle=v< -100?.117:.046
    b.onRail(d=>{
      const p=g.frame(v-d,x+angle*d,street+centerGrade(v-d)-.126)
      const yaw=p.yaw+PI+angle
      return {...p,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
    },()=>cityBus(b,0,0,number,headsign,blue))
  }
}

