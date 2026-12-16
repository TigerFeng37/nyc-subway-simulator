import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Room,local,position} from './hub-plan.ts'
import {at,box,run,skin,strip,wall,blade} from './hub-room.ts'
import {agent} from './broadway-local-control.ts'
import {fence} from './bergen-control.ts'
import {ticketMachine} from './verdi-gates.ts'
import {controlEntry} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {pitch,stiles} from './steinway-stiles.ts'
import {installation} from './hunters-project.ts'
import {huntersMezz as hall,avenue49 as road,hallHeight as ceiling,west,east,fareLine,barrier,white,black} from './hunters-plan.ts'

const xEdge=8.438,gateCenter=1.473
const start=21.733,border=-2.951
const reach=(x:number)=>(x-road.u-road.c*fareLine)/road.s
const lo=reach(-xEdge),hi=reach(xEdge)
const end=(x:number)=>road.v+road.c*reach(x)-road.s*fareLine
function controls(state:Layout,b:Batch){
  const l=-(gateCenter+5*pitch),r=5*pitch-gateCenter,d=fareLine
  const booth=l-1.316
  stiles(state,b,barrier,d,gateCenter,10)
  agent(state,b,road,booth,d,-1)
  run(state,b,road,()=>{
    for(const [a,z,door] of [[lo,booth-1,false],[booth+.982,l-.113,false],
      [r+.135,r+1.45,true],[r+1.45,hi,false]] as const){
      fence(b,a,z,d,-1,door)
      state.blocks.push(box(road,a,z,d-.08,d+.08))
    }
    ticketMachine(b,-10.021,d-.351,1)
    state.blocks.push(box(road,-10.449,-9.61,d-.699,d))
    for(const dir of [-1,1]){
      const u=-gateCenter+dir*2.328
      b.box('column',u,d,2.424,.169,.426,4.371,black)
      b.face(wayfinding(b,dir>0?'Exit 49 Av & LIRR':'Exit 21 St'),u,d+.09,2.422,3.117,.398,HALF)
      b.face(controlEntry(b,'7',dir>0?'Flushing':'Manhattan'),u,d-.092,2.422,3.117,.398,-HALF)
    }
    for(const x of [-1.981,2.177])strip(b,west+.16,east-.181,x,ceiling-.062,true)
    for(let u=west+2.979;u<east;u+=4.572)
      b.box('base',u,2.888,ceiling-.061,3.419,.127,.201,0xb9baaf)
    blade(b,-22.367,1.072,ceiling,2.964,wayfinding(b,'Trains','7'),wayfinding(b,'Exit 21 St'))
  })
}

function post(state:Layout,b:Batch,d:number,x:number){
  state.blocks.push(box(hall,d-.272,d+.272,x-.272,x+.272))
  const side=.254,s=porcelain(b)
  b.box('base',d,x,.102,.551,.206,.548,black)
  b.box('base',d,x,ceiling-.133,.611,.262,.632,0xc3c0b3)
  for(const k of [-1,1]){
    b.sweep(s,d-side,d+side,[[x+side*k,.151],[x+side*k,ceiling-.189]],white,1.829)
    b.ribbon(s,white,1,(t,j)=>[b.coord(d+side*k,x-side+2*side*t,.167+j*(ceiling-.302)),.277*t,j*1.34])
  }
}

export function huntersHall(state:Layout,b:Batch,holes:Room[],above:Room[]){
  const outer=[at(hall,start,-xEdge),at(hall,start,xEdge),at(road,hi,fareLine),at(road,east,fareLine),
    at(road,east,border),at(road,west,border),at(road,west,fareLine),at(road,lo,fareLine)]
  // The southwest wall of the crossover cuts the oblique street passage.
  // One polygon owns both, with rectangular cuts on each of the grids.
  skin(state,b,outer,hall.h,holes,false,1.036)
  skin(state,b,outer,hall.h+ceiling,above,true)
  state.rooms.push(box(road,west,east,border,fareLine+.453),{
    ...box(hall,start,end(xEdge),-xEdge,xEdge),
    boundary:[[road.c,-road.s,fareLine-.453+road.c*road.u-road.s*road.v]]
  })
  for(const [i,p] of outer.entries())wall(state,b,p,outer[(i+1)%outer.length],hall.h,ceiling,0)
  run(state,b,hall,()=>{
    for(const side of [-1,1]){
      installation(b,38.457,side*xEdge,-side,side>0?1:0)
      blade(b,38.611,side*3.958,ceiling,2.374,
        wayfinding(b,side>0?'Flushing':'Manhattan','7'),wayfinding(b,side>0?'Flushing':'Manhattan','7'))
    }
    for(const x of [-6.015,-1.945,1.945,6.015])strip(b,start+.116,end(x)-.687,x,ceiling-.077)
    for(let d=start+2.118;d<end(xEdge)-1.84;d+=4.572){
      const l=Math.max(-xEdge,local(hall,position(road,(d-road.v+road.s*fareLine)/road.c,fareLine)).x)
      if(l<xEdge-.151)b.box('cement',d,(l+xEdge)/2,ceiling-.078,xEdge-l,.146,.177,0xbab7b2)
      for(const x of [-3.936,3.936])if(d<end(x)-3.78&&Math.abs(d-38.5)>3.873)post(state,b,d,x)
    }
    blade(b,41.177,0,ceiling,3.197,wayfinding(b,'Exit 49 Av & LIRR'),wayfinding(b,'Trains','7'))
    blade(b,52.128,0,ceiling,3.343,wayfinding(b,'Exit 49 Av & LIRR'),wayfinding(b,'Trains','7'))
  })
  controls(state,b)
}
