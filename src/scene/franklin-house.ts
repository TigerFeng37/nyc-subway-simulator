import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {at,box,corners,line,run,skin,strip,wall} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {fareControl} from './fare-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
import {panel} from './mixed-station.ts'
import {gateArrow,towardExit,towardTransfer} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {bridge,entryStreet,esHead,euclidStair,flight,gallery,gate,ground,high,iron,
  lime,longFoot,longHead,over,red,sage,shortD,shortFoot,shortX,southCab,street,
  transverse,upper} from './franklin-plan.ts'
import {facade,pendant,pickets,sash,turnSign} from './franklin-finish.ts'
import {galleryBoard,serviceDoor,shuttleMap} from './franklin-signs.ts'

const soffit=3.368,lintel=over-street-.282
const south=-8.16,west=-3.98,east=10.96
const board='Shuttle to Prospect Park'
const g=(d:number,x:number)=>at(ground,d,x)
const toe=(x:number)=>at(gate,longFoot,x)

// The street control, paid stairs and south elevator all share this
// lobby. The triangular return follows the angle of the elevated line.
export function concourse(state:Layout,b:Batch){
  const lineC=state.lines.get('A45')!
  const floor=[g(-13.8,-7.44),g(-13.8,1.7),toe(-4.32),toe(4.42),g(-9.54,11.65),
    g(-.61,11.65),g(-.61,-1.58),g(-5.87,-1.58),g(-5.87,-7.44)]
  skin(state,b,floor,street,[southCab,euclidStair],false,1.148)
  skin(state,b,floor,street+lintel,[southCab],true)
  // The main stair cuts the public floor from east to west. Leave
  // room to turn around its western lip to reach the elevator doors.
  state.rooms.push(box(ground,-13.8,-5.87,-7.44,1.92),box(ground,-6.54,-.61,-1.58,11.65),
    box(ground,-9.54,-.61,1.25,11.65),box(ground,-10.375,-8.943,1.16,6.94))
  convex(state,[floor[1],floor[2],g(-9.32,2.434),g(-9.32,1.7)],street,[1,2,3])
  convex(state,[floor[2],floor[3],g(-9.32,10.92),g(-9.32,2.434)],street,[1,2,3])
  state.rooms.push(box(gate,longFoot-.372,longFoot+1.71,-4.32,-.04))
  for(const i of [0,1,3,4,5,8])wall(state,b,floor[i],floor[(i+1)%floor.length],street,lintel,lime)
  wall(state,b,toe(-.04),toe(4.42),street,lintel,0)
  state.blocks.push(box(ground,-8.031,-6.086,-7.44,-5.671))
  run(state,b,transverse(0,0,street),()=>{
    fareControl({...lineC.ctx[0],b,f:0,y:3.78},{a:-7.44,z:-1.58,x:5.87,s:1,
      upper:true,levelExit:true,openRear:true,street:entryStreet,lanes:3})
    panel(b,-1.124,5.197,lintel,2.39,towardTransfer(b,'Elevator to bridge & Shuttle','S',true),
      turnSign(b,'Euclid Av','C',-1))
    panel(b,.097,10.443,lintel,2.223,wayfinding(b,board,'S'),turnSign(b,'Euclid Av','C',1))
    for(const [a,z,x] of [[-6.8,10.94,8.88],[-1.253,4.54,1.724],[-7.11,1.122,12.44]]){
      strip(b,a,z,x,lintel-.162,true)
      b.pipe('steel',a,z,x+.314,lintel-.235,.058,red)
    }
  })
  run(state,b,ground,()=>{
    facade(b,.25,-4.51,5.86)
    booth({...lineC.ctx[0],b},-7.054,-6.576,1,0,'N114')
    helpPoint(b,-4.821,-1.397,0,-1)
    shuttleMap(b,-13.8,-4.254)
    serviceDoor(b,-13.8,-6.297)
    b.box('cement',-2.887,-4.51,(lintel+3.781)/2,5.881,lintel-3.781,6.277,0xf0e7d5)
    panel(b,-6.272,-4.129,3.777,2.805,towardExit(b,entryStreet),turnSign(b,board,'S',-1))
    for(const d of [-12.662,-6.072]){
      const lo=-7.44,hi=d<-10?1.491:11.65
      b.box('column',d,(lo+hi)/2,lintel-.324,hi-lo,.626,.064,0xbebcab)
      for(const v of [.032,.609])b.box('column',d,(lo+hi)/2,lintel-v,hi-lo,.047,.277,0xa3a28d)
    }
    for(const [d,x] of [[-11,-4.72],[-10.14,1.305],[-5.439,3.825],[-4.975,9.569]])
      pendant(b,d,x,lintel,1.332)
  })
  run(state,b,gate,()=>{
    panel(b,longFoot+.381,-2.122,lintel,3.474,gateArrow(b,entryStreet,-1,true),
      wayfinding(b,'Shuttle & Manhattan','SC'))
    panel(b,longFoot-.653,-3.368,lintel,1.567,wayfinding(b,'No Entry'),wayfinding(b,'Shuttle','S','ES352'))
  })
}

// The red outer canopy gives way to a lighter ribbed roof. West of
// the gallery is an open double-height well with the up escalator on
// the left as seen from the platform and a parallel stair on the right.
export function house(state:Layout,b:Batch){
  const shuttle=state.lines.get('S01')!
  flight(state,b,shuttle,gate,high,longFoot,-3.375,1.674,-1,'ES352')
  flight(state,b,shuttle,gate,high,longFoot,-1.252,2.394,-1)
  const west=-4.32,east=4.42
  for(const [l,r,z] of [[west,-2.48,esHead],[-2.48,-.04,longHead],[-.04,east,longFoot]]){
    const q=box(gallery,0,z,l,r)
    skin(state,b,corners(q),high,[],false,.655)
    state.rooms.push(q)
  }
  state.rooms.push(box(gallery,0,esHead,west,east),box(gallery,0,longHead,-2.48,east),
    box(gallery,-2.412,1.24,.392,4.339))
  wall(state,b,at(gate,0,west),toe(west),street,high-street,0)
  wall(state,b,at(gate,longHead,-.04),toe(-.04),street,high-street-.117,0)
  wall(state,b,at(gate,0,east),toe(east),street,high-street,0)
  wall(state,b,at(gate,0,west),at(gate,0,east),street,high-street-.164,0)
  line(state,b,at(gate,0,west),at(gate,0,-.035),high,len=>sash(b,0,len,0,soffit))
  line(state,b,toe(west),toe(-.04),high,len=>sash(b,0,len,0,soffit))
  wall(state,b,toe(west),toe(-.04),street+lintel,high-street-lintel,0)
  run(state,b,gallery,()=>{
    sash(b,0,longFoot,west,soffit)
    sash(b,0,longFoot,east,soffit,'colour')
    pickets(b,longHead,longFoot,-.018)
    pickets(b,esHead,longHead,-2.466)
    for(const [d,x,w] of [[longHead,-1.252,2.253],[esHead,-3.375,1.648]]){
      b.box('steel',d-.089,x,-.113,w+.109,.224,.179,iron)
      b.box('paint',d-.079,x,.006,w-.116,.012,.097,0xf2b63a)
    }
    const cream=0xcccabb
    for(const x of [west,-.04,east]){
      for(let i=0;i<=5;i++){
        const d=i*longFoot/5
        if(x===-.04&&d<longHead)continue
        b.box('column',d,x,soffit/2,.162,soffit,.154,sage)
        b.box('steel',d,x,.154,.201,.308,.204,iron)
        b.box('column',d,x,soffit-.17,.231,.316,.281,cream)
      }
    }
    b.sweep(exteriorSkin(b,'tin'),0,longFoot,[[west-.23,soffit],[east+.23,soffit]],cream,1.61)
    b.box('column',longFoot/2,.05,soffit+.085,east-west+.47,.134,longFoot,red)
    for(let j=0;j<=15;j++){
      const d=longFoot*j/15
      b.box('column',d,.05,soffit-.115,east-west+.34,.219,.045,cream)
      b.box('column',d,.05,soffit-.227,east-west+.34,.036,.158,0xaaa998)
      if(j===0||j%4===0||j===15)continue
      for(let k=1;k<=4;k++)
        b.box('column',d+k*.304,.05,soffit-.021,east-west+.34,.056,.044,0xd9d6cb)
    }
    b.box('column',.49,.051,soffit-.133,east-west+.37,.083,5.946,red)
    for(const x of [-4.163,-2.71,-1.488,-.043,1.51,3.065,4.242]){
      b.box('column',.49,x,soffit-.243,.063,.217,5.981,sage)
      b.box('column',.49,x,soffit-.342,.154,.036,5.981,sage)
    }
    for(const x of [.608,3.639])strip(b,0,longFoot,x,soffit-.264,true)
    strip(b,-2.38,3.385,-3.91,soffit-.351,true)
    for(const [d,drop] of [[6.83,.87],[11.49,1.762],[15.757,2.55],[20.15,3.802]])
      pendant(b,d,-2.424,soffit,drop)
    for(const x of [.234,3.346])b.pipe('column',-.963,longFoot,x,soffit-.254,.044,0x696a66)
    panel(b,3.087,-1.526,soffit-.224,2.66,galleryBoard(b),turnSign(b,board,'S',-1))
    panel(b,3.087,2.044,soffit-.224,3.277,towardTransfer(b,'Manhattan & elevator','C',true),
      wayfinding(b,board,'S'))
    panel(b,esHead-.077,-3.404,soffit-.218,1.499,wayfinding(b,'No Entry'),wayfinding(b,'Shuttle','S'))
    panel(b,17.89,2.114,soffit-.24,2.452,wayfinding(b,'Manhattan','C'),wayfinding(b,board,'S'))
  })
  switchback(state,b)
  return [{axis:gallery,a:6.952,z:longFoot-1.259,lanes:[1.697,2.709],spacing:11.135}]
}

// The overpass is one short flight BELOW the shuttle deck. Its landing
// faces west. The lower two platforms and the exit stay on the other
// side of the atrium and have no direct passage under the tracks.
function switchback(state:Layout,b:Batch){
  const shuttle=state.lines.get('S01')!,rise=high-over
  const points=[toe(-.04),toe(4.42),g(south,east),g(south,shortX)]
  convex(state,points,high,[0,2])
  skin(state,b,points,high,[],false,.655)
  skin(state,b,points,high+soffit,[],true)
  for(const k of [0,1])line(state,b,points[k],points[3-k],high,n=>sash(b,0,n,0,soffit))
  const bank=transverse(shortD,shortFoot,over)
  flight(state,b,shuttle,bank,high,0,0,2.33,1)
  const q=box(bridge,south,0,west,east)
  skin(state,b,corners(q),over,[southCab])
  skin(state,b,corners(q),high+soffit,[southCab],true)
  state.rooms.push(q,box(bridge,-.625,.731,-1.445,1.445))
  const {a,z,r}=southCab
  state.rooms.push(box(upper,south,0,shortX,east))
  skin(state,b,[g(south,shortX),g(south,east),g(0,east),g(0,shortX),g(z,shortX),g(z,r),
    g(a,r),g(a,shortX)],high,[],false,.655)
  // Green steel sash continues around the top of the corner building.
  const outline=corners(q)
  for(let j=0;j<4;j++){
    const start=outline[j],end=outline[(j+1)%4]
    line(state,b,start,end,high,n=>{
      if(j===3)sash(b,east-shortX,n,0,soffit)
      else sash(b,0,n,0,soffit)
      b.box('column',n/2,0,soffit+.057,.294,.313,n+.295,sage)
      b.box('steel',n/2,0,soffit+.245,.373,.073,n+.418,iron)
    })
    if(j!==1)line(state,b,start,end,over,n=>sash(b,0,n,0,rise))
  }
  for(const [l,r] of [[west,-1.445],[1.445,east]])
    line(state,b,g(0,l),g(0,r),over,n=>sash(b,0,n,0,rise))
  run(state,b,upper,()=>{
    for(const [a,z] of [[south,shortD-1.165],[shortD+1.165,southCab.a],[southCab.z,0]])pickets(b,a,z,shortX)
    for(const x of [-2.416,1.999,4.975,9.849])strip(b,south,0,x,soffit-.24,true)
    for(let i=0;i<5;i++){
      const d=south*(i+.5)/5
      // Stop the exposed purlins at the shaft.
      for(const [l,r] of d>a&&d<z?[[west,southCab.l],[southCab.r,east]]:[[west,east]])
        b.box('column',d,(l+r)/2,soffit-.096,r-l,.178,.147,0xc5c4b5)
    }
    panel(b,south+.326,8.313,soffit,3.569,turnSign(b,'Manhattan','C',-1),wayfinding(b,board,'S'))
    strip(b,-4.483,-1.795,9.086,-.077,true)
  })
  run(state,b,transverse(0,0,high),()=>{
    panel(b,shortX+.302,-shortD,soffit,2.286,turnSign(b,board,'S',1),wayfinding(b,'Manhattan','C','',true))
  })
  run(state,b,transverse(0,0,over),()=>{
    panel(b,shortFoot-.428,-shortD,soffit+rise,2.282,wayfinding(b,board,'S'),turnSign(b,'Manhattan','C',1))
  })
  run(state,b,bridge,()=>{
    b.box('column',south/2,east,0,.297,.271,-south,sage)
    panel(b,-1.219,0,soffit+rise,2.636,wayfinding(b,'Manhattan','C'),turnSign(b,'Shuttle & Euclid Av','SC',-1))
  })
}
